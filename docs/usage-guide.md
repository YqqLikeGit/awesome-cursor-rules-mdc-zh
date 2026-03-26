# 使用指南

在开始之前，请先按 [安装指南](installation.md) 完成规则安装。

## 基本工作方式

每个 `.mdc` 文件都包含：

- `description`：规则说明
- `globs`：规则生效的文件匹配范围
- Markdown 正文：详细规范内容

Cursor 会根据当前文件类型自动匹配相应规则，并据此调整 AI 生成与修改建议。

## 常见规则组合

### React + TypeScript

```bash
mkdir -p .cursor/rules
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/react.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/typescript.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/tailwind.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/vite.mdc .cursor/rules/
```

### Python Web

```bash
mkdir -p .cursor/rules
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/python.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/fastapi.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/postgresql.mdc .cursor/rules/
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/docker.mdc .cursor/rules/
```

### 全栈项目

```bash
mkdir -p .cursor/rules
cp /path/to/awesome-cursor-rules-mdc-zh/rules-mdc/{react,python,fastapi,postgresql,docker,git}.mdc .cursor/rules/
```

完整清单请查看 [规则目录](rules-catalog.md)。

## 团队使用建议

1. 将项目需要的规则放在 `.cursor/rules/`。
2. 把 `.cursor/rules/` 纳入版本控制。
3. 在项目 README 中写明当前团队启用了哪些规则。
4. 新增或删除规则时同步更新团队说明。

## 选择规则的建议

- 优先安装当前项目真实使用的技术栈规则。
- 避免一次性安装过多相近规则，减少提示重叠。
- 通用规则适合做基础约束，技术栈规则适合补充细节。

## 调整与排查

### 想自定义匹配范围

可以直接编辑规则文件中的 `globs` 字段，例如：

```yaml
---
description: React 最佳实践的综合指南
globs: "*.js,*.jsx,*.ts,*.tsx,*.mjs"
---
```

### AI 没有按预期应用规则

1. 检查当前文件扩展名是否命中对应 `globs`。
2. 检查是否存在更具体的项目级规则覆盖了全局规则。
3. 删除不需要的重复规则后重试。

### 需要查看某条规则内容

直接打开 `rules-mdc/` 中对应文件，或先从 [规则目录](rules-catalog.md) 查找文件名与描述。
