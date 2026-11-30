import "server-only";
import { certifications, education, experience, paper, profile, publications, skillPhases } from "@/content/profile";
import { caseStudies, miniProjects } from "@/content/projects";

/** Plain-text profile the assistant is allowed to use. Built from the same content as the page. */
export function buildKnowledge(extra = ""): string {
  const lines: string[] = [];
  lines.push(`Name: ${profile.name}. Role: AI/ML Engineer. Based in ${profile.location.en}.`);
  lines.push(`Email: ${profile.email}. LinkedIn: ${profile.linkedin}. GitHub: ${profile.github}.`);
  lines.push(
    "Summary: AI/ML engineer with a Computer Science engineering degree (ENICarthage, 2026). Builds end-to-end ML: predictive modelling, computer vision, NLP and LLM applications (RAG, AI agents). Published researcher in vision-language models, with solid software engineering (React/TypeScript, FastAPI). Open to AI/ML engineering roles.",
  );
  lines.push(`Languages: ${profile.languages.map((l) => `${l.name.en} (${l.level.en})`).join(", ")}.`);

  lines.push("\nEXPERIENCE");
  for (const e of experience) {
    lines.push(`- ${e.role.en} at ${e.company}, ${e.place.en}, ${e.period.en}. ${e.bullets.map((b) => b.en).join(" ")} Stack: ${e.stack.join(", ")}.`);
  }

  lines.push("\nRESEARCH");
  lines.push(
    `- First-author paper "${paper.title}", ${paper.venue}. ${paper.summary.en} Reported results: ${paper.results
      .map((r) => `${r.model} ${r.acc}% accuracy / ${r.f1}% macro F1`)
      .join("; ")}. Paper PDF: ${paper.pdf} Code: ${paper.code}`,
  );
  for (const p of publications) lines.push(`- Article "${p.title}", ${p.venue.en}. Link: ${p.url}`);

  lines.push("\nFEATURED PROJECTS");
  for (const c of caseStudies) {
    lines.push(
      `- ${c.title}: ${c.tagline.en} ${c.built.map((b) => b.en).join(" ")} Stack: ${c.stack.join(", ")}.${
        c.repo ? ` Code: https://github.com/${c.repo}` : " Code is private (company project)."
      }`,
    );
  }
  lines.push("\nOTHER PROJECTS");
  for (const m of miniProjects) {
    lines.push(`- ${m.title}: ${m.desc.en}${m.repo ? ` Code: https://github.com/${m.repo}` : ""}`);
  }

  lines.push("\nEDUCATION");
  for (const e of education) lines.push(`- ${e.degree.en}, ${e.school.en}, ${e.period.en}.`);
  lines.push("\nCERTIFICATIONS");
  for (const c of certifications) lines.push(`- ${c.title} (${c.issuer}, ${c.date}).`);

  lines.push("\nSKILLS");
  for (const s of skillPhases) lines.push(`- ${s.title.en}: ${s.items.join(", ")}.`);

  if (extra) lines.push(`\n${extra}`);
  return lines.join("\n");
}
