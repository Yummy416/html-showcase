# HTML Showcase

[English](README.md) · 简体中文　|　[45 秒宣传片](docs/media/showcase.mp4) · [安装指南](INSTALL.md#中文安装指南) · [技能安装包](docs/media/html-showcase.zip) · [案例源文件](examples/)

**把一份提纲做成一个能互动的 HTML 文件。** 你可以在研究汇报里切换实验条件，在产品发布时逐步回放操作，也可以让学生点开月相图看细节。把文件带到现场，断网也能讲。

HTML Showcase 遵循 [Agent Skills 通用规范](https://agentskills.io/specification)。Codex、Claude Code、Cursor、Gemini CLI 等工具共用一份技能包，也能在本地直接用 Python 生成演示。

[![HTML Showcase 体验页，深蓝色背景上悬浮四层玻璃演示页，下方可切换四个案例](media/gallery-zh.webp)](docs/media/showcase.mp4)

## 先体验一次

1. 下载完整项目，用浏览器打开 [docs/index.html](docs/index.html)。如果在代码托管网站上看到的是源码，请先下载文件。
2. 选「模型怎么选」，点击「开始体验」，然后点「比较代价」。
3. 从「漏检昂贵」切换到「复核昂贵」，再点「回放」。两个模型的准确率都是 90%，为什么该选的模型变了？

[docs/decks](docs/decks/) 里的演示都能独立打开。给同事发一场报告，只需要发对应的 HTML 文件。分享整个体验页时，请保留完整的 `docs/` 文件夹。

| 演示 | 可以试什么 | 页数 | 可编辑提纲 |
| --- | --- | ---: | --- |
| [技能介绍](docs/decks/showcase-zh.html) | 逐步看制作过程，点开图解查看细节 | 5 | [JSON](examples/showcase/zh.json) |
| [AI 研究 · 模型怎么选](docs/decks/signal-zh.html) | 切换成本假设，比较两种错误的代价，数据为模拟值 | 5 | [JSON](examples/signal/zh.json) |
| [产品发布 · Side B](docs/decks/side-b-zh.html) | 跟着吉他手和鼓手，体验虚构音乐应用的练习流程 | 4 | [JSON](examples/side-b/zh.json) |
| [科学课堂 · 月球观察室](docs/decks/moon-zh.html) | 从月牙看到满月，再用一盏灯和一颗球做实验 | 4 | [JSON](examples/moon/zh.json) |

[![切换月相并放大满月的操作片段](media/preview.gif)](docs/media/showcase.mp4)

*上图节选自双语宣传片。体验页和四份演示都有中英文版本。*

## 安装到你的智能体

下载完整项目后打开[体验页](docs/index.html)，点「获取技能」，选择智能体并复制路径。解压[技能安装包](docs/media/html-showcase.zip)，把整个 `html-showcase` 文件夹放到所选项目的对应路径。

也可以在仓库根目录运行以下命令。把 `../my-project` 换成已有项目的路径。

~~~sh
python3 tools/install.py --list
python3 tools/install.py claude-code --project ../my-project
~~~

使用其他工具时，把 `claude-code` 换成 `codex`、`cursor`、`gemini-cli`、`opencode` 或 `workbuddy` 等名称。安装器会保留已有的同名技能。[安装指南与实测范围](INSTALL.md#中文安装指南) · [全部 80 个安装选项](tools/targets.json)

在该项目里新开对话，试试下面这句话。

> 用 HTML Showcase 把我的实验笔记做成一份五分钟的互动汇报，听众是大一学生。先让大家在两种解释中选一种，再逐步展示证据。保留原始数字，最后交付一个离线 HTML 文件。

Codex 还可以直接用 `$html-showcase` 调用。无法执行脚本的助手可以先根据[中文编排指南](skills/html-showcase/references/authoring.md)给出 `deck.json`，再在本地生成演示。`lang` 设为 `zh` 或 `en` 可切换按钮、菜单等界面语言。正文沿用提纲的语言。

## 不用智能体，直接生成和修改

制作演示需要 Python 3.9 或更新版本，只用标准库。播放时用支持 JavaScript 的现代浏览器即可。在项目根目录运行以下命令。

~~~sh
python3 skills/html-showcase/scripts/build.py examples/moon/zh.json -o out/moon.html
python3 skills/html-showcase/scripts/build.py --unpack out/moon.html -o out/edit
# 修改 out/edit/deck.json 后，换一个文件名重新生成。
python3 skills/html-showcase/scripts/build.py out/edit/deck.json -o out/revised.html
~~~

`--unpack` 可以从本工具生成的 HTML 取回提纲和自备图片。解包时请指定一个还不存在的文件夹。手工修改过的页面样式或脚本，需要另行保留。

也可以把下面的最小示例保存为 `deck.json`，替换命令里的 `examples/moon/zh.json`，生成一份有封面和互动步骤的演示。

~~~json
{
  "lang": "zh",
  "title": "一次排练",
  "summary": "只有十分钟，可以练好什么？",
  "pages": [
    {
      "title": "选一个步骤",
      "flow": [
        {"label": "听一遍", "text": "标出最容易抢拍的那一小节。"},
        {"label": "反复练", "text": "放慢速度，连续弹三遍。"},
        {"label": "回到整段", "text": "恢复原速，把整个乐句连起来弹一遍。"}
      ]
    }
  ]
}
~~~

每页选一种主要版式，可以用要点、流程、图解、情景回放、人物、指标或表格。图片放在提纲旁边或它的子目录中。用 `python3 skills/html-showcase/scripts/build.py --icons` 查看内置图标。完整字段见[编排指南](skills/html-showcase/references/authoring.md)和[案例源文件](examples/)。

| 制作流程 | 研究汇报 |
| --- | --- |
| ![选择演示编排步骤](media/outline.webp) | ![比较模型质检成本](media/research.webp) |
| **产品发布** | **科学课堂** |
| ![Side B 概念产品封面](media/product.webp) | ![上弦月图解](media/classroom.webp) |

## 现场讲解和分享

- **← / →** 翻页，**N** 打开提纲，**F** 切换全屏，**Esc** 退出弹窗或全屏。手机上可以横滑翻页，也可以打开菜单跳转。
- HTML 里会包含提纲、讲解备注、来源链接和图片。分享前请检查所有材料。只有点击外部参考链接时才需要联网。
- 大图会增加文件体积。建议先压缩图片，再用电脑和手机检查长标题、图表和正文。

## 维护体验页

~~~sh
python3 tools/build.py
python3 tools/package.py
python3 -m unittest discover -s tests -v
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
~~~

打开[本机体验页](http://127.0.0.1:8000/)。前两条命令会重新生成智能体选择列表、演示和技能安装包，截图和视频需要单独更新。可选的浏览器测试需要 Node.js、Playwright 和 Chrome。直接打开文件时运行 `node tests/browser.cjs`，启动网页服务后运行 `node tests/browser.cjs http://127.0.0.1:8000/index.html`。

整个网站都在 [docs/](docs/) 里，可以部署到 GitHub Pages 等静态网站服务。页面不需要后端服务，没有统计脚本，也不依赖外部字体。

## 许可和致谢

项目采用 [MIT 许可](LICENSE)。生成的 HTML 保留 Lucide 和 Feather 图标的许可声明，详见[第三方说明](THIRD_PARTY_NOTICES.md)。月相课堂使用原创示意图，知识来源见 [NASA 月相介绍](https://science.nasa.gov/moon/moon-phases/)。
