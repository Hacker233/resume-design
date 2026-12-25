// 模板预设库：30 种版式原型 × 40 套主题配色 × 10 种字体风格 = 12000 套预设主题
// 每个预设由「基准模板 + 配色映射 + 字体风格 + 默认元信息」组成，生成器会在基准模板上注入内容并重新着色

/* ----------------------------- 颜色工具 ----------------------------- */
function hexToRgb(hex) {
  const normalized = String(hex).replace('#', '');
  const full = normalized.length === 3
    ? normalized.split('').map((c) => c + c).join('')
    : normalized;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16)
  };
}

function rgbToHex({ r, g, b }) {
  const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex({
    r: ca.r + (cb.r - ca.r) * t,
    g: ca.g + (cb.g - ca.g) * t,
    b: ca.b + (cb.b - ca.b) * t
  });
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      default: h = (rn - gn) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

function hslToRgb({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hueToRgb = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: Math.round(hueToRgb(hn + 1 / 3) * 255),
    g: Math.round(hueToRgb(hn) * 255),
    b: Math.round(hueToRgb(hn - 1 / 3) * 255)
  };
}

function shiftColor(hex, degree, satDelta = 0, lightDelta = 0) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const hsl = rgbToHsl(hexToRgb(hex));
  return rgbToHex(
    hslToRgb({
      h: hsl.h + degree,
      s: Math.max(0, Math.min(1, hsl.s + satDelta)),
      l: Math.max(0, Math.min(1, hsl.l + lightDelta))
    })
  );
}

