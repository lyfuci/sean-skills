---
name: open-folder
description: 在系统文件管理器里打开一个路径（WSL/Windows 用资源管理器，macOS 用 Finder，Linux 用桌面的文件管理器）。用户说"打开这个目录 / 打开文件夹 / 在资源管理器里打开 / 打开 xxx 所在位置 / open folder"，或给出一个路径要求打开时使用。支持常用位置别名：桌面/desktop、下载/downloads、文档/documents、图片/pictures、视频/videos、音乐/music、用户目录/userprofile，例如「打开桌面/报表.xlsx」。在 WSL 里这些别名指 Windows 用户自己的文件夹。给的是文件时，会打开它所在的目录并选中它。
---

# open-folder

把一个路径交给系统文件管理器打开；是文件就打开所在目录并选中它。

## 怎么调用

脚本位于**本 `SKILL.md` 所在目录**的 `../../bin/open-folder`。根据客户端提供的 Skill 文件位置，把下面的占位符替换为该目录的绝对路径：

```bash
bash "<Skill目录>/../../bin/open-folder" "<路径>"
```

- **不要先切换工作目录**：相对路径和无参数调用应继续使用用户当前的工作目录。不要依赖某台机器的安装路径或 PATH。
- Claude Code 插件仍提供 `open-folder "<路径>"` 这个 PATH 调用方式；Pi package 不会自动把 `bin/` 加入 PATH，优先使用上面的显式脚本路径。
- **路径原样传，外面加双引号。** 不要自己先转换 Windows/WSL 写法，也不要自己把「桌面」展开成具体路径 —— 脚本会识别，并且知道桌面有没有被 OneDrive 重定向。
- Claude Code 的入口为 `/sean-tools:open-folder`，Pi 的入口为 `/skill:open-folder`；命令后面的内容就是路径。什么都没写就打开当前工作目录（不带参数调用）。
- 用户说「打开刚才那个文件 / 这个项目」时，用对话里最近提到的那个路径。
- 拿不准会打开什么时，先跑 `bash "<Skill目录>/../../bin/open-folder" --print "<路径>"`：它只打印要执行的命令（第一行是程序名），不弹窗口。

## 能认的写法

| 写法 | 例子 |
|---|---|
| 常用位置别名，可单独用，也可接子路径 | `桌面`、`桌面/报表.xlsx`、`下载\安装包`、`Desktop/x`、`documents` |
| 本机路径 | `/home/x`、`~/x`、`./x`、`/mnt/c/x` |
| Windows 路径（仅 WSL 和 Windows） | `C:\x`、`C:/x`、`C:`、`\\wsl.localhost\<发行版>\x`、`\\wsl$\<发行版>\x` |
| 其他 | `file://` 链接、外面带引号的路径 |

别名：桌面/desktop、下载/downloads、文档/documents、图片/pictures、视频/videos、音乐/music、用户目录/userprofile。英文不区分大小写。**如果当前目录下真的有一个叫「桌面」的文件或目录，以本地路径为准。**

## 行为

| 情况 | 结果 |
|---|---|
| 目录 | 直接打开 |
| 文件 | 打开所在目录并选中这个文件 |
| 不存在的路径 | 打开最近的、存在的上级目录，stderr 里有一句说明；若那个目录里有名字相近的条目，还会列出最多 3 个候选（`similar names in ...`）—— **把说明和候选转告用户，问要不要打开其中一个；不要自己猜着打开** |
| WSL 里别的发行版的 `\\wsl$\...`、网络共享、没挂载的盘符 | 本机检查不了，原样交给资源管理器 |

## 各平台差异

- **WSL / Windows**：`explorer.exe`。别名向 Windows 查询真实位置（含 OneDrive 重定向），结果缓存在 `~/.cache/open-folder/`；换了位置就跑 `open-folder --refresh 桌面`。
- **macOS**：`open`，文件用 `open -R` 在 Finder 里选中。
- **Linux**：目录用 `xdg-open`；选中文件优先走 `org.freedesktop.FileManager1.ShowItems`，不行就用 nautilus/dolphin 的 `--select`，再不行只打开所在目录。别名读 `xdg-user-dir`。

## 注意

- 使用 Bash 4 或更新版本（脚本使用大小写转换）；macOS 自带 Bash 3 不满足此条件，请使用已有的兼容 Bash，不自动安装。
- `--print` 不启动 GUI，但常用位置别名可能查询系统位置并更新位置缓存；只预览已存在的普通路径则不需要该查询。
- `explorer.exe` 打开成功时也返回退出码 1，脚本已经忽略它；**不要把没有输出当成失败**。
- 窗口开在用户的桌面上，终端里看不到。调用后告诉用户打开的是哪个目录就行。
