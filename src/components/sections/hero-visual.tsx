import { InteractiveMascot } from "@/components/base/interactive-mascot";
import type { HeroVisualProps } from "@/types";

// The terminal card that sat under the mascot ("agents · debate stage ·
// outcome memory", "CAS duplicate guard") was cut: jargon a recruiter can't
// parse, repeating the Projects and Skills sections. The hero's evidence is
// now the assistant input on the left.
export function HeroVisual({ pose }: HeroVisualProps) {
  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center lg:mx-0 lg:justify-self-end">
      <InteractiveMascot
        pose={pose}
        poses={["work", "point", "think"]}
        sizes="(min-width: 1024px) 440px, (min-width: 640px) 320px, 260px"
        eager
        className="z-10 w-[260px] max-w-full sm:w-[320px] lg:w-[440px]"
      />
    </div>
  );
}
