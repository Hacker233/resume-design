# Template Studio · 模板预设生成器

用于快速生成不同风格的新简历模板：选择预设主题，或从行业职业内容库（31 个行业 / 76 个职业 / 5 档工作年限）按职业与年限生成对应内容，也可传入自定义内容 JSON，即可自动产出完整模板包：

```text
<outDir>/
├── template.json   # 可直接导入设计器 / 模板库
├── meta.json       # 模板市场元信息（含预设、字体、模块列表、全新物料映射、变体序号、模板指纹、发布信息）
├── materials.json  # 本次生成的全新专属物料清单与源码改动文件（开启新物料时生成）
├── preview.png     # 完整长图预览（默认自动渲染）
├── cover.png       # 600 × 800 封面图（默认自动渲染，截取简历顶部 3:4 区域）
├── preview.html    # 本地预览报告（默认自动渲染，浏览器打开可同时查看预览、封面与模块信息）
└── README.md       # 模板说明
```

## 内置预设：12000 套主题

由 **30 种版式原型 × 40 套主题配色 × 10 种字体风格**组成，预设 ID 格式为 `<版式>-<配色>-<字体>`。

### 30 种版式原型

| 版式 ID | 名称 | 分类 | 说明 |
| --- | --- | --- | --- |
| `songlan` | 暖白双栏 | 创意双栏 | 松岚暖白双栏结构，左侧深色信息栏 + 右侧暖白内容区 |
| `songlan-material` | 物料单栏 | 松岚物料 | **使用「松岚暖白」系列 13 个新物料**：`ResumeTitle_4`、`BaseInfo_14`、`JobIntention_11`、`EduBackground_13`、`SkillSpecialties_17`、`CampusExperience_12`、`InternshipExperience_12`、`WorkExperience_12`、`ProjectExperience_12`、`Awards_13`、`Hobbies_13`、`SelfEvaluation_11`、`WorksDisplay_11`，并挂载 `ModuleTitle_20` 细线标题 |
| `classic-ink` | 典雅单栏 | 经典单栏 | 双色典雅简洁版式，经典耐看 |
| `classic-minimal` | 简约单栏 | 经典单栏 | 简约轻快、留白舒适 |
| `header-card` | 名片头单栏 | 经典单栏 | 深色名片式抬头 + 单栏内容 |
| `editorial-bar` | 编辑竖条单栏 | 创意单栏 | 左侧编辑竖条 + 单栏内容 |
| `curve-label` | 曲线标签单栏 | 创意单栏 | 曲线标签装饰 + 单栏内容 |
| `double-tone` | 双色标签单栏 | 创意单栏 | 双色标签标题 + 单栏内容 |
| `deep-blue-cols` | 深蓝双栏 | 经典双栏 | 深蓝侧栏 + 右侧内容区，13 个模块 |
| `watermark-classic` | 水印单栏 | 经典单栏 | 水印标题块 + 单栏内容 |
| `gray-classic` | 灰调单栏 | 经典单栏 | 灰调块面标题 + 单栏内容 |
| `tech-creative` | 科技创意单栏 | 创意单栏 | 科技感线条与模块化标题 |
| `line-label` | 线条标签单栏 | 创意单栏 | 线条标签标题 + 单栏内容 |
| `ink-wash` | 水墨国风单栏 | 创意单栏 | 水墨中国风标题 + 单栏内容 |
| `gray-yellow-cols` | 灰黄双栏 | 时尚双栏 | 浅灰侧栏 + 高亮强调色标题，13 个模块 |
| `pro-atmospheric` | 专业大气单栏 | 经典单栏 | 顶部色条 + 专业大气标题栏 |
| `table-grid` | 表格风单栏 | 表格风 | 表头色块 + 网格边框 + 列对齐的表格风单栏，使用 13 个 Table Grid 专属物料与 `ModuleTitle_21` 表头 |
| `classic-titlebar` | 经典标题栏单栏 | 经典单栏 | 彩色标题栏 + 经典单栏内容 |
| `trade-cols` | 深灰侧栏双栏 | 时尚双栏 | 深灰侧栏 + 右侧内容区，13 个模块 |
| `fashion-cols` | 浅灰侧栏双栏 | 时尚双栏 | 浅灰侧栏 + 双色标题，13 个模块 |
| `blue-clean` | 蓝白清爽单栏 | 经典单栏 | 蓝白清爽线条 + 单栏内容 |
| `teacher-modern` | 教师现代单栏 | 经典单栏 | 蓝紫主色 + 清新点缀的现代单栏 |
| `classic-clean` | 经典简洁蓝单栏 | 经典单栏 | 经典简洁蓝单栏，留白舒适 |
| `auto-design` | 汽车设计单栏 | 创意单栏 | 蓝紫强调色 + 卡片式模块 |
| `content-ops` | 内容运营单栏 | 创意单栏 | 精简模块 + 重点突出 |
| `foreign-trade` | 外贸专员单栏 | 经典单栏 | 深色标题格 + 13 个模块 |
| `tech-lead` | 高级前端单栏 | 创意单栏 | 蓝色科技点缀 + 模块化单栏 |
| `nurse-care` | 医护关怀单栏 | 经典单栏 | 温和蓝紫点缀 + 清晰单栏 |
| `music-art` | 音乐艺术单栏 | 创意单栏 | 橄榄绿艺术点缀 + 灵活单栏 |
| `actuary-plan` | 精算专业单栏 | 经典单栏 | 专业稳重的经典单栏 |

> 物料单栏的基准模板 `tools/template-studio/bases/songlan-material.json` 是从设计器里的真实物料 schema（`src/views/createTemplate/designer/schema`）和默认 `customCss` 自动组装出来的，可用 `node tools/template-studio/build-material-base.mjs` 重新生成。
>
> 表格风单栏的基准模板 `tools/template-studio/bases/table-grid.json` 同样由真实 Table Grid 物料 schema + 默认 `customCss` 自动组装，可用 `node tools/template-studio/build-table-base.mjs` 重新生成；对应 13 个模块物料 + `ModuleTitle_21` 已在前端设计器注册并带缩略图。

> 物料单栏的基准模板 `tools/template-studio/bases/songlan-material.json` 是从设计器里的真实物料 schema（`src/views/createTemplate/designer/schema`）和默认 `customCss` 自动组装出来的，可用 `node tools/template-studio/build-material-base.mjs` 重新生成。
>
> 其余版式基于现有模板的模块结构，生成时同样会重新生成模板 ID、模块 ID 并注入内容。**从当前版本开始，每次生成默认会基于基准模板克隆出一套全新的专属物料组件**（Vue + schema + customCss + 缩略图 + 自动注册，详见下方「全新专属物料组件」）；如果只想复用现有物料、不修改源码，可加 `--reuse-materials`。

