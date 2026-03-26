# 安装指南

本文档是本仓库唯一的安装与更新说明来源。

仓库地址：`https://github.com/TideTree/awesome-cursor-rules-mdc-zh.git`

## 环境要求

- Cursor 最新版本
- Git（可选，用于克隆仓库）
- 支持复制文件的终端环境

## 安装全部规则

```bash
git clone https://github.com/TideTree/awesome-cursor-rules-mdc-zh.git
cd awesome-cursor-rules-mdc-zh
mkdir -p ~/.cursor/rules
cp -r rules-mdc/* ~/.cursor/rules/
```

完成后重启 Cursor。

## 按需安装规则

### 前端

```bash
mkdir -p ~/.cursor/rules
cp rules-mdc/react.mdc ~/.cursor/rules/
cp rules-mdc/typescript.mdc ~/.cursor/rules/
cp rules-mdc/tailwind.mdc ~/.cursor/rules/
cp rules-mdc/vite.mdc ~/.cursor/rules/
```

### Python 后端

```bash
mkdir -p ~/.cursor/rules
cp rules-mdc/python.mdc ~/.cursor/rules/
cp rules-mdc/fastapi.mdc ~/.cursor/rules/
cp rules-mdc/postgresql.mdc ~/.cursor/rules/
cp rules-mdc/docker.mdc ~/.cursor/rules/
```

### 全栈

```bash
mkdir -p ~/.cursor/rules
cp rules-mdc/{react,python,fastapi,postgresql,docker,git}.mdc ~/.cursor/rules/
```

完整规则清单请查看 [规则目录](rules-catalog.md)。

## 项目级安装

适合团队共享统一规则：

```bash
mkdir -p .cursor/rules
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/react.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/typescript.mdc .cursor/rules/
```

将 `.cursor/rules/` 提交到仓库后，团队成员拉取代码即可获得相同规则。

## 验证安装

```bash
ls ~/.cursor/rules/
```

也可以新建一个与规则匹配的文件类型，观察 Cursor 是否开始应用相应规则。

## 更新规则

```bash
cd awesome-cursor-rules-mdc-zh
git pull --ff-only
cp -r rules-mdc/* ~/.cursor/rules/
```

## 常见问题

### 规则没有生效

1. 确认规则文件已复制到正确目录。
2. 确认文件类型能匹配对应规则的 `globs`。
3. 重启 Cursor。

### 中文显示异常

1. 确认文件编码为 UTF-8。
2. 更新 Cursor 到最新版本。

### 多条规则看起来冲突

1. 检查是否同时安装了多份相近规则。
2. 优先保留当前项目真正需要的规则。
3. 项目级规则优先于全局规则。

## 平台说明

### Windows PowerShell

```powershell
New-Item -ItemType Directory -Path "$env:USERPROFILE\.cursor\rules" -Force
Copy-Item -Path "rules-mdc\*" -Destination "$env:USERPROFILE\.cursor\rules\" -Recurse
```

### macOS / Linux

```bash
mkdir -p ~/.cursor/rules
cp -r rules-mdc/* ~/.cursor/rules/
```

如遇到安装问题，请到 [Issues](https://github.com/TideTree/awesome-cursor-rules-mdc-zh/issues) 反馈。
