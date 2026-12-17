---
name: agent-harness
description: 把项目改造成 AI Agent 容易理解、驱动与自动验证的形态，或为项目生成与维护本地实跑验证技能（Launch/Doctor/Drive/Evidence/Cleanup 与 features/ 功能地图）。用户说"让项目对 agent 更友好 / 搭建验证闭环 / 建验证技能 / 维护验证脚本 / 加 doctor 自检 / 让 AI 能自己测 / agent harness / verify skill / feature map / control skill"时使用。Make a repository agent-friendly (deterministic CLI, isolated runs, doctor checks, low reader load) or create and maintain a project-local scripted verification skill with a user-POV feature map.
---

# agent-harness

让任何冷启动的 AI Agent 都能**自己启动、自己体检、自己像用户一样驱动、自己留下可核查证据、自己安全清理**，而不是靠人肉贴日志或猜代码。

按需求选择 **模式 A（项目 Agent 友好化改造）**、**模式 B（生成/维护项目验证技能）**，或先 A 后 B 串联执行。

## 模式 A：把项目改造成 Agent 友好形态（Make the repo agent-friendly）

改造项目本身，减少 Agent 每次介入时的探索成本与出错率：

1. **确定性、可机器驱动的入口**
   - 核心流程提供非交互 CLI / 子命令或标准 HTTP/IPC 入口，具备明确退出码与机器可读输出（JSON 或稳定字段行），不把关键能力藏在必须点鼠标或人工确认的交互循环里。
   - 会改写状态、发外部请求或弹窗的命令提供 `--dry-run` / `--print` 预览；必须实测确认 dry-run 真的没有隐藏副作用（不偷偷联网、写文件或弹窗口）。
2. **可隔离的运行实例**
   - 通过参数或环境变量支持独立端口、数据目录、缓存目录与配置文件，并能从**空数据目录**一键冷启动到可用状态（含迁移与最小种子数据）。
   - 严禁依赖污染用户的真实默认配置、默认数据库或主会话；若实在无法双开，必须在文档与校验里显式拒绝并发驱动。
3. **一键体检与单一验证命令**
   - 提供只读的 `doctor` 检查（进程是否存活、版本/构建是否匹配、端口归属、依赖与鉴权是否就绪），异常时先跑体检再排查。
   - 把构建、单测、集成验证收敛到仓库里可复跑的单一入口（如 `Makefile` / `package.json` scripts / `scripts/verify.*`），不靠 Agent 翻散落文档拼参数。
4. **低认知负载与单一事实源**
   - 删除已废弃的并行旧实现与死脚本，避免多个长得像的入口误导冷启动 Agent。
   - 在仓库根的简短说明里列出：架构入口文件、一键验证命令、隔离启动方式与禁止触碰的边界。

## 模式 B：生成并维护项目级实跑验证技能（`<skills>/verify-<app>/`）

`<skills>` 为当前客户端的项目技能目录（Pi 用 `.pi/skills/`，Claude Code 用 `.claude/skills/`，Antigravity/Codex/通用用 `.agents/skills/`，Cursor 用 `.cursor/skills/`；若仓库已有其中之一则沿用）。文档面向**从未见过这个项目的下一个冷启动 Agent**。

### 1. 先访谈代码库，只问观察不到的事

从源码与构建脚本确认五项：
- **Surface**：用户真正接触的界面（Web UI / CLI / TUI / 桌面端 / API / App / 库）；多表面时先选主表面。
- **Run**：本地启动命令、端口、环境变量、种子数据、鉴权。若当前基线根本起不来，先修基线或精确报错，不对着坏基线写假步骤。
- **Drive**：程序化驱动手段——优先复用仓库已有测试框架，再选 CDP/浏览器、tmux/PTY、或 HTTP 请求；优先用稳定句柄（ARIA label、data 属性、CLI flag、固定提示词、路由），绝不依赖屏幕坐标或 Tab 顺序。
- **Observe**：能捕获哪些客观产物（截图、终端记录、响应体、日志、退出码、文件/数据库状态）。
- **Isolate**：能否与用户实例并行隔离；不能则在技能里硬性声明拒绝双驱。

### 2. 生成 `<skills>/verify-<app>/SKILL.md`

带标准 YAML frontmatter（`name: verify-<app>` 与含应用名、表面、触发条件的 `description`），不留占位符，必须包含六节：

- **Launch**：从空数据目录启动到**真正可用**（不只是端口监听）的精确命令、就绪判据与关闭步骤；短生命周期 CLI/TUI 说明单次构建 + 每次独立 PTY/tmux 会话。
- **Doctor**：一条只读体检命令，回答「这个实例值得继续驱动吗」。
- **Drive**：基于真实句柄/命令的驱动配方。
- **Evidence**：产物保存路径与取证标准——走真实用户路径（不调内部 setter 或测试后门），同时记录动作与可见结果/持久化副作用；只允许在既有生产外部边界使用 mock。
- **Cleanup**：只清理本次运行拉起的进程和临时状态（按记录的 PID/会话名清理，严禁按进程名全杀）；**清理后证据必须完好留存**。
- **Helpers**：随技能附带的辅助脚本必须有可执行权限，并在正文写出直接调用命令。

### 3. 建立并维护 `features/` 用户视角功能地图

创建 `<skills>/verify-<app>/features/README.md` 与 3–5 个核心用户功能文件，每个文件固定四节：
`Sub-features` / `How to get to it (user POV)` / `Driving it with <harness>` / `Gotchas`。
若种子数据或前置条件缺失导致路径走不通，如实记录失败与原因进 `Gotchas`，**严禁为了跑绿而削弱验证路径**。

### 4. 交付前必须端到端自证（没跑通只是草稿）

亲手按新生成的技能完整跑一遍：`Launch → Doctor → 真实驱动至少 1 个地图功能 → 收集 Evidence → Cleanup → 核验 Cleanup 后 Evidence 仍在原路径`。任何一步失败必须先修并清理残留再重跑。若只能在替身环境（如容器代替真机）验证，必须逐条列出替身与真实目标的差异，标注为未在真实目标验证。

### 5. 后续维护循环（检查漂移）

功能地图随代码迭代会迅速腐化。定期维护时：
- **只改验证技能目录**，维护过程中不顺手改产品代码；
- 对照最新源码并实跑每个功能，每次异常后重跑 `Doctor`；
- 明确分流三类发现：**文档漂移**（直接修地图）、**Harness 缺口**（修驱动脚本并重跑自证）、**真实产品回归**（原样报告用户，绝不在地图里粉饰）。