### 40 套主题配色

前 20 套：`pine` 松岚暖白、`ink` 墨岩暖白、`violet` 午夜紫、`rose` 玫瑰沙暖、`ocean` 海盐蓝、`sage` 雾松青、`olive` 橄榄奶油、`mocha` 咖啡拿铁、`onyx` 黑金极简、`burgundy` 勃艮第红、`slate` 藏蓝银、`forest` 墨绿金、`plum` 葡萄紫、`caramel` 焦糖奶油、`celadon` 青瓷灰、`mulberry` 梅子粉、`deepsea` 深海青、`graphite` 石墨橙、`moss` 森林芥黄、`dusty` 雾蓝紫。

新增 20 套：`terracotta` 赤陶暖棕、`jade` 翡翠绿、`sapphire` 蓝宝石、`coral` 珊瑚粉、`mustard` 芥末黄、`mint` 薄荷绿、`lavender` 薰衣草、`copper` 紫铜棕、`peacock` 孔雀蓝绿、`matcha` 抹茶绿、`indigo` 靛青蓝、`apricot` 杏桃暖、`eucalyptus` 尤加利、`wisteria` 紫藤、`steel` 钢青灰、`teal` 湖水青、`beech` 山毛榉、`lotus` 莲花粉、`cobalt` 钴蓝、`basalt` 玄武黑。

### 10 种字体风格

| 字体 ID | 名称 | 正文 / 标题字体 |
| --- | --- | --- |
| `default` | 原版字体 | 保留基准模板原有字体搭配 |
| `songti` | 书宋典雅 | 方正书宋简体 / 方正黑体简体 |
| `heiti` | 黑体商务 | 方正黑体简体 / 方正黑体简体 |
| `kaiti` | 楷体文雅 | 方正楷体简体 / 方正黑体简体 |
| `fangsong` | 仿宋公文 | 方正仿宋简体 / 方正黑体简体 |
| `puhui` | 普惠现代 | 阿里巴巴普惠体 / 阿里巴巴普惠体 |
| `yuanti` | 圆体亲和 | 圆体 / 蒙黑体 |
| `biaozhun` | 标准雅致 | 标准体 / 方正书宋简体 |
| `menghai` | 蒙黑硬朗 | 蒙黑体 / 蒙黑体 |
| `shuhei` | 数黑潮酷 | 阿里妈妈数黑体 / 阿里妈妈东方大楷 |

> 以上字体均已在 `src/assets/font/font.css` 或 `designerFont.css` 中通过 `@font-face` 引入，预览与 PDF / PNG 导出页面共用同一套字体资源；`--validate-presets` 会校验这 10 种字体组合下 12000 套预设仍互不重复。若在 `presets.mjs` 中新增字体风格，请同步确认该字体已在 `@font-face` 或服务端字体目录中可用。

示例预设 ID：

```text
songlan-pine-default                    松岚暖白双栏（原版字体）
songlan-violet-kaiti                    午夜紫双栏 · 楷体文雅
songlan-material-pine-default           松岚暖白物料单栏（13 个新物料）
songlan-material-pine-songti            松岚暖白物料单栏 · 书宋典雅
classic-ink-slate-heiti                 藏蓝银典雅单栏 · 黑体商务
header-card-burgundy-puhui            勃艮第红名片头单栏 · 普惠现代
editorial-bar-mocha-fangsong            咖啡拿铁编辑竖条单栏 · 仿宋公文
```

兼容旧版 ID：

- 旧的两段式 ID（如 `songlan-pine`、`classic-ink-slate`、`header-card-burgundy`）会自动映射到对应 `-default` 预设（原版字体），行为与升级前一致。
- 旧版别名同样保留：

| 旧 ID | 对应新预设 |
| --- | --- |
| `songlan` | `songlan-pine-default` |
| `ink-editorial` | `songlan-ink-default` |
| `midnight-violet` | `songlan-violet-default` |
| `rose-sand` | `songlan-rose-default` |
| `classic-ink` | `classic-ink-slate-default` |
| `classic-forest` | `classic-minimal-forest-default` |
| `classic-burgundy` | `header-card-burgundy-default` |
| `editorial-coffee` | `editorial-bar-mocha-default` |

## 快速开始（推荐：交互式向导）

直接运行，无需记参数：

```bash
npm run template:studio
```

向导打开后会先选择操作：

1. **生成新模板**（默认，回车即可；只生成本地，不会上传线上）
2. **静态自检**（等于 `npm run template:studio:verify`）
3. **完整自检**（静态 + 浏览器运行时检查，等于 `npm run template:studio:verify:runtime`，需要本地 dev server）
4. **查看预设列表 / 搜索**（等于 `--list`）
5. **发布本地已生成模板包**（用于本地验证 `preview.html` 完成后上线，支持选择最近生成的模板包）

选择「生成新模板」后会依次询问：

1. **选择版式与风格**（30 种版式，含表格风、13 个新物料的「物料单栏」及经典 / 创意 / 时尚单双栏）
2. **选择主题配色**（40 套配色，输入编号 / 配色 ID / `r` 随机）
3. **选择字体风格**（10 种字体，输入编号 / 字体 ID / `r` 随机）
4. **选择内容来源**
   - `1` 从行业 / 职业内容库选择（默认）：按「行业 → 职业 → 工作年限」三级选择，自动生成该职业对应的工作经历、项目、技能、奖项与自我评价
   - `2` 使用默认示例内容（猫步简历 · 产品经理）
   - `3` 读取本地 JSON 文件（字段可只写需要覆盖的部分）
5. **填写模板名称与目标岗位**（直接回车使用默认值；内容库来源会自动带出对应职业）
6. **可选自定义**模板风格 / 用途 / 行业 / 职位（内容库来源会自动带出所属行业、职业与社招 / 校招用途）
7. **输出设置（仅本地生成参数）**（每一项都会标明「回车=是 / 否」，直接回车即使用推荐默认值）
   - `1. 专属物料`：是否生成全新 Vue / schema / customCss / 缩略图并自动注册；**回车默认是**，输入 `n` 改为复用现有物料（仅生成模板 JSON）
   - `2. 预览图`：是否渲染 `preview.png` / `cover.png`；**回车默认是**（传 `--no-render` 时默认否）
   - `3. 输出目录`：**回车使用默认目录**（`doc/templates/generated/<预设>-<时间>`），也可输入自定义路径
   - **本步只生成本地模板包**：不会提前上传 MinIO / 写入 MongoDB / 同步 ssr-data
