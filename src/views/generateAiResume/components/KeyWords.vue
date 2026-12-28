<template>
  <div class="ai-form-container">
    <el-form
      ref="ruleFormRef"
      :model="ruleForm"
      :rules="rules"
      label-position="top"
      class="resume-keywords-form"
    >
      <div class="form-section">
        <div class="section-head">
          <h4>基本信息</h4>
          <span class="section-tip">带 * 为必填，其余信息越完整生成效果越好</span>
        </div>
        <div class="form-grid form-grid-3">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="ruleForm.name" maxlength="30" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="意向岗位" prop="intendedPositions">
            <div class="position-field">
              <el-input
                v-model="ruleForm.intendedPositions"
                maxlength="40"
                placeholder="如：前端开发工程师"
              />
              <div
                v-if="positionClassifying || positionMatch"
                class="position-match-tip"
                :class="{ 'is-warn': showJdRecommendation }"
              >
                <span class="tip-dot"></span>
                <span v-if="positionClassifying">正在识别岗位方向...</span>
                <template v-else>
                  <span class="tip-text">{{ positionMatchTip }}</span>
                  <button
                    v-if="showJdRecommendation && !ruleForm.jobDescription"
                    type="button"
                    class="tip-link"
                    @click="focusJdField"
                  >
                    去粘贴 JD
                  </button>
                </template>
              </div>
            </div>
          </el-form-item>
          <el-form-item label="工作年限" prop="workService">
            <el-select v-model="ruleForm.workService" placeholder="请选择工作年限" style="width: 100%">
              <el-option
                v-for="year in 31"
                :key="year - 1"
                :label="year - 1 === 0 ? '0 年（应届/在校）' : `${year - 1} 年`"
                :value="year - 1"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="ruleForm.phone" maxlength="30" placeholder="选填，填了才会展示" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="ruleForm.email" maxlength="60" placeholder="选填，填了才会展示" />
          </el-form-item>
          <el-form-item label="所在城市">
            <el-input v-model="ruleForm.city" maxlength="30" placeholder="如：成都" />
          </el-form-item>
          <el-form-item label="年龄">
            <el-input v-model="ruleForm.age" maxlength="3" placeholder="如：25" />
          </el-form-item>
          <el-form-item label="学历">
            <el-select
              v-model="ruleForm.degree"
              clearable
              filterable
              allow-create
              placeholder="请选择或输入学历"
              style="width: 100%"
            >
              <el-option v-for="item in degreeOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="期望薪资">
            <el-input v-model="ruleForm.expectedSalary" maxlength="30" placeholder="如：10K-15K" />
          </el-form-item>
          <el-form-item label="求职状态">
            <el-select
              v-model="ruleForm.jobStatus"
              clearable
              placeholder="请选择求职状态"
              style="width: 100%"
            >
              <el-option v-for="item in jobStatusOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </el-form-item>
        </div>
      </div>

      <div class="form-section">
        <div class="section-head">
          <h4>教育经历</h4>
          <el-button size="small" plain @click="addEducation">+ 添加教育经历</el-button>
        </div>
        <div v-for="(item, index) in ruleForm.education" :key="`edu-${index}`" class="repeat-card">
          <div class="repeat-card-head">
            <span>教育经历 {{ index + 1 }}</span>
            <el-button link type="danger" size="small" @click="removeEducation(index)">删除</el-button>
          </div>
          <div class="form-grid form-grid-3">
            <el-form-item label="学校名称">
              <el-input v-model="item.school" maxlength="60" placeholder="如：电子科技大学" />
            </el-form-item>
            <el-form-item label="专业">
              <el-input v-model="item.major" maxlength="60" placeholder="如：计算机科学与技术" />
            </el-form-item>
            <el-form-item label="学历">
              <el-select
                v-model="item.degree"
                clearable
                filterable
                allow-create
                placeholder="请选择或输入"
                style="width: 100%"
              >
                <el-option v-for="d in degreeOptions" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
            <el-form-item label="开始时间">
              <el-input v-model="item.start" maxlength="20" placeholder="如：2018-09" />
            </el-form-item>
            <el-form-item label="结束时间">
              <el-input v-model="item.end" maxlength="20" placeholder="如：2022-06" />
            </el-form-item>
            <el-form-item label="主修课程 / 荣誉">
              <el-input v-model="item.courses" maxlength="200" placeholder="选填" />
            </el-form-item>
          </div>
        </div>
        <p v-if="!ruleForm.education.length" class="empty-tip">
          选填：填写学校、专业等信息，AI 只会基于你填写的内容整理。
        </p>
      </div>

      <div class="form-section">
        <div class="section-head">
          <h4>工作 / 实习经历</h4>
          <el-button size="small" plain @click="addWork">+ 添加工作/实习经历</el-button>
        </div>
        <div v-for="(item, index) in ruleForm.work" :key="`work-${index}`" class="repeat-card">
          <div class="repeat-card-head">
            <span>工作 / 实习经历 {{ index + 1 }}</span>
            <el-button link type="danger" size="small" @click="removeWork(index)">删除</el-button>
          </div>
          <div class="form-grid form-grid-3">
            <el-form-item label="公司 / 单位名称">
              <el-input v-model="item.company" maxlength="80" placeholder="如：XX科技有限公司" />
            </el-form-item>
            <el-form-item label="担任职位">
              <el-input v-model="item.role" maxlength="60" placeholder="如：前端开发工程师" />
            </el-form-item>
            <div class="range-row grid-span-3">
              <el-form-item label="开始时间">
                <el-input v-model="item.start" maxlength="20" placeholder="如：2022-07" />
              </el-form-item>
              <el-form-item label="结束时间">
                <el-input v-model="item.end" maxlength="20" placeholder="如：至今 / 2025-06" />
              </el-form-item>
            </div>
            <el-form-item label="工作内容 / 成果" class="grid-span-3">
              <el-input
                v-model="item.description"
                type="textarea"
                :rows="3"
                maxlength="800"
                show-word-limit
                placeholder="写清楚负责什么、怎么做、取得了什么结果；没有具体数据也没关系，AI 会基于事实润色，不会编造。"
              />
            </el-form-item>
          </div>
        </div>
        <p v-if="!ruleForm.work.length" class="empty-tip">
          选填：应届生可填写实习经历，有工作经验请填写真实公司和职责。
        </p>
      </div>

      <div class="form-section">
        <div class="section-head">
          <h4>项目经历</h4>
          <el-button size="small" plain @click="addProject">+ 添加项目经历</el-button>
        </div>
        <div v-for="(item, index) in ruleForm.projects" :key="`project-${index}`" class="repeat-card">
          <div class="repeat-card-head">
            <span>项目经历 {{ index + 1 }}</span>
            <el-button link type="danger" size="small" @click="removeProject(index)">删除</el-button>
          </div>
          <div class="form-grid form-grid-3">
            <el-form-item label="项目名称">
              <el-input v-model="item.name" maxlength="80" placeholder="如：企业级组件库建设" />
            </el-form-item>
            <el-form-item label="担任角色">
              <el-input v-model="item.role" maxlength="60" placeholder="如：核心开发" />
            </el-form-item>
            <el-form-item label="技术栈 / 工具">
              <el-input v-model="item.stack" maxlength="120" placeholder="如：Vue3、TypeScript、Vite" />
            </el-form-item>
            <div class="range-row grid-span-3">
              <el-form-item label="开始时间">
                <el-input v-model="item.start" maxlength="20" placeholder="如：2023-01" />
              </el-form-item>
              <el-form-item label="结束时间">
                <el-input v-model="item.end" maxlength="20" placeholder="如：2023-08" />
              </el-form-item>
            </div>
            <el-form-item label="项目描述 / 个人成果" class="grid-span-3">
              <el-input
                v-model="item.description"
                type="textarea"
                :rows="3"
                maxlength="800"
                show-word-limit
                placeholder="描述项目背景、你的职责和取得的成果，AI 会据此整理成简历表述。"
              />
            </el-form-item>
          </div>
        </div>
        <p v-if="!ruleForm.projects.length" class="empty-tip">
          选填：技术岗、设计岗建议至少填写一个项目。
        </p>
      </div>

      <div class="form-section">
        <div class="section-head">
          <h4>技能与补充信息</h4>
          <span class="section-tip">至少填写一项经历或技能，才能生成有效简历</span>
        </div>
        <div class="form-grid form-grid-2">
          <el-form-item label="技能特长">
            <el-input
              v-model="ruleForm.skills"
              type="textarea"
              :rows="2"
              maxlength="600"
              show-word-limit
              placeholder="如：Vue3、React、TypeScript、Node.js、数据分析"
            />
          </el-form-item>
          <el-form-item label="荣誉奖项 / 证书">
            <el-input
              v-model="ruleForm.awards"
              type="textarea"
              :rows="2"
              maxlength="600"
              show-word-limit
              placeholder="如：CET-6、软件设计师、校级一等奖学金"
            />
          </el-form-item>
          <el-form-item label="校园经历 / 实践活动">
            <el-input
              v-model="ruleForm.campusText"
              type="textarea"
              :rows="2"
              maxlength="600"
              show-word-limit
              placeholder="如：担任学生会技术部部长，组织过技术分享活动"
            />
          </el-form-item>
          <el-form-item label="作品集 / 个人链接">
            <el-input
              v-model="ruleForm.worksText"
              type="textarea"
              :rows="2"
              maxlength="600"
              show-word-limit
              placeholder="如：GitHub、个人博客、站酷/作品集链接"
            />
          </el-form-item>
        </div>
        <div ref="jdFieldRef" class="jd-field">
          <el-form-item :label="jdFieldLabel">
            <el-input
              ref="jdInputRef"
              v-model="ruleForm.jobDescription"
              type="textarea"
              :rows="showJdRecommendation ? 4 : 3"
              maxlength="2000"
              show-word-limit
              :placeholder="
                showJdRecommendation
                  ? '该岗位建议粘贴目标岗位的招聘要求或岗位职责，AI 会据此生成更贴合的技能、职责与关键词'
                  : '选填：粘贴目标岗位的招聘要求或岗位职责'
              "
            />
            <div v-if="showJdRecommendation" class="jd-recommend-note">
              <span>当前岗位匹配度 {{ positionMatchScoreText }}，补充 JD 后可显著提升生成内容的岗位贴合度</span>
            </div>
          </el-form-item>
        </div>
        <el-form-item label="其他补充 / 自我评价">
          <el-input
            v-model="ruleForm.otherInfo"
            type="textarea"
            :rows="3"
            maxlength="1000"
            show-word-limit
            placeholder="选填：补充你的求职优势、自我评价或其他想让 AI 参考的信息"
          />
        </el-form-item>
        <el-form-item label="上传旧简历文件（选填，支持 PDF / Word，AI 会优先基于旧简历整理）">
          <div class="resume-upload-row">
            <input
              ref="resumeFileInputRef"
              type="file"
              accept=".pdf,.docx"
              class="hidden-file-input"
              @change="handleResumeFileChange"
            />
            <el-button
              size="small"
              plain
              :loading="uploadingResume"
              @click="triggerResumeUpload"
            >
              上传旧简历文件
            </el-button>
            <span v-if="uploadedFileName" class="upload-file-name">
              已解析：{{ uploadedFileName }}
            </span>
            <span class="upload-tip">支持 .pdf / .docx，≤5MB；解析结果会填入下方文本框</span>
          </div>
        </el-form-item>
        <el-form-item label="粘贴旧简历内容（选填，AI 会优先基于旧简历整理）">
          <el-input
            v-model="ruleForm.oldResumeText"
            type="textarea"
            :rows="4"
            maxlength="8000"
            show-word-limit
            placeholder="可直接粘贴旧简历文字内容，AI 会从中提取学校、工作、项目、技能等信息并整理成结构化简历"
          />
        </el-form-item>
      </div>

      <div class="generation-policy-tip">
        AI 会基于你填写的信息生成一份完整简历；未填写的工作经历、项目、技能、联系方式等会由 AI 按目标岗位补全示例内容，生成后可在编辑页核对修改。若岗位较冷门或新兴，建议粘贴目标岗位 JD 或旧简历，生成内容会更贴合真实岗位要求。
      </div>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
  import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue';
  import { ElMessage, FormInstance, FormRules } from 'element-plus';
  import { classifyResumePositionAsync, parseResumeFileAsync } from '@/http/api/ai';

  interface PositionMatchInfo {
    matchedKey: string;
    label: string;
    matchedLabel: string;
    matchType: 'exact' | 'alias' | 'keyword' | 'fuzzy' | 'general';
    confidence: number;
    needJd: boolean;
    normalizedPosition: string;
  }

  interface RuleForm {
    name: string;
    intendedPositions: string;
    workService: number | null;
    phone: string;
    email: string;
    city: string;
    age: string;
    degree: string;
    expectedSalary: string;
    jobStatus: string;
    education: Array<{
      school: string;
      major: string;
      degree: string;
      start: string;
      end: string;
      courses: string;
    }>;
    work: Array<{
      company: string;
      role: string;
      start: string;
      end: string;
      description: string;
    }>;
    projects: Array<{
      name: string;
      role: string;
      stack: string;
      start: string;
      end: string;
      description: string;
    }>;
    skills: string;
    awards: string;
    campusText: string;
    worksText: string;
    jobDescription: string;
    otherInfo: string;
    oldResumeText: string;
  }

  const degreeOptions = ['高中', '大专', '全日制本科', '本科', '硕士', '博士', '其他'];
  const jobStatusOptions = ['随时入职', '离职-随时到岗', '在职-考虑机会', '在职-月内到岗'];

  const ruleFormRef = ref<FormInstance>();
  const resumeFileInputRef = ref<HTMLInputElement | null>(null);
  const jdFieldRef = ref<HTMLElement | null>(null);
  const jdInputRef = ref<any>(null);
  const uploadingResume = ref(false);
  const uploadedFileName = ref('');
  const positionClassifying = ref(false);
  const positionMatch = ref<PositionMatchInfo | null>(null);
  let positionClassifyTimer: ReturnType<typeof setTimeout> | null = null;
  let positionClassifySeq = 0;

  const showJdRecommendation = computed(() => {
    const match = positionMatch.value;
    if (!match) return false;
    if (match.needJd || match.matchedKey === 'general') return true;
    return match.matchType === 'fuzzy' && match.confidence < 0.65;
  });

  const positionMatchScoreText = computed(() => {
    const match = positionMatch.value;
    if (!match) return '';
    if (match.matchedKey === 'general') return '偏低（长尾岗位）';
    const percent = Math.round(Math.max(0, Math.min(1, match.confidence || 0)) * 100);
    return `${percent}%`;
  });

  const positionMatchTip = computed(() => {
    const match = positionMatch.value;
    if (!match) return '';
    if (match.matchedKey === 'general') {
      return `“${match.label || ruleForm.intendedPositions}”属于长尾/新兴岗位，建议粘贴目标岗位 JD，AI 会结合 JD 生成更贴合的技能与职责。`;
    }
    if (match.needJd) {
      return `该岗位初步匹配为「${match.matchedLabel}」，匹配度一般，建议粘贴目标岗位 JD 以提升内容准确度。`;
    }
    return `已识别岗位方向：${match.matchedLabel}，建议粘贴目标岗位 JD 让内容更匹配。`;
  });

  const jdFieldLabel = computed(() =>
    showJdRecommendation.value
      ? '目标岗位 JD（该岗位强烈建议填写，AI 会按 JD 精准生成）'
      : '目标岗位 JD（推荐粘贴招聘要求，生成内容会更匹配）'
  );

  const focusJdField = () => {
    jdFieldRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      jdInputRef.value?.focus?.();
    }, 220);
  };

  const classifyCurrentPosition = async (rawPosition: string) => {
    const position = String(rawPosition || '').trim();
    const seq = ++positionClassifySeq;
    if (!position) {
      positionClassifying.value = false;
      positionMatch.value = null;
      return;
    }
    positionClassifying.value = true;
    try {
      const result: any = await classifyResumePositionAsync(position);
      if (seq !== positionClassifySeq) return;
      const info = result?.data?.data || result?.data || result;
      if (!info || typeof info !== 'object' || !info.matchedKey) {
        positionMatch.value = null;
        return;
      }
      positionMatch.value = {
        matchedKey: String(info.matchedKey || 'general'),
        label: String(info.label || position),
        matchedLabel: String(info.matchedLabel || info.label || position),
        matchType: info.matchType || 'general',
        confidence: Number(info.confidence || 0),
        needJd: Boolean(info.needJd),
        normalizedPosition: String(info.normalizedPosition || '')
      };
    } catch {
      if (seq !== positionClassifySeq) return;
      positionMatch.value = null;
    } finally {
      if (seq === positionClassifySeq) {
        positionClassifying.value = false;
      }
    }
  };

  const triggerResumeUpload = () => {
    resumeFileInputRef.value?.click();
  };

  const handleResumeFileChange = async (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'docx'].includes(ext)) {
      ElMessage.error('请上传 .pdf 或 .docx 格式的旧简历文件');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      ElMessage.error('文件大小不能超过 5MB');
      input.value = '';
      return;
    }
    uploadingResume.value = true;
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result: any = await parseResumeFileAsync(formData);
      const plainText =
        result?.data?.plainText ||
        result?.data?.data?.plainText ||
        result?.plainText ||
        '';
      if (!plainText || !String(plainText).trim()) {
        throw new Error('未从文件中解析出有效文本，请检查文件内容或直接粘贴简历文字');
      }
      ruleForm.oldResumeText = String(plainText).trim().slice(0, 8000);
      uploadedFileName.value = file.name;
      ElMessage.success('旧简历解析成功，已填入下方文本框，可继续修改');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        '旧简历解析失败，请重试或直接粘贴简历文字';
      ElMessage.error(message);
    } finally {
      uploadingResume.value = false;
      input.value = '';
    }
  };

  const ruleForm = reactive<RuleForm>({
    name: '',
    intendedPositions: '',
    workService: null,
    phone: '',
    email: '',
    city: '',
    age: '',
    degree: '',
    expectedSalary: '',
    jobStatus: '',
    education: [],
    work: [],
    projects: [],
    skills: '',
    awards: '',
    campusText: '',
    worksText: '',
    jobDescription: '',
    otherInfo: '',
    oldResumeText: ''
  });

  const rules = reactive<FormRules<RuleForm>>({
    name: [{ required: true, message: '请输入您的姓名', trigger: 'blur' }],
    intendedPositions: [{ required: true, message: '请输入您的意向岗位', trigger: 'blur' }],
    workService: [
      {
        required: true,
        type: 'number',
        message: '请选择您的工作年限',
        trigger: 'change'
      }
    ]
  });

  watch(
    () => ruleForm.intendedPositions,
    (value) => {
      if (positionClassifyTimer) {
        clearTimeout(positionClassifyTimer);
        positionClassifyTimer = null;
      }
      const position = String(value || '').trim();
      if (!position) {
        positionClassifySeq++;
        positionClassifying.value = false;
        positionMatch.value = null;
        return;
      }
      positionClassifying.value = true;
      positionClassifyTimer = setTimeout(() => {
        positionClassifyTimer = null;
        classifyCurrentPosition(position);
      }, 350);
    }
  );

  onBeforeUnmount(() => {
    if (positionClassifyTimer) {
      clearTimeout(positionClassifyTimer);
      positionClassifyTimer = null;
    }
    positionClassifySeq++;
  });

  const cleanText = (value: any) => (typeof value === 'string' ? value.trim() : '');
  const hasText = (item: Record<string, any>) =>
    Object.values(item).some((value) => Boolean(cleanText(value)));

  const addEducation = () => {
    ruleForm.education.push({
      school: '',
      major: '',
      degree: '',
      start: '',
      end: '',
      courses: ''
    });
  };
  const removeEducation = (index: number) => ruleForm.education.splice(index, 1);
  const addWork = () => {
    ruleForm.work.push({ company: '', role: '', start: '', end: '', description: '' });
  };
  const removeWork = (index: number) => ruleForm.work.splice(index, 1);
  const addProject = () => {
    ruleForm.projects.push({
      name: '',
      role: '',
      stack: '',
      start: '',
      end: '',
      description: ''
    });
  };
  const removeProject = (index: number) => ruleForm.projects.splice(index, 1);

  const getPayload = () => {
    const education = ruleForm.education
      .map((item) => ({
        school: cleanText(item.school),
        major: cleanText(item.major),
        degree: cleanText(item.degree),
        start: cleanText(item.start),
        end: cleanText(item.end),
        courses: cleanText(item.courses)
      }))
      .filter((item) => hasText(item));

    const work = ruleForm.work
      .map((item) => ({
        company: cleanText(item.company),
        role: cleanText(item.role),
        start: cleanText(item.start),
        end: cleanText(item.end),
        description: cleanText(item.description)
      }))
      .filter((item) => hasText(item));

    const projects = ruleForm.projects
      .map((item) => ({
        name: cleanText(item.name),
        role: cleanText(item.role),
        stack: cleanText(item.stack),
        start: cleanText(item.start),
        end: cleanText(item.end),
        description: cleanText(item.description)
      }))
      .filter((item) => hasText(item));

    return {
      name: cleanText(ruleForm.name),
      intendedPositions: cleanText(ruleForm.intendedPositions),
      workService: ruleForm.workService === null ? 0 : Number(ruleForm.workService),
      phone: cleanText(ruleForm.phone),
      email: cleanText(ruleForm.email),
      city: cleanText(ruleForm.city),
      age: cleanText(ruleForm.age),
      degree: cleanText(ruleForm.degree),
      expectedSalary: cleanText(ruleForm.expectedSalary),
      jobStatus: cleanText(ruleForm.jobStatus),
      education,
      work,
      projects,
      skills: cleanText(ruleForm.skills),
      awards: cleanText(ruleForm.awards),
      campusText: cleanText(ruleForm.campusText),
      worksText: cleanText(ruleForm.worksText),
      jobDescription: cleanText(ruleForm.jobDescription),
      otherInfo: cleanText(ruleForm.otherInfo),
      oldResumeText: cleanText(ruleForm.oldResumeText)
    };
  };

  const payload = computed(getPayload);
  const hasSourceInfo = computed(() => {
    const data = payload.value;
    return Boolean(
      data.education.length ||
        data.work.length ||
        data.projects.length ||
        data.skills ||
        data.awards ||
        data.campusText ||
        data.worksText ||
        data.jobDescription ||
        data.otherInfo ||
        data.oldResumeText ||
        data.degree
    );
  });

  const hasAnySource = () => hasSourceInfo.value;

  defineExpose({
    ruleForm: payload,
    ruleFormRef,
    getPayload,
    hasSourceInfo,
    hasAnySource
  });
