import { type DiagramSpec, down, next, node, t } from "./diagram-layout";

export const testing: DiagramSpec = {
  height: 296,
  alt: t(
    "After a change, fixed cases rerun, code grades first, AI grades content, and CI lets it in only on a pass; real failures become cases, and people grade a batch to calibrate the AI grader",
    "改动后重跑固定题，code 先评，再由 AI 评内容，通过才由 CI 放行；真实失败变成新题，人先评一批来校准 AI 评分者",
  ),
  caption: t("What a change goes through", "一个改动要经过什么"),
  nodes: [
    node(
      0,
      0,
      "person",
      t("Change one thing", "改一样东西"),
      t("prompt, model or rule", "prompt、模型或规则"),
    ),
    node(
      1,
      0,
      "code",
      t("Rerun fixed cases", "重跑固定题"),
      t("5 runs per case", "每题跑 5 次"),
    ),
    node(
      2,
      0,
      "code",
      t("Code grades first", "Code 先评"),
      t("format and quotes", "格式、数字、引用"),
    ),
    node(
      3,
      0,
      "ai",
      t("AI grades content", "AI 评内容"),
      t("only with evidence", "看得到证据才评"),
    ),
    node(
      2,
      108,
      "stop",
      t("Sent back", "退回"),
      t("with the case and run", "附上哪一题、哪一次"),
    ),
    node(
      3,
      108,
      "code",
      t("CI lets it in", "CI 放行"),
      t("no old case got worse", "旧题没有变差"),
    ),
    node(
      1,
      224,
      "plain",
      t("Real failures", "真实失败"),
      t("private data removed", "去掉私人资料"),
    ),
    node(
      2,
      224,
      "person",
      t("People grade first", "人先评一批"),
      t("AI grades the same", "同一批也给 AI 评"),
    ),
  ],
  edges: [
    next(0, 0),
    next(1, 0),
    next(2, 0),
    down(3, 0, 108),
    { d: "M560 72V90H428V106", fail: true },
    { d: "M352 144H76V74", fail: true },
    { d: "M252 224V74" },
    { d: "M504 260H516V54H526" },
  ],
  labels: [
    { x: 262, y: 206, text: t("become new cases", "变成新题") },
    { x: 526, y: 206, text: t("AI grades only", "对得上才让 AI 评") },
    { x: 526, y: 222, text: t("if they match", "") },
  ],
};

export const cost: DiagramSpec = {
  height: 180,
  alt: t(
    "Cheap checks come first; the most expensive model is used only when a result may be released",
    "便宜的检查在前面，最贵的模型只用在有机会放行的分析",
  ),
  caption: t(
    "The costliest step is kept for what may be released",
    "最贵的一步，只留给有机会放行的",
  ),
  nodes: [
    node(0, 0, "code", t("Check data", "查资料"), t("no model", "不叫模型")),
    node(
      1,
      0,
      "ai",
      t("Read the text", "读新闻和文件"),
      t("small model, parallel", "小模型，同时跑"),
    ),
    node(
      2,
      0,
      "code",
      t("First gate", "先算过不过"),
      t("no model", "不叫模型"),
    ),
    node(
      3,
      0,
      "ai",
      t("Find objections", "找反证"),
      t("strong model, once", "强的模型，只跑一次"),
    ),
    node(
      0,
      108,
      "stop",
      t("Stop", "停"),
      t("thin data, no cost", "资料不够，没花钱"),
    ),
    node(
      2,
      108,
      "stop",
      t("Stop", "停"),
      t("skips the costliest", "省下最贵的一步"),
    ),
    node(
      3,
      108,
      "code",
      t("Release gate", "放行门"),
      t("no model", "不叫模型"),
    ),
  ],
  edges: [
    next(0, 0),
    next(1, 0),
    next(2, 0),
    down(0, 0, 108, true),
    down(2, 0, 108, true),
    down(3, 0, 108),
  ],
};

export const switching: DiagramSpec = {
  height: 180,
  alt: t(
    "Record current quality, cost and time, change one thing at a time, and rerun each fixed question several times. Switch only if quality meets the floor and it is cheaper or faster",
    "记下现在的质量、费用和时间，一次只换一样，固定题每题重跑多次；质量过线而且更省或更快才换，没过线就不换",
  ),
  caption: t("Quality first, then savings", "先看质量，再看省多少"),
  nodes: [
    node(
      0,
      0,
      "person",
      t("Record today’s", "记下现在的"),
      t("quality, cost, time", "质量、费用、时间"),
    ),
    node(
      1,
      0,
      "person",
      t("Change one thing", "只换一样"),
      t("model, or steps", "模型，或步骤"),
    ),
    node(
      2,
      0,
      "code",
      t("Rerun fixed set", "固定题重跑"),
      t("several runs each", "每题跑多次"),
    ),
    node(3, 0, "code", t("Quality met?", "质量过线？")),
    node(
      2,
      108,
      "stop",
      t("Don’t switch", "不换"),
      t("even if cheaper", "便宜也不要"),
    ),
    node(
      3,
      108,
      "plain",
      t("Switch if it saves", "更省或更快才换"),
      t("money or time", "没有就保留原来的"),
    ),
  ],
  edges: [
    next(0, 0),
    next(1, 0),
    next(2, 0),
    down(3, 0, 108),
    { d: "M560 72V90H428V106", fail: true },
  ],
  labels: [
    { x: 612, y: 94, text: t("yes", "过") },
    { x: 494, y: 85, text: t("no", "没过"), anchor: "middle" },
  ],
};

export const rollout: DiagramSpec = {
  height: 148,
  alt: t(
    "Record only, then block high risk, then a share of users, then everyone; roll back if a metric crosses its line",
    "先只记录，再挡高风险，再开给一部分人，最后全部；指标过线就换回上一个版本",
  ),
  caption: t("Four stages, one way back", "分四步放开，随时能换回"),
  nodes: [
    node(
      0,
      22,
      "code",
      t("1. Record only", "1. 只记录"),
      t("rules run, nothing blocked", "规则跑，但不挡"),
    ),
    node(
      1,
      22,
      "code",
      t("2. Block high risk", "2. 先挡高风险"),
      t("prices and amounts", "价位、金额"),
    ),
    node(
      2,
      22,
      "code",
      t("3. Some users", "3. 开给一部分人"),
      t("compared with the old one", "和旧版本比"),
    ),
    node(3, 22, "code", t("4. Everyone", "4. 全部人")),
  ],
  edges: [
    next(0, 22),
    next(1, 22),
    next(2, 22),
    { d: "M604 94V122H76V96", fail: true },
  ],
  labels: [
    { x: 164, y: 12, text: t("few errors", "误挡少"), anchor: "middle" },
    { x: 340, y: 12, text: t("stable", "稳定"), anchor: "middle" },
    { x: 516, y: 12, text: t("no worse", "没变差"), anchor: "middle" },
    {
      x: 340,
      y: 142,
      text: t(
        "any metric crosses its line: back to the last version",
        "任何一个指标过线：换回上一个版本",
      ),
      anchor: "middle",
    },
  ],
};