8. **确认生成**：生成前展示完整摘要，**回车默认确认**；输入 `n` 取消
9. **本地生成结果与验证**：模板 JSON、专属物料、缩略图、`preview.png` / `cover.png`、`preview.html` 全部生成完成后，只保留本地并打印验证与发布指引：
   - 本地预览：`<outDir>/preview.html`
   - 验证完成后上线：
     - 方式一：重新运行 `npm run template:studio`，选择菜单 `5. 发布本地已生成模板包（验证后上线）`
     - 方式二：`npm run template:studio -- --publish-existing <outDir|latest>`
10. **验证后上线（菜单 5 / `--publish-existing`）**
   - 列出最近的本地生成模板包，展示模板名称、预设、输出目录、预览图、封面、专属物料与发布状态
   - 已发布过的模板包会阻止重复发布；缺少 `cover.png` 会拒绝发布并提示重新生成
   - 若模板包含全新专属物料：给出 1–4 编号选择（直接回车默认 1）
     - `1` 先发布模板，再自动构建并部署前端（`npm run deploy:local`，内部已包含 `build:ssr`，无需额外本地打包），推荐
     - `2` 已手动构建部署前端，跳过部署继续发布模板
     - `3` 不部署，直接发布模板到线上（不推荐，新物料部署前线上无法正常渲染）
     - `4` 取消发布，稍后手动处理（本地模板保持不变，`q` 也可取消）
     - 选择 `1` 后仍会再次确认是否发布并开始部署（**回车默认否**，需输入 `y` 才会执行发布与部署；部署耗时数分钟）
   - 非部署模式仅需确认上传线上（默认否），不再单独询问或执行本地 `build:ssr`；如需更新 `/template` 静态页、sitemap 或让新物料生效，随后执行 `npm run deploy:local`（构建与部署一次完成）
   - 发布成功后上传 MinIO 封面、写入 MongoDB、同步 `ssr-data/resume.templates.json`、更新 `meta.json` / `README.md` 与生成历史；若选择自动部署，随后执行 `npm run deploy:local`，一次构建即生成新增模板静态页并部署前端
   - 若发布成功但前端部署失败：模板与 ssr-data 已写入线上，会明确提示失败并保留本地结果，可修复后手动执行 `npm run deploy:local`
   - 所有 `q` / EOF / Ctrl+C 取消都会安全中止，不会误触发发布或部署
   - 命令行非交互模式仍可使用 `--publish` / `--publish-existing` / `--deploy-frontend` / `--build-ssr`（`--build-ssr` 仅用于特殊场景的单独本地构建，一般无需使用）

说明：

- 所有选项直接回车即可使用默认值
- 任意步骤输入 `q` 或按 `Ctrl+C` 可随时取消
- 也可以用参数预填默认值，例如 `npm run template:studio -- --interactive --preset songlan-material-pine-songti`
- 自动化 / 脚本场景仍可使用全量命令行参数

### 命令行模式

```bash
# 查看 12000 套预设总览（版式 / 配色 / 字体）
npm run template:studio -- --list

# 查看行业职业内容库（31 个行业 / 76 个职业 / 5 档工作年限，共 380 种内容组合）
npm run template:studio -- --list-contents

# 按职业 + 工作年限生成对应内容（工作年限 1 为应届 / 1 年以内，可填 1-45）
npm run template:studio -- --preset classic-ink-slate-heiti --content-role frontend --content-years 4 --reuse-materials --no-render
npm run template:studio -- --preset songlan --content-role lawyer --content-years 7 --reuse-materials --no-render

# 只指定行业时默认取该行业第一个职业；--content 会叠加在内容库内容之上
npm run template:studio -- --preset songlan --content-industry law --content-years 2 --reuse-materials --no-render

# 过滤查看：某个版式 + 配色的 10 种字体预设
npm run template:studio -- --list --archetype songlan-material --palette pine

# 搜索预设
npm run template:studio -- --list --search 物料

# 批量校验：12000 套预设互不重复，且不与现有模板重复
npm run template:studio -- --validate-presets

# 完整自检（静态检查）
npm run template:studio:verify
# 等价写法
npm run template:studio -- --verify

# 静态 + 浏览器运行时自检（需要本地 dev server 运行在 8888）
npm run template:studio:verify:runtime
# 等价写法
npm run template:studio -- --verify-runtime

# 使用预设生成（默认渲染 preview.png / cover.png，并生成一套全新专属物料组件）
npm run template:studio -- --preset songlan-material-pine-songti --out doc/templates/my-material

# 复用现有物料，不新增源码文件（仅生成模板 JSON）
npm run template:studio -- --preset classic-ink-slate-heiti --out doc/templates/my-classic --reuse-materials --no-render

# 推荐两阶段流程：先本地生成，打开 preview.html 验证后再上线
npm run template:studio -- --preset songlan-material-pine-songti --out doc/templates/my-material
npm run template:studio -- --publish-existing doc/templates/my-material
# 也可以发布最近一次生成的模板包
npm run template:studio -- --publish-existing latest

# 新物料随模板一起构建部署并发布（先发布模板，再执行 npm run deploy:local 构建部署前端）
npm run template:studio -- --publish-existing latest --deploy-frontend

# 新物料已手动构建部署前端后发布（默认不再单独本地构建）
npm run template:studio -- --publish-existing latest --allow-unpublished-materials

# 仅特殊场景需要单独本地构建静态页时（部署时一般无需使用）
npm run template:studio -- --publish-existing latest --allow-unpublished-materials --build-ssr

# 重新渲染已有模板包的 preview.png / cover.png / preview.html（2x 截图，封面更清晰）
npm run template:studio -- --refresh-preview doc/templates/my-material
# 已发布模板重新渲染后，将 cover.png 覆盖上传到原 MinIO 路径（不改 MongoDB / ssr-data）
npm run template:studio -- --refresh-preview latest --upload-cover

# 一步生成并直接发布上线（复用现有物料）：上传 MinIO 封面 + 写入 MongoDB + 同步 ssr-data
npm run template:studio -- --preset songlan-material-pine-songti --out doc/templates/my-material --reuse-materials --publish

# 发布后再构建静态预渲染页与 sitemap
npm run template:studio -- --preset songlan-material-pine-songti --out doc/templates/my-material --reuse-materials --publish --build-ssr
```