</script>

<style lang="scss" scoped>
  .ai-form-container {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    padding: 0;
  }

  .resume-keywords-form {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    padding: 22px;
    border-radius: 16px;
    background: #fff;
    border: 1px solid #edf0f5;
    box-shadow: 0 6px 24px rgba(102, 126, 234, 0.08);

    :deep(.el-form-item) {
      margin-bottom: 14px;
    }

    :deep(.el-form-item__label) {
      font-size: 13px;
      font-weight: 600;
      color: #4b5563;
      margin-bottom: 4px;
      line-height: 1.4;
    }
  }

  .form-section {
    padding-bottom: 14px;
    margin-bottom: 16px;
    border-bottom: 1px solid #f0f2f7;

    &:last-of-type {
      border-bottom: none;
      margin-bottom: 8px;
    }
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;

    h4 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      color: #303133;
      line-height: 1.4;
    }
  }

  .section-tip {
    font-size: 12px;
    color: #909399;
    line-height: 1.4;
    text-align: right;
  }

  .form-grid {
    display: grid;
    gap: 0 12px;

    &.form-grid-3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    &.form-grid-2 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .grid-span-3 {
      grid-column: 1 / -1;
    }
  }

  .range-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 10px;
    grid-column: span 1;
  }

  .repeat-card {
    padding: 12px 12px 0;
    margin-bottom: 10px;
    border: 1px solid #edf1f7;
    border-radius: 12px;
    background: #fafbfe;
  }

  .repeat-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 600;
    color: #606266;
  }

  .empty-tip {
    margin: 0;
    padding: 10px 12px;
    border: 1px dashed #dcdfe6;
    border-radius: 10px;
    color: #909399;
    font-size: 12px;
    line-height: 1.5;
    background: #fafbfc;
  }

  .position-field {
    width: 100%;
    min-width: 0;
  }

  .position-match-tip {
    display: flex;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 5px 6px;
    margin-top: 6px;
    padding: 7px 9px;
    border-radius: 8px;
    background: #f4f8ff;
    color: #5a6f96;
    font-size: 12px;
    line-height: 1.5;

    &.is-warn {
      background: #fff8ec;
      color: #9a6412;
    }
  }

  .tip-dot {
    flex-shrink: 0;
    width: 6px;
    height: 6px;
    margin-top: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.75;
  }

  .tip-text {
    flex: 1;
    min-width: 180px;
  }

  .tip-link {
    flex-shrink: 0;
    padding: 0;
    border: none;
    background: transparent;
    color: #3b6fe0;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.5;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  .jd-recommend-note {
    width: 100%;
    margin-top: 6px;
    padding: 6px 9px;
    border-radius: 8px;
    background: #fff8ec;
    color: #9a6412;
    font-size: 12px;
    line-height: 1.5;
  }

  .resume-upload-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 12px;
  }

  .hidden-file-input {
    display: none;
  }

  .upload-file-name {
    font-size: 12px;
    color: #2e9f6b;
    font-weight: 500;
  }

  .upload-tip {
    font-size: 12px;
    color: #909399;
  }

  .generation-policy-tip {
    padding: 10px 12px;
    border-radius: 10px;
    background: #f2f8ff;
    border: 1px solid #e1edff;
    color: #5b6b82;
    font-size: 12px;
    line-height: 1.6;
  }

  @media screen and (max-width: 768px) {
    .resume-keywords-form {
      padding: 14px 12px;
      border-radius: 12px;
    }

    .section-head {
      align-items: flex-start;
      flex-direction: column;
      gap: 6px;

      h4 {
        font-size: 14px;
      }
    }

    .section-tip {
      text-align: left;
      font-size: 11px;
    }

    .form-grid {
      &.form-grid-3,
      &.form-grid-2 {
        grid-template-columns: minmax(0, 1fr);
      }

      .grid-span-3 {
        grid-column: auto;
      }
    }

    .range-row {
      grid-column: auto;
    }

    .repeat-card {
      padding: 10px 10px 0;
    }
  }
</style>
