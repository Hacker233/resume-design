<template>
  <div class="person-detail">
    <div class="overview-grid">
      <!-- 资料概览 -->
      <div class="overview-card profile-overview">
        <div class="overview-top">
          <div class="overview-avatar">{{ initial }}</div>
          <div class="overview-copy">
            <span class="overview-label">个人资料</span>
            <h3>{{ userInfo.name || '未设置昵称' }}</h3>
            <p>{{ userInfo.surname || '还没有设置个性签名' }}</p>
          </div>
        </div>
        <div class="overview-meta">
          <div class="meta-item">
            <span>登录邮箱</span>
            <strong :title="userInfo.email">{{ userInfo.email || '-' }}</strong>
            <em v-if="emailVerified">已验证</em>
          </div>
          <div class="meta-item">
            <span>生日</span>
            <strong>{{ formatDateToYMD(userInfo.birthdaydate) || '未设置' }}</strong>
          </div>
        </div>
        <div class="overview-links">
          <button type="button" @click="toAccountSetting">账号设置 →</button>
          <button type="button" @click="toSourceLicense">源码授权 →</button>
        </div>
      </div>

      <!-- 会员卡 -->
      <div
        v-if="!isAllFree"
        class="overview-card membership-card"
        :class="{ 'is-active': isActiveMember }"
        @click="toMembershipReach"
      >
        <div class="membership-head">
          <div class="membership-icon">
            <img src="@/assets/images/membership.svg" alt="会员" width="26" />
          </div>
          <span class="membership-status-tag">
            {{ isActiveMember ? (membershipInfo.type === 'lifetime' ? '永久会员' : 'VIP 会员') : membershipStatus === 'expired' ? '已过期' : '未开通' }}
          </span>
        </div>
        <div class="membership-body">
          <span class="overview-label">会员状态</span>
          <h3>{{ membershipStatusText }}</h3>
          <p>
            {{
              isActiveMember
                ? 'AI 简历生成、诊断与更多高级功能不限次或更优惠使用'
                : '开通会员解锁 AI 简历生成、简历诊断与更多高级权益'
            }}
          </p>
        </div>
        <button class="membership-btn" type="button">
          {{ isActiveMember ? '续费会员' : membershipStatus === 'expired' ? '立即续费' : '立即开通' }}
        </button>
      </div>
    </div>

    <!-- 基础信息表单 -->
    <div class="form-card">
      <div class="form-card-head">
        <div>
          <h3>基础信息</h3>
          <p>编辑昵称、个性签名和生日，保存后将同步更新到个人资料</p>
        </div>
        <div class="head-actions">
          <el-button v-if="!isEdit" type="primary" @click="edit">
            <svg-icon icon-name="icon-bianji" size="15px" color="#fff" />
            编辑信息
          </el-button>
          <template v-else>
            <el-button @click="cancle">取消</el-button>
            <el-button type="primary" :loading="submitLoading" @click="submit(ruleFormRef)">
              <svg-icon icon-name="icon-wancheng" size="15px" color="#fff" />
              保存更改
            </el-button>
          </template>
        </div>
      </div>

      <el-form
        ref="ruleFormRef"
        :model="ruleForm"
        :rules="rules"
        label-position="top"
        class="profile-form"
      >
        <div class="form-grid">
          <el-form-item label="昵称" prop="name">
            <el-input
              v-if="isEdit"
              v-model="ruleForm.name"
              placeholder="请输入昵称"
              maxlength="24"
              show-word-limit
            />
            <div v-else class="value-box">{{ userInfo.name || '未设置昵称' }}</div>
          </el-form-item>

          <el-form-item label="生日" prop="birthdaydate">
            <el-date-picker
              v-if="isEdit"
              v-model="ruleForm.birthdaydate"
              type="date"
              placeholder="请选择你的生日"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
            <div v-else class="value-box">
              {{ formatDateToYMD(userInfo.birthdaydate) || '未设置生日' }}
            </div>
          </el-form-item>

          <el-form-item label="个性签名" prop="surname" class="span-2">
            <el-input
              v-if="isEdit"
              v-model="ruleForm.surname"
              placeholder="写一句个性签名，展示在你的个人资料中"
              maxlength="60"
              show-word-limit
            />
            <div v-else class="value-box">
              {{ userInfo.surname || '未设置个性签名' }}
            </div>
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, reactive, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import { FormInstance, FormRules } from 'element-plus';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { updatePersonInfoAsync } from '@/http/api/user';
  import appStore from '@/store';
  import { formatDateToYMD } from '@/utils/common';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  interface IPerson {
    name: string;
    surname: string;
    birthdaydate: string;
  }

  const ruleForm = reactive<IPerson>({
    name: '',
    surname: '',
    birthdaydate: ''
  });

  const rules = reactive<FormRules>({
    name: [{ required: true, message: '昵称不能为空', trigger: 'change' }],
    surname: [{ required: true, message: '个性签名不能为空', trigger: 'change' }],
    birthdaydate: [{ required: true, message: '请选择您的生日', trigger: 'change' }]
  });

  const router = useRouter();
  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { membershipInfo, isActiveMember, isAllFree, membershipStatus, membershipStatusText } =
    useMembershipAccess();

  const initial = computed(() => String(userInfo.value?.name || '猫').slice(0, 1));
  const emailVerified = computed(() => Boolean(userInfo.value?.auth?.email?.valid));

  const isEdit = ref(false);
  const ruleFormRef = ref<FormInstance | any>();

  const edit = () => {
    ruleForm.name = userInfo.value?.name || '';
    ruleForm.surname = userInfo.value?.surname || '';
    ruleForm.birthdaydate = userInfo.value?.birthdaydate || '';
    isEdit.value = true;
  };

  const cancle = () => {
    isEdit.value = false;
    ruleFormRef.value?.resetFields?.();
  };

  const { getAndUpdateUserInfo } = appStore.useUserInfoStore;
  const submitLoading = ref(false);

  const submit = async (formEl: FormInstance | undefined) => {
    if (!formEl) return;
    await formEl.validate(async (valid) => {
      if (!valid) return;
      submitLoading.value = true;
      try {
        const data = await updatePersonInfoAsync(ruleForm);
        const res = normalizeApiResponse(data);
        if (res.status === 200) {
          ElMessage.success('个人资料已更新');
          isEdit.value = false;
          await getAndUpdateUserInfo();
        } else {
          ElMessage.error(res.message || '更新失败');
        }
      } finally {
        submitLoading.value = false;
      }
    });
  };

  const toMembershipReach = () => router.push('/membership');
  const toAccountSetting = () => router.push('/person/accountSetting');
  const toSourceLicense = () => router.push('/person/sourceLicense');
