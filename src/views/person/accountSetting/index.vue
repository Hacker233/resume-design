<template>
  <div class="account-setting">
    <div class="security-banner">
      <div class="banner-icon">🛡️</div>
      <div>
        <h3>账号安全</h3>
        <p>管理登录邮箱与密码，建议定期修改密码并妥善保管账号信息。</p>
      </div>
    </div>

    <div class="setting-card">
      <div class="setting-item">
        <div class="item-left">
          <div class="item-icon is-email">
            <svg-icon icon-name="icon-youxiang" size="20px" color="#4457d6"></svg-icon>
          </div>
          <div class="item-label">
            <span class="label-text">登录邮箱</span>
            <span class="label-desc">用于登录、找回密码与接收源码更新通知</span>
          </div>
        </div>
        <div class="item-content">
          <span class="content-value">{{ form.email || '未绑定邮箱' }}</span>
          <el-tag v-if="form.auth?.email?.valid" type="success" effect="light" round>
            已验证
          </el-tag>
          <el-tag v-else type="warning" effect="light" round>未验证</el-tag>
        </div>
      </div>

      <div class="setting-item">
        <div class="item-left">
          <div class="item-icon is-password">
            <svg-icon icon-name="icon-shezhi" size="20px" color="#7c5ce6"></svg-icon>
          </div>
          <div class="item-label">
            <span class="label-text">登录密码</span>
            <span class="label-desc">建议使用字母、数字与符号组合，定期更换更安全</span>
          </div>
        </div>
        <div class="item-content">
          <span class="content-value password-mask">••••••••</span>
          <el-button type="primary" plain round @click="handleModify">
            修改密码
          </el-button>
        </div>
      </div>
    </div>

    <modify-pass-dialog-vue
      :dialog-visible="dialogVisible"
      @cancle="cancle"
    ></modify-pass-dialog-vue>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref } from 'vue';
  import appStore from '@/store';
  import ModifyPassDialogVue from './components/ModifyPassDialog.vue';

  const form = computed(() => appStore.useUserInfoStore.userInfo || {});

  const dialogVisible = ref(false);
  const handleModify = () => {
    dialogVisible.value = true;
  };
  const cancle = () => {
    dialogVisible.value = false;
  };
</script>

<style lang="scss" scoped>
  .account-setting {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .security-banner {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px;
    border-radius: 14px;
    background: linear-gradient(135deg, #f2f6ff 0%, #f6f2ff 100%);
    border: 1px solid #e2e9fb;

    .banner-icon {
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      background: #ffffff;
      font-size: 20px;
      box-shadow: 0 6px 14px rgba(68, 87, 214, 0.1);
    }

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      color: #162033;
    }

    p {
      margin: 0;
      font-size: 12px;
      line-height: 1.6;
      color: #7c8aa0;
    }
  }

  .setting-card {
    border-radius: 16px;
    border: 1px solid #e8eef6;
    background: #ffffff;
    overflow: hidden;

    .setting-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      padding: 18px;
      border-bottom: 1px solid #eef2f7;

      &:last-child {
        border-bottom: none;
      }
    }

    .item-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .item-icon {
      width: 40px;
      height: 40px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;

      &.is-email {
        background: #eef3ff;
      }

      &.is-password {
        background: #f3efff;
      }
    }

    .item-label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;

      .label-text {
        font-size: 14px;
        font-weight: 700;
        color: #162033;
      }

      .label-desc {
        font-size: 12px;
        line-height: 1.55;
        color: #8a97a8;
      }
    }

    .item-content {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
      flex-wrap: wrap;
      justify-content: flex-end;

      .content-value {
        font-size: 13px;
        font-weight: 600;
        color: #334155;
        max-width: 240px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .password-mask {
        letter-spacing: 2px;
        color: #64748b;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .security-banner {
      padding: 14px;

      .banner-icon {
        width: 36px;
        height: 36px;
      }

      p {
        font-size: 11.5px;
      }
    }

    .setting-card {
      border-radius: 14px;

      .setting-item {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
        padding: 14px;
      }

      .item-content {
        justify-content: space-between;
        padding-top: 10px;
        border-top: 1px dashed #eef2f7;

        .content-value {
          max-width: 58vw;
        }
      }
    }
  }
</style>
