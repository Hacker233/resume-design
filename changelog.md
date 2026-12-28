# 更新日志

## [2.7.1] - 2026.12.28
### 新增
* 重构 AI 简历生成链路：新增结构化信息表单（联系方式、年龄、教育、工作/实习、项目、技能、奖项等），后端统一生成结构化简历草稿并做字段校验 / 截断检测 / 自动重试，草稿映射写入模板或直接渲染 Markdown；用户未填写完整时按目标岗位、年限和专业自动补全完整可用的示例内容（含工作/项目/技能/证书/起止时间/求职意向等），不再输出空白残次简历，并提示进入编辑页核对修改；修复 SSE 流式解析跨 chunk 中文乱码与半行 JSON 失败、前置校验错误无法返回真实状态码、失败回调二次报错、免费/取消场景扣费异常；修复生成页流水号响应解析错误与扣费弹窗负数显示、模板空日期显示 Invalid date，并隐藏空模块；生成过程新增固定悬浮进度面板（步骤、实时消息、已用时、提示与取消按钮）
* AI 简历生成升级为任务化分模块生成：生成页与制作页 AI 生成弹窗接入生成工作台，按「基本资料与个人简介 / 教育背景 / 工作实习经历 / 项目经历 / 技能与证书」逐模块展示等待、生成中、已完成与内容预览，显示总进度、已用时、知识库兜底标识和取消按钮；模块根据所选简历模板实际包含的模块动态生成（工作/实习/校园/项目/作品/技能/证书/荣誉等），覆盖全部模板模块；支持任务断线重连与刷新后恢复，取消生成不扣费
* AI 简历生成新增旧简历 PDF/Word 上传解析（解析文本自动填入旧简历文本框供继续修改）、目标岗位 JD 匹配度报告（匹配分数、已覆盖/待补充关键词与优化建议）以及生成结果单模块优化（选择模板实际模块、优化方向 / 按 JD 优化本段、加载状态、成功/失败反馈与撤销上次修改）；单模块优化改为仅携带任务 ID，由后端读取归属用户的历史任务内容并限制每份简历最多 6 次、1.5 秒冷却与单用户并发锁；生成任务增加单用户进行中任务限制与频控；岗位知识库扩展至 45 个岗位族并增加岗位别名 / 关键词 / 模糊匹配分类，表单填写意向岗位后实时显示岗位方向匹配结果，长尾或匹配度较低的岗位高亮提示并引导一键定位到目标岗位 JD 输入框

## [2.7.0] - 2026.12.27
### 新增
* 会员系统统一付费墙与支付后继续操作：
  - 新增全局 `MembershipPaywallDialog` 与 `membershipPaywall` 状态工具，Markdown 导出、简币 / 开通会员弹窗、图片 / 证书模块、导航栏与会员页共用同一付费墙；支持月 / 年 / 永久套餐、推荐与最划算标签、单日成本、支付宝 / 微信支付及场景化权益说明
  - 支付成功后不再强制刷新整个页面或弹出“是否刷新”确认框：页内依次刷新会员 / 简币 / 用户信息，再自动执行触发付费墙的原操作（如继续导出 Markdown、继续下载）
  - 二维码支付弹窗新增「我已支付，刷新状态」手动查单入口，移除强制刷新逻辑，补充订单查询失败 / 取消 / 超时兜底与定时器、重复支付回调清理
* 统一会员权限层与状态同步：
  - 新增 `useMembershipAccess`，统一判断有效会员、永久会员、全站免费 / 纯净模式账号，提供 `requireMembership` / `openPaywall`（未登录先引导登录并同步会员状态；未开通时打开付费墙，已是会员则直接继续原操作）
  - 新增 `src/utils/apiResponse.ts` 响应归一化工具，兼容多种接口返回结构，修复会员、订单、支付、资源下载与设计器接口因响应层级不一致导致的解析失败
  - 会员状态支持 `membershipInfo` 归一化、`expiresAt` 兼容解析、永久会员有效性修复（不再因 `daysRemaining = 0` 被误判非会员）、5 分钟套餐缓存、跨组件同步与页面回到前台时自动刷新
  - 图片 / 证书模块、AI 模型选择 / 润色 / 优化 / 生成、简历导出、导航栏、个人中心等会员判断统一迁移到 `useMembershipAccess` / `isActiveMember`
* 会员配置驱动与会员页升级：
  - 新增 `src/config/membership.ts` 集中维护套餐元信息、权益矩阵、FAQ、付费墙场景文案与归一化工具，会员页、付费墙、导航栏共用
  - 会员页改为状态化展示（未开通 / 有效 / 永久 / 已过期），套餐由后端配置驱动并展示推荐标签、原价、优惠标签与单日成本；支持 `?plan=monthly|yearly|lifetime` 预选套餐与 `?from=` 来源追踪
  - 新增会员服务区（查看我的订单、刷新会员状态、快捷开通 / 续费、权益快捷入口）与 6 条常见 FAQ、购买须知与信任说明；个人中心支持 `?tab=orderList` 直达订单信息，订单列表补充加载态、空态与异常兜底
* 到期提醒、续费召回与转化埋点：
  - 新增全局 `MembershipExpiryNotice`：会员到期前 7 天与过期后按天提醒（每天最多一次，当天去重），点击通知直接打开续费付费墙并推荐年度套餐
  - 新增 `membershipTracking` 事件派发（`membership:track` CustomEvent / `dataLayer`），记录会员页曝光、付费墙曝光、套餐选择、发起支付、支付成功、到期提醒展示与点击等关键转化节点
* 会员系统与会员页移动端适配：付费墙、会员页、到期通知与新增服务区统一使用 `@media screen and (...)`，桌面端既有视觉与交互保持不变
* 修复制作页简历预览持续失败与跨域联调问题：
  - 预览页 `/resumePreview` 修复旧版接口响应层级判断错误，补充数据加载完成 / 失败就绪标记；打开预览前先保存当前草稿，确保服务端渲染的是最新内容；预览失败时透传服务端真实错误信息，不再只显示统一提示
  - 后端预览接口改为等待前端渲染就绪（兼容本地 Vite HMR 环境，避免 `networkidle0` 超时），并按实际页面高度计算 PDF 页数；限制预览页面地址为白名单 / 本机开发地址，移除 token 日志与整段 PDF Buffer 日志
  - 本地后端开发环境放行 localhost / 127.0.0.1 / 局域网 IP 任意端口跨域，解决本地前端（如 8899）联调跨域报错