默认访问 `http://localhost:8888` 渲染预览，可通过 `--base-url` 或环境变量 `TEMPLATE_STUDIO_URL` 修改。

## 自动化自检（npm run template:studio:verify）

新增持续自检脚本，可在每次修改生成器、物料或模板后运行：

```bash
npm run template:studio:verify            # 静态自检（10 项）
npm run template:studio:verify:runtime    # 静态 + 浏览器运行时自检（14 项，需 dev server）
# 或
npm run template:studio -- --verify
npm run template:studio -- --verify-runtime
```

### 静态自检项（10 项）

1. **预设数量与结构**：校验 `30 × 40 × 10 = 12000` 套预设组合完整；
2. **预设唯一性**：校验全部预设互不重复，且不与 `ssr-data` 现有模板 / `doc/templates` 重复；
3. **基准模板完整性**：校验 `bases/songlan-material.json`、`bases/table-grid.json` 均为 13 模块，表格风 `ResumeTitle_5` 高度为 `auto`；
4. **模板结构完整性（30 种版式）**：逐一生成 30 种版式默认模板，校验模板 ID / 模块 ID 唯一，所有模块引用的 Vue 组件、schema 文件、分类 index、customCss index、registerModules、标题组件及标题 customCss 真实存在且已注册；
5. **表格风物料文件与注册**：校验 13 个表格模块 + `ModuleTitle_21` 的 Vue、schema、customCss、缩略图、分类 index、customCss index、registerModules、themeColorProps、ModuleTitle 注册完整；
6. **缩略图尺寸**：使用 `sharp` 检查 14 张缩略图尺寸，避免占位图 / 过小图片混入；
7. **显隐开关（字段级契约）**：通过 `tools/template-studio/material-contracts.mjs` 为 13 个表格模块逐字段校验（Vue 组件 + 其引用的子组件源码中必须读取 `module.props.<字段>.show` / `propShow('<字段>')`），而不是只检查代码里出现过 `show`；
8. **字体支持**：检查 10 种字体风格涉及的正文 / 标题字体均已注册在 `@font-face`；
9. **npm 脚本配置**：检查 `template:studio`、`template:studio:verify`、`template:studio:verify:runtime` 存在；
10. **行业职业内容库**：校验 `content-library.mjs` 覆盖全部行业（每个行业至少 1 个职业）、职业 ID 唯一且字段完整；对每个职业按 5 档工作年限生成内容，校验示例人物姓名均为「猫步简历」、工作 / 项目 / 技能 / 教育 / 自我评价完整；同时校验院校多样性（30+ 所）、城市薪资区间多样性（100+ 档）、持证职业覆盖（60+ 个）、证书 / 语言技能条目、职位部门、公司行业与规模、项目角色 / 背景 / 链接、求职状态与到岗时间、作品链接、`jobProfile` 完整，以及同一职业不同年限的岗位职级、职责描述、薪资与奖项有明显差异。

### 浏览器运行时自检项（追加 4 项）

需要本地前端 dev server 运行在 `http://localhost:8888`（可用 `--base-url` 修改）：

11. **表格风渲染与显隐开关**：真实渲染表格风模板并检查 13 个模块均出现；随后把全部字段的 `show` 置为 `false` 重新渲染，断言所有表格物料 DOM 文本为空（动态验证显隐开关真正生效）；
12. **全部 30 种版式渲染**：逐一渲染 30 种版式的默认模板，断言无 `pageerror`、无 `vite-error-overlay`、内容非空；
13. **10 种字体风格加载**：逐一渲染 10 种字体风格，校验 `document.fonts` 中对应正文 / 标题字体均加载成功；
14. **PDF 导出冒烟**：对表格风模板执行 `page.pdf()`，校验生成有效 PDF 且大小正常。

> 显隐回归的双重防护：除自检脚本外，使用 `table-grid` 版式生成模板（包括默认克隆全新专属物料）时，生成器会在写入文件前后分别执行 `assertTableTemplateVisibility`——任意表格物料缺失字段级显隐处理都会直接中止生成，并提示缺失字段，不会产出有问题的模板或新物料。
>
> 生成预览图时如果页面出现 Vite 错误覆盖层或 `pageerror`，现在会直接判定预览渲染失败，不再把带报错覆盖层的截图当成成功输出。

自检退出码：全部通过为 `0`，存在失败项为 `1`，可直接接入 CI 或发布前检查。建议发布前执行：`npm run template:studio:verify:runtime` + `npm run build:ssr`。

## 全新专属物料组件（默认开启）

每次生成模板时，默认会为本次模板克隆一套**全新专属物料组件**，并自动写入源码、注册到设计器：

| 产物 | 路径 | 说明 |
| --- | --- | --- |
| Vue 组件 | `src/views/createTemplate/designer/modules/<VueFolder>/<新物料名>.vue` | 克隆自原物料，文件头带自动生成说明，组件名/内部引用替换为新名 |
| 模块 schema | `src/views/createTemplate/designer/schema/modules/<分类>/<新物料名>.ts` | 使用当前模板的专属样式 `css`、`props` 与 `customProps`，`dataSource` 留空，添加时使用分类公共数据源 |
| 默认 customCss | `src/views/createTemplate/designer/schema/customCss/<分类>/<新物料名>.ts` | 使用当前模板中该模块换色 / 换字体后的专属样式作为默认样式 |
| 缩略图 | `src/views/createTemplate/designer/screenShot/<新物料名>.png` | 生成后先用当前模板的实际样式与内容重新渲染（不是原物料默认图）；`ModuleTitle` 缩略图位于 `src/assets/images/moduleTitle/` |
| 分类注册 | `schema/modules/<分类>/index.ts` | 自动追加 import 与 `list` 末尾 |
| 全局 customCss 注册 | `schema/customCss/index.ts` | 自动追加 import 与映射 |
| Vue 组件注册 | `utils/registerModules.ts` | 自动追加 import 与 `moduleComponents` 映射 |
| 主题色映射 | `dicts/themeColorProps.ts` | 自动复制原物料映射并替换 key |
| 标题物料 | `modules/ModuleTitle/index.ts` | 如模板使用了 `ModuleTitleCpt`，会生成新的 `ModuleTitle_N.vue`、customCss、缩略图并追加到标题列表 |

