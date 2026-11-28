"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { educations } from "@/constants";
import { fadeIn, defaultViewport } from "@/lib/animations";

const year = (date: string) => date.slice(0, 4);

/**
 * One line per credential. Three-plus years into work, the degree is a
 * checkbox a reader confirms, not a section they read; the full masthead
 * layout ran ~1,350px. Two decimals on CGPA: the diploma transcript carries
 * four (3.7439), which read as false precision in a headline figure.
 */
export function EducationsSection() {
  const t = useTranslations("sections");

  return (
    <section id="education">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-5xl"
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
        >
          <h2 className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
            {t("education_title")}
          </h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {educations.map((edu) => (
              <li
                key={`${edu.institution}-${edu.degree}`}
                className="flex flex-col gap-x-6 gap-y-1 py-4 md:flex-row md:items-baseline"
              >
                <p className="min-w-0 flex-1">
                  <span className="font-heading font-semibold text-foreground">
                    {edu.level}, {edu.degree}
                  </span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {edu.institution}
                  </span>
                </p>
                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                  <span>
                    {year(edu.startDate)}–{year(edu.endDate)}
                  </span>
                  <span className="text-foreground">
                    {Number(edu.cgpa).toFixed(2)} CGPA
                  </span>
                  {edu.honor && <span>{edu.honor.label}</span>}
                  {edu.documents.transcript && (
                    <a
                      href={edu.documents.transcript}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 underline decoration-border underline-offset-4 hover:text-primary hover:decoration-primary"
                    >
                      {t("education_transcript")}
                      <ArrowUpRight className="size-3" aria-hidden />
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
