# 蛋淑芬

蛋淑芬是面向大学生的数学分析学习助手。它提供课程与证明、互动动画、思维导图、基础与竞赛练习、错题与变式、记忆卡，以及结合 PDF 讲义与知识库的 AI 答疑。

## 试用桌面版

使用同批提交的 `ShuFenDan-Setup-x64.exe`。在 Windows x64 上运行安装程序，可以自选安装目录。安装完成后，双击桌面的「蛋淑芬」快捷方式。桌面窗口使用 Microsoft WebView2，安装器会在缺少该组件时尝试联网安装。

点击窗口右上角的「×」可将蛋淑芬收起到任务栏右下角的系统托盘。点击托盘图标或再次双击桌面快捷方式，可恢复原来的窗口。右键菜单提供新对话、最近使用、快速进入和退出。后台有任务时，可从菜单查看进度。

1. 进入「课程」，打开一节课程并试玩互动演示。
2. 到「练习」完成一道题。答错后，可以从错题复习跳到方法卡、例题和同类变式。
3. 到「蛋淑芬 → 读讲义」导入 PDF，查看原页并引用可选文字。
4. 要试用 AI，在「蛋淑芬」右上角打开「模型设置 → 快速接入」，填写服务地址、模型 ID 和服务商要求的 API Key，连接后在问答中选择模式。

## 从源码运行

### 课程与练习

安装 Node.js 24 或更高版本，在源码根目录运行以下命令。

```powershell
node server.mjs
```

在浏览器打开应用首页。此方式可检查课程、动画、导图、题库、学习计时与角色互动。[本机首页](http://127.0.0.1:4173/#home)

### 完整问答和知识库

在 Windows x64 上解压同版本的 `ShuFenDan-Windows-x64-MinerU.zip`，将其中的 `.local-runtime` 复制到源码根目录，再双击 `启动淑芬旦AI.cmd`。该目录提供 Node.js、DeepTutor 运行包、Ollama、BGE-M3、MinerU 及其离线模型。对话模型可在界面接入。安装版也提供相同的运行依赖。

### 重新构建 Windows 包

在 Windows x64 上准备好上一步的 `.local-runtime` 和 PowerShell。构建桌面安装包会使用 Windows .NET Framework C# 编译器和微软 WebView2 SDK。首次准备 SDK 时需要网络。

```powershell
./build-windows.ps1 -Output "../ShuFenDan-Windows-x64-MinerU-rebuilt.zip"
./build-desktop.ps1 -Portable "../ShuFenDan-Windows-x64-MinerU-rebuilt.zip" -Output "../ShuFenDan-Setup-x64-rebuilt.exe"
```

`android/` 包含另一个平台的封装源码，参赛演示使用 Windows 桌面版。

## 源码目录

| 路径 | 用途 |
| --- | --- |
| `dist/` | 可直接编辑的 HTML、CSS、JavaScript，包含课程、题库、动画、练习、角色和工作区界面 |
| `server.mjs`、`tutor-*.mjs` | 本机服务、DeepTutor 集成、模型与学习设置的默认配置 |
| `packaging/`、`build-*.ps1` | Windows 桌面窗口、安装器、离线文档解析启动器及打包脚本 |
| `android/` | Android 封装源码与构建脚本 |

DeepTutor 是 AI 工作区的上游依赖，使用 v1.7.5。已打包的 Windows x64 运行标识为 `1.7.5-a3bbcc70b-x64`，对应的上游提交由运行包的 `BUILD_COMMIT` 记录为 `a3bbcc70b34bd19d603fd1c702cc40c5936105a7`。第三方运行组件随可运行包提供。PDF.js 的许可证随 `dist/vendor/pdfjs/` 保留。[DeepTutor v1.7.5 发行页](https://github.com/HKUDS/DeepTutor/releases/tag/v1.7.5)

## AI 使用说明

项目开发中使用 Codex 协助编写代码、调试和测试。蛋淑芬提供解题、主动提问、测验和研究流程。PDF 原页由 PDF.js 渲染，MinerU 用于本地文档解析，BGE-M3 用于知识库检索。AI 答疑可引用讲义和课程资料，模型回复仍需结合定义、定理和证明步骤核对。