/* ----------------------------- 20 套主题配色 ----------------------------- */
const palettes = [
  { id: 'pine', name: '松岚暖白', primary: '#12382f', primaryDark: '#0b2822', accent: '#c26b4a', gold: '#d9b078', paper: '#fbf7ef', ink: '#1f2a26', body: '#56645e' },
  { id: 'ink', name: '墨岩暖白', primary: '#1b1f1d', primaryDark: '#111412', accent: '#b7794b', gold: '#d3b17d', paper: '#f6f1e8', ink: '#202522', body: '#5a625d' },
  { id: 'violet', name: '午夜紫', primary: '#1b1b3a', primaryDark: '#11112a', accent: '#7c5cff', gold: '#c7b8ff', paper: '#f7f5ff', ink: '#1f1d36', body: '#5c5a75' },
  { id: 'rose', name: '玫瑰沙暖', primary: '#4a2631', primaryDark: '#331821', accent: '#c77d61', gold: '#e0b08f', paper: '#fbf4ef', ink: '#2f1e24', body: '#6b555b' },
  { id: 'ocean', name: '海盐蓝', primary: '#16324f', primaryDark: '#0d2138', accent: '#e07a5f', gold: '#f2cc8f', paper: '#f6fafd', ink: '#172a3a', body: '#4f6272' },
  { id: 'sage', name: '雾松青', primary: '#2f4f4a', primaryDark: '#203733', accent: '#d08c60', gold: '#d9c3a2', paper: '#f7f8f4', ink: '#1f2d2a', body: '#53635f' },
  { id: 'olive', name: '橄榄奶油', primary: '#3f4a2f', primaryDark: '#2c351f', accent: '#c88b52', gold: '#dec9a3', paper: '#faf8f0', ink: '#2a2f20', body: '#5f6652' },
  { id: 'mocha', name: '咖啡拿铁', primary: '#3e2a20', primaryDark: '#2a1c15', accent: '#b9744c', gold: '#dcc09c', paper: '#faf5ef', ink: '#2a201b', body: '#675850' },
  { id: 'onyx', name: '黑金极简', primary: '#161616', primaryDark: '#0b0b0b', accent: '#c9a227', gold: '#e5cf8a', paper: '#fbfaf7', ink: '#1b1b1b', body: '#5e5e5e' },
  { id: 'burgundy', name: '勃艮第红', primary: '#4b1f2a', primaryDark: '#34131c', accent: '#b96a6f', gold: '#d9b48f', paper: '#fbf5f4', ink: '#2d1a1f', body: '#6a5559' },
  { id: 'slate', name: '藏蓝银', primary: '#1e293b', primaryDark: '#121b2a', accent: '#64748b', gold: '#cbd5e1', paper: '#f8fafc', ink: '#1e293b', body: '#516074' },
  { id: 'forest', name: '墨绿金', primary: '#173d2b', primaryDark: '#0f2b1e', accent: '#b08a4a', gold: '#d6b97c', paper: '#f8f6ef', ink: '#1c2a22', body: '#56655c' },
  { id: 'plum', name: '葡萄紫', primary: '#3b1f4a', primaryDark: '#281234', accent: '#c97b9d', gold: '#e2bfd0', paper: '#faf5fa', ink: '#2d1c37', body: '#66546e' },
  { id: 'caramel', name: '焦糖奶油', primary: '#5a3b24', primaryDark: '#3f2817', accent: '#d18e52', gold: '#edd2aa', paper: '#fbf5ec', ink: '#33251a', body: '#6f5a48' },
  { id: 'celadon', name: '青瓷灰', primary: '#3f5b57', primaryDark: '#2c423f', accent: '#c07a5a', gold: '#d7c4a5', paper: '#f6f8f6', ink: '#243331', body: '#596d69' },
  { id: 'mulberry', name: '梅子粉', primary: '#5a2d45', primaryDark: '#401e31', accent: '#d58ca7', gold: '#ecd0d9', paper: '#fcf5f8', ink: '#372130', body: '#6f5663' },
  { id: 'deepsea', name: '深海青', primary: '#0f3b47', primaryDark: '#092a33', accent: '#4fb3a5', gold: '#b7dccf', paper: '#f4faf9', ink: '#173139', body: '#4d686d' },
  { id: 'graphite', name: '石墨橙', primary: '#2c3138', primaryDark: '#1c2025', accent: '#e07a3f', gold: '#f0c29a', paper: '#f8f8f7', ink: '#22272c', body: '#5b6269' },
  { id: 'moss', name: '森林芥黄', primary: '#2f4328', primaryDark: '#1e2d19', accent: '#d4a72c', gold: '#ead38a', paper: '#f9f8f0', ink: '#232c1e', body: '#59654f' },
  { id: 'dusty', name: '雾蓝紫', primary: '#34435e', primaryDark: '#222d42', accent: '#a77bb5', gold: '#d8c6e0', paper: '#f7f7fb', ink: '#252d3d', body: '#5a6377' },
  { id: 'terracotta', name: '赤陶暖棕', primary: '#5b2f24', primaryDark: '#3f1f17', accent: '#d07a4f', gold: '#e8c39b', paper: '#fbf4ee', ink: '#33211b', body: '#6d564b' },
  { id: 'jade', name: '翡翠绿', primary: '#145246', primaryDark: '#0d3830', accent: '#d4a24c', gold: '#e8cf9c', paper: '#f5faf7', ink: '#17302a', body: '#506860' },
  { id: 'sapphire', name: '蓝宝石', primary: '#14285c', primaryDark: '#0c1a3f', accent: '#f0a13a', gold: '#f3d29a', paper: '#f6f8fd', ink: '#17213d', body: '#4e5d7c' },
  { id: 'coral', name: '珊瑚粉', primary: '#5b2a33', primaryDark: '#3f1c23', accent: '#ef8d78', gold: '#f4c9b8', paper: '#fff7f4', ink: '#38232a', body: '#745b61' },
  { id: 'mustard', name: '芥末黄', primary: '#4a3b16', primaryDark: '#33280f', accent: '#d9a326', gold: '#ead48d', paper: '#fdf9ec', ink: '#312a16', body: '#675f45' },
  { id: 'mint', name: '薄荷绿', primary: '#1d5145', primaryDark: '#123a31', accent: '#e49366', gold: '#ecd0a7', paper: '#f4fbf8', ink: '#1b342d', body: '#547068' },
  { id: 'lavender', name: '薰衣草', primary: '#3d3260', primaryDark: '#282044', accent: '#b38be0', gold: '#ddc9f2', paper: '#faf7ff', ink: '#2b2444', body: '#635c7c' },
  { id: 'copper', name: '紫铜棕', primary: '#4b3028', primaryDark: '#33201a', accent: '#cf7a52', gold: '#e4be9b', paper: '#faf5f1', ink: '#2e211c', body: '#6a5850' },
  { id: 'peacock', name: '孔雀蓝绿', primary: '#0e3f4a', primaryDark: '#082b33', accent: '#e0a23c', gold: '#efd19b', paper: '#f3fafb', ink: '#14323a', body: '#4d676c' },
  { id: 'matcha', name: '抹茶绿', primary: '#3b5226', primaryDark: '#283919', accent: '#d38c4f', gold: '#e3c79a', paper: '#f8faf1', ink: '#28331c', body: '#5c694d' },
  { id: 'indigo', name: '靛青蓝', primary: '#202a5c', primaryDark: '#141c40', accent: '#e5776f', gold: '#ecc1ae', paper: '#f6f7fd', ink: '#1c2340', body: '#525b7a' },
  { id: 'apricot', name: '杏桃暖', primary: '#5d3a27', primaryDark: '#40261a', accent: '#ed9b5c', gold: '#f2cfa8', paper: '#fdf7f0', ink: '#35251b', body: '#705d4f' },
  { id: 'eucalyptus', name: '尤加利', primary: '#315750', primaryDark: '#203d38', accent: '#c6a15b', gold: '#dcc8a0', paper: '#f5f9f8', ink: '#1f312d', body: '#556b66' },
  { id: 'wisteria', name: '紫藤', primary: '#442e56', primaryDark: '#2d1d3b', accent: '#d39ac8', gold: '#ebcfe4', paper: '#fbf6fb', ink: '#2f2239', body: '#685a72' },
  { id: 'steel', name: '钢青灰', primary: '#263a45', primaryDark: '#17262e', accent: '#e0874a', gold: '#efc49f', paper: '#f6f9fa', ink: '#1e2c34', body: '#53646d' },
  { id: 'teal', name: '湖水青', primary: '#123f45', primaryDark: '#0a2b30', accent: '#f0a05f', gold: '#f2d0a8', paper: '#f4faf9', ink: '#182f34', body: '#4f686b' },
  { id: 'beech', name: '山毛榉', primary: '#47382a', primaryDark: '#30251b', accent: '#c99a56', gold: '#e3c9a2', paper: '#faf7f1', ink: '#2c231b', body: '#675b4e' },
  { id: 'lotus', name: '莲花粉', primary: '#592f3e', primaryDark: '#3d1e2a', accent: '#e39aab', gold: '#f0cdd6', paper: '#fdf6f8', ink: '#352128', body: '#705760' },
  { id: 'cobalt', name: '钴蓝', primary: '#143a73', primaryDark: '#0c2852', accent: '#f2a23c', gold: '#f6d49c', paper: '#f5f9ff', ink: '#172b47', body: '#4d617f' },
  { id: 'basalt', name: '玄武黑', primary: '#262627', primaryDark: '#151516', accent: '#d98a4e', gold: '#e7c49e', paper: '#f8f7f5', ink: '#1e1e1e', body: '#5f5d5b' }
];

