import {
  type DiagramSpec,
  down,
  next,
  node,
  questions,
  t,
} from "./diagram-layout";

export const retrieval: DiagramSpec = {
  height: 314,
  alt: t(
    "Filings are split by section with sources kept; a question filters by date, searches BM25 and vectors in parallel, merges by rank and passes at most four passages to the model",
    "公司文件先按章节切段并存来源；提问时先筛日期，再用 BM25 和向量同时搜索，按名次合并，最多四段交给模型",
  ),
  caption: t("From filing to citation", "从公司文件到引用"),
  nodes: [
    node(0, 24, "plain", t("Company filings", "公司文件")),
    node(
      1,
      24,
      "code",
      t("Split by section", "按章节切段"),
      t("Risk, Legal and so on", "例如“风险”“诉讼”"),
    ),
    node(
      2,
      24,
      "code",
      t("Keep the source", "每段存来源"),
      t("filing, date, section", "文件编号、日期、章节"),
    ),
    node(0, 195, "plain", t("Question", "问题")),
    node(
      1,
      195,
      "code",
      t("Filter by date", "筛日期"),
      t("public by that date", "只看当时已公开的"),
    ),
    node(2, 150, "code", t("BM25", "BM25"), t("same words", "找一样的字")),
    node(
      2,
      240,
      "code",
      t("Vectors", "向量"),
      t("similar meaning", "找相近的意思"),
    ),
    node(
      3,
      150,
      "code",
      t("Merge ranks", "合并排名"),
      t("ranks, not scores", "用名次，不加分数"),
    ),
    node(
      3,
      240,
      "ai",
      t("To the model", "交给模型"),
      t("4 passages, sourced", "最多 4 段，附来源"),
    ),
  ],
  edges: [
    { d: "M0 116H680", divider: true },
    next(0, 24),
    next(1, 24),
    { d: "M428 96V130H252V193" },
    next(0, 195),
    { d: "M328 231H340V186H350" },
    { d: "M328 231H340V276H350" },
    next(2, 150),
    { d: "M504 276H516V204H526" },
    down(3, 150, 240),
  ],
  labels: [
    { x: 0, y: 12, text: t("Prepared in advance", "先准备好"), strong: true },
    { x: 0, y: 140, text: t("At question time", "每次问的时候"), strong: true },
  ],
};

export const debug: DiagramSpec = {
  alt: t(
    "When an answer is wrong, check in order: was the passage found, was it ranked high enough, did the model use it",
    "答案错了，依次查：段落找到没有、排得够不够前、模型有没有用",
  ),
  caption: t("Check in this order", "按这个顺序查"),
  ...questions(
    [
      {
        ask: t("Was the right passage found?", "对的段落找到了吗？"),
        kind: "code",
        answer: t("Fix the search", "改搜索"),
        sub: t("splitting, dates, method", "切段、日期、搜索方法"),
      },
      {
        ask: t("Was it ranked in the top four?", "排在前面四段里吗？"),
        kind: "code",
        answer: t("Fix the ranking", "改排名"),
        sub: t("merge or rerank", "合并或重排"),
      },
      {
        ask: t("Did the model use it?", "模型有用它吗？"),
        kind: "code",
        answer: t("Fix prompt, model", "改 prompt 或模型"),
        sub: t("or add a check", "或多加一道检查"),
      },
    ],
    t("no", "没有"),
    t("yes", "有"),
    {
      kind: "person",
      title: t("Look at the source", "看资料本身"),
      sub: t("it may be wrong", "来源可能有错"),
    },
  ),
};

export const threshold: DiagramSpec = {
  height: 180,
  alt: t(
    "Choose on earlier outcomes, check on later ones, change after a person approves",
    "用较早的结果选门槛，用较新的结果检查，人批准后才换",
  ),
  caption: t("Changing the threshold", "怎样换门槛"),
  nodes: [
    node(
      0,
      0,
      "plain",
      t("Earlier outcomes", "较早的结果"),
      t("choose the threshold", "用来选门槛"),
    ),
    node(
      1,
      0,
      "plain",
      t("Later outcomes", "较新的结果"),
      t("unseen, for checking", "没看过，用来检查"),
    ),
    node(2, 0, "person", t("Approved", "人批准")),
    node(
      3,
      0,
      "code",
      t("Use the new one", "换上新门槛"),
      t("saved as a version", "存成新版本"),
    ),
    node(
      3,
      108,
      "code",
      t("Keep watching", "继续看结果"),
      t("roll back if worse", "变差就换回"),
    ),
  ],
  edges: [next(0, 0), next(1, 0), next(2, 0), down(3, 0, 108)],
};

export const placement: DiagramSpec = {
  alt: t(
    "A rule goes to a code gate; a fixed answer to fixed cases; reading to a separate grader; outcomes to a baseline; otherwise show a person",
    "能写成规则用 code 门；有固定答案用固定题；要读内容用另一个评分者；只能看结果用对照组；都不行就给人看",
  ),
  caption: t("Take the first yes", "第一个“是”就是答案"),
  ...questions(
    [
      {
        ask: t("Can it be a rule?", "能写成规则吗？"),
        kind: "code",
        answer: t("Code gate", "Code 门"),
        sub: t("unit tested", "写 unit test"),
      },
      {
        ask: t("Is there a fixed answer?", "有固定答案吗？"),
        kind: "code",
        answer: t("Fixed cases", "固定题"),
        sub: t("rerun on change", "改动时重跑"),
      },
      {
        ask: t("Needs reading to judge?", "要读内容才能判吗？"),
        kind: "person",
        answer: t("Separate grader", "另一个评分者"),
        sub: t("plus human samples", "人再抽查"),
      },
      {
        ask: t("Only outcomes can tell?", "只能等结果吗？"),
        kind: "person",
        answer: t("Baseline", "对照组"),
        sub: t("net of cost, sample size", "扣成本、看样本"),
      },
    ],
    t("yes", "是"),
    t("no", "不是"),
    {
      kind: "stop",
      title: t("None of these", "都不行"),
      sub: t("show it to a person", "不自动决定，给人看"),
    },
  ),
};