</script>

<style lang="scss" scoped>
  .person-detail {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .overview-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
    gap: 16px;
  }

  .overview-card {
    border-radius: 16px;
    padding: 18px;
    border: 1px solid #e8eef6;
    background: #ffffff;
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }

  .profile-overview {
    background: linear-gradient(135deg, #f8faff 0%, #f3f6ff 100%);
    border-color: #e0e8fb;

    .overview-top {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .overview-avatar {
      width: 48px;
      height: 48px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 14px;
      background: linear-gradient(135deg, #4457d6, #7c5ce6);
      color: #ffffff;
      font-size: 20px;
      font-weight: 800;
      box-shadow: 0 8px 18px rgba(68, 87, 214, 0.22);
    }

    .overview-copy {
      min-width: 0;

      h3 {
        margin: 2px 0 3px;
        font-size: 17px;
        font-weight: 700;
        color: #162033;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.5;
        color: #7c8aa0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .overview-label {
      font-size: 11px;
      color: #8a97a8;
    }

    .overview-meta {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 16px;

      .meta-item {
        min-width: 0;
        padding: 10px 12px;
        border-radius: 11px;
        background: rgba(255, 255, 255, 0.78);
        border: 1px solid #e6edfb;

        span {
          display: block;
          margin-bottom: 3px;
          font-size: 11px;
          color: #94a3b8;
        }

        strong {
          display: block;
          font-size: 12.5px;
          color: #334155;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        em {
          display: inline-block;
          margin-top: 4px;
          padding: 1px 6px;
          border-radius: 999px;
          font-style: normal;
          font-size: 10px;
          font-weight: 600;
          color: #0f766e;
          background: #ccfbf1;
        }
      }
    }

    .overview-links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;

      button {
        border: 1px solid #dce4f5;
        background: #ffffff;
        color: #52627a;
        font-size: 12px;
        padding: 6px 10px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.18s ease;

        &:hover {
          color: #3447c4;
          border-color: #b9c6f4;
          background: #f5f8ff;
        }
      }
    }
  }

  .membership-card {
    cursor: pointer;
    display: flex;
    flex-direction: column;
    background: linear-gradient(135deg, #fffdf6 0%, #fff8e8 100%);
    border-color: #f5e3b8;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgba(180, 120, 20, 0.1);
    }

    &.is-active {
      background: linear-gradient(135deg, #fffaf0 0%, #ffedc4 100%);
      border-color: #f3d28e;
    }

    .membership-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .membership-icon {
      width: 42px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      background: #ffffff;
      box-shadow: 0 6px 14px rgba(180, 120, 20, 0.12);
    }

    .membership-status-tag {
      display: inline-flex;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      color: #92400e;
      background: #fde68a;
    }

    .membership-body {
      .overview-label {
        font-size: 11px;
        color: #a16207;
      }

      h3 {
        margin: 4px 0 6px;
        font-size: 16px;
        line-height: 1.45;
        font-weight: 700;
        color: #713f12;
      }

      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.65;
        color: #a16207;
      }
    }

    .membership-btn {
      margin-top: 14px;
      align-self: flex-start;
      padding: 8px 16px;
      border: none;
      border-radius: 10px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 16px rgba(217, 119, 6, 0.2);
      transition: all 0.2s ease;

      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 10px 20px rgba(217, 119, 6, 0.26);
      }
    }
  }

  .form-card {
    border-radius: 16px;
    border: 1px solid #e8eef6;
    background: #ffffff;
    overflow: hidden;

    .form-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 18px;
      border-bottom: 1px solid #eef2f7;
      background: #fbfcff;

      h3 {
        margin: 0 0 4px;
        font-size: 15px;
        font-weight: 700;
        color: #162033;
      }

      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.5;
        color: #8a97a8;
      }

      .head-actions {
        display: flex;
        gap: 8px;
        flex-shrink: 0;
      }
    }
  }

  .profile-form {
    padding: 18px;

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 16px;

      .span-2 {
        grid-column: span 2;
      }
    }

    :deep(.el-form-item) {
      margin-bottom: 0;
    }

    :deep(.el-form-item__label) {
      margin-bottom: 6px;
      padding: 0;
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      line-height: 1.4;
    }

    .value-box {
      width: 100%;
      min-height: 38px;
      padding: 8px 12px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      border-radius: 10px;
      background: #f8fafc;
      border: 1px solid #eef2f7;
      font-size: 13px;
      line-height: 1.5;
      color: #334155;
      word-break: break-word;
    }
  }

  @media screen and (max-width: 980px) {
    .overview-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media screen and (max-width: 768px) {
    .person-detail {
      gap: 12px;
    }

    .overview-card {
      padding: 14px;
      border-radius: 14px;
    }

    .profile-overview {
      .overview-meta {
        gap: 8px;
        margin-top: 12px;

        .meta-item {
          padding: 8px 10px;
        }
      }
    }

    .form-card {
      border-radius: 14px;

      .form-card-head {
        flex-direction: column;
        align-items: flex-start;
        padding: 14px;

        .head-actions {
          width: 100%;

          :deep(.el-button) {
            flex: 1;
          }
        }
      }
    }

    .profile-form {
      padding: 14px;

      .form-grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;

        .span-2 {
          grid-column: span 1;
        }
      }
    }
  }
</style>
