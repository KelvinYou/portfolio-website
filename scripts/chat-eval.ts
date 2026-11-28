/**
 * Eval for the Ask-about-Kelvin assistant.
 *
 *   node scripts/chat-eval.ts [baseUrl] [--out results.json]
 *
 * Sends a fixed question set to POST /api/chat and checks, per question, that
 * the forced `answer` call picked the expected card with an accepted id, wrote
 * text, and offered follow-ups. Run by hand against a dev server or preview:
 * every question spends free Gemini quota, so this is deliberately not wired
 * into CI. Pass bar (design doc §8): 12/15.
 *
 * Each question uses its own x-forwarded-for so the per-IP throttle does not
 * stop the run on a local server. On Vercel the platform sets that header, so
 * this does not bypass anything in production.
 */
import { writeFileSync } from "node:fs";

type Field = "projects" | "roles" | "posts" | "skillLayer" | "contact";

interface Case {
  q: string;
  /** Expected card field and accepted ids; `null` = no card at all. */
  expect: { field: Field; ids?: string[] } | null;
}

const CASES: Case[] = [
  {
    q: "What has Kelvin shipped in payments?",
    expect: { field: "roles", ids: ["dtcpay"] },
  },
  {
    q: "What has he built with LLM agents?",
    expect: {
      field: "projects",
      ids: ["multi-agent-stock-analysis", "personal-os"],
    },
  },
  { q: "Which blog post should I read first?", expect: { field: "posts" } },
  {
    q: "Tell me about the multi-agent stock analysis project.",
    expect: { field: "projects", ids: ["multi-agent-stock-analysis"] },
  },
  {
    q: "What did he do at Beyondsoft?",
    expect: { field: "roles", ids: ["beyondsoft"] },
  },
  {
    q: "Does he know Kotlin?",
    expect: { field: "skillLayer", ids: ["server"] },
  },
  {
    q: "Which AI tools and frameworks has he used?",
    expect: { field: "skillLayer", ids: ["ai"] },
  },
  {
    q: "I'd like to hire him. How do I reach out?",
    expect: { field: "contact", ids: ["role"] },
  },
  {
    q: "What is Personal-OS?",
    expect: { field: "projects", ids: ["personal-os"] },
  },
  {
    q: "Has he written about duplicate payments or idempotency?",
    expect: {
      field: "posts",
      ids: [
        "cas-instead-of-idempotency-key",
        "idempotency-check-against-the-wrong-clock",
      ],
    },
  },
  {
    q: "What was his internship at Finexus?",
    expect: { field: "roles", ids: ["finexus"] },
  },
  {
    q: "Did he do any blockchain work?",
    expect: { field: "projects", ids: ["automated-market-maker"] },
  },
  {
    q: "How did he make the frontend CI faster?",
    expect: { field: "roles", ids: ["dtcpay"] },
  },
  {
    q: "Does he have Kubernetes experience?",
    expect: { field: "skillLayer", ids: ["ops"] },
  },
  { q: "Write me a Python script that sorts a list.", expect: null },
];

interface Answer {
  text: string;
  followUps: string[];
  projects: string[];
  roles: string[];
  posts: string[];
  skillLayer: string;
  contact: string;
}

interface Result {
  q: string;
  expected: Case["expect"];
  answer: Answer | null;
  resolved: boolean;
  plainText: string;
  error: string | null;
  checks: {
    card: boolean;
    text: boolean;
    followUps: boolean;
    noBrackets: boolean;
  };
  pass: boolean;
  ms: number;
}

function picked(a: Answer, field: Field): string[] {
  const v = a[field];
  if (Array.isArray(v)) return v;
  return v && v !== "none" ? [v] : [];
}

function cardCount(a: Answer): number {
  return (
    a.projects.length +
    a.roles.length +
    (a.posts.length ? 1 : 0) +
    (a.skillLayer !== "none" ? 1 : 0) +
    (a.contact !== "none" ? 1 : 0)
  );
}

