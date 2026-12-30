import { cost, rollout, switching, testing } from "./diagrams-change";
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
};
