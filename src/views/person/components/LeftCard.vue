<template>
  <div class="left-card">
    <div class="profile-cover">
      <span class="cover-glow"></span>
      <span v-if="isActiveMember" class="cover-badge">
        <img src="@/assets/images/membership.svg" alt="会员" width="14" />
        {{ isLifetime ? '永久会员' : 'VIP 会员' }}
      </span>
    </div>

    <div class="profile-body">
      <div class="profile-row">
        <div class="avatar-wrap" :class="{ 'is-vip': isActiveMember }" v-loading="uploadLoading">
          <el-upload
            class="avatar-uploader"
            :action="uploadAddress()"
            :headers="{ Authorization: appStore.useTokenStore.token }"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <img v-if="avatarUrl" :src="avatarUrl" class="avatar-img" alt="头像" />
            <div v-else class="avatar-fallback">{{ initial }}</div>
            <div class="avatar-edit">
              <svg-icon icon-name="icon-xiangji1" color="#fff" size="13px"></svg-icon>
            </div>
          </el-upload>
        </div>

        <div class="profile-info">
          <h2 class="user-name">{{ displayName }}</h2>
          <p class="user-signature">{{ signature }}</p>
          <div class="profile-tags">
            <span v-if="isAllFree" class="tag tag-free">全站免费</span>
            <span v-else-if="isActiveMember" class="tag tag-vip">{{ isLifetime ? '永久会员' : 'VIP 会员' }}</span>
            <span v-else class="tag tag-normal">{{ membershipStatus === 'expired' ? '会员已过期' : '普通用户' }}</span>
            <span v-if="organization" class="tag tag-org">{{ organization }}</span>
          </div>
        </div>
      </div>

      <div class="profile-email" :title="email">
        <svg-icon icon-name="icon-youxiang" size="14px" color="#94a3b8"></svg-icon>
        <span>{{ email || '未绑定邮箱' }}</span>
      </div>

      <button v-if="!isAllFree" class="membership-entry" type="button" @click="goMembership">
        <div class="entry-left">
          <span class="entry-label">会员权益</span>
          <strong>{{ membershipSummary }}</strong>
        </div>
        <span class="entry-action">{{ isActiveMember ? '续费' : membershipStatus === 'expired' ? '续费' : '开通' }} →</span>
      </button>
    </div>

    <PersonMenuVue />
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import CONFIG from '@/config';
  import { updateUserAvatarAsync } from '@/http/api/user';
  import appStore from '@/store';
  import { UploadProps } from 'element-plus';
  import PersonMenuVue from './PersonMenu.vue';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  const router = useRouter();
  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { isActiveMember, isAllFree, membershipInfo, membershipStatus } =
    useMembershipAccess();

  const uploadAddress = () => CONFIG.serverAddress + '/huajian/upload/file/avatar';

  const uploadLoading = ref(false);
  const displayName = computed(() => userInfo.value?.name || '未设置昵称');
  const signature = computed(
    () => userInfo.value?.surname || '这个人很懒，还没有设置个性签名'
  );
  const email = computed(() => userInfo.value?.email || '');
  const organization = computed(() => userInfo.value?.organization || '');
  const avatarUrl = computed(() => userInfo.value?.photos?.profilePic?.url || '');
  const initial = computed(() => String(displayName.value || '猫').slice(0, 1));
  const isLifetime = computed(() => membershipInfo.value?.type === 'lifetime');
  const membershipSummary = computed(() => {
    if (isAllFree.value) return '全站免费使用';
    if (!membershipInfo.value?.hasMembership) return '暂未开通会员';
    if (isLifetime.value) return '永久会员 · 长期有效';
    if (isActiveMember.value) {
      return `会员有效期 · 剩余 ${membershipInfo.value.daysRemaining || 0} 天`;
    }
    return membershipStatus.value === 'expired' ? '会员已过期' : '暂未开通会员';
  });

  const { getAndUpdateUserInfo } = appStore.useUserInfoStore;

  const handleAvatarSuccess: UploadProps['onSuccess'] = async (response: any) => {
    uploadLoading.value = true;
    try {
      const fileUrl = response?.data?.data?.fileUrl || response?.data?.fileUrl;
      if (!fileUrl) {
        ElMessage.error('头像上传失败，请重试');
        return;
      }
      const data = await updateUserAvatarAsync({ avatar: fileUrl });
      const body = data?.data?.data || data?.data || data;
      if (body?.status === 200 || data?.status === 200) {
        ElMessage.success('头像更新成功');
        await getAndUpdateUserInfo();
      } else {
        ElMessage.error(body?.message || data?.data?.message || '更新头像失败');
      }
    } catch (error) {
      ElMessage.error('上传失败，请重试');
      console.error('上传头像失败:', error);
    } finally {
      uploadLoading.value = false;
    }
  };

  const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
    if (rawFile.size / 1024 / 1024 > 5) {
      ElMessage.error('头像大小不能大于 5MB');
      return false;
    }
    const isImage = /^image\//.test(rawFile.type || '');
    if (!isImage) {
      ElMessage.error('请上传图片格式的头像');
      return false;
    }
    return true;
  };

  const goMembership = () => router.push('/membership');
