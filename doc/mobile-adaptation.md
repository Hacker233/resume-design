# 移动端适配说明

## 断点约定

| 类型 | 宽度 | 说明 |
| --- | --- | --- |
| 手机 | `<= 768px` | 卡片化、单列表单、底部操作栏 |
| 平板 | `769px ~ 1024px` | 紧凑布局，隐藏/折叠侧边栏 |
| 桌面 | `> 1024px` | 保持原有桌面样式与布局 |

JS 中的视口判断统一使用 `src/utils/responsive.ts`：

- `isMobileViewport()`：`<= 768px`
- `isCompactViewport()`：`<= 1024px`

不要在业务组件里再直接写 `window.innerWidth <= 1024`。

## 移动端样式分层

入口：`src/style/mobile.scss`，只负责引入各模块样式：

```scss
@use './mobile/base';
@use './mobile/element';
@use './mobile/logs';
@use './mobile/designer';
@use './mobile/admin-panel';
@use './mobile/admin-lists';
@use './mobile/admin-integral';
```

| 文件 | 职责 | 放置规则 |
| --- | --- | --- |
| `src/style/mobile/_base.scss` | 基础重置、安全区、工具类、断点约定 | 只放全局基础能力 |
| `src/style/mobile/_element.scss` | Element Plus 全站通用覆写 | 只放真正全站通用的弹窗、抽屉、日期选择、按钮等规则 |
| `src/style/mobile/_logs.scss` | 个人中心 / 管理端日志卡片 | 日志卡片相关 |
| `src/style/mobile/_designer.scss` | 简历设计器、样式设置抽屉 | 设计器 / 创建模板专属 |
| `src/style/mobile/_admin-panel.scss` | 管理端数据面板卡片、筛选区 | 面板统计卡片相关 |
| `src/style/mobile/_admin-lists.scss` | 管理端筛选表单、移动卡片、编辑/导入弹窗通用样式 | 管理端列表通用 |
| `src/style/mobile/_admin-integral.scss` | 简币日志移动卡片 | `/admin/integralList` 专属 |

约定：

- 新页面优先在页面或组件的 `<style scoped>` 内增加 `@media (max-width: 768px)`，不要直接继续往全局文件堆。
- 只有多个页面复用的 Element Plus 组件覆写才放到 `_element.scss`。
- 管理端通用卡片 / 筛选区规则放到 `_admin-lists.scss`，业务专属规则尽量留在页面内。
- 所有移动端规则必须包裹在媒体查询中，避免影响桌面端。

## 公共组件

### 管理端布局

`src/components/AdminLayout/AdminLayout.vue` 统一负责：

- 后台顶部栏、左侧菜单、移动端抽屉菜单与遮罩
- 管理端 `/admin` 和组织管理端 `/orgAdmin` 复用该组件，只传入各自的菜单组件

### 管理端移动卡片

列表页统一约定：

- 桌面表格添加 `admin-desktop-table`（移动端隐藏）
- 移动端卡片容器使用 `admin-mobile-cards`
- 单个卡片使用 `admin-mobile-card`，内部复用：
  - `admin-card-head` / `admin-card-title` / `admin-card-cover`
  - `admin-card-info` / `admin-card-row` / `admin-card-label` / `admin-card-value`
  - `admin-card-actions`

新增或修改字段时，需要同步维护桌面表格和移动卡片两处展示。

### 弹层挂载位置

如果弹窗 / 抽屉位于 `position: fixed`、`backdrop-filter` 或 `transform` 容器内部，必须给 Element Plus 弹层组件加上 `append-to-body`，否则遮罩和弹层会被限制在容器高度内（例如设计器底部工具栏）。

## SSR 预渲染注意事项

Footer 的 SSR fallback HTML 由 `generate-prerender-data.ts` 生成，移动端样式需要与 `src/components/FooterCom/FooterCom.vue` 保持同步。修改 Footer 结构或移动端断点后，要同时检查两边。

## 验证清单

每次涉及移动端的改动至少验证：

1. 核心页面在 `320px / 390px / 768px / 1024px / 1440px` 下无横向溢出。
2. 桌面端（`> 1024px`）视觉和交互不变。
3. 常用流程可点击：筛选表单、分页、弹窗、抽屉、列表操作按钮。
4. 运行 `npm run build:ssr`，确认 110 个模板页、首页友链和 `sitemap.html` 校验通过。

临时验证脚本放在 `.temp/` 下且不要提交。

## 当前适配范围与后续计划

- 已完成：公共页面、个人中心 / 会员、简历预览与 `/resume`、简历设计器、`/resumedetail/:id`、Footer、管理端壳与面板、模板列表/审核、用户与组织、会员/赞助、简历与导出记录、支付订单、AI 模型与调用日志、评论、文章列表、简币日志及支付配置、Word/PPT/文章/模板分类、资源分享分类与列表；`orgAdmin` 的面板与四个列表页也已完成卡片适配。
- 仍保留桌面交互的页面：菜单管理（树形表格，移动端采用横向滚动容器）、组织成员导入的 Excel 预览表格（横向滚动）、文章新增/编辑富文本页、完整模板设计器与配置类表单。
- 复杂编辑器页面（文章富文本、完整模板设计器）仍以桌面端为主，移动端优先保证预览与基础操作可用。