* 制作页功能兼容性与稳定性修复：
  - 统一修复 AI 翻译、导入其他简历、AI 诊断模型与流水号、AI 润色 / 生成、AI 诊断历史、AI 转 Markdown、模板提交审核等接口的响应解析，兼容当前 `{ status, message, data }` 响应结构
  - 修复 AI 简历诊断页未登录访问时仍请求已有简历导致 401 / 登录弹窗提示的问题，并修复诊断启动与轮询结果接口的响应解析
  - 草稿保存异常时正确返回失败状态，避免预览 / 导出流程因 Promise 未结束而卡住；模板初始化兼容接口异常并回退默认模板
  - 诊断报告 JSON 解析移除 `eval` 降级，避免外部返回内容被当作脚本执行；AI 转 Markdown 不再依赖流水号接口前置成功
  - README 演示截图同步更新为当前界面，并补充 AI 简历诊断与会员中心截图
  - 优化 AI 简历润色 / 创作弹窗（`AiEditDialog`）：顶部资产栏与模型卡片网格布局、模型描述 / 会员免费 / 简币消耗标识、默认自动选择可用模型、加载与空状态、结果提交保护；桌面端与移动端分别适配，移动端支持弹窗内部滚动；同步扩充简币消费配置中的可用模型列表
  - 抽取统一模型选择组件 `AiModelPicker`，同步优化 AI 简历诊断弹窗（`AiOptimizeDialog`）与 AI 智能生成页 / 弹窗的模型选择区，统一资产栏、模型卡片、价格 / 会员标签、空态重试与移动端适配
* 修复导航栏会员浮层套餐徽标与标题重叠：徽标上移至卡片顶部外侧；会员页桌面端内容区高度改为自适应，选中套餐按主题色显示边框与阴影，永久会员与全站免费账号不再展示购买入口

## [2.6.9] - 2026.12.27
### 新增
* 新增程序化 SEO 落地页（`/resume-examples` 与 `/resume-templates`）：
  - 新增岗位简历范文库：`/resume-examples/` 汇总 31 个行业、76 个岗位范文入口；`/resume-examples/:role/:level?` 提供应届 / 1年以内、1-3 年、3-5 年、5-10 年、10 年以上 5 档完整范文（个人优势、求职意向、工作经历、项目经验、专业技能、教育背景、荣誉证书）及写作要点
  - 新增行业/岗位模板专题：`/resume-templates/`、`/resume-templates/:industry/`、`/resume-templates/:industry/:role/` 按行业与岗位推荐简历模板，联动岗位范文与 AI 诊断入口
  - 新增 `tools/seo/generate-seo-data.mjs` 从职业内容库与模板数据生成 SEO JSON 数据，支持 `pnpm seo:generate`；`generate-templates` 会自动先执行该脚本
  - 每个 SEO 页面提供独立 title / description / keywords / canonical / OG 标签、BreadcrumbList、FAQPage、ItemList / Article 等 JSON-LD 结构化数据与相关内链；移动端、平板、桌面均已适配
  - `generate-templates` 与 `sitemap.xml`、`sitemap.html` 同步收录全部 SEO 页面（含 5 档经验范文、行业专题与岗位模板专题）
  - `build:ssr` 使用 Puppeteer 预渲染 `dist/resume-examples/**/index.html` 与 `dist/resume-templates/**/index.html`，并在构建校验中检查 H1、结构化数据与渲染完成状态
* 优化模板详情页获客与转化：
  - 模板详情页新增「相关模板推荐」（按同岗位、同风格、同行业、同用途匹配，静态模板页可直接跳转）、匹配岗位的简历范文 / 模板专题内链以及「免费 AI 诊断我的简历」入口
  - 模板列表数据补充风格、用途、行业、岗位、封面、使用人数等字段，供相关推荐与 SEO 使用
  - 模板详情页补充动态 description / keywords / canonical / OG 与 ItemPage、BreadcrumbList、FAQPage 结构化数据；静态模板页标题升级为「模板名 - 免费简历模板在线制作与下载 | 猫步简历」
* 强化 AI 简历诊断获客入口与免费体验：
  - 新增本地规则「免费简历基础体检」（`src/utils/resumePrecheck.ts` 与 `ResumePrecheck.vue`）：粘贴文本、上传解析成功或选择已有简历后，立即给出基本信息、结构完整度、量化成果、动词表达、篇幅密度与岗位 JD 关键词匹配评分及改进建议
  - 新增诊断分享海报（`SharePosterModal` + `sharePoster.ts`）：支持基础体检与完整 AI 诊断报告生成海报、下载 PNG、复制分享文案；完整诊断报告抽屉新增「分享海报」按钮
  - `/aiDiagnosticCV` 新增 SEO 标题/描述/canonical、WebApplication + FAQPage + BreadcrumbList 结构化数据，以及功能介绍、三步流程、常见问题与站内相关链接；首页首屏第二按钮调整为「免费 AI 诊断简历」并增加范文/模板专题快捷入口
* 技术 SEO 与体验优化：
  - 路由守卫统一维护默认 canonical，页面可通过 `useSeoHead` 响应式覆盖 title / description / keywords / canonical / OG 与 JSON-LD（移除 App.vue 手动写入 canonical 的旧逻辑，避免重复标签）
  - 全站页脚（含静态预渲染页脚）新增岗位简历范文、简历模板专题、AI 简历诊断入口；`robots.txt` 屏蔽后台与个人中心页面；404 页面增加返回首页、简历范文、模板专题、AI 诊断等快捷入口并设置 `noindex,follow`
  - SEO 页面模板封面图统一懒加载并声明宽高，减少布局抖动
  - 首页首屏新增的范文 / 模板专题快捷入口改为浅绿胶囊标签样式，去除悬浮下划线，320px 等超窄屏下按整块标签换行，避免分隔点悬空
* 修复 Docker 镜像/服务器源码构建报 `Cannot find module '/app/tools/seo/generate-seo-data.mjs'` 的问题：`.dockerignore` 不再排除 `tools/`，`deploy/cli.js` 远程源码打包同步包含 `tools/`，确保 `generate-templates` 能访问 SEO 生成脚本与行业职业内容库

## [2.6.8] - 2026.12.26
### 新增
* 优化 AI 简历智能诊断页（`/aiDiagnosticCV`）移动端适配：
  - 移动端缩小主卡片与目标岗位卡片内边距，操作指南步骤在手机上单列堆叠，不再因 `min-width: 280px` 挤压或溢出
  - 目标岗位 / 岗位 JD 表单项在移动端改为标签在上、输入框占满整行，解决输入框与多行文本框过窄、占位文字被裁切的问题
  - 「查看示例诊断报告」按钮在移动端自适应位置与尺寸，不再挤压「使用指南」标题
  - 上传方式 Tabs（上传文件 / 复制粘贴 / 选择已有简历）在手机上等宽显示、缩小字号与内边距，320px 宽度下不再裁切「选择已有简历」
  - 保持桌面端原有视觉与交互不变，响应式断点使用 `@media screen and (max-width: 768px)` / `480px`