</script>

<style lang="scss" scoped>
  .left-card {
    width: 300px;
    flex-shrink: 0;
    border-radius: 20px;
    background: #ffffff;
    border: 1px solid #e8eef6;
    box-shadow: 0 10px 30px rgba(31, 45, 86, 0.06);
    overflow: hidden;
  }

  .profile-cover {
    position: relative;
    height: 74px;
    background: linear-gradient(135deg, #4457d6 0%, #6f4de0 100%);
    overflow: hidden;

    .cover-glow {
      position: absolute;
      width: 160px;
      height: 160px;
      right: -50px;
      top: -90px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(125, 211, 252, 0.5), transparent 68%);
    }

    .cover-badge {
      position: absolute;
      right: 14px;
      bottom: 10px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
      border: 1px solid rgba(255, 255, 255, 0.28);
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      backdrop-filter: blur(6px);
    }
  }

  .profile-body {
    padding: 0 18px 16px;
  }

  .profile-row {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    margin-top: -30px;
  }

  .avatar-wrap {
    position: relative;
    width: 76px;
    height: 76px;
    flex-shrink: 0;
    border-radius: 50%;
    border: 3px solid #ffffff;
    background: linear-gradient(135deg, #e0e7ff, #ede9fe);
    box-shadow: 0 8px 18px rgba(68, 87, 214, 0.2);
    overflow: visible;

    &.is-vip {
      border-color: #fde68a;
      box-shadow: 0 8px 20px rgba(245, 158, 11, 0.28);
    }

    .avatar-uploader {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: visible;

      :deep(.el-upload) {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        cursor: pointer;
      }
    }

    .avatar-img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
      border-radius: 50%;
    }

    .avatar-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: linear-gradient(135deg, #4457d6, #7c5ce6);
      color: #ffffff;
      font-size: 28px;
      font-weight: 700;
    }

    .avatar-edit {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      border: 2px solid #ffffff;
      background: linear-gradient(135deg, #4457d6, #7c5ce6);
      z-index: 2;
    }
  }

  .profile-info {
    min-width: 0;
    padding-bottom: 2px;
    flex: 1;

    .user-name {
      margin: 0 0 4px;
      font-size: 17px;
      line-height: 1.35;
      font-weight: 700;
      color: #162033;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-signature {
      margin: 0 0 8px;
      font-size: 12px;
      line-height: 1.5;
      color: #8a97a8;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      word-break: break-word;
    }
  }

  .profile-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    .tag {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      line-height: 1.5;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      &-vip {
        color: #92400e;
        background: linear-gradient(135deg, #fef3c7, #fde68a);
      }

      &-normal {
        color: #64748b;
        background: #f1f5f9;
      }

      &-free {
        color: #0f766e;
        background: #ccfbf1;
      }

      &-org {
        color: #3158c9;
        background: #eaf1ff;
      }
    }
  }

  .profile-email {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 14px;
    padding: 8px 10px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #eef2f7;
    font-size: 12px;
    color: #64748b;

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .membership-entry {
    width: 100%;
    margin-top: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid #fde7b0;
    background: linear-gradient(135deg, #fffbeb 0%, #fff7e0 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    cursor: pointer;
    text-align: left;
    transition: all 0.2s ease;

    &:hover {
      border-color: #f6c453;
      box-shadow: 0 6px 16px rgba(245, 158, 11, 0.12);
    }

    .entry-left {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .entry-label {
      font-size: 10px;
      color: #a16207;
    }

    strong {
      font-size: 12px;
      color: #713f12;
      line-height: 1.4;
    }

    .entry-action {
      flex-shrink: 0;
      font-size: 12px;
      font-weight: 700;
      color: #b45309;
    }
  }

  @media screen and (max-width: 1240px) {
    .left-card {
      width: 100%;
    }

    .profile-cover {
      height: 64px;
    }
  }

  @media screen and (max-width: 768px) {
    .left-card {
      border-radius: 16px;
    }

    .profile-body {
      padding: 0 14px 12px;
    }

    .profile-row {
      margin-top: -26px;
      gap: 10px;
    }

    .avatar-wrap {
      width: 64px;
      height: 64px;

      .avatar-fallback {
        font-size: 24px;
      }
    }

    .profile-info {
      .user-name {
        font-size: 16px;
      }
    }

    .profile-email,
    .membership-entry {
      margin-top: 8px;
    }
  }
</style>
