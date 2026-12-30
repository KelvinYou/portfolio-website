import {
  type DiagramSpec,
  down,
  next,
  node,
  questions,
  t,
} from "./diagram-layout";

export const automate: DiagramSpec = {
  alt: t(
    "Automate only when the requirement is final, the screen is stable, the case will be rerun and the result is clearly right or wrong",
    "需求定了、画面稳定、会一直重跑、对错写得清楚，四个都是才自动化",
  ),
  caption: t("One no means test by hand for now", "有一个不是，就先手动测"),
  ...questions(
    [
      t("Is the requirement final?", "需求定了吗？"),
      t("Is the screen mostly stable?", "画面大致稳定吗？"),
      t("Will it be rerun often?", "会一直重跑吗？"),
      t("Can a check decide it?", "对错能写成检查吗？"),
    ].map((ask) => ({
      ask,
      kind: "person" as const,
      answer: t("Test by hand", "先手动测"),
      sub: t("check again later", "条件齐了再看"),
    })),
    t("no", "不是"),
    t("yes", "是"),
    { kind: "code", title: t("Automate", "自动化") },
  ),
};

export const approval: DiagramSpec = {
  height: 192,
  alt: t(
    "The maker signs in, submits and leaves an ID; the approver signs in separately, opens the same ID and approves",
    "提交的人用自己的登录提交并留下编号，审批的人用另一个登录打开同一编号再审批",
  ),
  caption: t("Two logins, one item", "两个登录，同一笔"),
  nodes: [
    node(
      0,
      0,
      "person",
      t("Maker", "提交的人"),
      t("own saved login", "自己的登录档"),
    ),
    node(1, 0, "code", t("Submit", "提交")),
    node(2, 0, "code", t("Leave the ID", "留下编号")),
    node(
      0,
      120,
      "person",
      t("Approver", "审批的人"),
      t("own saved login", "自己的登录档"),
    ),
    node(
      2,
      120,
      "code",
      t("Open by ID", "用编号打开"),
      t("the same item", "同一笔"),
    ),
    node(
      3,
      120,
      "code",
      t("Approve", "审批"),
      t("then read database", "查资料库"),
    ),
  ],
  edges: [
    next(0, 0),
    next(1, 0),
    down(2, 0, 120),
    { d: "M152 156H350" },
    next(2, 120),
  ],
};

export const diagnose: DiagramSpec = {
  alt: t(
    "When a run fails, ask in order: does the page break the requirement, is the requirement unclear, is the script or environment wrong",
    "测试没过时依次问：页面违反需求吗、需求不清楚吗、script 或环境错了吗",
  ),
  caption: t(
    "Never change the expected result to match the screen",
    "不为了通过去改预期结果",
  ),
  ...questions(
    [
      {
        ask: t("Does the page break the requirement?", "页面违反需求吗？"),
        kind: "person",
        answer: t("Fix the product", "修产品"),
        sub: t("rerun same script", "重跑同一个 script"),
      },
      {
        ask: t("Is the requirement unclear?", "需求没写清楚吗？"),
        kind: "person",
        answer: t("Ask QA or PM", "问 QA 或 PM"),
        sub: t("then update the case", "再改用例"),
      },
      {
        ask: t("Is the script or setup wrong?", "script 或环境错了吗？"),
        kind: "ai",
        answer: t("AI fixes it", "AI 修"),
        sub: t("add a pre-run check", "加运行前检查"),
      },
    ],
    t("yes", "是"),
    t("no", "不是"),
    {
      kind: "stop",
      title: t("Cause unknown", "原因不明"),
      sub: t("do not release", "先不发布"),
    },
  ),
};
