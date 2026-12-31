import type { ProjectExample } from "@/types";
import { Bars } from "./figures/bars";
import { Flow } from "./figures/flow";
import { Match } from "./figures/match";
import { Pipeline } from "./figures/pipeline";
import { Pool } from "./figures/pool";

function Body(example: ProjectExample) {
  switch (example.kind) {
    case "match":
      return <Match {...example} />;
    case "bars":
      return <Bars {...example} />;
    case "flow":
      return <Flow {...example} />;
    case "pipeline":
      return <Pipeline {...example} />;
    case "pool":
      return <Pool {...example} />;
  }
}

/** A picture of real records, for a project that has no screen to show. */
export function ExampleFigure(example: ProjectExample) {
  return (
    <figure className="flex flex-1 flex-col gap-2 p-3">
      <div className="flex flex-1 flex-col justify-center">
        <Body {...example} />
      </div>
      <figcaption className="text-center text-xs text-muted-foreground">
        {example.caption}
      </figcaption>
    </figure>
  );
}
