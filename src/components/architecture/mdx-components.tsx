import type { DesignLang } from "@/lib/designs";
import { BreakEven } from "./break-even";
import { CaseVerdict } from "./case-verdict";
import { DemoFrame, type DemoPart } from "./demo-frame";
import { Diagram, type DiagramName } from "./diagram";
import { FlowSteps } from "./flow-steps";
import { Fold } from "./fold";
import { GateDemo } from "./gate-demo";
import { QualityFloor } from "./quality-floor";
import { RepeatRuns } from "./repeat-runs";
import { ResumeCost } from "./resume-cost";
import { SearchIntervals } from "./search-intervals";
import { ThresholdCurve } from "./threshold-curve";

/** Extra MDX components for the design pages, bound to the body's language. */
export function designComponents(lang: DesignLang) {
  return {
    Fold,
    Diagram: ({ name }: { name: DiagramName }) => (
      <Diagram name={name} lang={lang} />
    ),
    SearchIntervals: () => <SearchIntervals lang={lang} />,
    FlowSteps: () => <FlowSteps lang={lang} />,
    Demo: ({ part }: { part: DemoPart }) => (
      <DemoFrame part={part} lang={lang} />
    ),
    GateDemo: () => <GateDemo lang={lang} />,
    ThresholdCurve: () => <ThresholdCurve lang={lang} />,
    RepeatRuns: () => <RepeatRuns lang={lang} />,
    CaseVerdict: () => <CaseVerdict lang={lang} />,
    ResumeCost: () => <ResumeCost lang={lang} />,
    QualityFloor: () => <QualityFloor lang={lang} />,
    BreakEven: () => <BreakEven lang={lang} />,
  };
}