/* ----------------------------- 配色映射构造 ----------------------------- */
function twoColumnColorMap(palette) {
  const header = mix(palette.primary, palette.accent, 0.14);
  const sidebarTitle = mix(palette.gold, '#ffffff', 0.16);
  const name = mix('#ffffff', palette.paper, 0.28);
  const sidebarText = mix('#ffffff', palette.primary, 0.22);
  const sidebarText2 = mix('#ffffff', palette.primary, 0.12);
  const heading = mix(palette.primary, palette.ink, 0.3);
  const line = mix(palette.paper, palette.ink, 0.14);
  const border = mix(palette.paper, palette.ink, 0.09);
  return {
    '#12382f': palette.primary,
    '#1c4b40': header,
    '#fbf7ef': palette.paper,
    '#c26b4a': palette.accent,
    '#d9b078': palette.gold,
    '#ecd2a6': sidebarTitle,
    '#f8f2e7': name,
    '#c4d8cf': sidebarText,
    '#d7e4de': sidebarText2,
    '#153e35': heading,
    '#1f2a26': palette.ink,
    '#56645e': palette.body,
    '#ddd4c4': line,
    '#e7dfd1': border,
    '#eee': border
  };
}

function materialColorMap(palette) {
  return {
    ...twoColumnColorMap(palette),
    '#43524c': mix(palette.body, palette.ink, 0.25),
    '#b45f43': mix(palette.accent, palette.ink, 0.15),
    '#c6d9d0': mix('#ffffff', palette.primary, 0.22),
    '#d8d1c3': mix(palette.paper, palette.ink, 0.13),
    '#e2ece6': mix('#ffffff', palette.primary, 0.12),
    '#e7dfd1': mix(palette.paper, palette.ink, 0.09),
    '#e8dfd0': mix(palette.paper, palette.ink, 0.11),
    '#e8efe9': mix(palette.paper, palette.primary, 0.05),
    '#f8f2e7': mix('#ffffff', palette.paper, 0.28),
    '#fbf7ef': palette.paper
  };
}

function sharedClassicColorMap(palette) {
  return {
    '#254665': palette.primary,
    '#121c26': palette.ink,
    '#757575': mix(palette.ink, palette.body, 0.55),
    '#7c7b7b': mix(palette.ink, palette.body, 0.65),
    'rgb(102, 102, 102)': palette.body,
    '#551a8b': palette.accent,
    '#079cfa': palette.accent,
    '#258bb1': palette.accent,
    '#eee': mix(palette.paper, palette.ink, 0.1)
  };
}

function classicExtras(palette) {
  return {
    ...sharedClassicColorMap(palette),
    '#f3f3f3': mix(palette.paper, palette.ink, 0.04),
    '#f6f6f6': mix(palette.paper, palette.ink, 0.03),
    '#e5e5e5': mix(palette.paper, palette.ink, 0.1),
    '#000': palette.ink,
    'rgb(0, 0, 0)': palette.ink
  };
}

function tableGridColorMap(palette) {
  return {
    '#254665': palette.primary,
    '#c26b4a': palette.accent,
    '#1f2a26': palette.ink,
    '#56645e': palette.body,
    '#cfd6dc': mix(palette.ink, palette.paper, 0.72),
    '#f3f6f8': mix(palette.paper, palette.ink, 0.04),
    '#fbf7ef': palette.paper
  };
}