* 模板设计器新增「插入图片」功能（issue #235）：
  - 物料面板新增「图片」分类与「图片/证书」模块，支持插入证书、证明材料、作品图片等，可连续新增多张图片并填写图片说明
  - 右侧数据面板支持上传 / 替换 / 移除图片（jpg / jpeg / png / gif，单张不超过 3M），复用现有上传接口并回显预览
  - 通过「样式设置 → 图片样式」可控制图片宽度、高度、填充方式（contain / cover 等）、圆角、边框、内边距、间距、旋转与透明度；「图片说明样式」可调整说明文字样式
  - 图片列表默认按行自动换行，模块整体对齐可控制图片居中 / 左对齐 / 右对齐；预览与导出模式下隐藏未上传图片的编辑占位提示
  - 同步适配模板创作器与个人简历设计器，并补全静态缩略图 `screenShot/Image_1.png`
  - 图片功能增加会员权限控制：非会员 / 会员已过期时，左侧「图片」分类和缩略图显示 VIP / 会员专享标识，点击或拖拽添加、快速添加、复制图片模块、上传 / 替换 / 移除图片、新增图片项、调整图片样式都会提示开通会员；未登录用户先引导登录。有效会员、全站免费 / 纯净模式账号可正常使用
  - 修复图片说明样式未生效的问题（`captionStyle` 未正确绑定），并让样式面板「文字对齐」正确映射到图片说明；修复快速添加模块弹层中「图片 + 会员」标签换行挤压样式
  - 自动创建模板兼容图片模块：`scaffold-materials.mjs` 与 `template-integrity.mjs` 补齐 `image` 分类映射，模板包含 `Image_1` 时可自动克隆为 `Image_N` 并完成 Vue / schema / customCss / 缩略图 / 注册映射；`schema/modules/image/index.ts` 改为标准多行列表格式，避免自动追加注册时格式异常
* 清理前端启动警告：
  - 更新 Browserslist 数据（`browserslist@4.30.0` / `caniuse-lite@1.0.30001835`，通过 `pnpm.overrides` 固定版本并更新 lockfile），`.browserslistrc` 改为标准换行配置，消除 `caniuse-lite is 17 months old` 提示
  - `vite.config.ts` 移除 autoprefixer 的 IE8 / Android 4 等过旧目标和 `grid: true`，统一读取项目 `.browserslistrc`，避免 IE grid 相关 PostCSS 警告与冗余前缀
  - 客服二维码网格移除 `align-items: start`，改由子项 `.add-wechat` 使用 `align-self: start`，消除 `IE does not support align-items on grid containers` 警告
* 网站页脚新增「计算机软件著作权登记证书」入口（`FooterCom.vue` 与静态页脚 `generate-prerender-data.ts` 同步实现）：
  - 页脚底部展示脱敏后的证书缩略图与说明，点击在弹窗中查看大图；静态预渲染页在新窗口打开证书图片
  - 证书图片已对著作权人姓名、证书号、登记号、条形码与二维码做不可逆马赛克脱敏，仅保留软件名称、登记机关、登记日期等公开信息；原始 PDF 与未脱敏证书不放入网站仓库
  - 入口与弹窗适配手机 / 平板 / 桌面，无横向溢出；静态页脚 CSS 媒体查询统一为 `@media screen and (...)`
* 对标 BOSS 直聘 / 智联招聘的在线简历字段，深化 Template Studio 行业职业内容库（`tools/template-studio/content-library.mjs`）：
  - **真实院校与学历分层**：按城市与专业方向自动匹配 30+ 所院校（如中国政法大学、上海财经大学、四川大学、中国美术学院、北京外国语大学等），区分全日制大专 / 本科 / 硕士；硕士职业生成「硕士 + 本科」两段教育经历，教育内容补充研究方向、GPA、排名、毕业设计
  - **城市 / 行业 / 岗位差异薪资**：结合城市系数、行业系数与岗位系数计算期望薪资（如 `14K-23K·14薪`），并区分 12 / 13 / 14 / 15 薪
  - **求职意向与求职状态**：`jobIntention` 新增期望行业、当前身份、到岗时间、职位偏好；按年限区分「应届生 · 随时到岗」「离职 · 随时到岗」「在职 · 1 个月内到岗」「在职 · 考虑机会」
  - **证书与语言能力**：内置 66 个职业的资格证书（教师资格证、护士执业资格证、执业医师资格证、法律职业资格 A 证、CPA、税务师、二级建造师、注册安全工程师、PMP、CATTI 等），没有专业证书的职业补充英语 CET-6 / TEM-8 / BEC 或普通话等级；证书与语言能力合并展示在技能模块，并写入 `certificates` / `languages` / `keywords`
  - **工作与项目经历更完整**：职位展示部门（如「前端开发工程师（前端研发部）」）；工作经历写入所属部门、公司行业、公司规模、团队规模、技能标签；项目经历写入项目角色、项目背景、关键词与项目链接；作品展示补充短链接；应届生奖项补充行业竞赛奖
  - **技能描述个性化**：按技能类型生成对应场景描述；输出 `jobProfile` 完整职业画像并写入 `meta.json` 的 `content_profile`
* 静态自检第 10 项「行业职业内容库」同步升级：校验城市院校多样性、薪资区间多样性、持证职业覆盖、证书/语言技能条目、部门/公司行业/规模、项目角色/背景/链接、求职状态/到岗时间、作品链接与 `jobProfile` 完整性
* 优化模板发布上线与线上模板点击跳转：
  - 菜单 5 选择自动部署时改为「先发布模板到 MinIO / MongoDB / ssr-data，再执行 `npm run deploy:local`」；`deploy:local` 内部已执行 `build:ssr`，发布向导不再重复询问或单独本地打包，一次构建同时生成新模板静态页、sitemap 并部署前端；非自动部署路径也不再默认单独 `build:ssr`，统一提示使用 `npm run deploy:local`
  - 修复线上新发布模板点击「立即免费制作」无法跳转：前端静态模板数据尚未重新生成、找不到新模板时不再访问 `templates.find(...).page` 抛错，改为统一回退到 SPA 模板详情路由 `/resumedetail/:id`；重新部署时 `build:ssr` 会同时补齐新模板静态页与静态模板列表
  - `preview.png` / `cover.png` 改用 2x 设备像素比截图，600×800 封面文字更清晰；新增 `--refresh-preview <outDir>` 与 `--upload-cover`，可重新渲染已有模板的预览图/封面并覆盖上传到已发布模板的原 MinIO 路径；已刷新并上传 `tech-lead-apricot-fangsong-20261226-215305` 的封面
  - 修复 Windows 下 Node 24 执行 `fs.cpSync` 复制 `dist` / 源码包时进程异常退出（`0xC0000409`）导致 `npm run deploy:local` 中断的问题：`deploy/cli.js` 改为递归 `readdirSync + copyFileSync` 复制
* 修复 Windows 下执行 `npm run build:ssr` 报 `spawnSync npm.cmd EINVAL` 的问题：优先通过当前 Node 调用 `npm_execpath`（npm / pnpm CLI），缺失时在 Windows 使用 `shell: true` 启动 `npm.cmd`
* 调整交互式向导上线确认时机与失败处理：
  - 第 6 步只配置专属物料、预览图与输出目录；先生成全部本地内容（物料文件、模板 JSON、预览图 / 封面）并写入生成历史，完成后再展示本地结果并询问是否上传线上（回车默认否）
  - 若包含新物料且选择上传，提供 `1 / 2` 编号选择，回车默认 1「仅保留本地，部署前端后再发布」；选择上传但未渲染预览图时询问是否补充渲染（默认是）
  - 上传线上或 `build:ssr` 失败时不再输出笼统的“生成失败”：本地模板包与生成历史保留，分别提示「模板已生成本地，但上传线上失败」或「模板已生成并发布上线，但静态预渲染失败」，以非 0 退出码标明局部失败
