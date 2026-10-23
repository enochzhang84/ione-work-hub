# V1.6-A3 — AI 智能能力诊断与修复

## 目标
让 AI 助手通过真实工具调用回答时间与应用查询问题，并提供模型接入诊断报告。不重建聊天界面、不动 Dock、不改数据库业务数据、不重导入工具、不动 Pro 系统。

## 一、模型接入诊断（只读检查 + 报告）
核对并写入交付报告：
- 实际服务商与端点：Lovable AI Gateway `/v1/responses`（`src/lib/ai/responses.ts`）
- 实际模型 ID：`openai/gpt-6-astra`（`src/lib/ai/policy.ts` 的 `AI_MODEL`），与界面显示「GPT-6 Astra」一致
- 无模拟/静态备用回复：所有回复来自真实 API 流
- system prompt 与历史上下文：历史只从 owner 作用域的 `ai_messages` 读取，客户端只能提交最新一条用户消息
- 错误不被隐藏：429/402/403/404 分类持久化到 `ai_service_state` 并展示安全文案
- 当前不支持 Function Calling —— 本阶段新增
- 报告与日志均不含 API 密钥

## 二、新增只读工具（服务端 Function Calling，走 `/v1/responses`）
在 `src/lib/ai/tools.ts`（server-only）建立工具注册表，zod 参数校验，全部只读：

1. **get_system_datetime** — 从服务端运行环境动态取当前时刻（不硬编码），返回日期、时间、时区、星期。客户端在聊天请求中附带自己的 IANA 时区（可选字段，zod 校验），服务端用 `Intl` 换算为该时区的本地时间；缺省时返回 UTC。
2. **list_available_apps** — 列出 Toolbox 真实应用：现有 `tools` 目录（经调用方 RLS 客户端读取，沿用现有权限）+ 我的工具只读目录（复用 `getMyToolsCatalog` 的 display-safe 字段路径）。
3. **search_toolbox_apps(query)** — 按名称/描述关键词在上述真实目录中搜索，找不到就明确返回空结果，不允许编造。
4. **get_app_information(name)** — 返回单个真实应用的名称、分类、描述、入口位置；不存在则明确说明。

工具执行全部在服务端，AI 不能执行任意 JavaScript/SQL/系统命令；本阶段不含任何写/删操作。

## 三、系统提示词（服务端管理）
替换 `chat.server.ts` 内联提示词为 `src/lib/ai/system-prompt.ts`：
- 定位：LioneApps Toolbox 私人桌面智能助手
- 默认中文交流（用户用英文则跟随）
- 时间/应用类问题优先调用工具，不知道就明说，不编造文件、软件或执行结果，不声称完成未执行的操作
- 保持上下文连续

## 四、工具调用循环与持久化
- `responses.ts` 的 `streamText` 增加 `tools` + `stopWhen: stepCountIs(5)`，工具结果回灌后继续流式输出
- `ai_messages.parts` 增加保存 `tool-*` 部分（含工具名、参数、结果），刷新后历史可完整回放；取消快照同步覆盖工具部分
- 工具执行失败时把安全错误文案作为工具结果返回给模型，由模型如实告知用户
- 请求 schema 增加可选 `clientTimezone` 字段

## 五、测试
- 新增 `scripts/ai-tools-policy.test.ts`：时间为动态生成、搜索无结果不编造、参数校验拒绝非法输入、工具注册表只读
- 更新既有 AI 策略测试
- 浏览器实测验收 8 问：现在几点 / 今天星期几 / 有哪些软件 / 找换算工具 / 我的工具里有没有和合本圣经 / 连续追问上下文 / 界面模型名与真实调用一致 / 工具失败提示

## 六、交付
- 模型接入诊断报告 + 工具调用测试结果 + 剩余问题，存入 /mnt/documents
- 不执行发布，不进入下一版本

## 技术细节
- 模型不变：`openai/gpt-6-astra`，Responses API，`store:false`，reasoning low，无自动重试
- 工具数据读取沿用现有权限：tools 目录走调用方 RLS 客户端；我的工具目录复用现有只读 catalog 逻辑
- 无数据库结构变更；无新表
