export interface PrecheckDimension {
  key: string;
  label: string;
  score: number;
  max: number;
  weight: number;
  summary: string;
  tips: string[];
}

export interface PrecheckAnalysis {
  totalScore: number;
  grade: string;
  gradeDesc: string;
  dimensions: PrecheckDimension[];
  strengths: string[];
  improvements: string[];
  stats: {
    chars: number;
    quantCount: number;
    sectionCount: number;
    matchedKeywords: string[];
    missingKeywords: string[];
  };
}

export interface PrecheckOptions {
  targetJob?: string;
  jobDescription?: string;
}

const SECTION_KEYWORDS = [
  { name: '教育背景', patterns: ['教育', '学校', '学历', '专业'] },
  { name: '工作经历', patterns: ['工作经历', '工作经验', '实习经历', '工作履历'] },
  { name: '项目经验', patterns: ['项目经验', '项目经历', '项目描述', '项目'] },
  { name: '专业技能', patterns: ['专业技能', '技能', '技术栈', '擅长'] },
  { name: '自我评价', patterns: ['自我评价', '个人优势', '个人总结', '自我介绍'] }
];

const COMMON_SKILL_WORDS = [
  '数据分析', '项目管理', '需求分析', '产品设计', '用户研究', '竞品分析', '原型设计', '交互设计',
  '视觉设计', '平面设计', '用户体验', '前端开发', '后端开发', '全栈开发', '测试', '运维', '算法',
  '机器学习', '深度学习', '自然语言处理', '大模型', '推荐系统', '微服务', '分布式', '高并发',
  '数据库', '数据结构', '计算机网络', '操作系统', '软件工程', '沟通能力', '团队协作', '跨部门协作',
  '英语', '四六级', '雅思', '托福', '财务分析', '预算管理', '税务申报', '报表编制', '审计', '风控',
  '合规', '招聘', '培训', '绩效管理', '薪酬福利', '人力资源', '新媒体运营', '内容运营', '活动策划',
  '文案撰写', '短视频', '直播运营', '电商运营', '市场营销', '品牌推广', '客户开发', '销售', '商务谈判',
  '渠道管理', '大客户销售', '供应链', '采购', '物流', '仓储', '客服', '教学质量', '课程设计',
  '临床护理', '病历书写', '建筑施工', '结构设计', '造价', '图纸', '房地产', '物业', '酒店管理',
  '餐饮管理', '机械设计', '电气', '自动化', '嵌入式', '硬件设计', '汽车', '质量管控', '生产工艺',
  '化工', '制药', '临床试验', '农业', '兽医', '法律', '法务', '合同审核', '诉讼', '翻译', '本地化',
  '公文写作', '政府事务', '社会工作', '健身', '运动康复', '保险', '银行', '证券', '信贷', '精算'
];

const STOP_WORDS = new Set([
  '我们', '你们', '公司', '岗位', '职位', '要求', '优先', '熟悉', '掌握', '具备', '良好', '能力',
  '经验', '以上', '以及', '进行', '能够', '团队', '工作', '相关', '负责', '参与', '完成', '使用',
  '了解', '熟练', '有一定的', '有较强的', '者优先', '即可', '并能', '同时', '具有', '其他', '以及',
  '根据', '通过', '进行', '包括', '不限于', '负责公司', '日常', '基本', '一定', '较强', '以上学历',
  '本科', '大专', '硕士', '学历', '专业', '招聘', '岗位职责', '任职要求', '工作内容', '职位描述'
]);

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function collectSections(text: string) {
  const found: string[] = [];
  const missing: string[] = [];
  for (const section of SECTION_KEYWORDS) {
    const ok = section.patterns.some((p) => text.includes(p));
    if (ok) found.push(section.name);
    else missing.push(section.name);
  }
  return { found, missing };
}