* 修复 Template Studio 新生成物料的缩略图错误：
  - 之前新物料的缩略图只是复制来源物料的旧图（例如新的 `BaseInfo_16.png` 仍是默认蓝色“化简”占位图），与当前模板的专属样式、配色和内容不一致
  - 现在生成预览成功后，会用本地 dev server 将每个新物料按其当前模板样式与内容单独渲染为 1230px 宽缩略图（`BaseInfo` / `JobIntention` / `EduBackground` / `SkillSpecialties` / `Experience` / `Awards` / `Hobbies` / `SelfEvaluation` / `WorksDisplay` + `ModuleTitle`），并自动隐藏预览过程中的消息提示遮罩
  - 新增 `--refresh-thumbnails <outDir>` 命令，可单独重新渲染指定模板包的新物料缩略图，不改模板 JSON、不触发发布；当前 `curve-label-lavender-puhui-20261226-211043` 的 13 张新物料缩略图已同步重新生成
* 修复 Template Studio 封面图生成：`cover.png` 改为截取 `preview.png` 顶部 3:4 区域后缩放到 600×800，避免长简历整页被 `contain` 压缩成细条并出现两侧大片空白；当前已生成的 `curve-label-lavender-puhui-20261226-211043/cover.png` 已同步重新生成
* 新增本地预览与验证：渲染成功后自动生成 `preview.html` 本地预览报告（同时展示完整预览、封面与模块信息，不会上传线上），终端与向导输出打印 `本地预览：<outDir>/preview.html`；未上传 MinIO 前可直接打开 `preview.html`、`preview.png`、`cover.png` 验证
* 增强模板唯一性校验：
  - 新增视觉样式指纹 `style_fingerprint`（忽略 `dataSource` 内容 / 模块 ID / 标题，仅比较结构、样式、配色与字体）；视觉样式重复时自动偏移主题色生成变体，避免「内容不同但风格完全一样」
  - 新增「版式相似提示」：当模板模块结构与现有模板相同时，终端提示相似模板数量与示例，并在 `meta.json` 记录 `similar_structure_templates`；说明其为同一版式原型的配色 / 字体 / 内容变体，需要全新布局时改用其他 `--archetype`
* 生成模板增加版式结构变化，避免只是现有模板换色换字体：
  - **双栏模板**：根据预设组合确定性调整侧栏左右方向（左 / 右侧栏镜像）与侧栏宽度（256 / 282 / 300 / 318px）及内容宽度，例如 `gray-yellow-cols-moss-heiti` 生成「右侧栏 282px + 左侧内容 538px」，与线上 `灰白黄时尚简历模板`（左侧栏 270px + 右侧内容 550px）明显区分
  - **单栏模板**：根据预设组合确定性调整模块顺序（技能移到项目 / 工作经历之后、技能移到教育背景之前、校园经历与实习经验互换）
  - `meta.json` 新增 `layout_variant` 记录本次版式变化，终端输出「版式变化」提示
  - 版式相似检测升级为完整版式签名（页面类型、侧栏方向 / 宽度 / 内容宽度 / 边距、页面边距、模块顺序与左右布局），只有整体版式仍完全相同时才提示 `similar_structure_templates`
* 优化「本地生成 → 验证 → 上线」两阶段发布流程：
  - 生成模板时只保留本地结果，不再在生成完成后立即询问或自动上传；本地生成完成打印 `preview.html` 路径、输出目录与两种上线方式
  - 交互式向导新增菜单 `5. 发布本地已生成模板包（验证后上线）`：列出最近生成的模板包，展示模板名称 / 预设 / 输出目录 / 预览图 / 封面 / 专属物料 / 发布状态，支持编号或路径选择
  - 优化未部署新物料时的上线流程：检测到全新物料时提供 1–4 选择（`1` 自动执行 `npm run deploy:local` 构建并部署前端后继续发布、`2` 已手动部署跳过部署继续发布、`3` 不部署直接发布、`4` 取消），自动部署前需再次输入 `y` 确认（默认否）；`--publish-existing` 新增 `--deploy-frontend`；输入流 EOF / Ctrl+D / `q` 统一取消，避免误触发发布或部署
  - 修复菜单 5 卡在「请选择要发布的模板包」的问题：`readline/promises` 的 `rl.question` 不支持回调式调用导致交互式终端无法继续，改为与向导其余步骤一致的 `line` 事件队列并支持 `q` 取消
  - 新增命令 `npm run template:studio -- --publish-existing <outDir|latest>`，在本地验证后再发布；发布前校验是否已发布过、`cover.png` 是否存在、是否包含尚未部署前端的新物料（默认拒绝，已部署需显式确认或加 `--allow-unpublished-materials`）
  - 发布成功后上传 MinIO 封面、写入 MongoDB、同步 `ssr-data/resume.templates.json`、更新 `meta.json` / `README.md` 与生成历史 `template_id` 等信息，可选执行 `npm run build:ssr`
  - 已发布过的模板包禁止重复发布；上传失败或静态构建失败不会删除本地模板包或生成历史，分别给出明确提示
* 优化交互式向导输出体验：所有是/否提示改为显式的「（回车=是/否）」，直接回车即使用推荐默认值；重写第 6 步「输出设置」，分项说明专属物料、预览图、输出目录、上传线上与静态构建的作用和影响；新物料与上传线上冲突时改为 1/2 编号选择，回车默认 1「先生成本地模板与专属物料，部署前端后再发布」，选 2 才允许直接发布；生成前摘要补充明确状态说明

## [2.6.7] - 2026.12.26
### 新增
* Template Studio 第 4 步「选择简历内容来源」升级为行业职业内容库：新增 `tools/template-studio/content-library.mjs`，覆盖 **31 个行业 / 76 个职业 / 5 档工作年限（共 380 种内容组合，另支持 1-45 年自定义年数）**，按「行业 → 职业 → 工作年限」生成对应的求职意向、工作经历、项目经验、技能熟练度、教育背景、奖项、自我评价与行业爱好；示例人物姓名统一为「猫步简历」
* 工作年限分层内容差异：应届 / 1 年以内、1-3 年、3-5 年、5-10 年、10 年以上分别对应不同职级称呼、职责描述、技能熟练度、薪资区间、奖项与自我评价，不再只改日期
* 内容库来源自动匹配模板元信息：生成模板的 `template_industry` / `template_post` / `template_use` 自动取所选行业、职业与校招 / 社招用途，`meta.json` 新增 `content_source` 记录来源
* 命令行新增 `--list-contents`、`--content-role <职业>`、`--content-years <n>`、`--content-industry <行业>`；交互式向导第 4 步提供「行业 → 职业 → 工作年限」三级选择（支持编号 / ID / 名称 / 年数输入），`--content` JSON 可叠加在内容库内容之上
* 静态自检新增第 10 项「行业职业内容库」：校验行业与职业覆盖、职业 ID 唯一、字段完整性、示例姓名统一为「猫步简历」、每个职业 5 档年限内容均有明显差异；`npm run template:studio:verify` 现为 10 项，`npm run template:studio:verify:runtime` 现为 14 项
* 文档同步：更新 `README.md`、`tools/template-studio/README.md` 与 `tools/template-studio/generate-template.mjs` 帮助说明

