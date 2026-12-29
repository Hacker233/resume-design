猫步简历的 AI 能力分为两类：一类面向用户简历（AI 生成、诊断、润色），另一类面向站点内容（每日 AI 写稿）。两者都复用后台「AI管理 → AI模型列表」中的模型配置。

## 配置 AI 模型

进入管理后台：`AI管理 → AI模型列表`，新增或编辑模型，核心字段：

| 字段 | 说明 |
| --- | --- |
| 模型名称 | 接口调用的 `model` 名，例如 `qwen-plus`、`deepseek-v4.1-flash`、`glm-4-flash` |
| 接口地址 | OpenAI 兼容的 `baseURL`，例如 DashScope 兼容模式地址 |
| API Key | 模型服务商控制台的密钥；未填写 Key 的模型不会参与 AI 功能 |
| 是否免费 | 仅用于后台展示与模型选择提示 |

模型服务必须是 **OpenAI Chat Completions 兼容接口**。配置完成后，可在后台「AI 文章助手」状态栏看到可用模型列表。

## AI 简历功能

- **AI 简历生成 / 诊断 / 优化 / 润色**：在用户端对应页面选择已配置的模型使用。
- 后台可以为不同场景设置可用模型列表。
- 若用户没有可用模型或调用失败，前端会给出明确提示，不会伪造结果。
- 建议至少配置一个稳定的付费模型作为默认模型，免费模型可作为补充。

## 每日定时 AI 文章

后端 `ArticleAiService` 会按 Cron 定时读取 `AIModelList` 中已配置 API Key 的模型，自动撰写并发布文章到 `/articles/`。

### 默认行为

- 定时：每天 `08:00`（`0 8 * * *`，时区 `Asia/Shanghai`）
- 每日上限：`1` 篇
- 生成后直接发布（`ARTICLE_AI_PUBLISH=true`）
- **自主选题**：结合当前日期、招聘节奏、近期公开文章标题与公开热榜热点，生成不重复的选题；热点只作为切入灵感，不虚构新闻事实
- **图文并茂、以文字为主**：自动生成 1 张封面图与 1～2 张内文信息图（分散插入不同小节，不会全篇堆图），上传 MinIO 后写入文章
- 正文使用 Markdown 编写，后端转换为 HTML 并自动生成摘要、标签、SEO 字段

### 环境变量

在后端 `deploy/server.env` 中配置：

```env
ARTICLE_AI_ENABLED=true
ARTICLE_AI_CRON=0 8 * * *
ARTICLE_AI_TIMEZONE=Asia/Shanghai
ARTICLE_AI_MODEL=
ARTICLE_AI_PUBLISH=true
ARTICLE_AI_MAX_PER_DAY=1
ARTICLE_AI_IMAGE_ENABLED=true
ARTICLE_AI_HOT_TOPICS_ENABLED=true
ARTICLE_AI_HOT_TOPIC_URL=https://top.baidu.com/api/board?platform=wise&tab=realtime
ARTICLE_AI_HOT_TOPIC_CACHE_MINUTES=30
```

| 变量 | 说明 |
| --- | --- |
| `ARTICLE_AI_ENABLED` | 是否开启每日定时写稿，`true` / `false` |
| `ARTICLE_AI_CRON` | Cron 表达式，默认 `0 8 * * *` |
| `ARTICLE_AI_TIMEZONE` | 定时任务时区，默认 `Asia/Shanghai` |
| `ARTICLE_AI_MODEL` | 指定模型名称；留空时自动选择已配置 Key 的模型（优先非免费模型） |
| `ARTICLE_AI_PUBLISH` | `true` 生成并直接发布；`false` 仅保存为草稿 |
| `ARTICLE_AI_MAX_PER_DAY` | 每天最多生成篇数，默认 `1` |
| `ARTICLE_AI_IMAGE_ENABLED` | 是否自动生成封面与内文信息图，默认 `true` |
| `ARTICLE_AI_HOT_TOPICS_ENABLED` | 是否结合公开热榜与时事选题，默认 `true`；获取失败会自动使用时间节点选题 |
| `ARTICLE_AI_HOT_TOPIC_URL` | 热点 JSON 来源，默认百度热搜实时榜接口 |
| `ARTICLE_AI_HOT_TOPIC_CACHE_MINUTES` | 热点缓存时间（分钟），默认 `30` |

修改 `deploy/server.env` 后需要重启后端进程使配置生效。

## 后台手动生成文章

进入 `文章管理 → 文章列表`，点击顶部「AI 生成文章」：

1. 输入文章主题（留空则由系统结合当前时间节点、招聘节奏、近期文章与热点自动选题）
2. 选择或输入文章分类（留空自动匹配）
3. 选择可用模型（留空自动选择）
4. 选择「生成并立即发布」或「仅生成草稿」
5. 点击「开始生成文章」，等待模型返回并生成配图后刷新列表查看

生成的文章会标记来源为「AI 生成」，记录使用的模型与主题提示，并自动写入封面图、内文信息图与 SEO 标题、描述、关键词。

## 生成稳定性处理

- 调用模型时优先启用 JSON 模式（`response_format: json_object`）；模型不支持时会自动降级重试
- 若返回内容不是合法 JSON，会自动尝试修复常见尾随逗号问题，并最多重试 2 次
- 解析失败时会在后端日志打印片段，便于排查模型输出问题
- 模型未配置 Key 时，手动生成弹窗会提示先到「AI模型列表」配置，不会发起无效请求
- **配图生成**：调用模型生成 1～2 个结构化图解要点后，后端使用 Puppeteer 渲染 1200×675 品牌封面图与 1～2 张内文信息图并上传到 MinIO，自动分散插入不同小节；配图失败不会阻断文章发布，但会在后端日志记录错误
- **热点获取**：默认读取百度热搜实时榜并筛选与求职、职场、教育、AI 相关的词条；接口不可用时自动降级为当前月份招聘节奏与常青选题，不会阻塞或失败
- **去重**：选题前会读取近期文章标题（包含公开文章、草稿与 AI 生成），避免重复或高度相似
- **发布与 SEO**：AI 文章默认 `article_seo_public=true`、`published`，自动写入封面、摘要、SEO 标题/描述/关键词并进入动态 sitemap

## 排查建议

| 现象 | 排查方向 |
| --- | --- |
| 状态栏显示未配置可用模型 | 检查 `AI模型列表` 中 `model_key` 是否为空 |
| 手动生成提示模型不存在 | 确认 `ARTICLE_AI_MODEL` 或所选模型名称与模型列表一致 |
| 生成报网络错误 | 检查服务器到模型服务商的网络、代理、超时设置 |
| 返回内容不是有效 JSON | 尝试换更稳定的模型，或查看后端日志确认模型输出 |
| 定时任务没有执行 | 检查 `ARTICLE_AI_ENABLED`、Cron 表达式、时区以及后端进程日志 |
| 今日已生成 0 篇 | 确认当天是否已有 AI 文章，或是否达到 `ARTICLE_AI_MAX_PER_DAY` 上限 |
