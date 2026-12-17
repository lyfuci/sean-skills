// Zero-dependency Pi extension: injects the sean-craft skill router into the
// system prompt so installed skills route reliably without manual AGENTS.md edits.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROUTER_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../plugins/sean-craft/rules/sean-craft-router.md",
);
const SECTION_KEY = "sean_craft_router";

export function stripFrontmatter(markdown) {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return normalized.trim();
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) return normalized.trim();
  return normalized.slice(end + 5).trim();
}

export function loadRouterText(routerPath = ROUTER_PATH) {
  return stripFrontmatter(readFileSync(routerPath, "utf8"));
}

/** Factory registration is inert: no filesystem reads, timers, or network calls. */
export default function seanCraftRouterExtension(pi) {
  let cached;
  pi.on("before_agent_start", (event) => {
    const sections = event?.systemPromptOptions?.sections;
    if (!sections || typeof sections !== "object") return;
    if (cached === undefined) {
      try {
        cached = loadRouterText();
      } catch {
        cached = "";
      }
    }
    if (cached) {
      sections[SECTION_KEY] = `<sean-craft-router>\n${cached}\n</sean-craft-router>`;
    } else {
      delete sections[SECTION_KEY];
    }
  });
}
