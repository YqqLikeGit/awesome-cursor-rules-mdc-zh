# 贡献指南

感谢你关注 Awesome Cursor Rules MDC 中文版。欢迎提交翻译修正、缺失规则补充、文档优化和工具链改进。

## 贡献流程

1. Fork 本仓库。
2. 创建分支：`git checkout -b feature/your-change`
3. 完成修改。
4. 运行本地校验。
5. 提交 Pull Request。

## 本地开发

```bash
git clone https://github.com/TideTree/awesome-cursor-rules-mdc-zh.git
cd awesome-cursor-rules-mdc-zh
npm ci
npm run validate
npm run catalog
```

如果你修改了规则文件，请确认生成后的 `docs/rules-catalog.md` 一并更新。

## 翻译与内容要求

- 保持 YAML 前置元数据和 Markdown 主体结构完整。
- `description` 使用准确自然的中文。
- `globs` 保持为可匹配文件的规则字符串。
- 保留代码块和技术术语的准确性。
- 对于明显缺失源文件的规则，保持占位说明一致。

## 提交前检查

请确保：

- 已运行 `npm run validate`
- 如有规则变更，已运行 `npm run catalog`
- 文档中的路径、仓库链接和命令与仓库现状一致
- 没有引入无效链接或占位符文本

## 提交信息建议

- `feat: 添加 XXX 规则的中文翻译`
- `fix: 修正 XXX 文档中的错误说明`
- `docs: 更新安装与使用指南`
- `chore: 收敛验证脚本与工作流`

## 反馈渠道

- 问题反馈：<https://github.com/TideTree/awesome-cursor-rules-mdc-zh/issues>
- 改进建议：直接提交 Issue 或 Pull Request

感谢你的贡献。