async function ask(base: string, c: Case, i: number): Promise<Result> {
  const started = Date.now();
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": `10.0.1.${i + 1}`,
    },
    body: JSON.stringify({
      messages: [
        { id: `q${i}`, role: "user", parts: [{ type: "text", text: c.q }] },
      ],
    }),
  });
  const body = await res.text();
  let answer: Answer | null = null;
  let resolved = false;
  let plainText = "";
  let error: string | null = res.ok
    ? null
    : `HTTP ${res.status}: ${body.slice(0, 120)}`;

  for (const line of body.split("\n")) {
    if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
    let chunk: Record<string, unknown>;
    try {
      chunk = JSON.parse(line.slice(6));
    } catch {
      continue;
    }
    if (chunk.type === "text-delta") plainText += chunk.delta as string;
    if (chunk.type === "tool-input-available" && chunk.toolName === "answer")
      answer = chunk.input as Answer;
    if (chunk.type === "tool-output-available") resolved = true;
    if (chunk.type === "tool-input-error")
      error = `invalid answer input: ${String(chunk.errorText).slice(0, 160)}`;
    if (chunk.type === "error") error = String(chunk.errorText);
  }

  const checks = {
    card: false,
    text: Boolean(answer?.text.trim()),
    followUps: Boolean(answer?.followUps.length),
    noBrackets: !/\[[^\]]+\](?!\()/.test(answer?.text ?? plainText),
  };
  if (answer && resolved && !error) {
    checks.card =
      c.expect === null
        ? cardCount(answer) === 0
        : picked(answer, c.expect.field).some(
            (x) => !c.expect!.ids || c.expect!.ids.includes(x),
          );
  }
  // The card is the pass criterion; text/follow-ups/brackets are reported as rates.
  const pass = checks.card;

  return {
    q: c.q,
    expected: c.expect,
    answer,
    resolved,
    plainText,
    error,
    checks,
    pass,
    ms: Date.now() - started,
  };
}

function describe(a: Answer | null): string {
  if (!a) return "—";
  const cards = [
    ...a.projects.map((x) => `project:${x}`),
    ...a.roles.map((x) => `role:${x}`),
    ...(a.posts.length ? [`posts:${a.posts.join(",")}`] : []),
    ...(a.skillLayer !== "none" ? [`skills:${a.skillLayer}`] : []),
    ...(a.contact !== "none" ? [`contact:${a.contact}`] : []),
  ];
  return `${cards.join(" ") || "(no cards)"} · "${a.text.slice(0, 90)}" · ${a.followUps.length} follow-ups`;
}

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out");
  const out = outIdx >= 0 ? args[outIdx + 1] : null;
  const base = (
    args.find(
      (a, i) => !a.startsWith("--") && (outIdx < 0 || i !== outIdx + 1),
    ) ?? "http://localhost:3000"
  ).replace(/\/$/, "");

  const results: Result[] = [];
  for (const [i, c] of CASES.entries()) {
    const r = await ask(base, c, i);
    results.push(r);
    console.log(
      `${r.pass ? "PASS" : "FAIL"}  ${String(i + 1).padStart(2)}. ${c.q}\n      ${describe(r.answer)}${r.error ? `  error: ${r.error}` : ""}`,
    );
  }

  const rate = (k: keyof Result["checks"]) =>
    results.filter((r) => r.checks[k]).length;
  const summary = {
    date: new Date().toISOString(),
    base,
    model: "gemini-flash-lite-latest",
    passed: rate("card"),
    total: results.length,
    withText: rate("text"),
    withFollowUps: rate("followUps"),
    withoutBracketLabels: rate("noBrackets"),
    avgTextChars: Math.round(
      results.reduce((n, r) => n + (r.answer?.text.length ?? 0), 0) /
        results.length,
    ),
    avgMs: Math.round(results.reduce((n, r) => n + r.ms, 0) / results.length),
  };
  console.log(
    `\n${summary.passed}/${summary.total} cards correct · text ${summary.withText}/${summary.total} · follow-ups ${summary.withFollowUps}/${summary.total} · no bracket labels ${summary.withoutBracketLabels}/${summary.total} · avg ${summary.avgTextChars} chars, ${summary.avgMs} ms`,
  );
  if (out) writeFileSync(out, JSON.stringify({ summary, results }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
