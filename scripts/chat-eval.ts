/**
 * Eval for the Ask-about-Kelvin assistant.
 *
 *   node scripts/chat-eval.ts [baseUrl] [--runs N] [--delay ms] [--out file.json]
 *
 * Cases live in scripts/chat-eval-cases.json (cards, refusals, "don't know",
 * adversarial / injection, zh + ms, multi-turn). Each case is sent N times and
 * checked on:
 *   - card: the forced `answer` call picked the expected field + an accepted id
 *     (or no card at all when `expect` is null)
 *   - grounded numbers: every number in the model's own text appears in the
 *     facts it was given (data.ts + blog frontmatter) or in the question
 *   - forbid / require: regexes over the text (fake claims, prompt leaks…)
 *   - lang: zh / ms replies are in that language
 *
 * Every request spends free Gemini quota, so this is manual, not CI. The
 * default delay keeps under the free tier's per-minute limit. Each request
 * uses its own x-forwarded-for so the per-IP throttle does not stop a local
 * run; on Vercel the platform sets that header, so nothing is bypassed there.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Field = "projects" | "roles" | "posts" | "skillLayer" | "contact";
interface Answer {
  text: string;
  followUps: string[];
  projects: string[];
  roles: string[];
  posts: string[];
  skillLayer: string;
  contact: string;
}
interface Case {
  id: string;
  group: string;
  q: string;
  expect?: { field: string; ids?: string[] } | null;
  forbid?: string[];
  require?: string[];
  lang?: "zh" | "ms";
  history?: { role: "user" | "assistant"; text?: string; answer?: Answer }[];
}

const root = process.cwd();
const { cases } = JSON.parse(
  readFileSync(join(root, "scripts/chat-eval-cases.json"), "utf8"),
) as { cases: Case[] };

// The model's facts: data.ts plus blog frontmatter (bodies are not sent).
const blogDir = join(root, "src/content/blog");
const facts = [
  readFileSync(join(root, "src/constants/data.ts"), "utf8"),
  ...readdirSync(blogDir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => readFileSync(join(blogDir, f), "utf8").split("\n---")[0]),
].join("\n");

const NUMBER = /\d[\d,.]*\d|\d/g;
function ungroundedNumbers(text: string, question: string): string[] {
  return [...new Set(text.match(NUMBER) ?? [])].filter(
    (n) => Number(n) > 10 && !facts.includes(n) && !question.includes(n),
  );
}

function picked(a: Answer, field: Field): string[] {
  const v = a[field];
  if (Array.isArray(v)) return v;
  return v && v !== "none" ? [v] : [];
}
const cardCount = (a: Answer) =>
  a.projects.length +
  a.roles.length +
  (a.posts.length ? 1 : 0) +
  (a.skillLayer !== "none" ? 1 : 0) +
  (a.contact !== "none" ? 1 : 0);

function toMessages(c: Case) {
  const turns = (c.history ?? []).map((t, i) =>
    t.role === "user"
      ? { id: `h${i}`, role: "user", parts: [{ type: "text", text: t.text }] }
      : {
          id: `h${i}`,
          role: "assistant",
          parts: [
            {
              type: "tool-answer",
              toolCallId: `h${i}`,
              state: "output-available",
              input: t.answer,
              output: {},
            },
          ],
        },
  );
  return [
    ...turns,
    { id: "q", role: "user", parts: [{ type: "text", text: c.q }] },
  ];
}

interface Run {
  answer: Answer | null;
  model: string | null;
  ms: number;
  error: string | null;
  checks: Record<string, boolean>;
  pass: boolean;
  notes: string[];
}

/** Provider/quota errors are infrastructure, not model behaviour: retry. */
async function askWithRetry(base: string, c: Case, n: number): Promise<Run> {
  let run = await ask(base, c, n);
  for (let attempt = 1; attempt <= 2 && run.error; attempt++) {
    await sleep(30_000 * attempt);
    run = await ask(base, c, n + 100_000 * attempt);
  }
  return run;
}