## [2.6.6] - 2026.12.25
### 新增
* 新增「松岚暖白」系列物料，覆盖 13 个模块分类并追加到各分类列表末尾，均补充 `screenShot/*.png` 缩略图并挂载 `ModuleTitle_20` 标题样式：
  - `BaseInfo_14` 基本资料「松岚名片头」：深色名片式个人信息头部，圆形金边头像、姓名、一句话简介与基础资料横向排布
  - `ResumeTitle_4` 简历标题：深松绿横幅 + 陶土橙侧边条
  - `JobIntention_11` 求职意向：细线标题 + 横向字段条
  - `EduBackground_13` 教育背景：细线标题 + 暖白时间线
  - `SkillSpecialties_17` 技能特长：细线标题 + 双列技能进度条
  - `CampusExperience_12` 校园经历、`InternshipExperience_12` 实习经验、`WorkExperience_12` 工作经验、`ProjectExperience_12` 项目经验：统一细线标题与暖白正文样式
  - `Awards_13` 荣誉奖项、`Hobbies_13` 兴趣爱好、`SelfEvaluation_11` 自我评价：细线标题 + 暖白正文
  - `WorksDisplay_11` 作品展示：双列作品卡片
* 新增 `ModuleTitle_20` 模块标题物料「极简侧标细线」：左侧主题色竖条 + 加粗标题 + 右侧细线，支持跟随主题色变化，并补充模块标题选择弹窗预览图 `ModuleTitle_20.png` 与 `themeColorProps` 映射
* 新增示例模板「松岚暖白双栏产品经理简历模板」`doc/templates/songlan-product-manager/`：松柏深绿 × 暖白双栏单页设计，包含 `template.json`、`meta.json`、`cover.png`、`preview.png` 与设计说明文档；已上传封面到 MinIO、写入线上 MongoDB `templates` 集合（已通过状态）并同步 `ssr-data/resume.templates.json`（模板数量更新为 111）
* 新增「表格风」系列物料（Table Grid）：`ResumeTitle_5`、`BaseInfo_15`、`JobIntention_12`、`EduBackground_14`、`SkillSpecialties_18`、`CampusExperience_13`、`InternshipExperience_13`、`WorkExperience_13`、`ProjectExperience_13`、`Awards_14`、`Hobbies_14`、`SelfEvaluation_12`、`WorksDisplay_12` 共 13 个模块物料 + 表头物料 `ModuleTitle_21`，配套 schema、customCss、Vue 组件、缩略图、注册与主题色映射；新增 `tools/template-studio/build-table-base.mjs` 组装 `bases/table-grid.json` 基准模板
* 新增模板生成器自检：`npm run template:studio:verify`（静态 9 项）/ `npm run template:studio:verify:runtime`（静态 + 浏览器运行时共 13 项）/ `--verify` / `--verify-runtime` / 交互式向导选项 2、3，自动检查 12000 套预设结构与唯一性、松岚物料与表格风基准模板、30 种版式模板结构完整性、13 个表格模块 + `ModuleTitle_21` 文件与全部注册、14 张真实缩略图尺寸、表格物料字段级显隐契约、10 种字体 `@font-face`、npm 脚本；运行时进一步真实渲染全部 30 种版式与 10 种字体、动态验证表格全部显隐关闭后无残留内容、PDF 冒烟导出，失败返回非 0 退出码，可接入 CI 或发布前检查
* 新增模板生成质量兜底：每次生成模板前执行 `assertTemplateIntegrity` 校验模板引用的组件 / schema / customCss / 注册 / 标题组件完整；`renderPreview` 检测到 Vite 错误覆盖层或 `pageerror` 时直接判定预览渲染失败，不再把错误截图当成成功
* 新增表格风显隐回归防护：`table-grid` 生成模板（含默认克隆全新专属物料）前后均执行 `assertTableTemplateVisibility` 强校验，任一字段未读取 `props.show` 即中止生成，杜绝新生成模板再次出现“开关关闭仍显示”的代码
* 新增模板预设生成器 **Template Studio**（`npm run template:studio`，脚本位于 `tools/template-studio/`）：内置 **12000 套预设主题（30 种版式 × 40 套配色 × 10 种字体风格）**，新增 `songlan-material` 物料单栏版式、`table-grid` 表格风单栏版式及 21 种新模板版式（含 `deep-blue-cols`、`table-grid`、`classic-titlebar`、`trade-cols`、`fashion-cols`、`blue-clean`、`teacher-modern`、`auto-design`、`foreign-trade`、`music-art` 等），配色扩充至 40 套（新增 20 套主题），基于「松岚暖白」系列 13 个新物料（`BaseInfo_14`、`ResumeTitle_4`、`ModuleTitle_20` 等）自动组装基准模板；支持 `--list` 筛选查看、`--validate-presets` 批量校验唯一性、`--preset <版式>-<配色>-<字体>` 生成、自定义内容 JSON、自动渲染 `preview.png` / `cover.png` 并生成 `template.json` / `meta.json` / `README.md`
* 新增自动发布上线：`--publish` 通过 SSH 读取线上环境，将封面复制到 MinIO `resume/createTemplate/`、写入 MongoDB `templates` 集合（默认 `template_status=1`，支持 `--status 3`）、同步追加 `ssr-data/resume.templates.json`，发布后校验入库结果；加 `--build-ssr` 可自动执行 `npm run build:ssr` 更新静态预渲染页与 sitemap
* 新增交互式向导：直接运行 `npm run template:studio` 即可按步骤选择版式风格、主题配色（编号 / ID / 随机）、字体风格（编号 / ID / 随机）、内容来源（默认内容或本地 JSON）、模板名称与目标岗位、可选模板元信息、渲染与输出目录、是否上传 MinIO / MongoDB 与是否构建 SSR，所有步骤支持回车默认值、`q` / `Ctrl+C` 取消，同时保留全部命令行参数与旧版两段式 ID / 旧别名兼容；生成时重新生成模板 ID 与模块 ID，通过规范化模板 SHA-256 指纹与现有模板 / 本地模板 / 生成历史比对，重复时自动偏移主题色生成「变体」确保不重复
* 修复 Template Studio 字体风格与导出支持：10 种字体风格全部改用项目已通过 `@font-face` 加载的 Web 字体（方正书宋简体、方正黑体简体、方正楷体简体、方正仿宋简体、阿里巴巴普惠体、圆体、标准体、蒙黑体、阿里妈妈数黑体、阿里妈妈东方大楷），不再依赖系统字体「宋体 / 黑体 / 楷体 / 等线 / 幼圆 / 隶书」等；为 `src/assets/font/font.css` 的「微软雅黑」`@font-face` 补上 `font-family` 声明，并在设计器字体列表中补充「方正书宋简体」；已通过本地预览与 PDF 导出验证：10 种字体风格均正常加载，PDF 中嵌入各自对应的字体子集，线上容器 Chromium 也可加载全部 Web 字体
* 新增全新专属物料自动脚手架（默认开启）：每次生成模板自动克隆该模板用到的全部物料组件并写入源码——Vue 组件（`modules/<分类>/<新物料>.vue`）、schema 模块（使用当前模板换色 / 换字体后的专属 `css`、`props`、`customProps`，`dataSource` 使用分类公共数据源）、默认 `customCss`、缩略图，以及 `ModuleTitle` 标题物料（`ModuleTitle_N.vue` + customCss + 缩略图），并自动追加注册到分类 `index.ts`、`customCss/index.ts`、`registerModules.ts`、`themeColorProps.ts`、`ModuleTitle/index.ts`；物料名按现有最大编号 +1（如 `BaseInfo_15`、`ModuleTitle_21`），模板 JSON 中的 `componentName` / `ModuleTitleCpt` 同步替换，`materials.json` 与 `meta.json` 记录完整映射及改动文件；设计指纹在重命名物料前计算，不影响去重；可用 `--reuse-materials` 复用现有物料，`--publish` 与新物料同用时默认拒绝以防线上缺少组件（需先部署前端或加 `--allow-unpublished-materials`）
* 修复 Vercel 部署失败：新增 `vercel.json`（`pnpm@10.30.3` + `pnpm build:spa` + SPA 路由重写），新增 `scripts/postinstall.cjs` 在 Vercel 环境跳过 husky / Puppeteer Chrome 下载；`vite.config.ts` 在 `VERCEL` 环境跳过 SSR 预渲染，避免 Vercel 构建因 Puppeteer、缺失系统依赖或远程预渲染接口失败；`package.json` 补充 `packageManager` 与 `engines.node >= 20.19.0`
* 新增移动端整体适配：断点约定为手机 `<= 768px`、平板 `769px ~ 1024px`、桌面 `> 1024px`，桌面端原有视觉与交互保持不变
* 新增移动端样式分层：`src/style/mobile.scss` 入口拆分为 `_base.scss`、`_element.scss`、`_logs.scss`、`_designer.scss`、`_admin-panel.scss`、`_admin-lists.scss`、`_admin-integral.scss`，新增 `src/utils/responsive.ts` 统一视口判断
* 新增管理端统一移动端壳 `AdminLayout.vue`：`/admin` 与 `/orgAdmin` 共用抽屉导航菜单，菜单权限按管理端 / 组织端区分
* 新增移动端底部“建议在电脑端访问”提示条（`MobileDesktopTip.vue`）：支持点击关闭，关闭后 7 天内不再弹出，超过冷却时间再次进入网站会重新提示
* 新增韩文字体兜底：内置 `Noto Sans KR` 400 / 700 WOFF2 字体（`src/assets/font/koreanFont.css`），通过 `src/utils/font.ts` 统一追加到简历字体栈，修复服务端无韩文字体时导出 PDF 缺字
* 新增 `doc/mobile-adaptation.md` 移动端适配规范与验证清单
* README 重写并补充移动端适配说明、PDF 字体说明、项目结构与常见问题；更新桌面端 / 移动端演示截图到 `doc/readme/`，README 图片改为仓库内资源，不再依赖外部旧图床