function buildArchetypeColorMap(archetypeId, palette) {
  const base = {
    primary: palette.primary,
    primaryDark: palette.primaryDark,
    accent: palette.accent,
    gold: palette.gold,
    borderLight: mix(palette.paper, palette.ink, 0.1),
    mutedText: mix(palette.ink, palette.body, 0.5)
  };
  const shared = sharedClassicColorMap(palette);
  switch (archetypeId) {
    case 'songlan':
      return twoColumnColorMap(palette);
    case 'songlan-material':
      return materialColorMap(palette);
    case 'classic-ink':
      return {
        '#254665': base.primary,
        '#258bb1': base.accent,
        '#551a8b': base.accent
      };
    case 'classic-minimal':
      return {
        '#254665': base.primary,
        '#551a8b': base.accent
      };
    case 'header-card':
      return {
        '#5974d4': base.primary,
        '#254665': base.primaryDark,
        '#292929': base.primaryDark,
        '#555555': base.mutedText,
        '#e5e5e5': base.borderLight,
        '#258bb1': base.accent,
        '#551a8b': base.accent
      };
    case 'editorial-bar':
      return {
        'rgb(51, 144, 205)': base.primary,
        '#254665': base.primaryDark,
        '#555555': base.mutedText,
        '#551a8b': base.accent
      };
    case 'curve-label':
      return {
        '#079cfa': base.primary,
        '#551a8b': base.accent
      };
    case 'double-tone':
      return {
        'rgb(37, 70, 101)': base.primary,
        '#079cfa': base.accent,
        '#254665': base.primaryDark,
        '#551a8b': base.accent
      };
    case 'deep-blue-cols':
      return {
        ...shared,
        'rgb(37, 70, 101)': base.primary,
        '#4487c6': base.accent
      };
    case 'watermark-classic':
      return {
        ...shared,
        'rgb(255, 0, 0)': base.accent
      };
    case 'gray-classic':
      return {
        ...shared,
        'rgb(128, 128, 128)': base.primary
      };
    case 'tech-creative':
      return shared;
    case 'line-label':
      return {
        ...shared,
        'rgb(37, 70, 101)': base.primary,
        '#0b70bd': base.accent
      };
    case 'ink-wash':
      return shared;
    case 'gray-yellow-cols':
      return {
        ...shared,
        'rgb(118, 186, 49)': base.accent,
        'rgb(219, 219, 219)': mix(palette.paper, palette.ink, 0.12),
        'rgb(41, 41, 41)': palette.ink,
        'rgb(117, 117, 117)': base.mutedText
      };
    case 'pro-atmospheric':
      return {
        ...shared,
        '#ff9916': base.accent,
        '#0b70bd': base.primary,
        '#f6f6f6': mix(palette.paper, palette.ink, 0.04),
        '#ebebeb': base.borderLight,
        '#000': palette.ink
      };
    case 'table-grid':
      return tableGridColorMap(palette);
    case 'classic-titlebar':
      return {
        ...classicExtras(palette),
        'rgb(31, 135, 232)': base.accent
      };
    case 'trade-cols':
      return {
        ...classicExtras(palette),
        'rgb(51, 51, 51)': base.primaryDark,
        'rgb(37, 70, 101)': base.primary,
        'rgb(158, 168, 219)': base.accent
      };
    case 'fashion-cols':
      return {
        ...classicExtras(palette),
        'rgb(37, 70, 101)': base.primary,
        'rgb(41, 41, 41)': palette.ink,
        'rgb(219, 219, 219)': mix(palette.paper, palette.ink, 0.12),
        'rgb(117, 117, 117)': base.mutedText
      };
    case 'blue-clean':
      return {
        ...classicExtras(palette),
        'rgb(11, 112, 189)': base.accent,
        '#0b70bd': base.accent,
        'rgb(116, 116, 116)': base.mutedText
      };
    case 'teacher-modern':
      return {
        ...classicExtras(palette),
        '#5974d4': base.primary,
        '#254665': base.primaryDark,
        '#a1cf0a': base.accent
      };
    case 'classic-clean':
      return {
        ...classicExtras(palette),
        'rgb(51, 144, 205)': base.accent
      };
    case 'auto-design':
      return {
        ...classicExtras(palette),
        '#5974d4': base.primary,
        '#7a90dd': base.accent,
        'rgb(51, 144, 205)': base.accent,
        '#0b70bd': base.primaryDark
      };
    case 'content-ops':
      return {
        ...classicExtras(palette),
        'rgb(37, 70, 101)': base.primary
      };
    case 'foreign-trade':
      return {
        ...classicExtras(palette),
        'rgb(53, 53, 53)': base.primaryDark,
        'rgb(37, 70, 101)': base.primary
      };
    case 'tech-lead':
      return {
        ...classicExtras(palette),
        '#5974d4': base.primary,
        'rgb(32, 151, 243)': base.accent
      };
    case 'nurse-care':
      return {
        ...classicExtras(palette),
        'rgb(26, 26, 1)': base.primaryDark,
        'rgb(121, 134, 204)': base.accent
      };
    case 'music-art':
      return {
        ...classicExtras(palette),
        'rgb(37, 70, 101)': base.primary,
        'rgb(41, 69, 9)': base.accent
      };
    case 'actuary-plan':
      return {
        ...classicExtras(palette),
        'rgb(37, 70, 101)': base.primary
      };
    default:
      return {};
  }
}

