import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

/** @type {import('astro').AstroIntegration} */
export default function seoChecker() {
  return {
    name: "seo-checker",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const report = [];

        const distPath = fileURLToPath(dir);

        function analyzeHTML(filepath) {
          const html = fs.readFileSync(filepath, "utf8");
          const $ = cheerio.load(html);

          const errors = [];

          // ========================
          //  RULE 1 — H1 COUNT
          // ========================
          if ($("h1").length > 1) {
            errors.push(`- More than <h1> (${ $("h1").length } found)`);
          }

          // ========================
          //  RULE 2 — META DESCRIPTION
          // ========================
          if ($('meta[name="description"]').length === 0) {
            errors.push(`- Lacks meta description`);
          }

          // ========================
          //  RULE 3 — IMG ALT
          // ========================
          const imgsSemAlt = $('img:not([alt]), img[alt=""]');
          if (imgsSemAlt.length > 0) {
            imgsSemAlt.each((i, el) => {
              const src = $(el).attr("src") || "(no src)";
              errors.push(`- Image without ALT → src: ${src}`);
            });
          }

          // ========================
          //  RULE 4 — HEADING HIERARCHY (contextual)
          // ========================

          function checkHeadingContext($root) {
            const localErrors = [];
            const headings = $root.find("h1,h2,h3,h4,h5,h6").toArray();

            let prevLevel = null;

            headings.forEach((el) => {
              const lvl = Number(el.tagName[1]);

              if (prevLevel !== null) {
                if (lvl > prevLevel + 1) {
                  localErrors.push(`- Heading skips level inside same context: h${prevLevel} → h${lvl}`);
                }
                if (lvl < prevLevel) {
                  localErrors.push(`- Heading goes backward inside same context: h${prevLevel} → h${lvl}`);
                }
              }

              prevLevel = lvl;
            });

            return localErrors;
          }

          // ---------------------------
          // BODY CONTEXT (without <section>)
          // ---------------------------
          const bodyClone = $("body").clone();
          bodyClone.find("section").remove(); // critical fix

          errors.push(...checkHeadingContext(bodyClone));

          // ---------------------------
          // SECTION CONTEXTS
          // ---------------------------
          $("section").each((i, el) => {
            const sectionErrors = checkHeadingContext($(el));
            if (sectionErrors.length > 0) {
              sectionErrors.forEach(err => {
                errors.push(`Section ${i + 1}: ${err}`);
              });
            }
          });

          return errors;
        }

        // ========================
        //  PROCESS ALL HTML FILES
        // ========================
        const files = fs.readdirSync(distPath, { recursive: true });

        for (const f of files) {
          if (typeof f === "string" && f.endsWith(".html")) {
            const filepath = path.join(distPath, f);
            const errors = analyzeHTML(filepath);

            if (errors.length) {
              report.push(`\n### ${f}\n${errors.join("\n")}`);
            }
          }
        }

        // ========================
        //  GENERATE REPORT
        // ========================
        const reportPath = path.join(distPath, "seo-report.md");

        if (report.length) {
          fs.writeFileSync(reportPath, `# SEO Report\n${report.join("\n")}\n`);
          console.log(`📄 SEO Report generated at: ${reportPath}`);
        } else {
          console.log("✓ No SEO issues found.");
        }
      },
    },
  };
}