### 优化
* 模板列表 `/resume` 桌面端网格优化：可用宽度 1268px 下由 3 列改为 4 列两端对齐，`<=1300px` 居中 3 列、`<=1024px` 3 列、`<=768px` 2 列；修复 1181~1366px 导航栏溢出并调整导航折叠断点为 1180px
* 全站模板示例人物姓名统一为「猫步简历」，同步更新线上 MongoDB、`ssr-data/resume.templates.json` 与后端 `src/initJson/resume.templates.json`，模板标题中残留的旧人物名同步替换
* 公共页面移动端适配：首页、导航栏、Footer SSR、模板列表 `/resume`、模板详情 `/resumedetail/:id`、简历预览、登录注册、找回密码、会员、友链、内容分享、图片压缩等页面
* 移动端导航栏 Logo 尺寸优化：手机端高度 34px、平板端 38px，桌面端保持原尺寸
* 个人中心移动端适配：个人信息、账号设置、我的简历 / 在线简历、我的评论、简币明细、导出记录、AI 生成 / 诊断 / 优化记录、组织管理等列表
* 在线简历设计器移动端适配：编辑面板改为底部抽屉，修复日期范围行堆叠、嵌套列表操作按钮、富文本工具栏、样式抽屉全宽、标题输入框自适应、日期 / 颜色 popover 溢出、圆形删除按钮变形等问题
* 设计器底部工具栏移动端适配：`ViewJsonDrawer`、`ThemeStyleSettingDrawer`、`ModuleStyleSettingDrawer`、`AddAnyModuleDrawer` 增加 `append-to-body`，移动端点击模块缩略图直接添加，导入简历弹窗改卡片布局，帮助提示改为居中弹窗
* AI 简历诊断弹窗移动端优化：模型选择区由三列改为单列全宽卡片，长模型名自动省略，弹层限制高度并独立滚动，底部按钮等宽固定可见
* 预览 PDF 弹窗优化：增加标题与副标题、进度与加载状态、提示卡片、“取消等待”、错误状态与重试按钮、请求序号防竞态；`exportPdfPreview` 改为异步 `try / catch` 返回 `null`，避免请求失败一直转圈
* 模板预览弹窗移动端优化：`PreviewImage` 内图片按视口等比缩放并完整居中，新增安全区适配、关闭按钮优化、遮罩点击关闭与预览层层级提升
* 模板卡片移动端交互优化：触屏端不再常显模糊遮罩与“立即免费制作”按钮，仅保留右上角预览入口，整卡点击仍可直接进入制作
* 客服二维码弹层优化：改为三列网格布局，弹层高度由约 417px 降至约 190px，小屏自动收窄并处理长名称省略
* 管理端高频列表新增移动卡片展示，隐藏桌面表格；筛选表单、日期范围选择器与编辑 / 新增弹窗移动端重新排版；菜单管理等树形表格与导入会员 Excel 预览保留横向滚动
* 旧版设计器与积木功能清理：移除积木相关页面、路由、API、store、字体与资源，旧入口保留重定向；移除旧设计器入口与无引用代码，保留旧共享渲染栈兼容历史模板
* 依赖与构建说明同步：`package.json` 版本更新为 `2.6.6`，README 构建检查补充 111 个模板页校验、`NotoSansKR-*.woff2` 字体产物与移动端验证说明

### 修复
* 修复移动端刷新页面每次弹出“在电脑端访问体验更佳”通知的问题，改为底部提示条并增加 7 天冷却机制
* 修复 A4 打印 / PDF 导出命中移动端响应式样式的问题：全项目宽度媒体查询统一改为 `@media screen and (...)`，`body overflow-x: hidden / clip` 仅在屏幕媒体查询内生效，避免打印时缩放、裁切或布局错乱
* 修复韩文简历在线上导出 PDF 无法显示韩文的问题，通过内置 `Noto Sans KR` 字体与简历字体栈兜底解决
* 修复移动端 AI 简历诊断弹窗内容左右裁切、模型选项撑破宽度、按钮超出屏幕的问题
* 修复移动端点击模板预览后图片被裁切、溢出视口、关闭按钮拥挤及被客服悬浮按钮遮挡的问题
* 修复移动端模板卡片遮罩常显、客服二维码弹层过高、移动端导航 Logo 过大等体验问题
* 修复移动端编辑抽屉日期范围、嵌套列表操作按钮、popover 溢出等交互问题
* 修复管理端菜单树形表格、导入会员表格在移动端横向溢出及弹窗内容被裁切的问题