说明：

- **命名自动递增**：按现有最大编号 +1，例如 `BaseInfo_15`、`WorkExperience_13`、`ModuleTitle_21`，不会覆盖已有物料。
- **支持图片模块**：自动生成模板如包含 `Image_1` 图片模块，会按 `Image_N` 自动克隆新的 Vue / schema / customCss / 缩略图并完成分类、全局与主题色注册，不会因新增 `image` 分类报错。
- **模板 JSON 使用新物料**：`componentsTree[].componentName` 和 `customProps.ModuleTitleCpt` 会替换为新物料名；`meta.json` 的 `new_materials` 与 `materials.json` 记录完整映射、文件列表与修改的注册文件。
- **缩略图真实渲染**：新物料生成后会在预览图渲染成功时，使用本地 dev server 按当前模板的样式、`customCss` 与内容单独渲染每张新物料缩略图（`BaseInfo_N`、`WorkExperience_N`、`ModuleTitle_N` 等），不再是复制来源物料的旧占位图；标题物料缩略图会选取引用该标题的模块（优先求职意向 / 奖项 / 兴趣爱好）渲染。若 dev server 不可用，会临时保留来源缩略图并提示。
- **重新渲染已有模板的新物料缩略图**：可执行 `npm run template:studio -- --refresh-thumbnails <outDir>`，只会更新新物料缩略图图片，不会重新生成或修改 `template.json`、`meta.json`，也不会触发线上发布。
- **重新渲染已有模板的预览图 / 封面**：可执行 `npm run template:studio -- --refresh-preview <outDir>`，按 2x 设备像素比重新截图生成 `preview.png`、`cover.png`（600×800）与 `preview.html`；加 `--upload-cover` 可将新封面覆盖上传到已发布模板的原 MinIO 路径。
- **模板专属物料说明**：新物料 schema 的 `dataSource` 为 `{}`（设计器拖入时按分类公共数据源初始化）；缩略图仅用于素材面板展示；模板 JSON 中的 `dataSource` 仍保存当前模板的示例内容。
- **设计指纹不受影响**：模板指纹仍在重命名物料之前计算，重复检测基于版式 / 配色 / 字体 / 内容，不会因为每次克隆新物料名而绕过去重。
- **不改动 `dataSource` 内容**：新 schema 的 `dataSource` 为 `{}`，设计器拖入新物料时按分类公共数据源初始化，不会把当前简历内容写死到物料默认值里。
- **需要重新构建 / 部署前端**：新物料是前端源码的一部分，生成后需要执行 `npm run build:ssr`（或构建）并部署前端，线上模板详情页才能加载这些新组件。
- **复用现有物料**：加 `--reuse-materials`（或 `--no-new-materials`）即可跳过物料脚手架，只生成模板 JSON。
- **清理**：新物料文件与注册改动可用 `git status` 查看，`materials.json` 列出了本次新增与修改的文件，可据此手动或 `git checkout` 回退。

## 自动发布上线（MinIO + MongoDB + ssr-data）

使用 `--publish`（或在交互式向导中回答「是」）后会自动执行：

1. **上传封面到 MinIO**
   - 读取 `deploy/web.env` 中的 `DEPLOY_SERVER`，通过 SSH 连接线上服务器
   - 读取服务器 `/www/wwwroot/resume-server/deploy/server.env`
   - 将 `cover.png` 复制到 `$MINIO_DATA_DIR/resume/createTemplate/studio-<预设>-<短ID>-cover.png`
   - 生成公开地址写入 `template_cover`，默认前缀 `https://maobucv.com:9000/resume/createTemplate/`，可用 `--cover-base-url` 覆盖
2. **写入 MongoDB**
   - 通过 `resume-mongodb` 容器的 `mongoimport` 写入 `templates` 集合
   - 默认 `template_status = 1`（已通过）；可用 `--status 3` 写入待审核状态
   - 模板 JSON、封面色号、创建/更新时间等字段与线上现有模板保持一致
   - 写入后立即用 `ObjectId` 回查校验，失败会报错
3. **同步前端快照**
   - 将同一条模板记录追加到 `ssr-data/resume.templates.json`
   - 记录 `meta.json` / `README.md` 中的 `template_id`、`template_cover`、`template_status`、`published_at`
4. **可选静态构建（一般无需单独执行）**
   - 正常上线推荐 `--publish-existing ... --deploy-frontend`（或菜单 5 选择 `1`）：先发布模板，再由 `npm run deploy:local` 在部署流程中统一执行 `build:ssr`，更新 `/template` 静态页、`sitemap.xml` 与 `sitemap.html` 并发布前端，无需在发布时单独本地构建
   - 仅在特殊场景需要单独本地构建时才加 `--build-ssr`；未构建部署前端时静态页不会在线上更新

发布相关参数：

- `--publish-existing <outDir|latest>`：**推荐的上线方式**，发布本地已生成并验证过的模板包（不少于二次确认，展示摘要、检查已发布/封面/新物料部署状态）；`latest` 自动选择最新生成的模板包；不修改本地模板 JSON，完成后更新 `meta.json` / `README.md` 发布信息
- `--deploy-frontend`：与 `--publish-existing` 联用，先发布模板，再自动执行 `npm run deploy:local`（内部执行 `pnpm build:ssr` → 校验 dist → 打包推送镜像 → 远程部署前端），一次构建同时生成新模板静态页并部署新物料；部署失败会明确提示并保留本地结果
- `--refresh-preview <outDir|latest>` / `--upload-cover`：重新渲染已有模板包的预览图与封面（2x 截图），可选覆盖上传到已发布模板的原 MinIO 封面路径
- `--publish`：生成时直接发布（与默认的新物料同用时需要 `--allow-unpublished-materials`，或加 `--reuse-materials` 复用现有物料）
- `--status <1|3>`：入库状态，默认 `1`（已通过），`3` 为待审核
- `--cover-base-url <url>`：封面 URL 前缀
- `--cover-name <name>`：自定义封面文件名
- `--build-ssr` / `--no-build-ssr`：仅特殊场景需要单独本地执行 `build:ssr` 时使用；使用 `--deploy-frontend` 时无需此参数（部署命令已包含构建）
- `--new-materials` / `--reuse-materials`：是否生成全新专属物料组件（默认生成，`--reuse-materials` 跳过源码修改）
- `--allow-unpublished-materials`：新物料未部署前端时仍强制发布（不推荐，线上模板在部署前无法正常渲染）

