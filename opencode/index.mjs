import { readFile, readdir } from "node:fs/promises";
import { basename, delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const packageDirectory = fileURLToPath(new URL("../", import.meta.url));
const pluginId = "aa89227.skills";

async function loadSkills(roots) {
  const skills = new Map();
  const qualifiedIds = new Map();

  for (const root of roots) {
    const directory = resolve(packageDirectory, root);
    const namespace = basename(dirname(directory));
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;

      const path = join(directory, entry.name, "SKILL.md");
      const markdown = await readFile(path, "utf8");
      const frontmatter = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(markdown);
      if (!frontmatter) throw new Error(`Missing skill frontmatter in ${path}`);

      const data = parse(frontmatter[1]);
      if (typeof data?.description !== "string" || !data.description.trim()) {
        throw new Error(`Missing skill description in ${path}`);
      }
      if (skills.has(entry.name)) throw new Error(`Duplicate bundled skill ID ${entry.name} in ${path}`);

      skills.set(entry.name, {
        id: entry.name,
        name: data.name ?? entry.name,
        description: data.description.trim(),
        path,
        content: markdown.slice(frontmatter[0].length).trim(),
        autoinvoke: data.metadata?.["opencode/autoinvoke"] ?? (data["disable-model-invocation"] !== true),
      });
      qualifiedIds.set(`${namespace}:${entry.name}`, entry.name);
    }
  }

  for (const skill of skills.values()) {
    skill.content = skill.content.replace(/\b[a-z0-9-]+:[a-z0-9-]+\b/g, (id) => qualifiedIds.get(id) ?? id);
  }

  return [...skills.values()];
}

export default {
  id: pluginId,
  async setup(ctx) {
    const manifest = JSON.parse(await readFile(join(packageDirectory, "package.json"), "utf8"));
    const skills = await loadSkills(manifest.pi.skills);
    const reportedConflicts = new Set();

    await ctx.skill.transform((editor) => {
      for (const skill of skills) {
        const existing = editor.get(skill.id);
        if (!existing) {
          editor.add(skill);
        } else if (existing.path !== skill.path && !reportedConflicts.has(skill.id)) {
          console.warn(`[${pluginId}] Keeping existing skill ${skill.id} from ${existing.path}`);
          reportedConflicts.add(skill.id);
        }
      }
    });

    const launcherDirectory = dirname(resolve(packageDirectory, manifest.bin["workflow-review"]));
    await ctx.shell.hook("create.before", (event) => {
      const path = event.env.PATH ?? process.env.PATH;
      const directories = path ? path.split(delimiter) : [];
      if (!directories.includes(launcherDirectory)) {
        event.env.PATH = [...directories, launcherDirectory].join(delimiter);
      }
    });
  },
};
