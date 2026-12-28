<template>
  <div class="person-source-license">
    <div v-if="loading" class="source-loading">
      <el-skeleton :rows="5" animated />
    </div>

    <template v-else>
      <div v-if="!data.entitlement?.hasLicense" class="source-empty-card">
        <div class="empty-icon">🔑</div>
        <h3>还没有源码授权</h3>
        <p>购买源码后可在这里查看授权版本、更新有效期、下载最新源码包，并接收版本更新邮件。</p>
        <el-button type="primary" round @click="goWebCode">查看源码版本</el-button>
      </div>

      <template v-else>
        <div class="source-hero-card">
          <div class="hero-main">
            <div class="hero-label">当前源码授权</div>
            <div class="hero-title">
              {{ data.entitlement.tierLabel }}
              <el-tag v-if="data.entitlement.lifetime" type="success" effect="dark" round>永久更新</el-tag>
            </div>
            <div class="hero-sub">
              {{ data.entitlement.serviceTypeLabel }} ·
              {{
                data.entitlement.lifetime
                  ? '持续获得后续版本更新'
                  : data.entitlement.updateEligible
                    ? `更新有效期至 ${data.entitlement.updateUntil || '长期'}`
                    : `更新有效期已于 ${data.entitlement.updateUntil || '-'} 到期`
              }}
            </div>
          </div>
          <div class="hero-actions">
            <el-button plain round @click="goWebCode">升级 / 续费授权</el-button>
          </div>
        </div>

        <div class="source-section">
          <div class="section-head">
            <h3>可下载的源码版本</h3>
            <span>共 {{ data.releases.length }} 个版本</span>
          </div>
          <div v-if="data.releases.length" class="release-list">
            <div v-for="release in data.releases" :key="release._id" class="release-card">
              <div class="release-head">
                <div>
                  <div class="release-version">
                    {{ release.version }}
                    <span class="release-title">{{ release.title }}</span>
                  </div>
                  <div class="release-meta">
                    发布时间：{{ formatDate(release.publishedAt) }}
                    <span v-if="release.fileName"> · {{ release.fileName }}</span>
                    <span v-if="release.fileSize"> · {{ release.fileSize }}</span>
                  </div>
                </div>
                <a
                  v-if="release.downloadUrl"
                  :href="release.downloadUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="download-btn"
                >下载源码包</a>
                <el-tag v-else type="warning" effect="plain">联系客服获取</el-tag>
              </div>
              <div v-if="release.changelog" class="release-changelog">{{ release.changelog }}</div>
              <div v-if="release.checksum" class="release-checksum">SHA256：{{ release.checksum }}</div>
            </div>
          </div>
          <div v-else class="source-empty-inline">
            <p>当前暂无可下载的已发布版本，源码更新后会通过邮件通知您，也可关注版本更新。</p>
          </div>
        </div>

        <div class="source-section">
          <div class="section-head">
            <h3>我的授权记录</h3>
            <span>共 {{ data.licenses.length }} 条</span>
          </div>
          <div class="license-list">
            <div v-for="license in data.licenses" :key="license._id" class="license-card">
              <div class="license-head">
                <div class="license-tier">{{ license.tierLabel }}</div>
                <el-tag :type="statusTag(license.status)" size="small">
                  {{ statusLabel(license.status) }}
                </el-tag>
              </div>
              <div class="license-grid">
                <div class="license-item"><span>服务类型</span><strong>{{ license.serviceTypeLabel }}</strong></div>
                <div class="license-item"><span>付费金额</span><strong>￥{{ formatMoney(license.paidAmount) }}</strong></div>
                <div class="license-item">
                  <span>更新权益</span>
                  <strong>{{ license.lifetime ? '永久更新' : (license.updateUntil || '长期') }}</strong>
                </div>
                <div class="license-item"><span>购买时间</span><strong>{{ formatDate(license.purchasedAt) }}</strong></div>
                <div class="license-item license-span-2">
                  <span>授权码</span>
                  <strong class="mono">{{ license.licenseKey }}</strong>
                </div>
                <div class="license-item license-span-2">
                  <span>订单号</span>
                  <strong class="mono">{{ license.orderNo }}</strong>
                </div>
              </div>
              <div v-if="license.status !== 'active'" class="license-revoked-tip">
                {{ license.status === 'refunded' ? '该授权已退款，不再支持下载与更新。' : '该授权已撤销，不再支持下载与更新。' }}
              </div>
            </div>
          </div>
        </div>

        <div class="source-support">
          如需部署协助、升级授权或遇到下载问题，请添加作者微信 <strong>LHQfighting</strong>（备注猫步简历）。
        </div>
      </template>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { getMySourceLicenseAsync } from '@/http/api/sourceLicense';
  import { formatListDate } from '@/utils/common';

  const router = useRouter();
  const loading = ref(true);
  const data = ref<any>({
    entitlement: { hasLicense: false, licenses: [] },
    licenses: [],
    releases: []
  });

  const formatDate = (value: any) => {
    if (!value) return '-';
    try {
      return formatListDate(value) || '-';
    } catch (error) {
      return '-';
    }
  };
  const formatMoney = (value: any) => Number(value || 0).toFixed(2);
  const statusLabel = (status: string) => {
    if (status === 'active') return '有效';
    if (status === 'refunded') return '已退款';
    if (status === 'revoked') return '已撤销';
    return status || '-';
  };
  const statusTag = (status: string) => {
    if (status === 'active') return 'success';
    if (status === 'refunded') return 'info';
    return 'danger';
  };
  const goWebCode = () => router.push('/webCode');

  const loadData = async () => {
    loading.value = true;
    try {
      const res = normalizeApiResponse(await getMySourceLicenseAsync());
      if (res.status === 200 && res.data) {
        data.value = {
          entitlement: res.data.entitlement || { hasLicense: false, licenses: [] },
          licenses: Array.isArray(res.data.licenses) ? res.data.licenses : [],
          releases: Array.isArray(res.data.releases) ? res.data.releases : []
        };
      } else {
        ElMessage.error(res.message || '获取源码授权失败');
      }
    } catch (error) {
      // 请求异常由拦截器提示
    } finally {
      loading.value = false;
    }
  };
  onMounted(loadData);
