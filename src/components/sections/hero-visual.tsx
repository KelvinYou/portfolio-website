import { GateCard } from "@/components/architecture/gate-card";
import { InteractiveMascot } from "@/components/base/interactive-mascot";
import type { HeroVisualProps } from "@/types";

// The diagram leads and the mascot stands on it. The earlier terminal card
// here was cut as jargon; this one says in plain words who decides what, and
// opens the design it summarises.
export function HeroVisual({ pose }: HeroVisualProps) {
  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center lg:mx-0 lg:justify-self-end">
      <InteractiveMascot
        pose={pose}
        poses={["work", "point", "think"]}
        sizes="(min-width: 1024px) 200px, 150px"
        eager
        className="z-10 -mb-2 w-[150px] lg:w-[200px]"
      />
      <div className="relative z-10 w-full">
        <GateCard />
      </div>
    </div>
  );
}