> 发布依赖本机 SSH 免密登录线上服务器，以及本地 dev server 可用（用于渲染 `cover.png`）。

## 本地查看与验证（未上传 MinIO 前）

生成完成但还没有选择上传线上时，所有内容都保存在本地输出目录，可直接验证：

- **双击 / 浏览器打开 `<outDir>/preview.html`**：本地预览报告，同时展示 `preview.png` 完整预览、`cover.png` 600×800 封面和模块信息；纯本地文件，不会触发上传 MinIO / MongoDB。
- 也可以直接打开 `<outDir>/preview.png`（完整长图）或 `<outDir>/cover.png`（上传线上时使用的封面图）。
- 查看 `<outDir>/meta.json`（预设、配色、字体、内容来源、`content_profile`、`style_fingerprint`、`similar_structure_templates` 等）与 `<outDir>/template.json`（完整模板 JSON）。
- 生成器完成渲染后会在终端输出 `本地预览：<outDir>/preview.html`；交互式向导完成后也会打印该路径。
- 如需检查生成器整体状态，执行 `npm run template:studio:verify`。
- 确认预览满意后再上线：
  - 交互式：重新运行 `npm run template:studio`，选择 `5. 发布本地已生成模板包（验证后上线）`
  - 命令行：`npm run template:studio -- --publish-existing <outDir|latest>`（新物料需先构建部署前端：交互式菜单 5 可选择自动执行 `npm run deploy:local` 后上线，或命令行加 `--deploy-frontend`；确认已手动部署后可加 `--allow-unpublished-materials`）
  - 未部署前端的新物料默认不会直接发布；已经发布过的模板包也会拒绝重复发布

## 唯一性保证（不允许生成重复模板）

每次生成都会执行以下校验：

1. **重新生成 ID**：模板根 ID（32 位）+ 所有模块 ID（8 位）每次生成都会重新创建，避免导入时冲突。
2. **计算模板指纹与视觉样式指纹**：
   - 模板指纹：移除根 ID、模块 ID、模板市场标题和简历标题后对完整模板（版式 / 模块 / 配色 / 字体 / 内容 / 样式）做 SHA-256；
   - 视觉样式指纹（`style_fingerprint`）：进一步忽略 `dataSource` 内容和模块快照，只保留结构、样式、配色和字体，避免出现「内容不同但排版视觉完全一样」的重复模板。
3. **与现有模板比对**：指纹库包含：
   - `ssr-data/resume.templates.json` 中的全部现有模板
   - `doc/templates/**/template.json` 中的本地模板
   - `tools/template-studio/.generated-registry.json` 中的历史生成记录（运行时自动生成，已加入 `.gitignore`）
4. **重复时自动生成变体**：如果完整指纹或视觉样式指纹重复，会自动对主题色做色相偏移（primary / accent / gold）重新生成，并再次校验，直到得到不重复的模板；`meta.json` 会记录 `variant` 变体序号、`fingerprint` 与 `style_fingerprint`，标题追加 `· 变体N`。
5. **版式差异化（避免只是换色换字体）**：每个预设会按版式原型索引 + 配色索引 + 字体索引确定性应用版式变化，并在 `meta.json` 记录 `layout_variant`，终端显示「版式变化」：
   - **双栏模板（LeftRightPage）**：自动调整侧栏左右位置（左侧栏 / 右侧栏镜像）与侧栏宽度（256 / 282 / 300 / 318px）及主内容宽度，不再与现有模板同为 270px 左侧栏
   - **单栏模板（BasePage / Page_1）**：自动调整模块顺序，如「技能模块移至项目 / 工作经历之后」「技能模块移至教育背景之前」「校园经历与实习经验顺序互换」
   - 同类预设相同维度组合下版式变化稳定可复现；模板指纹与视觉样式指纹都会包含版式变化
6. **版式相似提示**：按完整版式签名（页面类型、侧栏方向 / 宽度 / 内容宽度 / 边距、页面边距、模块顺序 / 分类 / 左右布局）与现有模板 / 本地模板对比；若仍完全相同，生成时输出「版式相似提示」并在 `meta.json` 记录 `similar_structure_templates`（数量与示例）。
7. **批量预检**：`--validate-presets` 会一次性校验 **12000 套预设**全部唯一，且都不与现有 111 份模板重复。

## 行业职业内容库（第 4 步内容来源）

`tools/template-studio/content-library.mjs` 内置覆盖各行各业的示例内容库，避免创建模板时内容来源单一：

- **31 个行业**：互联网通信、人工智能、金融银行、财会审计、人力资源、市场营销、广告传媒、教育培训、医疗健康、制造业、设计创意、建筑地产、贸易物流、电商零售、行政客服、文化艺术、管理咨询、法律法务、公共事业、销售商务、客户服务、采购供应链、餐饮酒店、房地产、能源化工、电子半导体、汽车制造、医药生物、农林牧渔、体育健身、翻译本地化
- **76 个职业**：产品经理、前端 / 后端 / 测试 / 运维、算法、数据分析、金融分析、银行客户经理、保险顾问、风控、会计、审计、税务、人力资源、招聘、市场 / 品牌、新媒体、内容运营、文案、教师、培训讲师、医生、护士、药师、康复治疗师、机械 / 工艺 / 安全 / 硬件 / 嵌入式 / 汽车 / 质量工程师、平面 / UI / 交互 / 室内 / 建筑 / 服装设计师、外贸、物流、报关、电商 / 跨境电商 / 直播运营、行政、编辑记者、摄影师、视频剪辑、管理咨询、实施顾问、律师、法务、公务员、社工、销售、大客户、客服、采购、供应链计划、酒店、厨师、房地产策划、造价、物业、临床研究、农艺、兽医、健身教练、翻译、本地化等
- **5 档工作年限**：应届 / 1 年以内、1-3 年、3-5 年、5-10 年、10 年以上（也可直接输入 1-45 的自定义年数），对应不同的职级称呼、职责深度、技能熟练度、薪资区间、奖项与自我评价
- **清晰的内容边界**：每个职业都有专属的技能、工作经历、项目经验、专业课程与行业爱好，不再所有模板共用同一份「产品经理」内容；示例人物姓名统一为「猫步简历」
- **对标 BOSS 直聘 / 智联招聘补齐信息维度**：
  - **院校与学历**：按城市 + 专业方向匹配 30+ 所真实院校，区分全日制大专 / 本科 / 硕士；硕士职业生成「硕士 + 本科」两段教育经历，补充研究方向、GPA、排名与毕业设计
  - **城市薪资**：结合城市系数（北京 / 上海 / 深圳 / 杭州等）、行业系数与岗位系数计算 `14K-23K·14薪` 形式的期望薪资，区分 12 / 13 / 14 / 15 薪
  - **求职意向与状态**：`jobIntention` 增加期望行业、当前身份、到岗时间、职位偏好；按年限区分「应届生 · 随时到岗」「离职 · 随时到岗」「在职 · 1 个月内到岗」「在职 · 考虑机会」
  - **证书与语言**：内置 66 个职业的职业资格证书（教师资格证、护士执业资格证、执业医师资格证、法律职业资格 A 证、CPA、税务师、二级建造师、注册安全工程师、PMP、CATTI 等）；其余职业补充英语 CET-6 / TEM-8 / BEC 或普通话等级，并输出 `certificates` / `languages` / `keywords`
  - **工作与项目**：职位带部门（如「前端开发工程师（前端研发部）」）；每段工作写入所属部门、公司行业 / 规模 / 性质、团队规模、技能标签；项目写入项目角色、项目背景、关键词与项目链接；作品展示补充链接
  - **技能与自我评价**：技能按类型生成对应场景描述；自我评价补充证书、语言能力与年限对应的软技能；输出 `jobProfile` 完整职业画像并写入 `meta.json` 的 `content_profile`