function extractJdKeywords(text: string): string[] {
  const keywords: string[] = [];
  const lower = text.toLowerCase();
  // 英文技术词（Vue / React / SQL / Python 等）
  const englishMatches = text.match(/[A-Za-z][A-Za-z0-9+#./-]{1,20}/g) || [];
  for (const word of englishMatches) {
    const w = word.trim();
    if (w.length < 2) continue;
    if (/^(and|the|for|with|you|are|our|your|will|team|job|work|data|able|have|from|this|that)$/i.test(w)) continue;
    keywords.push(w);
  }
  // 常见中文技能词
  for (const word of COMMON_SKILL_WORDS) {
    if (lower.includes(word.toLowerCase())) keywords.push(word);
  }
  // 从 JD 中按标点拆分提取中文短语，过滤停用词
  const parts = text
    .replace(/[，。；、：:（）()【】\[\]「」“”"']/g, ' ')
    .split(/\s+/)
    .map((p) => p.trim())
    .filter((p) => /^[\u4e00-\u9fa5]{2,8}$/.test(p) && !STOP_WORDS.has(p));
  for (const p of parts) keywords.push(p);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const k of keywords) {
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(k);
  }
  return unique.slice(0, 24);
}

export function analyzeResumeText(text: string, options: PrecheckOptions = {}): PrecheckAnalysis | null {
  const raw = String(text || '').replace(/\r\n/g, '\n');
  const trimmed = raw.trim();
  if (trimmed.length < 50) return null;

  const compact = trimmed.replace(/\s+/g, '');
  const chars = compact.length;
  const dimensions: PrecheckDimension[] = [];
  const improvements: string[] = [];
  const strengths: string[] = [];

  // 1. 基本信息
  const hasPhone = /1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}/.test(trimmed);
  const hasEmail = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(trimmed);
  const hasNameLike = /姓名|求职意向|目标岗位/.test(trimmed);
  const basicScore = clampScore((hasPhone ? 40 : 0) + (hasEmail ? 35 : 0) + (hasNameLike ? 25 : 0));
  const basicTips: string[] = [];
  if (!hasPhone) basicTips.push('补充手机号码，方便 HR 直接联系');
  if (!hasEmail) basicTips.push('补充常用邮箱地址');
  if (!hasNameLike) basicTips.push('在开头明确写出姓名与求职意向');
  dimensions.push({
    key: 'basic',
    label: '基本信息',
    score: basicScore,
    max: 100,
    weight: 10,
    summary: hasPhone && hasEmail ? '电话与邮箱齐全' : '联系信息不完整',
    tips: basicTips
  });
  if (basicScore < 75) improvements.push(basicTips[0] || '完善基本信息，确保电话和邮箱准确可用');

  // 2. 结构完整度
  const { found: foundSections, missing: missingSections } = collectSections(trimmed);
  const structureScore = clampScore((foundSections.length / SECTION_KEYWORDS.length) * 100);
  const structureTips: string[] = [];
  if (missingSections.length) {
    structureTips.push(
      `建议补充「${missingSections.slice(0, 2).join('、')}」等模块，让简历结构更完整`
    );
  }
  dimensions.push({
    key: 'structure',
    label: '结构完整度',
    score: structureScore,
    max: 100,
    weight: 20,
    summary: `识别到 ${foundSections.length}/${SECTION_KEYWORDS.length} 个核心模块`,
    tips: structureTips
  });
  if (structureScore >= 80) strengths.push('简历模块结构完整');
  else if (structureScore < 80) improvements.push(structureTips[0] || '完善简历模块结构');

  // 3. 量化成果
  const quantMatches =
    trimmed.match(
      /\d+(?:\.\d+)?\s*(?:%|％|万|亿|倍|人|个|项|次|天|小时|分钟|元|k|K|w|W|家|篇|台|套|条)/g
    ) || [];
  const quantCount = quantMatches.length;
  const quantScore = clampScore(quantCount === 0 ? 20 : Math.min(100, 30 + quantCount * 14));
  const quantTips: string[] = [];
  if (quantCount < 3) {
    quantTips.push('用数字量化成果，例如「提升 30%」「服务 100+ 客户」「节省 2 天/周」');
    quantTips.push('把「负责某项工作」改为「通过某方法，让某指标从 A 提升到 B」');
  }
  dimensions.push({
    key: 'quantify',
    label: '量化成果',
    score: quantScore,
    max: 100,
    weight: 20,
    summary: quantCount ? `检测到 ${quantCount} 处量化数据` : '几乎没有量化数据',
    tips: quantTips
  });
  if (quantScore >= 80) strengths.push('有较充分的量化成果');
  else improvements.push(quantTips[0] || '继续增加量化成果描述');

  // 4. 动词与表达
  const actionVerbs = [
    '主导', '负责', '设计', '开发', '搭建', '优化', '提升', '推动', '管理', '实现', '制定',
    '完成', '协作', '落地', '分析', '策划', '运营', '维护', '带领', '组织', '搭建', '重构',
    '推进', '协调', '建立', '改进', '降低', '缩短', '扩展', '支持'
  ];
  const usedVerbs = actionVerbs.filter((v) => trimmed.includes(v));
  const verbScore = clampScore(20 + usedVerbs.length * 9);
  const verbTips: string[] = [];
  if (usedVerbs.length < 4) {
    verbTips.push('多使用「主导、搭建、优化、推动、实现」等强动作动词开头');
  }
  if (/了解|熟悉|精通/.test(trimmed) && usedVerbs.length < 3) {
    verbTips.push('技能不要只写「熟悉/了解」，尽量补充落地场景与成果');
  }
  dimensions.push({
    key: 'verbs',
    label: '动词与表达',
    score: verbScore,
    max: 100,
    weight: 15,
    summary: `使用 ${usedVerbs.length} 个强动作动词`,
    tips: verbTips
  });
  if (verbScore >= 80) strengths.push('经历描述使用了较强的动作动词');
  else improvements.push(verbTips[0] || '优化经历描述中的动作动词');

  // 5. 篇幅与信息密度
  let lengthScore = 100;
  let lengthSummary = '篇幅适中，信息密度良好';
  const lengthTips: string[] = [];
  if (chars < 300) {
    lengthScore = 30;
    lengthSummary = '内容过短，信息量不足';
    lengthTips.push('补充工作/项目经历的具体内容，避免只有标题或一句话概述');
  } else if (chars < 600) {
    lengthScore = 62;
    lengthSummary = '内容偏短，可进一步展开';
    lengthTips.push('展开核心项目的背景、职责与结果，让经历更有说服力');
  } else if (chars <= 4000) {
    lengthScore = 100;
  } else if (chars <= 6000) {
    lengthScore = 82;
    lengthSummary = '内容略长，可适当精简';
    lengthTips.push('删除与目标岗位无关的内容，突出重点经历');
  } else {
    lengthScore = 62;
    lengthSummary = '内容过长，重点不够突出';
    lengthTips.push('建议压缩到 1-2 页，优先保留与目标岗位相关的经历');
  }
  dimensions.push({
    key: 'length',
    label: '篇幅与密度',
    score: lengthScore,
    max: 100,
    weight: 10,
    summary: `约 ${chars} 字，${lengthSummary}`,
    tips: lengthTips
  });
  if (lengthScore < 75) improvements.push(lengthTips[0]);

  // 6. 岗位关键词匹配（有 JD/目标岗位时）
  const jdText = [options.targetJob || '', options.jobDescription || ''].join(' ').trim();
  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];
  if (jdText) {
    const keywords = extractJdKeywords(jdText);
    const resumeLower = trimmed.toLowerCase();
    matchedKeywords = keywords.filter((k) => resumeLower.includes(k.toLowerCase()));
    missingKeywords = keywords.filter((k) => !resumeLower.includes(k.toLowerCase()));
    const matchScore = clampScore(
      keywords.length ? (matchedKeywords.length / keywords.length) * 100 : 70
    );
    const jdTips: string[] = [];
    if (missingKeywords.length) {
      jdTips.push(
        `补充与目标岗位相关的关键词：${missingKeywords.slice(0, 6).join('、')}`
      );
    }
    if (matchedKeywords.length < 2) {
      jdTips.push('结合目标岗位 JD 调整技能与项目描述，提高关键词匹配度');
    }
    dimensions.push({
      key: 'jobMatch',
      label: '岗位匹配度',
      score: matchScore,
      max: 100,
      weight: 25,
      summary: `命中 ${matchedKeywords.length}/${keywords.length} 个岗位关键词`,
      tips: jdTips
    });
    if (matchScore >= 75) strengths.push('与目标岗位 JD 关键词匹配度较高');
    else improvements.push(jdTips[0] || '围绕目标岗位 JD 优化关键词');
    if (missingKeywords.length) {
      improvements.push(`可在经历中补充：${missingKeywords.slice(0, 4).join('、')}`);
    }
  }

  const totalWeight = dimensions.reduce((sum, d) => sum + d.weight, 0);
  const totalScore = clampScore(
    dimensions.reduce((sum, d) => sum + d.score * d.weight, 0) / totalWeight
  );

  let grade = '需要重点优化';
  let gradeDesc = '建议先完善基础结构与成果描述，再使用 AI 深度诊断逐条优化。';
  if (totalScore >= 85) {
    grade = '表现优秀';
    gradeDesc = '简历基础质量较好，可进一步通过 AI 诊断打磨细节与岗位匹配度。';
  } else if (totalScore >= 70) {
    grade = '表现良好';
    gradeDesc = '简历结构较完整，针对薄弱项补充量化成果和关键词会更有竞争力。';
  } else if (totalScore >= 55) {
    grade = '基础合格';
    gradeDesc = '已有基本框架，建议重点补充量化成果、项目细节与岗位关键词。';
  }

  if (!strengths.length) {
    strengths.push('已提交简历，可继续补充亮点');
  }
  // 去重并最多展示 4 条改进建议
  const uniqueImprovements = Array.from(new Set(improvements.filter(Boolean))).slice(0, 4);

  return {
    totalScore,
    grade,
    gradeDesc,
    dimensions,
    strengths: strengths.slice(0, 3),
    improvements: uniqueImprovements.length
      ? uniqueImprovements
      : ['简历整体表现不错，可继续针对具体岗位 JD 做微调'],
    stats: {
      chars,
      quantCount,
      sectionCount: foundSections.length,
      matchedKeywords,
      missingKeywords
    }
  };
}

export function formatPrecheckScore(analysis: PrecheckAnalysis): string {
  return `${analysis.totalScore}`;
}
