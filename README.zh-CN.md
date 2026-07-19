# ApprenticeOS

> 展示一次，纠正一次，部署到所有地方。

ApprenticeOS 是一个面向虚构“食品援助调度员”的评测驱动修复闭环。它把专家的一次
纠正保存为永久回归测试，执行最小规则修复，重新运行完整测试，并在全部通过前阻止部署。

## 核心演示

1. 五个虚构专家案例用于展示正确行为。
2. policy v1 真实通过 29 个基线评测。
3. 新请求中的 “cannot eat peanuts” 暴露规则缺口。
4. 专家纠正结果并生成第 30 条回归测试。
5. v1 的真实评测结果变为 29/30。
6. 最小 patch 生成 policy v2。
7. 全量评测真实变为 30/30。
8. 同一请求重新分析后被正确转人工，并展示原文证据。
9. 只有此时才允许生成 Agent Pack ZIP。

## 三种模式

- **Deterministic Demo Mode**：没有 API Key 时自动启用。所有策略、评测、状态、
  修复验证、部署门禁和 ZIP 生成均真实运行，只有语言理解部分使用稳定的本地规则。
- **OpenAI Mode**：同时存在 `OPENAI_API_KEY` 与 `OPENAI_MODEL` 时由服务端调用
  Responses API。结构化结果经过 Zod 验证，本地策略仍是安全与部署的最终标准。
- **Local Codex Repair Mode**：项目提供受限 Skill、Repair Goal 和完整 Repair Pack。
  默认只如实显示“Repair Pack 已生成”；没有真实执行证据时绝不声称 Codex 已完成修复。

## 安全边界

- 所有示例均为虚构数据。
- 系统只做信息整理与任务分流，不进行医疗诊断。
- 高风险和不确定情况必须转人工。
- API Key 不会发送到浏览器。
- 任何模型输出都必须通过 Zod 验证。
- 只要有一条评测失败，就不能部署。

## 本地运行

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。无需 API Key 即可完成全部演示流程。

## 完整验证

```bash
npm run verify
```

该命令依次运行 TypeScript 检查、ESLint、全部单元/集成测试和生产构建。

更多架构、接口、局限与部署说明请参阅英文 [README.md](./README.md)。