- **自动同步模板元信息**：选择内容库来源生成时，`meta.json` 的 `template_industry` / `template_post` / `template_use` 会自动匹配所选行业、职业与校招 / 社招用途；`meta.json` 的 `content_source` 记录内容来源（`library` / `file` / `default`）、行业、职业与年限

```bash
# 查看完整内容库
npm run template:studio -- --list-contents

# 交互式向导：第 4 步选 1，再按提示选择行业 → 职业 → 工作年限
npm run template:studio

# 命令行：指定职业与工作年限
npm run template:studio -- --preset table-grid-pine-default --content-role nurse --content-years 4 --reuse-materials --no-render
```

## 自定义内容

传入 JSON 文件覆盖默认示例内容，只需写需要修改的字段：

```bash
npm run template:studio -- --preset songlan-material-pine-songti --content ./my-content.json --out doc/templates/my-resume
```

```json
{
  "name": "猫步简历",
  "abstract": "5 年 B 端产品经验，专注企业服务与 AI 效率工具",
  "age": "28",
  "address": "杭州",
  "degree": "全日制本科",
  "workService": "5",
  "phoneNumber": "138-0000-1234",
  "email": "hello@maobucv.com",
  "targetRole": "高级产品经理",
  "jobIntention": {
    "intendedPositions": "高级产品经理",
    "intendedCity": "杭州",
    "expectSalary": "30K-45K",
    "jobStatus": "随时到岗",
    "jobSearchType": "全职"
  },
  "education": [
    {
      "date": ["2015-09", "2019-06"],
      "schoolName": "浙江大学",
      "specialized": "计算机科学与技术",
      "degree": "全日制本科",
      "majorCourse": "主修课程：数据结构、数据库系统、人机交互。"
    }
  ],
  "work": [
    {
      "date": ["2021-04", "至今"],
      "companyName": "云栖智能科技",
      "posts": "高级产品经理",
      "contentTtile": "核心职责",
      "items": [
        "主导 AI 知识工作台从 0 到 1 的规划与交付。",
        "搭建增长漏斗，注册转付费率提升 42%。"
      ]
    }
  ],
  "projects": [
    {
      "date": ["2023-06", "2024-03"],
      "companyName": "Atlas AI 知识工作台",
      "posts": "产品负责人",
      "contentTtile": "项目内容",
      "items": ["主导 MVP 到商业化全流程，首月付费转化率 9.6%。"]
    }
  ],
  "internships": [],
  "campus": [],
  "skills": [
    { "skillName": "产品策略与规划", "proficiency": "精通" },
    { "skillName": "数据分析", "proficiency": "熟练" }
  ],
  "awards": [
    { "date": "2024-12", "awardsName": "年度最佳创新项目奖", "awardsGrade": "公司级" }
  ],
  "hobbies": "长跑、摄影、阅读。",
  "selfEvaluation": "具备扎实的业务抽象与跨团队协作能力，习惯用数据验证判断。",
  "works": [
    { "worksName": "AI 产品实践工作坊", "worksLink": "", "worksIntroduce": "持续研究 RAG 与 Agent 的产品化落地。" }
  ]
}
```

其他参数：

- `--interactive` / `-i`：强制进入交互式向导，可结合其他参数作为默认值
- `--title`：模板市场显示名称
- `--role`：简历标题中的目标岗位
- `--style` / `--use` / `--industry` / `--post`：模板风格、用途、行业、职位
- `--no-render`：不渲染截图
- `--base-url`：渲染服务地址
- `--new-materials` / `--reuse-materials`：是否生成全新专属物料组件（默认生成，`--reuse-materials` 不修改源码）
- `--publish`：自动上传 MinIO + 写入 MongoDB + 同步 `ssr-data`（默认新物料时需先部署前端，或加 `--allow-unpublished-materials`）
- `--allow-unpublished-materials`：新物料未部署前端时强制发布（不推荐）
- `--verify`：执行静态自检（等价 `npm run template:studio:verify`）
- `--verify-runtime` / `--runtime`：执行静态 + 浏览器运行时自检（等价 `npm run template:studio:verify:runtime`，需 dev server）
- `--refresh-thumbnails <outDir>` / `--refresh-preview <outDir>`：重新渲染已有模板的新物料缩略图 / 预览图与封面（`--upload-cover` 可覆盖上传已发布封面）
- `--build-ssr`：仅特殊场景单独执行 `npm run build:ssr`；正常上线请使用 `--publish-existing ... --deploy-frontend`，由 `deploy:local` 一次构建并部署
- `--list` / `--validate-presets`

## 创建一份新模板的完整流程（总结）

1. **确定定位与素材**
   - 明确目标人群（如技术 / 产品 / 设计 / 校招）和风格（经典单栏 / 创意双栏）
   - 从「模块选择」中挑选已有物料，或按设计语言新增物料（Vue 组件 + schema + 默认 `customCss` + 缩略图 + 注册）
   - 若新增了「松岚暖白」系列物料，可执行 `node tools/template-studio/build-material-base.mjs` 重新生成物料基准模板
