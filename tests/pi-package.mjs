// Run on Linux/WSL with Node.js and Pi installed. No model calls or GUI windows.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

assert.ok(
  process.env.PI_SDK_ENTRY,
  "Set PI_SDK_ENTRY to the installed Pi dist/index.js",
);
const sdkEntry = resolve(process.env.PI_SDK_ENTRY);
const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const piBin = process.env.PI_BIN || "pi";
const root = mkdtempSync(join(tmpdir(), "sean-skills-pi-test-"));
const cwd = join(root, "workspace");
const packageDir = join(root, "portable package");
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

const EXPECTED_SKILLS = [
  "adversarial-audit",
  "agent-harness",
  "ai-scientist",
  "craft",
  "distill-and-clean",
  "engineering-rigor",
  "human-sync",
  "open-folder",
  "sharpen-goal",
];

const EXPECTED_PROMPTS = ["ai-scientist"];

try {
  mkdirSync(cwd);
  mkdirSync(packageDir);
  for (const entry of [
    "package.json",
    "pi-extension",
    "pi-prompts",
    "plugins",
    ".claude-plugin",
  ]) {
    cpSync(join(repo, entry), join(packageDir, entry), { recursive: true });
  }
  const pkg = json(join(packageDir, "package.json"));
  const toolsPlugin = json(
    join(packageDir, "plugins/sean-tools/.claude-plugin/plugin.json"),
  );
  const toolsAgy = json(
    join(packageDir, "plugins/sean-tools/.antigravity-plugin/plugin.json"),
  );
  const craftPlugin = json(
    join(packageDir, "plugins/sean-craft/.claude-plugin/plugin.json"),
  );
  const craftAgy = json(
    join(packageDir, "plugins/sean-craft/.antigravity-plugin/plugin.json"),
  );
  const marketplace = json(join(packageDir, ".claude-plugin/marketplace.json"));
  const mpByName = Object.fromEntries(
    marketplace.plugins.map((entry) => [entry.name, entry]),
  );
  assert.equal(pkg.name, "sean-skills");
  assert.equal(pkg.version, marketplace.version);
  assert.equal(toolsPlugin.version, mpByName["sean-tools"].version);
  assert.equal(toolsAgy.version, toolsPlugin.version);
  assert.equal(craftPlugin.version, mpByName["sean-craft"].version);
  assert.equal(craftAgy.version, craftPlugin.version);
  assert.equal(pkg.private, true);
  assert.deepEqual(pkg.pi, {
    extensions: ["./pi-extension/sean-craft-router.mjs"],
    prompts: ["./pi-prompts/*.md"],
    skills: ["./plugins/sean-tools/skills", "./plugins/sean-craft/skills"],
  });
  assert.equal(pkg.scripts, undefined);
  assert.equal(pkg.dependencies, undefined);

  // Verify the single-source router extension and Claude Code SessionStart hook.
  const { default: registerRouter, loadRouterText } = await import(
    pathToFileURL(join(packageDir, "pi-extension/sean-craft-router.mjs")).href
  );
  const expectedRouterBody = loadRouterText(
    join(packageDir, "plugins/sean-craft/rules/sean-craft-router.md"),
  );
  assert.ok(expectedRouterBody.includes("engineering-rigor"));
  assert.ok(expectedRouterBody.includes("ai-scientist"));
  assert.ok(!expectedRouterBody.includes("trigger: always_on"));

  const handlers = new Map();
  registerRouter({ on: (name, fn) => handlers.set(name, fn) });
  assert.ok(handlers.has("before_agent_start"));
  const sections = {};
  handlers.get("before_agent_start")({ systemPromptOptions: { sections } });
  assert.equal(
    sections.sean_craft_router,
    `<sean-craft-router>\n${expectedRouterBody}\n</sean-craft-router>`,
  );

  const hookScript = join(
    packageDir,
    "plugins/sean-craft/hooks-handlers/session-start.sh",
  );
  for (const pureBash of ["0", "1"]) {
    const raw = execFileSync("/bin/bash", [hookScript], {
      cwd,
      encoding: "utf8",
      env: { ...process.env, SEAN_CRAFT_HOOK_PURE_BASH: pureBash },
    });
    const parsed = JSON.parse(raw);
    assert.equal(parsed.hookSpecificOutput.hookEventName, "SessionStart");
    assert.equal(
      parsed.hookSpecificOutput.additionalContext.trim(),
      expectedRouterBody,
      `hook pureBash=${pureBash}`,
    );
  }

  // Isolate client settings, discovered skills, and caches from the user's HOME.
  Object.assign(process.env, {
    HOME: join(root, "home"),
    PI_CODING_AGENT_DIR: join(root, "home/.pi/agent"),
    PI_OFFLINE: "1",
    PI_SKIP_VERSION_CHECK: "1",
    PI_TELEMETRY: "0",
    XDG_CACHE_HOME: join(root, "home/.cache"),
    XDG_CONFIG_HOME: join(root, "home/.config"),
    XDG_DATA_HOME: join(root, "home/.local/share"),
  });
  mkdirSync(process.env.HOME);
  const runPi = (...args) =>
    execFileSync(piBin, args, { cwd, encoding: "utf8" });
  const source = process.env.PI_TEST_SOURCE || packageDir;
  runPi("install", source);
  const { DefaultResourceLoader } = await import(pathToFileURL(sdkEntry).href);
  const loader = new DefaultResourceLoader({
    cwd,
    agentDir: process.env.PI_CODING_AGENT_DIR,
    noExtensions: false,
    noPromptTemplates: false,
    noThemes: true,
    noContextFiles: true,
  });
  await loader.reload();
  const extResult = loader.getExtensions();
  assert.deepEqual(extResult.errors, []);
  assert.equal(extResult.extensions.length, 1);
  assert.ok(
    extResult.extensions[0].resolvedPath.endsWith(
      "pi-extension/sean-craft-router.mjs",
    ),
  );
  const promptResult = loader.getPrompts();
  assert.equal(
    promptResult.diagnostics.length,
    0,
    JSON.stringify(promptResult.diagnostics),
  );
  assert.deepEqual(
    promptResult.prompts.map((prompt) => prompt.name).sort(),
    EXPECTED_PROMPTS,
  );
  const aiScientistPrompt = promptResult.prompts.find(
    (prompt) => prompt.name === "ai-scientist",
  );
  assert.ok(aiScientistPrompt);
  assert.ok(aiScientistPrompt.content.includes("ai-scientist"));
  const { skills, diagnostics } = loader.getSkills();
  assert.equal(diagnostics.length, 0, JSON.stringify(diagnostics));
  assert.deepEqual(
    skills.map((skill) => skill.name).sort(),
    EXPECTED_SKILLS,
  );
  for (const discovered of skills) {
    assert.equal(discovered.disableModelInvocation, false, discovered.name);
  }
  const skill = skills.find((s) => s.name === "open-folder");
  assert.ok(skill);
  const script = resolve(skill.baseDir, "../../bin/open-folder");
  const skillText = readFileSync(skill.filePath, "utf8");
  assert.ok(skillText.includes("/sean-tools:open-folder"));
  assert.ok(skillText.includes("/skill:open-folder"));
  assert.deepEqual(
    readFileSync(script),
    readFileSync(join(repo, "plugins/sean-tools/bin/open-folder")),
  );

  const target = join(cwd, "报告 folder");
  mkdirSync(target);
  writeFileSync(join(target, "report file.txt"), "synthetic fixture\n");
  const env = { ...process.env, PATH: "/usr/bin:/bin" };
  let comparisons = 0;
  for (const platform of ["linux", "macos", "wsl"]) {
    // WSL conversion requires wslpath; the other branches use dry-run only.
    if (platform === "wsl") {
      try {
        execFileSync("wslpath", ["-w", cwd], { env, stdio: "ignore" });
      } catch {
        console.log("SKIP: WSL branch (wslpath unavailable)");
        continue;
      }
    }
    for (const input of [
      [],
      ["./报告 folder"],
      ["./报告 folder/report file.txt"],
    ]) {
      const options = {
        cwd,
        env: { ...env, OPEN_FOLDER_PLATFORM: platform },
        encoding: "utf8",
      };
      const args = ["--print", ...input];
      const expected = execFileSync(
        "/bin/bash",
        [join(repo, "plugins/sean-tools/bin/open-folder"), ...args],
        options,
      );
      const actual = execFileSync("/bin/bash", [script, ...args], options);
      assert.equal(actual, expected, `${platform}: ${JSON.stringify(input)}`);
      assert.ok(actual.trim());
      if (
        platform === "macos" ||
        (platform === "linux" &&
          input.length !== 0 &&
          input[0] === "./报告 folder")
      ) {
        assert.ok(actual.includes(resolve(cwd, input[0] || ".")));
      }
      comparisons++;
    }
  }
  const claudeOutput = execFileSync(
    "/bin/bash",
    ["-c", 'open-folder --print "./报告 folder"'],
    {
      cwd,
      encoding: "utf8",
      env: {
        ...env,
        OPEN_FOLDER_PLATFORM: "linux",
        PATH: `${dirname(script)}:/usr/bin:/bin`,
      },
    },
  );
  assert.equal(claudeOutput, `xdg-open\n${target}\n`);
  runPi("remove", source);
  await loader.reload();
  assert.equal(loader.getSkills().skills.length, 0);
  assert.equal(loader.getPrompts().prompts.length, 0);
  assert.equal(loader.getExtensions().extensions.length, 0);
  console.log(
    `PASS: install, ${EXPECTED_SKILLS.length} skills + ${EXPECTED_PROMPTS.length} prompt + router extension, Claude hook (standard & pure-bash), ${comparisons} dry-run comparisons, Claude PATH invocation, and uninstall.`,
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
