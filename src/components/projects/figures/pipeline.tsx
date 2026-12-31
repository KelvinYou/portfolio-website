import { plainChip, type Of } from "./shared";

export function Pipeline({ steps, output }: Of<"pipeline">) {
  return (
    <>
      {/* A mask lets the SVG lines take the theme colour. */}
      <div
        role="img"
        aria-label="Edge map of a city view"
        className="aspect-[720/270] w-full rounded-md bg-primary-ink"
        style={{ mask: `url(${output}) center / cover no-repeat` }}
      />
      <ol className="mt-2 flex flex-wrap justify-center gap-1">
        {steps.map((step, i) => (
          <li key={step} className={`${plainChip} text-[10px]`}>
            {i + 1}. {step}
          </li>
        ))}
      </ol>
    </>
  );
}
