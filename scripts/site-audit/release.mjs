import { parse } from "node-html-parser";
import robotsParser from "robots-parser";

const BOTS = ["Googlebot", "bingbot", "OAI-SearchBot"];

function answerText(html) {
  const root = parse(html);
  const main = root.querySelector('main, [role="main"]');
  const content = main ?? root.querySelector("body");
  content
    ?.querySelectorAll(
      'script, style, template, noscript, nav, footer, [role="navigation"], [role="contentinfo"], [aria-hidden="true"], [hidden]',
    )
    .forEach((node) => node.remove());
  return {
    source: main ? "main" : content ? "body fallback" : null,
    text: (content?.structuredText ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase(),
  };
}

function searchDirectives(response, bot) {
  const name = bot.toLowerCase();
  const root = parse(response.body);
  const meta = root
    .querySelectorAll("meta[name]")
    .filter((tag) =>
      ["robots", name].includes(tag.getAttribute("name").toLowerCase()),
    );
  let applies = true;
  const headers = response.xRobots
    .toLowerCase()
    .split(",")
    .flatMap((value) => {
      const scoped = value.trim().match(/^([\w-]+):\s*(.*)$/);
      if (
        !scoped ||
        /^(max-snippet|max-image-preview|max-video-preview|unavailable_after)$/.test(
          scoped[1],
        )
      ) {
        return applies ? [value.trim()] : [];
      }
      applies = scoped[1] === name;
      return applies ? [scoped[2]] : [];
    });
  return [
    ...headers,
    ...meta.flatMap((tag) =>
      (tag.getAttribute("content") ?? "").toLowerCase().split(","),
    ),
  ]
    .map((value) => value.trim())
    .filter((value) =>
      /^(noindex|nosnippet|none|max-snippet:\s*0)$/.test(value),
    );
}

/** Checks priority answers in server HTML and probes search crawler access on the audited host. */
export async function checkReadiness(config, base, get, byPath) {
  const robotsUrl = base + "/robots.txt";
  const policies = await Promise.all(
    BOTS.map(async (bot) => {
      const rules = await get("/robots.txt", bot);
      const issue =
        rules.status !== 200
          ? "robots.txt HTTP " + rules.status
          : rules.html
            ? "robots.txt returned HTML"
            : null;
      return { bot, issue, policy: robotsParser(robotsUrl, rules.body) };
    }),
  );
  const answers = [];
  for (const { path, question, terms } of config.pages) {
    const response = await get(path);
    const { source, text } = answerText(response.html ? response.body : "");
    const missing = terms.filter((term) => !text.includes(term.toLowerCase()));
    const crawlers = await Promise.all(
      policies.map(async ({ bot, issue, policy }) => {
        if (issue) return { bot, issue };
        if (policy.isAllowed(base + path, bot) !== true)
          return { bot, issue: "robots.txt does not allow this path" };
        const page = await get(path, bot);
        if (page.status !== 200 || !page.html)
          return { bot, issue: "expected HTML 200, got HTTP " + page.status };
        const directives = searchDirectives(page, bot);
        if (directives.length) return { bot, issue: directives.join(", ") };
        return { bot, issue: null };
      }),
    );
    const indexable =
      byPath.get(path)?.kind === "indexable" &&
      response.status === 200 &&
      response.html;
    answers.push({
      path,
      question,
      missing,
      source,
      issue: indexable ? null : "expected indexable HTML",
      crawlers,
    });
  }
  return answers;
}

/** Evaluates every configured page against the Lighthouse category budgets. */
export function lighthouseBudgets(config, scores) {
  return config.pages.flatMap(({ path }) =>
    Object.entries(config.minimum).map(([category, minimum]) => {
      const result = scores?.[category]?.[path];
      return {
        path,
        category,
        minimum,
        score: result?.score ?? null,
        passed: Boolean(
          result && result.errors === 0 && result.score >= minimum,
        ),
        errors: result?.errors ?? null,
      };
    }),
  );
}

/** Renders the measured readiness checks and records which external evidence is still needed. */
export function readinessSection({ answers, budgets, generatedAt }) {
  const lines = [
    "",
    "## Release checks",
    "",
    "Recorded at " + generatedAt,
    "",
    "| Page | Lighthouse budget misses |",
    "|---|---|",
    ...answers.map(({ path }) => {
      const misses = budgets.filter(
        (entry) => entry.path === path && !entry.passed,
      );
      const status = misses.map(
        ({ category, score, minimum, errors }) =>
          category +
          " " +
          (score ?? "missing") +
          " / " +
          minimum +
          (errors ? " (run errors)" : ""),
      );
      return (
        "| " +
        path +
        " | " +
        (budgets.length ? status.join(", ") || "pass" : "unmeasured") +
        " |"
      );
    }),
    "",
    "## AEO answer coverage",
    "",
    "| Page | Question | Content region | Server HTML result |",
    "|---|---|---|---|",
    ...answers.map(
      ({ path, question, source, issue, missing }) =>
        "| " +
        path +
        " | " +
        question +
        " | " +
        (source ?? "unavailable") +
        " | " +
        (issue ??
          (missing.length
            ? "Missing " + missing.join(", ")
            : "Expected terms present")) +
        " |",
    ),
    "",
    "Review the rendered answer for accuracy, context and findability. Where applicable, validate the structured data against the visible answer.",
    "",
    "## GEO crawler probes",
    "",
    "| Page | " + BOTS.join(" | ") + " |",
    "|---|" + BOTS.map(() => "---|").join(""),
    ...answers.map(
      ({ path, crawlers }) =>
        "| " +
        path +
        " | " +
        crawlers.map(({ issue }) => issue ?? "allowed, HTML 200").join(" | ") +
        " |",
    ),
    "",
    "Requests use crawler user agents from the audit machine. Use verified crawler logs and webmaster tools to confirm real crawler access and index coverage.",
    "",
    "## External evidence",
    "",
    "Field Core Web Vitals, search indexing, and AI answer visibility require external evidence. See the repeatable checks in the README.",
  ];
  return lines;
}
