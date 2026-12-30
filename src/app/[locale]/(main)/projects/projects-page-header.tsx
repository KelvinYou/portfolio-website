import { useTranslations } from "next-intl";
import { projects } from "@/constants/data";

export function ProjectsPageHeader() {
  const t = useTranslations("sections");
  return (
    <header className="mb-10">
      <h1 className="font-heading text-4xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-5xl">
        {t("projects_page_title")}
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
        {t("projects_page_intro", { count: projects.length })}
      </p>
    </header>
  );
}