</script>

<style lang="scss" scoped>
  .person-source-license {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .source-loading {
    padding: 20px;
    background: #fff;
    border-radius: 14px;
  }
  .source-empty-card {
    padding: 48px 20px;
    border-radius: 14px;
    background: #fff;
    text-align: center;
    border: 1px solid #edf1f7;
    .empty-icon {
      font-size: 38px;
      margin-bottom: 10px;
    }
    h3 {
      margin: 0 0 8px;
      font-size: 18px;
      color: #263244;
    }
    p {
      margin: 0 auto 18px;
      max-width: 420px;
      font-size: 13px;
      line-height: 1.7;
      color: #7b8799;
    }
  }
  .source-hero-card {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 20px 22px;
    border-radius: 14px;
    background: linear-gradient(135deg, #5f7df8 0%, #7c5ce6 100%);
    color: #fff;
    box-shadow: 0 10px 24px rgba(95, 125, 248, 0.22);
    .hero-label {
      font-size: 12px;
      opacity: 0.85;
    }
    .hero-title {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 5px 0 6px;
      font-size: 24px;
      font-weight: 700;
    }
    .hero-sub {
      font-size: 12px;
      opacity: 0.9;
      line-height: 1.5;
    }
    .hero-actions :deep(.el-button) {
      border-color: rgba(255, 255, 255, 0.65);
      color: #fff;
      background: rgba(255, 255, 255, 0.12);
      &:hover {
        background: rgba(255, 255, 255, 0.22);
        border-color: #fff;
      }
    }
  }
  .source-section {
    padding: 16px 18px;
    border-radius: 14px;
    background: #fff;
    border: 1px solid #edf1f7;
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 12px;
      h3 {
        margin: 0;
        font-size: 15px;
        color: #263244;
      }
      span {
        font-size: 12px;
        color: #909399;
      }
    }
  }
  .release-list,
  .license-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .release-card {
    padding: 14px;
    border-radius: 12px;
    border: 1px solid #e9eef7;
    background: #fafcff;
  }
  .release-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }
  .release-version {
    font-size: 14px;
    font-weight: 700;
    color: #263244;
    .release-title {
      margin-left: 8px;
      font-weight: 500;
      color: #4b5563;
      font-size: 13px;
    }
  }
  .release-meta {
    margin-top: 4px;
    font-size: 11px;
    color: #909399;
    line-height: 1.5;
  }
  .download-btn {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 14px;
    border-radius: 999px;
    background: linear-gradient(135deg, #667eea, #7c5ce6);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    text-decoration: none;
    &:hover {
      opacity: 0.9;
    }
  }
  .release-changelog {
    margin-top: 10px;
    padding: 10px 12px;
    border-radius: 9px;
    background: #fff;
    border: 1px solid #edf1f7;
    font-size: 12px;
    line-height: 1.7;
    color: #4b5563;
    white-space: pre-wrap;
    word-break: break-word;
  }
  .release-checksum {
    margin-top: 8px;
    font-size: 11px;
    color: #909399;
    word-break: break-all;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  .source-empty-inline {
    padding: 18px;
    border-radius: 10px;
    background: #fafbfe;
    border: 1px dashed #dce4f0;
    color: #8a95a6;
    font-size: 12px;
    line-height: 1.6;
    text-align: center;
    p {
      margin: 0;
    }
  }
  .license-card {
    padding: 14px;
    border-radius: 12px;
    border: 1px solid #e9eef7;
    background: #fafcff;
  }
  .license-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .license-tier {
    font-size: 14px;
    font-weight: 700;
    color: #263244;
  }
  .license-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 16px;
  }
  .license-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    span {
      font-size: 11px;
      color: #909399;
    }
    strong {
      font-size: 13px;
      font-weight: 500;
      color: #303133;
      word-break: break-all;
    }
    &.license-span-2 {
      grid-column: 1 / -1;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
    }
  }
  .license-revoked-tip {
    margin-top: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: #fff2f0;
    color: #c45656;
    font-size: 12px;
    line-height: 1.5;
  }
  .source-support {
    padding: 12px 14px;
    border-radius: 12px;
    background: #f4f8ff;
    border: 1px solid #e1ecff;
    color: #5b6b82;
    font-size: 12px;
    line-height: 1.6;
  }

  @media screen and (max-width: 768px) {
    .source-hero-card {
      flex-direction: column;
      align-items: flex-start;
      padding: 16px;
    }
    .source-section {
      padding: 13px 12px;
    }
    .release-head {
      flex-direction: column;
    }
    .license-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .license-item.license-span-2 {
      grid-column: auto;
    }
  }
</style>