/* ----------------------------- 30 种版式原型 ----------------------------- */
const archetypes = [
  {
    id: 'songlan',
    label: '双栏',
    category: '创意双栏',
    baseId: '6b2e60420135320e7d3c2d09',
    description: '松岚暖白双栏结构，左侧信息栏 + 右侧内容区，适合产品 / 技术 / 设计岗',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理'
  },
  {
    id: 'songlan-material',
    label: '物料单栏',
    category: '松岚物料',
    baseFile: 'songlan-material.json',
    description: '使用「松岚暖白」系列 13 个新物料（BaseInfo_14 / ResumeTitle_4 / ModuleTitle_20 等）的单栏版式，适合产品 / 运营 / 职能岗',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理'
  },
  {
    id: 'classic-ink',
    label: '典雅单栏',
    category: '经典单栏',
    baseId: '674708c52f0052cb6a9367bb',
    description: '双色典雅简洁版式，经典耐看，通用社招 / 校招',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '项目管理'
  },
  {
    id: 'classic-minimal',
    label: '简约单栏',
    category: '经典单栏',
    baseId: '674704bd2f0052cb6a9366c5',
    description: '简约轻快版式，留白舒适，适合大多数通用岗位',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '项目管理'
  },
  {
    id: 'header-card',
    label: '名片头单栏',
    category: '经典单栏',
    baseId: '677e7bacfa61491bda1aa6db',
    description: '深色名片式抬头 + 单栏内容，稳重有质感，适合管理 / 职能岗',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '人力资源'
  },
  {
    id: 'editorial-bar',
    label: '编辑竖条单栏',
    category: '创意单栏',
    baseId: '676d4a717017be6da0dfef21',
    description: '左侧编辑竖条 + 单栏内容，适合设计 / 内容 / 品牌岗',
    templateStyle: '时尚',
    templateUse: '校招简历',
    templateIndustry: '广告传媒',
    templatePost: '交互设计'
  },
  {
    id: 'curve-label',
    label: '曲线标签单栏',
    category: '创意单栏',
    baseId: '674705f82f0052cb6a9366f9',
    description: '曲线标签装饰 + 单栏内容，轻盈有设计感，适合校招 / 实习',
    templateStyle: '创意',
    templateUse: '校招简历',
    templateIndustry: '互联网通信',
    templatePost: '前端开发'
  },
  {
    id: 'double-tone',
    label: '双色标签单栏',
    category: '创意单栏',
    baseId: '6746fe472f0052cb6a9365aa',
    description: '双色标签标题 + 单栏内容，层次清晰，适合运营 / 市场 / 内容岗',
    templateStyle: '创意',
    templateUse: '社招简历',
    templateIndustry: '广告传媒',
    templatePost: '内容运营'
  },
  {
    id: 'deep-blue-cols',
    label: '深蓝双栏',
    category: '经典双栏',
    baseId: '674701372f0052cb6a93660b',
    description: '深蓝侧栏 + 右侧内容区，13 个模块的经典双栏版式，适合管理 / 职能 / 运营岗',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '项目管理'
  },
  {
    id: 'watermark-classic',
    label: '水印单栏',
    category: '经典单栏',
    baseId: '67470a292f0052cb6a936802',
    description: '水印标题块 + 单栏内容，节奏清晰，适合通用社招 / 校招',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '项目管理'
  },
  {
    id: 'gray-classic',
    label: '灰调单栏',
    category: '经典单栏',
    baseId: '67470f622f0052cb6a9368a7',
    description: '灰调块面标题 + 单栏内容，克制耐看，适合职能 / 管理岗',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '人力资源'
  },
  {
    id: 'tech-creative',
    label: '科技创意单栏',
    category: '创意单栏',
    baseId: '675038c5c016bbf823ea30eb',
    description: '科技感线条与模块化标题 + 单栏内容，适合技术 / 产品 / 校招',
    templateStyle: '创意',
    templateUse: '校招简历',
    templateIndustry: '互联网通信',
    templatePost: '前端开发'
  },
  {
    id: 'line-label',
    label: '线条标签单栏',
    category: '创意单栏',
    baseId: '67503cd2c016bbf823ea3130',
    description: '线条标签标题 + 单栏内容，轻盈有序，适合校招 / 运营 / 设计',
    templateStyle: '创意',
    templateUse: '校招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理'
  },
  {
    id: 'ink-wash',
    label: '水墨国风单栏',
    category: '创意单栏',
    baseId: '67503de5c016bbf823ea317d',
    description: '水墨中国风标题 + 单栏内容，文雅有辨识度，适合文化 / 内容 / 教育岗',
    templateStyle: '时尚',
    templateUse: '社招简历',
    templateIndustry: '广告传媒',
    templatePost: '内容运营'
  },
  {
    id: 'gray-yellow-cols',
    label: '灰黄双栏',
    category: '时尚双栏',
    baseId: '67505d9ac016bbf823ea3497',
    description: '浅灰侧栏 + 高亮强调色标题的双栏版式，13 个模块，适合运营 / 市场岗',
    templateStyle: '时尚',
    templateUse: '社招简历',
    templateIndustry: '广告传媒',
    templatePost: '市场营销'
  },
  {
    id: 'pro-atmospheric',
    label: '专业大气单栏',
    category: '经典单栏',
    baseId: '674ef7a1499a3d6818e5f3e9',
    description: '顶部色条 + 专业大气标题栏的单栏版式，适合校招 / 金融 / 职能岗',
    templateStyle: '经典',
    templateUse: '校招简历',
    templateIndustry: '职能支持',
    templatePost: '项目管理'
  },
  {
    id: 'table-grid',
    label: '表格风单栏',
    category: '表格风',
    baseFile: 'table-grid.json',
    description: '表头色块 + 网格边框 + 列对齐的表格风单栏，使用 13 个 Table Grid 专属物料，适合校招 / 社招 / 职能岗',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '项目管理'
  },
  {
    id: 'classic-titlebar',
    label: '经典标题栏单栏',
    category: '经典单栏',
    baseId: '67910402c4a87db755c1b63f',
    description: '彩色标题栏 + 经典单栏内容，层次醒目，适合通用社招 / 校招',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '项目管理'
  },
  {
    id: 'trade-cols',
    label: '深灰侧栏双栏',
    category: '时尚双栏',
    baseId: '6756f8ac8f0b47d968a0e98c',
    description: '深灰侧栏 + 右侧内容区，13 个模块的沉稳双栏版式，适合贸易 / 运营 / 职能岗',
    templateStyle: '时尚',
    templateUse: '社招简历',
    templateIndustry: '广告传媒',
    templatePost: '市场营销'
  },
  {
    id: 'fashion-cols',
    label: '浅灰侧栏双栏',
    category: '时尚双栏',
    baseId: '67505e36c016bbf823ea34c0',
    description: '浅灰侧栏 + 双色标题双栏版式，13 个模块，适合市场 / 运营 / 设计岗',
    templateStyle: '时尚',
    templateUse: '社招简历',
    templateIndustry: '广告传媒',
    templatePost: '内容运营'
  },
  {
    id: 'blue-clean',
    label: '蓝白清爽单栏',
    category: '经典单栏',
    baseId: '676015175e80d518fa0c1985',
    description: '蓝白清爽线条 + 单栏内容，适合技术 / 产品 / 校招岗位',
    templateStyle: '简洁',
    templateUse: '校招简历',
    templateIndustry: '互联网通信',
    templatePost: '前端开发'
  },
  {
    id: 'teacher-modern',
    label: '教师现代单栏',
    category: '经典单栏',
    baseId: '685beff872f02ccaaf0ded93',
    description: '蓝紫主色 + 清新点缀的现代单栏，适合教师 / 教育 / 职能岗',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '教育培训',
    templatePost: '教师'
  },
  {
    id: 'classic-clean',
    label: '经典简洁蓝单栏',
    category: '经典单栏',
    baseId: '6787c0990a3df5adfa37071d',
    description: '经典简洁蓝单栏，留白舒适，适合通用社招 / 校招',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '项目管理'
  },
  {
    id: 'auto-design',
    label: '汽车设计单栏',
    category: '创意单栏',
    baseId: '6762cecba7abeb18adb74795',
    description: '蓝紫强调色 + 卡片式模块的单栏设计，适合设计 / 工程 / 汽车行业',
    templateStyle: '创意',
    templateUse: '校招简历',
    templateIndustry: '制造业',
    templatePost: '汽车设计'
  },
  {
    id: 'content-ops',
    label: '内容运营单栏',
    category: '创意单栏',
    baseId: '67b491443370f88ef925025d',
    description: '内容运营校招单栏，模块精简、重点突出，适合运营 / 内容 / 市场岗',
    templateStyle: '简洁',
    templateUse: '校招简历',
    templateIndustry: '广告传媒',
    templatePost: '内容运营'
  },
  {
    id: 'foreign-trade',
    label: '外贸专员单栏',
    category: '经典单栏',
    baseId: '684d291ca230b232d4aa3cec',
    description: '深色标题格 + 13 个模块的经典单栏，适合外贸 / 商务 / 职能岗',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '贸易物流',
    templatePost: '外贸专员'
  },
  {
    id: 'tech-lead',
    label: '高级前端单栏',
    category: '创意单栏',
    baseId: '68593fb4a9111428a8357fdb',
    description: '蓝色科技点缀 + 模块化单栏，适合技术 / 研发 / 产品岗',
    templateStyle: '创意',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '前端开发'
  },
  {
    id: 'nurse-care',
    label: '医护关怀单栏',
    category: '经典单栏',
    baseId: '67ed305a2852fb10a1110cb8',
    description: '温和蓝紫点缀 + 清晰单栏，适合医护 / 健康 / 服务岗位',
    templateStyle: '简洁',
    templateUse: '校招简历',
    templateIndustry: '医疗健康',
    templatePost: '护理'
  },
  {
    id: 'music-art',
    label: '音乐艺术单栏',
    category: '创意单栏',
    baseId: '68404c1e7f544115fad65b69',
    description: '橄榄绿艺术点缀 + 灵活单栏，适合艺术 / 音乐 / 文化岗位',
    templateStyle: '时尚',
    templateUse: '校招简历',
    templateIndustry: '文化艺术',
    templatePost: '音乐教育'
  },
  {
    id: 'actuary-plan',
    label: '精算专业单栏',
    category: '经典单栏',
    baseId: '6808d880d95401c9f30bdc7c',
    description: '专业稳重的经典单栏，适合精算 / 金融 / 数据岗位',
    templateStyle: '经典',
    templateUse: '实习简历',
    templateIndustry: '金融银行',
    templatePost: '精算师'
  }
];