2. **搭建模板 JSON**
   - 基于 `HJNewSchema`：`props.pageName` 选择页面布局（`BasePage` / `LeftRightPage` / `Page_1`），`componentsTree` 中每个模块带 `css / customCss / props / dataSource / customProps`
   - 主题由页面 `css`、各模块 `css` 以及 `customCss` 中的配色与字体共同决定
3. **生成本地模板包（同时生成全新专属物料）**
   - 使用 `npm run template:studio -- --preset <预设> --out <目录> [--content 内容.json]`
   - 或直接运行 `npm run template:studio` 走交互式向导
   - 默认会自动生成全新专属物料组件（Vue + schema + customCss + 缩略图 + 注册）并写入源码；如只想复用现有物料可加 `--reuse-materials`
   - 自动产出 `template.json`、`meta.json`、`materials.json`、`README.md`，并在 dev server 可用时渲染 `preview.png` 与 `cover.png`
4. **发布上线**
   - 若生成了全新物料，需先执行 `npm run build:ssr` 并部署前端，再发布模板（否则线上前端没有新物料组件）
   - 复用现有物料或新物料已部署前端后，在命令后加 `--publish` 自动上传 MinIO 封面 + 写入 MongoDB + 同步 `ssr-data/resume.templates.json`（新物料强制提前发布可加 `--allow-unpublished-materials`）
   - 也可手动后台上传封面、写入 MongoDB / 通过管理端 `templateAdd` 提交
   - 审核通过后设置 `template_status = 1`，公开模板列表才可查询到
5. **同步前端静态快照**
   - 执行 `npm run build:ssr`（或发布时加 `--build-ssr`），生成新的 `/template/template-N.html` 静态页、`sitemap.xml` 与 `sitemap.html`
   - 按前端部署流程发布后生效
6. **验证**
   - 执行 `npm run template:studio:verify` 静态自检；本地 dev server 启动后执行 `npm run template:studio:verify:runtime` 做真实浏览器渲染 / 显隐 / 字体 / PDF 冒烟自检
   - 检查 `/resume` 列表、模板详情页、设计器加载与导出 PDF
   - 检查移动端与桌面端布局，打印/PDF 使用桌面样式

## 扩展预设

- **新增配色主题**：在 `tools/template-studio/presets.mjs` 的 `palettes` 数组中追加一项（`id / name / primary / primaryDark / accent / gold / paper / ink / body`），即可自动扩展 `30 种版式 × N 套配色 × 10 种字体`。
- **新增字体风格**：在 `typographyStyles` 中追加一项（`id / name / description / bodyFont / headingFont`）；注意正文或标题字体至少有一个与现有风格不同，避免生成重复指纹。
- **新增版式原型**：在 `archetypes` 中追加一项，指定 `baseId`（必须在 `ssr-data/resume.templates.json` 中存在）或 `baseFile`（`tools/template-studio/bases/` 下的本地基准模板），并补充 `buildArchetypeColorMap` 映射规则。

```js
const palettes = [
  // ...
  { id: 'my-color', name: '我的配色', primary: '#1f2937', primaryDark: '#111827', accent: '#0ea5e9', gold: '#bae6fd', paper: '#f8fafc', ink: '#1e293b', body: '#526071' }
];
```

## AI 物料工坊（独立生成物料组件）

管理后台 `/admin/materialStudio` 可单独用 AI 生成物料组件（不绑定模板）：选择物料类型与数量、风格/行业/职位/创意描述后生成多个 Vue 3 物料方案与预览，发布时由 `tools/template-studio/web-publish-materials.mjs` 写入 Vue 组件、schema、customCss、缩略图 PNG 并自动注册到物料系统，再走 PR 流程：合并 PR 后由 GitHub Actions 自动部署上线，物料进入模板编辑器物料库。

## 管理端「模板工坊」全新物料发布（PR 流程）

管理端选择「生成全新物料组件」后，由 `tools/template-studio/web-publish-job.mjs` 执行：

1. 校验前端仓库为 Git 工作区、工作区干净、位于明确分支且与远程分支同步；
2. 生成独立 Vue 模块物料、schema、customCSS、缩略图并更新注册映射；
3. 创建 `template-studio/<jobId>` 功能分支，只提交本次生成的物料与注册文件；
4. 推送功能分支到远程仓库，并通过 GitHub API 自动创建 PR（默认 PR 模式，不直接推送主分支、不自动部署）；
5. PR 创建失败会清理远程临时分支、回滚本地分支与工作区，模板保持待审核草稿；
6. 在 GitHub 合并 PR 后，GitHub Actions 工作流 `.github/workflows/template-studio-auto-deploy.yml` 自动构建前端镜像、推送到 ACR、部署前端服务器，并回调后端自动将模板上架（无需手动部署前端或手动上架）；
7. 管理端可持续展示进度：生成物料 → 等待合并 PR → PR 已合并等待自动部署 → 自动构建部署中 → 部署完成并自动上架。

构建执行器/代理所在机器需配置（不要提交到仓库）：

```env
TEMPLATE_STUDIO_GIT_PUSH=true
TEMPLATE_STUDIO_GIT_REMOTE=origin
TEMPLATE_STUDIO_PR_MODE=true
TEMPLATE_STUDIO_GITHUB_TOKEN=ghp_xxx
# 可选：远程不是 GitHub 地址或需要覆盖仓库时指定 owner/repo
# TEMPLATE_STUDIO_GITHUB_REPO=Hacker233/resume-design
# 可选：GitHub Enterprise API 地址
# TEMPLATE_STUDIO_PR_API_BASE=https://api.github.com
```

生产环境推荐使用**云端 GitHub 执行器**：在后端环境变量配置 `TEMPLATE_STUDIO_FRONTEND_REPO_URL` 与 `TEMPLATE_STUDIO_GITHUB_TOKEN`（后端 Docker 镜像已内置 `git`）。后端没有本地前端目录时会自动浅克隆前端仓库、在临时目录生成物料、推送功能分支并创建 PR，任务结束后清理临时目录，无需常驻构建代理。后端部署脚本会自动把本地 `deploy/server.env` 中的 `TEMPLATE_STUDIO_*` 变量同步到服务器 `server.env`。

如仍希望使用独立构建代理，可在构建机器运行：

```bash
AGENT_TOKEN=xxx BACKEND_URL=https://maobucv.com node tools/template-studio/web-publish-agent.mjs
```
