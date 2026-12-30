/**
 * One labelled block of the homepage column. A `div` with a region role, not a
 * `section`: globals.css pads every bare `section` and utilities can't undo it.
 */
export function Block({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      role="region"
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 border-t border-border py-10 first:border-t-0 first:pt-0 sm:py-12"
    >
      <h2
        id={`${id}-title`}
        className="mb-6 font-heading text-2xl font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      {children}
    </div>
  );
}
