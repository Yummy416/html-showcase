# Install HTML Showcase

[English](#english) · [中文安装指南](#中文安装指南) · [README](README.md) · [全部选项 / All targets](tools/targets.json)

## English

### Choose one method

The same [skill directory](skills/html-showcase/) works across hosts. To generate a presentation, the agent or a local user needs Python 3.9+ and permission to run the bundled script. No additional Python packages are required. Playback needs a modern browser with JavaScript.

1. **ZIP.** Download the [skill ZIP](docs/media/html-showcase.zip) and extract it. Copy the entire `html-showcase` folder to the project path in the table below. Check that `SKILL.md` sits directly inside it. Back up any existing copy before changing it.
2. **Project installer.** Download the full repository. In its root, run the commands below with an existing destination project. Choose one or more IDs from `--list`. The installer works offline, merges identical destinations and stops if a destination exists. It does not change your global settings.
3. **External skills CLI.** If you already use the [Vercel skills CLI](https://github.com/vercel-labs/skills), open your destination project and run `npx skills@1.12.2 add "/path/to/html-showcase" --skill html-showcase --agent claude-code --copy`. Use a local checkout you can access. Review the proposed changes. The CLI can require a network connection.

~~~sh
python3 tools/install.py --list
python3 tools/install.py codex claude-code --project "../My Project" --dry-run
python3 tools/install.py codex claude-code --project "../My Project"
~~~

On Windows, substitute `py -3` for `python3`. Install only one copy per client when it can scan multiple paths. Run `--list` for all 80 options. The [gallery](docs/index.html) shows the same paths under **Get skill**.

### Project paths / 项目路径

| Agent / 智能体 | Installer ID / 安装参数 | Destination under project root / 项目内位置 |
| --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills), Cursor, GitHub Copilot | `codex`, `cursor`, `github-copilot` | `.agents/skills/html-showcase/` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/), [OpenCode](https://opencode.ai/docs/skills/), [Qwen Code](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/) | `gemini-cli`, `opencode`, `qwen-code` | `.agents/skills/html-showcase/` |
| Pi, Windsurf, Cline, Kimi Code CLI | `pi`, `windsurf`, `cline`, `kimi-code-cli` | `.agents/skills/html-showcase/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `claude-code` | `.claude/skills/html-showcase/` |
| [VS Code with Copilot](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference) | `vscode` | `.github/skills/html-showcase/` |
| [WorkBuddy](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Project), CodeBuddy | `workbuddy`, `codebuddy` | `.codebuddy/skills/html-showcase/` |
| Trae, Trae CN | `trae`, `trae-cn` | `.trae/skills/html-showcase/` |
| [Kiro IDE](https://kiro.dev/docs/skills/) | `kiro` | `.kiro/skills/html-showcase/` |

### Verify and use

Open the destination project, review the skill and start a fresh session. Check the client's skill list or ask it to use HTML Showcase to build an interactive three-page talk with a cover. In Codex, try `$html-showcase`. The optional `agents/openai.yaml` provides the Codex display card. Other clients can ignore it.

If the skill is missing, check the project root, nested folders, duplicate names, project trust and your client's support for project skills. Reload the client after changes. If it has no skill loader, share [SKILL.md](skills/html-showcase/SKILL.md) and the [field guide](skills/html-showcase/references/authoring.en.md) with the assistant and request a complete `deck.json`. In the extracted skill directory, build an outline saved next to it with `python3 scripts/build.py ../deck.json -o ../talk.html`. Open the output offline.

### What was tested

- **Discovery.** Codex CLI, Gemini CLI, OpenCode and Pi listed the project skill in isolated workspaces. Pi required project trust. Codex also read the display card.
- **Installation and build.** All 80 installer options across 23 project directories produced the same example output. The [Vercel registry](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) supplied 77 targets, also tested via `skills@1.12.2`. VS Code, WorkBuddy and Kiro IDE have separate project entries. These tests verify paths and builds. Automatic invocation and permissions depend on the client and version.
- **Portability.** Removing the optional Codex card in a test copy left all eight generated examples byte-identical. Run `python3 -m unittest discover -s tests -v` from the repository to repeat the installer and build checks.

### Updates and removal

Stage an update in a temporary project. Compare it with your installed folder and merge any local edits. To uninstall, back up your changes and remove only the installed `html-showcase` directory. This also affects any other client sharing that path.

## 中文安装指南

### 选一种方式安装

制作演示需要 Python 3.9 或更新版本，并允许执行技能里的脚本。无需安装其他 Python 包。播放时只需要支持 JavaScript 的现代浏览器。

1. **手动复制。** 解压[技能包](docs/media/html-showcase.zip)，按上表放好整个 `html-showcase` 文件夹。也可以下载完整仓库，在[体验页](docs/index.html)点「获取技能」选智能体、复制路径。确认文件夹里直接能看到 `SKILL.md`。已有同名技能时先备份。
2. **项目安装器。** 下载完整仓库，在仓库根目录运行下方命令。把项目名换成已有项目的路径，按需保留一个或多个参数。相同路径只装一次，发现同名目录会停止。安装过程可以离线完成，全局设置保持不变。
3. **已有 Vercel 工具的用户。** 在目标项目中运行 `npx skills@1.12.2 add "/path/to/html-showcase" --skill html-showcase --agent claude-code --copy`，路径换成本地仓库地址。先检查它准备写入的目录。这种方式可能需要联网。

~~~sh
python3 tools/install.py --list
python3 tools/install.py codex claude-code --project "../我的项目" --dry-run
python3 tools/install.py codex claude-code --project "../我的项目"
~~~

Windows 可把 `python3` 换成 `py -3`。同一个客户端能读多个目录时，选其中一个即可。更新时先在临时项目试装，比较已有改动再合并。卸载前备份自己改过的文件，只移除这次放入的 `html-showcase` 文件夹。共用同一路径的工具也会一起停用。

### 确认识别

检查技能内容，在目标项目里新开对话，查看技能列表，或试着说「用 HTML Showcase 做一份包含封面的三页互动课」。Codex 也可以用 `$html-showcase` 点名调用。找不到时检查项目根目录、是否多套了一层同名文件夹、是否重复安装、项目受信任状态及客户端版本，必要时重启客户端。

不支持自动加载的助手可以阅读 [SKILL.md](skills/html-showcase/SKILL.md) 和[中文编排指南](skills/html-showcase/references/authoring.md)，先写出完整的 `deck.json`。把它放在解压出来的 `html-showcase` 文件夹旁边，进入该文件夹运行 `python3 scripts/build.py ../deck.json -o ../talk.html`，再断网打开成品。

### 实测范围

- **客户端识别。** Codex CLI、Gemini CLI、OpenCode、Pi 均在隔离项目中列出了技能。Pi 需要信任项目。Codex 还读取了专属显示卡片。
- **安装与生成。** 80 个选项对应 23 种项目路径，逐项安装后都能生成相同的示例。其中 77 个另用 Vercel 的 `skills@1.12.2` 验证安装和生成。VS Code、WorkBuddy 和 Kiro IDE 单独提供项目路径。其余客户端能否自动调用，仍取决于具体版本和授权。
- **独立运行。** 从测试副本移除 Codex 的 `agents/openai.yaml` 后，8 个中英文示例的输出逐字节一致。可在仓库根目录运行 `python3 -m unittest discover -s tests -v` 复测安装和生成。
