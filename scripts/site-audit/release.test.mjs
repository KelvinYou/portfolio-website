import assert from "node:assert/strict";
import test from "node:test";
import { checkReadiness, lighthouseBudgets } from "./release.mjs";

const config = {
  pages: [
    { path: "/zh/blog", question: "这个博客写什么？", terms: ["工程", "支付"] },
  ],
  minimum: { seo: 100, performance: 90 },
};
const path = config.pages[0].path;

test("requires each Lighthouse budget and rejects missing and errored runs", () => {
  const seo = { [path]: { score: 100, errors: 0 } };
  for (const result of [
    undefined,
    { score: 89, errors: 0 },
    { score: 95, errors: 1 },
  ]) {
    const performance = result ? { [path]: result } : {};
    assert.deepEqual(
      lighthouseBudgets(config, { seo, performance }).map(
        ({ passed }) => passed,
      ),
      [true, false],
    );
  }
  const performance = { [path]: { score: 90, errors: 0 } };
  assert.ok(
    lighthouseBudgets(config, { seo, performance }).every(
      ({ passed }) => passed,
    ),
  );
});

test("checks per-bot policy and directives and ignores terms in a hidden answer", async () => {
  const byPath = new Map([[path, { kind: "indexable" }]]);
  const get = async (target, agent) => {
    if (target === "/robots.txt") {
      return {
        status: 200,
        body: "User-agent: OAI-SearchBot\nDisallow: /zh/\n\nUser-agent: *\nAllow: /",
      };
    }
    assert.notEqual(agent, "OAI-SearchBot");
    return {
      status: 200,
      html: true,
      xRobots: "otherbot: noindex",
      body: '<meta name="bingbot" content="nosnippet"><main><p>支付</p><p hidden>工程</p></main>',
    };
  };
  const [answer] = await checkReadiness(
    config,
    "https://example.com",
    get,
    byPath,
  );
  assert.deepEqual(answer.missing, ["工程"]);
  assert.deepEqual(
    answer.crawlers.map(({ issue }) => issue),
    [null, "nosnippet", "robots.txt does not allow this path"],
  );
});

test("uses the legacy body when the main landmark is absent and excludes footer terms", async () => {
  const get = async (target) =>
    target === "/robots.txt"
      ? { status: 200, body: "User-agent: *\nAllow: /" }
      : {
          status: 200,
          html: true,
          xRobots: "",
          body: "<html><body><div>工程</div><footer>支付</footer></body></html>",
        };
  const [answer] = await checkReadiness(
    config,
    "https://example.com",
    get,
    new Map([[path, { kind: "indexable" }]]),
  );
  assert.equal(answer.source, "body fallback");
  assert.deepEqual(answer.missing, ["支付"]);
});