## [2.6.5] - 2026.12.24
### 新增
* 新增 `deploy/` 前端 Docker 部署目录：多阶段 `Dockerfile`（`node:22-alpine` + pnpm + Chromium 执行 `build:ssr`，运行阶段 `nginx:alpine`）、`docker-compose.yml`（容器 `resume-web`，只读挂载服务器已有 Nginx 配置/证书/nav/tools）、`web.env.example`、`deploy.sh`、`deploy-remote-build.sh`
* 新增 `npm run deploy` 交互式前端部署菜单和 `deploy:build`、`deploy:remote`、`deploy:remote-build`、`deploy:status`、`deploy:rollback`、`deploy:clean`、`deploy:init` 命令
* 新增菜单 12「本地构建一键部署」和 `npm run deploy:local` 命令：本机执行 `pnpm run build:ssr`，校验 `dist/index.html`/`dist/template` 后用 `deploy/Dockerfile.dist` 打包 `dist` 镜像并推送 ACR、远程部署；检测到预渲染残留错误提示或模板缺失时自动中止，避免发布异常页面
* 支持一键构建 `build:ssr` 镜像并推送到 ACR 新仓库 `<命名空间>/maobu-front`、上传部署文件、远程启动 `resume-web`、健康检查、旧容器冲突自动重命名、镜像版本回滚、Docker 垃圾清理、服务器源码构建和 SSH 免密登录配置
* 自动复用旧 `resume-web` 容器的 Nginx 配置/证书/tools/nav/onenav 挂载路径（`docker inspect` 读取 Mounts 并写回 `web.env`），服务器无需提前配置这些路径，简化部署准备
* 新增全新服务器/清空重装初始化文件上传：本地 `deploy/server-assets/` 保存 `nginx-nav.conf`、`certs`、`nav/certs`、`tools/certs`、`tools/dist`、`onenav/certs`；部署预检查发现服务器缺少这些文件时会询问并自动打包上传到 `/www/wwwroot/resume-design`；`docker-compose.yml` 增加 `onenav/certs`（joblife.cn 证书）挂载
* 新增 `deploy/README.md` 前端部署文档

### 优化
* 修复 `package.json` 缺少 `build` 脚本的问题：新增 `"build": "npm run build:ssr"`，同时把 `deploy` 脚本改为调用前端部署 CLI
* 清理前端项目中不再需要的文件：移除旧 `Dockerfile`、`Dockerfile.php`、`php-fpm.conf`、`docker-compose.yml`、`docker-compose-nav.yml`、`nginx.conf`、`nginx-nav.conf`（已由 `deploy/` 与服务器 `server-assets` 取代）、44MB 的 `dist.zip` 和 `dist1222备份.zip`、旧 `.temp/prerender-data.json`、空的 `certs` 占位证书、旧的 GitHub Actions 部署 workflow（main.yml / develop.yml）
* `.gitignore` 增加 `.temp`、`certs`、`dist*.zip`、`deploy/web.env`、`deploy/server-assets/` 排除；README 构建说明更新为 build:ssr 并链接 `deploy/README.md`
* 重写 `deploy/README.md` 为小白版前端部署文档：按“谁在哪里、服务器准备、首次部署、清空重装、更新、回滚、清理、SSH 免密、常见问题、命令速查”分步说明，并补充 `onenav/certs` 挂载与 `server-assets` 自动上传流程
* 开源适配：部署文档/示例中的个人服务器 IP、ACR 实例地址、账号等改为占位符；新增 `deploy/server-assets.example/`（简化 Nginx 配置示例与说明）；部署前若 `web.env` 缺失或仍有占位符，CLI 会明确列出缺少项并提示用菜单 7 配置向导
* 修复前端 Dockerfile 在 Alpine 新版本中 `apk add chromium` 触发 `gtk+3.0` 报错 `Error loading shared library libXau.so.6 / libmd.so.0` 的问题：显式增加安装 `libxau`、`libxdmcp`、`libmd`
* 修复 Linux 大小写敏感导致的 `build:ssr` 失败：`ResumeFunctionIntroduce.vue` 引用 `aiedit.svg` 但仓库文件名为 `AIedit.svg`，已将图片重命名为 `aiedit.svg`
* 修复服务器 `deploy/server-assets/` 文件缺失或被误创建为目录时的恢复逻辑：上传初始化文件前自动清理同名目录再解压；服务器预检不再把宿主机源文件已丢失的旧 `resume-web` 挂载当作可用，并明确提示需恢复的路径
* 修复前端容器在部分服务器上启动报 `nginx: [crit] pwrite() "/run/nginx.pid" failed (1: Operation not permitted)` 的问题：运行阶段基础镜像由浮动 `nginx:alpine` 改为固定 Debian 版 `nginx:1.31.11`（与旧版可用镜像一致，规避 nginx Alpine 1.31.x 的已知 pid 写入缺陷）
* 前端 `version` 更新为 `2.6.5`，描述更新为猫步简历前端项目说明

## [2.6.4] - 2026.4.20
### 优化
* 签到弹窗优化

## [2.6.3] - 2026.4.16
### 优化
* AI智能简历生成优化

## [2.6.2] - 2026.4.13
### 优化
* 优化seo

## [2.6.1] - 2026.4.9
### 新增
* 新增分享到小红书获取简币功能
* 新增简历诊断报告预览功能
* 新增下载诊断报告为png图片功能

## [2.6.0] - 2026.4.8
### 优化
* 优化诊断报告个人中心展示问题

## [2.5.9] - 2026.4.7
### 新增
* 简历诊断报告新增目标岗位和岗位JD
### 优化
* 优化简历诊断报告UI


## [2.5.8] - 2026.4.3
### 新增
* 新增上传文件简历诊断功能
* 新增复制简历内容进行简历诊断功能
* 新增选择已有简历进行简历诊断功能
* 简历诊断报告重构

## [2.5.7] - 2026.3.30
### 新增
* 新增导出JSON文件功能
### 优化
* 优化导出弹窗样式

## [2.5.6] - 2026.3.29
### 优化
* 优化导出弹窗样式
* 修复偶现导出进度弹窗不出现问题

## [2.5.5] - 2026.3.28
### 新增
* 新增连续签到获得简币功能
* 新增每日最高在线人数统计功能
* 新增全局字体颜色设置

## [2.5.5] - 2026.3.26
### 优化
* 优化签到弹窗UI

## [2.5.5] - 2026.3.24
### 新增
* 新增表格功能

## [2.5.4] - 2026.3.23
### 优化
* 优化历史诊断记录图标样式
* 优化获取简币弹窗样式
* 优化简历诊断页UI
* 优化简币购买UI

## [2.5.3] - 2026.3.18
### 新增
* 新增在线人数统计功能

## [2.5.2] - 2026.3.17
### 优化
* 修复日期选择至今bug
* 修复重置失败问题
* 优化word简历模版下载页UI

## [2.5.1] - 2026.3.16
### 新增
* 新增版本列表功能
* 重构翻译弹窗UI