/* ----------------------------- 10 种字体风格（仅使用项目已 @font-face 加载的字体） ----------------------------- */
const typographyStyles = [
  { id: 'default', name: '原版字体', description: '保留基准模板原有字体搭配', bodyFont: null, headingFont: null },
  { id: 'songti', name: '书宋典雅', description: '正文方正书宋简体 · 标题方正黑体简体', bodyFont: '方正书宋简体', headingFont: '方正黑体简体' },
  { id: 'heiti', name: '黑体商务', description: '正文方正黑体简体 · 标题方正黑体简体', bodyFont: '方正黑体简体', headingFont: '方正黑体简体' },
  { id: 'kaiti', name: '楷体文雅', description: '正文方正楷体简体 · 标题方正黑体简体', bodyFont: '方正楷体简体', headingFont: '方正黑体简体' },
  { id: 'fangsong', name: '仿宋公文', description: '正文方正仿宋简体 · 标题方正黑体简体', bodyFont: '方正仿宋简体', headingFont: '方正黑体简体' },
  { id: 'puhui', name: '普惠现代', description: '正文阿里巴巴普惠体 · 标题阿里巴巴普惠体', bodyFont: '阿里巴巴普惠体', headingFont: '阿里巴巴普惠体' },
  { id: 'yuanti', name: '圆体亲和', description: '正文圆体 · 标题蒙黑体', bodyFont: '圆体', headingFont: '蒙黑体' },
  { id: 'biaozhun', name: '标准雅致', description: '正文标准体 · 标题方正书宋简体', bodyFont: '标准体', headingFont: '方正书宋简体' },
  { id: 'menghai', name: '蒙黑硬朗', description: '正文蒙黑体 · 标题蒙黑体', bodyFont: '蒙黑体', headingFont: '蒙黑体' },
  { id: 'shuhei', name: '数黑潮酷', description: '正文阿里妈妈数黑体 · 标题阿里妈妈东方大楷', bodyFont: '阿里妈妈数黑体', headingFont: '阿里妈妈东方大楷' }
];

