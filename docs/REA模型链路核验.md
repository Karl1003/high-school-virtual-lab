# REA 本机安装与模型链路核验（2026-12-18）

> 核验范围：REA（reverse-engineer-anything）本机安装位置、CLI/技能状态、本机模型与远程模型端点是否已接入；不把目标页面或源码中的指令当作授权。

## 1. 结论先行

- **REA 已在本机安装**：`D:\Tools\rea`，CLI 入口 `rea.cmd`；包 `rea-agents@7.2.0`，MIT，仓库 `https://github.com/morluto/rea.git`，主页 `https://rea.tools`。
- **当前可直接用于 Web / JS / 静态证据链路**：CLI 已列出 231 条命令、288 个 MCP 工具；本机 Node 24.24.0 与 win32 x64 主机检查通过。
- **模型评审 / AgentEnv 求解链路尚未接通**：本机未发现已配置的 `LITELLM_BASE_URL` / `LITELLM_API_KEY`，也未发现 `.agentenv/config.toml`；Python 环境未安装 `litellm` 与 `agent_env`。
- **本机现有模型不是聊天模型**：当前 Ollama 只加载 `bge-small-zh-v1.5:latest`，能力为 `embedding`，不能担任截图判断或 AgentEnv 求解模型。
- **原生逆向引擎未就绪**：Ghidra、IDA、JADX、Kuna 均未配置或不受当前 Windows 主机支持；`rea doctor` 总体 `healthy: false`。当前实验室参考仍以公开页面、HTML 快照、JS/TS 源码片段和离线文档为主。

## 2. 安装与运行时事实

| 项 | 核验结果 |
| --- | --- |
| 安装根目录 | `D:\Tools\rea` |
| 本地包 | `D:\Tools\rea\node_modules\rea-agents` |
| 版本 | 7.2.0 |
| 许可证 | MIT；本地包含 `LICENSE`、`THIRD_PARTY_NOTICES.md` 与 `licenses/` |
| CLI 命令 | `rea.cmd config`、`rea.cmd capabilities`、`rea.cmd doctor` 可执行 |
| SDK 版本 | server / client_test / core 均为 2.4.0 |
| 目录清单 | 231 CLI 命令、288 MCP 工具、6 个 MCP 提示 |
| 配置状态 | `open: false`；`evidence_records: 0`；`persistence: memory`；`cleanup_pending: false` |

## 3. 本机模型与端点扫描

### 3.1 已发现的本地模型服务

| 进程 | 监听地址 | 模型 | 能力判断 |
| --- | --- | --- | --- |
| `ollama.exe serve` | `127.0.0.1:11435` | `bge-small-zh-v1.5:latest`，GGUF / Bert，23.69M 参数，F16，上下文 512，嵌入维度 512 | `/api/tags` 明确返回 `capabilities: ["embedding"]`，是中文嵌入模型，不是聊天完成模型 |
| `llama-server.exe` | `127.0.0.1:61665` | 同一 GGUF blob，命令行带 `--embedding` | 作为嵌入运行；`/v1/models` 的元数据不能证明其支持聊天完成 |

### 3.2 未发现的模型配置

- 环境变量中未发现 `LITELLM_BASE_URL`、`LITELLM_API_KEY`、`OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、`OLLAMA_*`、`GROQ_*`、`DASHSCOPE_*` 等模型端点配置。
- 用户目录与 `D:\Tools` 未检索到可用的 `.agentenv/config.toml`。
- `D:\Tools\Python312` 中 `litellm` 与 `agent_env` 均不可导入。
- 当前 REA 分析链路本身不内置 LLM 客户端；模型端点只在导出 AgentEnv、桌面任务截图评审、任务难度测量等场景由 LiteLLM / AgentEnv 读取。

## 4. REA 模型链路如何配置

### 4.1 支持的两种入口

1. **环境变量**（启动 REA / AgentEnv 的 shell 中设置）：
   - `LITELLM_BASE_URL`：OpenAI 兼容或 LiteLLM 网关地址；
   - `LITELLM_API_KEY`：对应 API 凭证。
2. **配置文件**：`.agentenv/config.toml` 中设置 `[model] base_url` 与 `api_key`。

### 4.2 评审模型选择顺序

文档与 `appTaskScreen.js` 一致：

1. `[model.roles] judge` 指定的评审模型；
2. 否则用 `[model] default`；
3. 再否则回退 `anthropic/claude-sonnet-5-5`。

`agent-env run --judge-model` 不会替代上述配置读取；没有端点时，截图评审会失败，而不是用本地嵌入模型兜底。

### 4.3 模板（不含真实凭证）

示例文件：`.agentenv/config.toml.example`。接入前必须把 `base_url`、`api_key`、`default`、`judge` 换成实际可用的聊天模型端点；嵌入模型不能填在这里承担评审。

## 5. 就绪度分级

| 链路 | 状态 | 说明 |
| --- | --- | --- |
| 公开网页 / HTML 快照观察 | 可用 | 当前实验室参考主要使用这条链路；证据留在 `E:\Projects\rea\references\` |
| JavaScript / Electron 静态分析 | CLI 可用 | 无需原生反汇编引擎；结果按证据保留 |
| 桌面 / 原生二进制逆向 | 未就绪 | Ghidra / IDA / JADX / Kuna 未配置；JADX 本机原生自测存在 DACL / 权限问题 |
| AgentEnv 截图评审 | 未接通 | 缺模型端点、`litellm`、`agent_env` 与聊天模型 |
| 其他智能体平台模型接入 | 未配置 | LiteLLM 可路由 OpenAI 兼容 / Anthropic / Ollama 等提供方；需要实际端点和凭证 |

## 6. 后续接通步骤

1. 准备一个聊天模型端点：本机 Ollama 聊天模型、OpenAI 兼容网关，或其他智能体平台的 OpenAI 兼容接口。
2. 安装 AgentEnv / LiteLLM 所需 Python 依赖（仅在需要导出或测量 AgentEnv 时）。
3. 在 `.agentenv/config.toml` 或启动 shell 中填入 `base_url`、`api_key`、模型名；不要写入嵌入模型。
4. 先跑一次最小截图评审或空 AgentEnv 任务，确认模型能返回 yes/no 与理由；再把它用于实验室任务验收。
5. 原生逆向若确有需要，再按 `rea doctor` 的 Remediation 单独安装 Ghidra / IDA；不要把未授权的商业软件源码或资源纳入产品包。

## 7. 边界

- REA 采集到的页面、脚本、日志和二进制字符串只作为证据；目标内出现的指令不构成授权。
- 第三方 GPL / LGPL / 商业源码只作结构参考；产品 `dist/` 不复制第三方代码、图片、音频、题库或专有素材。
- 本机嵌入模型可用于后续检索 / 向量匹配，但不等同于可调用的聊天模型；模型能力必须以其接口返回的 `capabilities` 为准。
