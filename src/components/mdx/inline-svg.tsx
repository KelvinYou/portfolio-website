import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Inlines a first-party SVG from `public/` so its text stays selectable and
 * its CSS animation + `.dark` theme rules (baked by personal-os
 * `scripts/diagram/bake-svg.mjs`) apply. An `<img>` would animate but could
 * neither select text nor follow the site's light/dark toggle.
 *
 * Server component; read once per render, the file is build-time content.
 */
export async function InlineSvg({ src, alt }: { src: string; alt: string }) {
  const root = path.join(process.cwd(), "public");
  const file = path.resolve(root, `.${src}`);
  if (!file.startsWith(root + path.sep)) return null; // never read outside public/
  const raw = (await readFile(file, "utf8")).replace(/^<\?xml[^>]*>\s*/, "");
  const label = alt
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
  const markup = raw.replace(/^<svg /, `<svg aria-label="${label}" `);
  return (
    <div
      className="mx-auto w-full max-w-[44rem]"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