## [2.5.0] - 2026.3.15
### 优化
* 管理端下载记录bug修复

## [2.4.9] - 2026.3.14
### 新增
* 个人中心新增导出记录页面
* 新增导出文件存储功能
* 管理端新增导出记录查询接口

## [2.4.8] - 2026.3.12
### 优化
* 重构个人中心样式
* 修复校园经历ssr打包后p标签不兼容问题

## [2.4.7] - 2026.3.6
### 优化
* 优化会员充值页面

## [2.4.6] - 2026.3.5
### 优化
* 简历中项目经验、实习经验等项目内容，自适应长度
* 首页模版卡片样式优化
* 工作时间的“至今”可以手动编辑了

## [2.4.5] - 2026.3.2
### 新增
* 新增朋友圈分享得简币
* 新增得简币详细流程
### 优化
* 优化积分记录查询
* 优化新增积分记录时，用户邮箱输入框提示
* 优化新增积分记录时，记录原因输入框提示

## [2.4.4] - 2026.2.26
### 新增
* 新增AI简历生成查询
* 个人中心新增菜单
### 优化
* 优化footer

## [2.4.3] - 2025.9.17
### 新增
* 新增AI智能生成markdown简历
### 优化
* 优化footer

## [2.4.2] - 2025.9.2
### 优化
* 修复已知bug

## [2.4.1] - 2025.8.27
### 优化
* SEO优化

## [2.4.0] - 2025.8.18
### 新增
* 将文章列表打包入sitemap.xml

## [2.3.9] - 2025.8.11
### 新增
* 新增预渲染和spa渲染打包方式
* 新增简历详情页预渲染打包
* 首页只预渲染footer
### 优化
* 解决预渲染后，footer闪现问题

## [2.3.8] - 2025.8.5
### 优化
* 首页与渲染优化
* 图标库引入优化

## [2.3.7] - 2025.8.4
### 新增
* 首页开启打包预渲染

## [2.3.6] - 2025.8.2
### 新增
* 新增预渲染功能
* footer预渲染

## [2.3.5] - 2025.7.25
### 新增
* 首页新增功能卡片
* 新增AI文件简历诊断
* 个人中心新增AI诊断记录

## [2.3.4] - 2025.7.24
### 新增
* 新增组织管理员面板
* 新增json转换markdown方法
### 优化
* 导出markdown采用json转markdown
* AI简历诊断使用markdown文档

## [2.3.3] - 2025.7.23
### 新增
* 新增组织入驻页面
* 调整简历制作页面UI

## [2.3.2] - 2025.7.21
### 新增
* 新增组织管理员入口
* 新增组织管理员查询组织用户
* 新增组织管理员查看易支付订单信息
* 新增组织管理员查看当面付信息

## [2.3.1] - 2025.7.16
### 新增
* 组织新增logo

## [2.3.0] - 2025.7.15
### 新增
* 组织管理新增赠送会员选项
* 会员管理新增组织渠道
### 优化
* 修改永久更新版价格

## [2.3.0] - 2025.7.14
### 新增
* 新增组织用户登录
* 后台新增组织相关接口
* 会员列表新增组织字段
### 优化
* 优化支付弹窗样式

## [2.2.9] - 2025.7.13
### 优化
* 优化配置
* 升级依赖后处理样式问题

## [2.2.8] - 2025.7.12
### 优化
* element-plus升级
* vite升级
* sass升级
* 其余相关依赖升级等

## [2.2.7] - 2025.7.10
### 新增 
* 新增组织成员批量导入
* 新增管理员单独增加用户
* 用户邮箱模糊搜索

## [2.2.6] - 2025.7.9
### 新增 
* 新增组织关系管理
* 用户简历新增所属组织
* 新增单个用户或者组织全站免费

## [2.2.5] - 2025.7.3
### 优化
* 支付成功后，给出是否刷新当前页提示
* 生成markdown传递ai模型

## [2.2.4] - 2025.7.2
### 优化
* 升级vite6版本以及相关依赖

## [2.2.3] - 2025.7.1
### 优化
* 优化AI模型的交互方式，模型列表获取优化

## [2.2.2] - 2025.6.26
### 优化
* 新增客服组件

## [2.2.1] - 2025.6.25
### 优化
* 优化简币不足时仍能调用AI生成简历接口

## [2.2.0] - 2025.6.24
### 新增
* 新增AI失败调用回调
* 新增AI调用日志页面

## [2.1.9] - 2025.6.20
### 新增
* 支付宝充值会员时，添加会员类型参数

## [2.1.8] - 2025.6.19
### 修复
* 修复导入简历数据回显bug

## [2.1.7] - 2025.6.18
### 优化
* 优化会员购买逻辑

## [2.1.6] - 2025.6.17
### 新增
* 新增导入其它简历数据功能，实现模版数据互通
### 优化
* 优化简历分类列表样式

## [2.1.5] - 2025.6.14
### 新增
* 管理端新增每日签到人数统计

## [2.1.4] - 2025.6.12
### 优化
* 导出简历PDF防抖
* 优化获取简币弹窗样式

## [2.1.3] - 2025.6.9
### 优化
* 旧版本简历打印传参新增页数
* 页面title前添加猫步简历
* 管理员可查看简历JSON

## [2.1.3] - 2025.6.9
### 优化
* 打印接口新增打印页数

## [2.1.2] - 2025.6.5
### 优化
* 优化计数器UI
### 新增
* 新增简历预览、与打印效果一致

## [2.1.1] - 2025.5.28
### 优化
* 优化后台代码截图
* 优化关键词和title
* 优化打包警告

## [2.1.0] - 2025.5.27
### 新增
* 会员支持下载markdown文件
### 优化
* 优化部分代码警告
* 优化已知问题

## [2.0.9] - 2025.5.22
### 新增
* 增加易支付订单退款功能
* 增加支付宝订单退款功能
* 增加永久版源码购买用户列表

## [2.0.8] - 2025.5.21
### 新增
* 上线管理视图数据大屏看板
* 添加是否购买永久版标识位
### 修复
* 修复源码购买图片错误bug

## [2.0.7] - 2025.5.20
### 新增
* 添加隐私协议和服务条款配置

## [2.0.6] - 2025.5.19
### 优化
* 优化源码价格
* 699版本源码打包

## [2.0.5] - 2025.5.15
### 优化
* 优化签到日历展示样式

## [2.0.4] - 2025.5.14
### 新增
* 新增获取用户签到日历接口
* 新增随机好运话术

## [2.0.3] - 2025.5.12
### 新增
* 开启和关闭职行AI推广配置
### 优化 
* 易支付订单通知回调时，未查询到订单但是支付成功了，需要插入订单信息

## [2.0.2] - 2025.5.08
### 新增
* 易支付微信支付添加跳转页面支付功能
### 优化 
* 支付宝和微信支付图标

## [2.0.1] - 2025.5.06
### 新增
* 管理端可开启或关闭邀请注册功能

## [2.0.0] - 2025.4.24
### 优化 
* 优化部署配置项相关文件  
* 优化部分代码结构
### 修复
* 修复部分已知bug
### 新增
* 新增项目更新日志文档
* 新增特殊渠道获取用户简历数据JSON接口