import { cost, rollout, switching, testing } from "./diagrams-change";
import { approval, automate, diagnose } from "./diagrams-e2e";
import { debug, placement, retrieval, threshold } from "./diagrams-evidence";

/** Every `<Diagram name>` an MDX body can use. */
export const DIAGRAMS = {
  retrieval,
  debug,
  threshold,
  placement,
  testing,
  cost,
  switching,
  rollout,
  automate,
  approval,
  diagnose,
};