/* ----------------------------- 生成 12000 套预设 ----------------------------- */
export const presets = {};

for (const archetype of archetypes) {
  for (const palette of palettes) {
    for (const typography of typographyStyles) {
      const id = `${archetype.id}-${palette.id}-${typography.id}`;
      const typographySuffix = typography.id === 'default' ? '' : `（${typography.name}）`;
      presets[id] = {
        id,
        name: `${palette.name}${archetype.label}${typography.id === 'default' ? '' : `·${typography.name}`}`,
        archetypeId: archetype.id,
        paletteId: palette.id,
        typographyId: typography.id,
        category: archetype.category,
        description: `${palette.name}配色 · ${typography.description} · ${archetype.description}`,
        baseId: archetype.baseId || `local:${archetype.baseFile}`,
        baseFile: archetype.baseFile || '',
        templateTitle: `${palette.name}${archetype.label}${typographySuffix}简历模板`,
        templateStyle: archetype.templateStyle,
        templateUse: archetype.templateUse,
        templateIndustry: archetype.templateIndustry,
        templatePost: archetype.templatePost,
        coverBg: palette.paper,
        palette: { ...palette },
        typography: { ...typography },
        colorMap: buildArchetypeColorMap(archetype.id, palette)
      };
    }
  }
}

export const archetypeList = archetypes;
export const paletteList = palettes;
export const typographyList = typographyStyles;

// 兼容旧版预设 ID
export const presetAliases = {
  songlan: 'songlan-pine-default',
  'ink-editorial': 'songlan-ink-default',
  'midnight-violet': 'songlan-violet-default',
  'rose-sand': 'songlan-rose-default',
  'classic-ink': 'classic-ink-slate-default',
  'classic-forest': 'classic-minimal-forest-default',
  'classic-burgundy': 'header-card-burgundy-default',
  'editorial-coffee': 'editorial-bar-mocha-default'
};

export function resolvePresetId(input) {
  const key = String(input || '').trim();
  if (presets[key]) return key;
  if (presetAliases[key]) return presetAliases[key];
  // 兼容旧版两段式 ID：<版式>-<配色> 自动指向原版字体风格
  if (presets[`${key}-default`]) return `${key}-default`;
  return key;
}