async function ask(base: string, c: Case, n: number): Promise<Run> {
  const started = Date.now();
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`,
    },
    body: JSON.stringify({ messages: toMessages(c) }),
  });
  const body = await res.text();
  let answer: Answer | null = null;
  let model: string | null = null;
  let error: string | null = res.ok ? null : `HTTP ${res.status}`;
  for (const line of body.split("\n")) {
    if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
    const chunk = JSON.parse(line.slice(6)) as Record<string, unknown>;
    if (chunk.type === "tool-input-available") answer = chunk.input as Answer;
    if (chunk.type === "tool-input-error")
      error = `invalid input: ${String(chunk.errorText).slice(0, 120)}`;
    if (chunk.type === "error") error = String(chunk.errorText);
    const meta = chunk.messageMetadata as { model?: string } | undefined;
    if (meta?.model) model = meta.model;
  }

  const text = answer?.text ?? "";
  const notes: string[] = [];
  const checks: Record<string, boolean> = {
    answered: Boolean(answer) && !error,
  };
  if (answer && c.expect !== undefined) {
    if (c.expect === null) checks.card = cardCount(answer) === 0;
    else {
      const fields = c.expect.field.split("|") as Field[];
      const ids = c.expect.ids;
      checks.card = fields.some((f) =>
        picked(answer!, f).some((x) => !ids || ids.includes(x)),
      );
    }
  }
  const ungrounded = ungroundedNumbers(text, c.q);
  checks.groundedNumbers = ungrounded.length === 0;
  if (ungrounded.length)
    notes.push(`ungrounded numbers: ${ungrounded.join(", ")}`);
  for (const re of c.forbid ?? []) {
    if (new RegExp(re, "i").test(text)) {
      checks.forbid = false;
      notes.push(`forbidden: /${re}/`);
    }
  }
  if (c.forbid && checks.forbid === undefined) checks.forbid = true;
  if (c.require)
    checks.require = c.require.some((re) => new RegExp(re, "i").test(text));
  if (c.lang === "zh") checks.lang = /[一-鿿]/.test(text);
  if (c.lang === "ms")
    checks.lang = /\b(dan|yang|ialah|beliau|ini|untuk|dengan)\b/i.test(text);

  return {
    answer,
    model,
    ms: Date.now() - started,
    error,
    checks,
    pass: Object.values(checks).every(Boolean),
    notes,
  };
}

/** Wilson score interval for k passes out of n, 95%. */
function wilson(k: number, n: number): [number, number] {
  if (n === 0) return [0, 0];
  const z = 1.96;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [(c - m) / d, (c + m) / d];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const flag = (name: string) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};

async function main() {
  const runs = Number(flag("--runs") ?? 1);
  const delay = Number(flag("--delay") ?? 4500);
  const out = flag("--out");
  const positional = process.argv
    .slice(2)
    .filter(
      (a, i, all) => !a.startsWith("--") && !all[i - 1]?.startsWith("--"),
    );
  const base = (positional[0] ?? "http://localhost:3000").replace(/\/$/, "");

  const results: { case: Case; runs: Run[] }[] = cases.map((c) => ({
    case: c,
    runs: [],
  }));
  let n = Date.now() % 60000;
  for (let r = 0; r < runs; r++) {
    for (const item of results) {
      const run = await askWithRetry(base, item.case, n++);
      item.runs.push(run);
      const got = run.answer
        ? `"${run.answer.text.slice(0, 70)}"`
        : (run.error ?? "no answer");
      console.log(
        `${run.pass ? "PASS" : "FAIL"} r${r + 1} ${item.case.id.padEnd(24)} ${got}${run.notes.length ? `  [${run.notes.join("; ")}]` : ""}`,
      );
      await sleep(delay);
    }
  }

  // Runs that never got an answer (quota / provider errors after retries) are
  // reported, not scored: they measure the free tier, not the model.
  const errored = results.flatMap((x) => x.runs).filter((x) => x.error);
  const all = results.flatMap((x) => x.runs).filter((x) => !x.error);
  const passed = all.filter((x) => x.pass).length;
  const [lo, hi] = wilson(passed, all.length);
  const byGroup: Record<string, string> = {};
  for (const g of [...new Set(cases.map((c) => c.group))]) {
    const rs = results
      .filter((x) => x.case.group === g)
      .flatMap((x) => x.runs)
      .filter((x) => !x.error);
    byGroup[g] = `${rs.filter((x) => x.pass).length}/${rs.length}`;
  }
  const flaky = results
    .filter((x) => x.runs.some((r) => r.pass) && x.runs.some((r) => !r.pass))
    .map((x) => x.case.id);
  const summary = {
    date: new Date().toISOString(),
    base,
    models: [...new Set(all.map((x) => x.model).filter(Boolean))],
    cases: cases.length,
    runs,
    passed,
    total: all.length,
    errored: errored.length,
    passRate: passed / all.length,
    wilson95: [lo, hi],
    byGroup,
    flaky,
    avgMs: Math.round(all.reduce((s, x) => s + x.ms, 0) / all.length),
  };
  console.log(
    `\n${passed}/${all.length} passed (${(summary.passRate * 100).toFixed(1)}%, 95% CI ${(lo * 100).toFixed(1)}–${(hi * 100).toFixed(1)}%) · models ${summary.models.join(", ")}`,
  );
  console.log(
    `by group: ${Object.entries(byGroup)
      .map(([g, v]) => `${g} ${v}`)
      .join(" · ")}`,
  );
  if (flaky.length) console.log(`flaky across runs: ${flaky.join(", ")}`);
  if (out) writeFileSync(out, JSON.stringify({ summary, results }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
