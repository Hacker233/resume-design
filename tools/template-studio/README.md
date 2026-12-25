# Template Studio · 模板预设生成器

用于快速生成不同风格的新简历模板：选择预设主题 + 传入内容 JSON，即可自动产出完整模板包：

```text
<outDir>/
├── template.json   # 可直接导入设计器 / 模板库
├── meta.json       # 模板市场元信息
├── preview.png     # 预览图（默认自动渲染）
├── cover.png       # 600 × 800 封面图（默认自动渲染）
└── README.md       # 模板说明
```

## 快速开始

```bash
# 查看全部可用预设
npm run template:studio -- --list

# 使用默认示例内容生成
npm run template:studio -- --preset songlan --out doc/templates/my-songlan

# 指定预设并渲染预览图（需本地 npm run dev 已启动）
npm run template:studio -- --preset classic-ink --out doc/templates/my-classic

# 仅生成 JSON，不渲染截图
npm run template:studio -- --preset midnight-violet --out doc/templates/my-violet --no-render
```

默认访问 `http://localhost:8888` 渲染预览，可通过 `--base-url` 或环境变量 `TEMPLATE_STUDIO_URL` 修改。

## 内置预设

| 预设 ID | 名称 | 类型 | 设计说明 |
| --- | --- | --- | --- |
| `songlan` | 松岚暖白双栏 | 创意双栏 | 松柏深绿 × 暖白纸感 × 陶土橙 |
| `ink-editorial` | 墨岩暖白双栏 | 创意双栏 | 炭黑 × 暖砂白 × 琥珀棕 |
| `midnight-violet` | 午夜紫双栏 | 创意双栏 | 深靛蓝 × 雾紫 × 暖白 |
| `rose-sand` | 玫瑰沙暖双栏 | 创意双栏 | 酒红棕 × 暖米白 × 焦糖橙 |
| `classic-ink` | 经典墨蓝金单栏 | 经典单栏 | 双色典雅版式 + 墨蓝主色 + 暖金点缀 |
| `classic-forest` | 经典森绿单栏 | 经典单栏 | 简约轻快版式 + 森绿主色 |
| `classic-burgundy` | 经典酒红单栏 | 经典单栏 | 深色横幅抬头 + 酒红主色 |
| `editorial-coffee` | 杂志咖啡单栏 | 经典单栏 | 浅色编辑风 + 咖啡棕主色 |

## 自定义内容

传入 JSON 文件覆盖默认示例内容，只需写需要修改的字段：

```bash
npm run template:studio -- --preset classic-ink --content ./my-content.json --out doc/templates/my-resume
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

- `--title`：模板市场显示名称
- `--role`：简历标题中的目标岗位
- `--style` / `--use` / `--industry` / `--post`：模板风格、用途、行业、职位
- `--no-render`：不渲染截图
- `--base-url`：渲染服务地址

## 创建一份新模板的完整流程（总结）

1. **确定定位与素材**
   - 明确目标人群（如技术 / 产品 / 设计 / 校招）和风格（经典单栏 / 创意双栏）
   - 从「模块选择」中挑选已有物料，或按设计语言新增物料（Vue 组件 + schema + 默认 customCss + 缩略图 + 注册）
2. **搭建模板 JSON**
   - 基于 `HJNewSchema`：`props.pageName` 选择页面布局（`BasePage` / `LeftRightPage` / `Page_1`），`componentsTree` 中每个模块带 `css / customCss / props / dataSource / customProps`
   - 主题由页面 `css`、各模块 `css` 以及 `customCss` 中的配色与字体共同决定
3. **生成本地模板包**
   - 使用 `npm run template:studio -- --preset <预设> --out <目录> [--content 内容.json]`
   - 自动产出 `template.json`、`meta.json`、`README.md`，并在 dev server 可用时渲染 `preview.png` 与 `cover.png`
4. **后台上传 / 入库并审核**
   - 封面图上传 MinIO（如 `resume/createTemplate/`）
   - 模板 JSON 写入 MongoDB `templates` 集合（或通过管理端创建模板 / `templateAdd` 提交）
   - 审核通过后设置 `template_status = 1`，公开模板列表才可查询到
5. **同步前端静态快照**
   - 将模板记录追加到 `ssr-data/resume.templates.json`
   - 执行 `npm run build:ssr`，生成新的 `/template/template-N.html` 静态页、`sitemap.xml` 与 `sitemap.html`
6. **验证**
   - 检查 `/resume` 列表、模板详情页、设计器加载与导出 PDF
   - 检查移动端与桌面端布局，打印/PDF 使用桌面样式

## 扩展预设

在 `tools/template-studio/presets.mjs` 中新增一项即可：

```js
export const presets = {
  // ...
  'my-preset': {
    id: 'my-preset',
    name: '我的预设',
    category: '创意双栏',
    description: '设计说明',
    baseId: '6b2e60420135320e7d3c2d09', // 基准模板 ID（必须在 ssr-data 快照中）
    templateTitle: '我的预设简历模板',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理',
    coverBg: '#fbf7ef',
    colorMap: {
      '#12382f': '#1f2937',
      '#c26b4a': '#0ea5e9'
    }
  }
};
```

`baseId` 决定版式与物料组合，`colorMap` 将基准模板中的颜色映射为新主题配色；生成器会在此基础之上注入内容字段、生成元信息与预览图。