// 自动变体：对主题色做色相偏移，保证和已有模板不重复
export function createVariantPalette(palette, attempt = 1) {
  const degree = (attempt * 17) % 360;
  return {
    ...palette,
    primary: shiftColor(palette.primary, degree, 0.04, 0),
    primaryDark: shiftColor(palette.primaryDark, degree, 0.04, -0.01),
    accent: shiftColor(palette.accent, (degree + 37) % 360, 0.05, 0.02),
    gold: shiftColor(palette.gold, (degree + 19) % 360, 0.03, 0.01)
  };
}

export function buildColorMap(archetypeId, palette) {
  return buildArchetypeColorMap(archetypeId, palette);
}

export const defaultContent = {
  name: '猫步简历',
  abstract: '专注 B 端 SaaS 与 AI 产品创新',
  age: '30',
  address: '杭州',
  degree: '全日制本科',
  workService: '8',
  phoneNumber: '138-0000-1234',
  email: 'hello@maobucv.com',
  targetRole: '高级产品经理',
  jobIntention: {
    intendedPositions: '高级产品经理',
    intendedCity: '杭州',
    expectSalary: '35K-50K·15薪',
    jobStatus: '随时到岗',
    jobSearchType: '全职'
  },
  education: [
    {
      date: ['2013-09', '2017-06'],
      schoolName: '浙江大学',
      specialized: '计算机科学与技术',
      degree: '全日制本科',
      majorCourse: '主修课程：数据结构、数据库系统、人机交互、机器学习导论；GPA 3.8/4.0。'
    }
  ],
  work: [
    {
      date: ['2022-04', '至今'],
      companyName: '云栖智能科技',
      posts: '高级产品经理',
      contentTtile: '核心职责',
      items: [
        '主导 AI 知识工作台从 0 到 1 的规划与交付，6 个月签约 30+ 企业客户，首年 ARR 突破 600 万。',
        '搭建 PLG 增长漏斗与新手引导体系，注册转付费率提升 42%，核心功能周留存提升至 68%。'
      ]
    },
    {
      date: ['2019-07', '2022-03'],
      companyName: '青禾协同软件',
      posts: '产品经理',
      contentTtile: '核心职责',
      items: [
        '负责协同办公与审批流产品线，服务 200+ 中大型客户，主导审批引擎 2.0 重构。',
        '将复杂流程配置耗时从 2 天缩短至 30 分钟，客户实施工单量下降 35%。'
      ]
    }
  ],
  projects: [
    {
      date: ['2023-06', '2024-03'],
      companyName: 'Atlas AI 知识工作台',
      posts: '产品负责人',
      contentTtile: '项目内容',
      items: [
        '定义 RAG 检索、引用溯源与多模型路由方案，主导 MVP 到商业化全流程，首月付费转化率 9.6%。',
        '建立产品指标体系与灰度发布机制，推动核心场景使用频次提升 2.3 倍。'
      ]
    }
  ],
  internships: [
    {
      date: ['2016-07', '2016-10'],
      companyName: '星图网络',
      posts: '产品实习生',
      contentTtile: '实习内容',
      items: ['参与后台权限与开放平台需求梳理，独立完成竞品分析与原型设计。']
    }
  ],
  campus: [
    {
      date: ['2014-09', '2016-06'],
      companyName: '校学生会技术部',
      posts: '部长',
      contentTtile: '主要职责',
      items: ['组织校园技术分享活动，累计参与 800+ 人次。']
    }
  ],
  skills: [
    { skillName: '产品策略与规划', proficiency: '精通' },
    { skillName: '用户研究与需求分析', proficiency: '精通' },
    { skillName: '数据驱动增长', proficiency: '熟练' },
    { skillName: 'B 端权限与工作流设计', proficiency: '熟练' },
    { skillName: 'AI 产品实践 / RAG', proficiency: '熟练' },
    { skillName: 'Figma / SQL', proficiency: '熟练' }
  ],
  awards: [
    { date: '2024-12', awardsName: '年度最佳创新项目奖', awardsGrade: '公司级', awardsAbstract: '' },
    { date: '2020-01', awardsName: '年度优秀员工', awardsGrade: '公司级', awardsAbstract: '' }
  ],
  hobbies: '长跑、摄影、阅读与开源社区分享。',
  selfEvaluation: '8 年 B 端产品经验，兼具业务抽象与技术理解；习惯用数据验证判断，能在不确定性中拆解问题并推动跨团队落地；持续关注 AI 产品与效率工具。',
  works: [
    { worksName: '《B 端产品方法论》内部分享', worksLink: '', worksIntroduce: '面向产品与研发团队输出需求分析、流程设计与数据验证方法。' },
    { worksName: 'AI 产品实践工作坊', worksLink: '', worksIntroduce: '持续研究 RAG、Agent 与多模型路由在知识管理场景的落地。' }
  ]
};
