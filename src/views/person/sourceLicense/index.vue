<template>
  <div class="person-source-license">
    <div v-if="loading" class="source-loading">
      <el-skeleton :rows="5" animated />
    </div>

    <template v-else>
      <!-- 空状态 -->
      <div v-if="!data.entitlement?.hasLicense" class="source-empty-card">
        <div class="empty-icon">🔑</div>
        <h3>还没有源码授权</h3>
        <p>
          购买源码后可在这里查看授权版本、更新权益、下载最新源码包、获取后端部署授权令牌，并接收版本更新邮件。
        </p>
        <el-button type="primary" round @click="goWebCode">查看源码方案</el-button>
      </div>

      <template v-else>
        <!-- 授权 Hero -->
        <div class="source-hero-card">
          <div class="hero-glow"></div>
          <div class="hero-main">
            <div class="hero-eyebrow">当前源码授权</div>
            <div class="hero-title">
              <span>{{ data.entitlement.tierLabel }}</span>
              <span v-if="data.entitlement.lifetime" class="hero-tag">永久更新</span>
            </div>
            <div class="hero-sub">
              {{ data.entitlement.serviceTypeLabel }} ·
              {{
                data.entitlement.lifetime
                  ? '持续获得后续版本更新与官网同步'
                  : data.entitlement.updateEligible
                    ? `更新有效期至 ${data.entitlement.updateUntil || '长期'}`
                    : `更新有效期已于 ${data.entitlement.updateUntil || '-'} 到期`
              }}
            </div>
          </div>
          <div class="hero-actions">
            <button class="hero-btn primary" type="button" @click="goWebCode">
              {{ data.entitlement.lifetime ? '查看源码方案' : '升级至永久更新版' }}
            </button>
            <button class="hero-btn ghost" type="button" @click="goSupport">
              联系作者
            </button>
          </div>
        </div>

        <!-- 概览统计 -->
        <div class="summary-grid">
          <div class="summary-card">
            <span class="summary-label">授权状态</span>
            <strong class="summary-value is-success">有效</strong>
            <small>授权有效期长期有效</small>
          </div>
          <div class="summary-card">
            <span class="summary-label">更新权益</span>
            <strong class="summary-value">
              {{ data.entitlement.lifetime ? '永久更新' : data.entitlement.updateEligible ? '更新期内' : '已到期' }}
            </strong>
            <small>{{ data.entitlement.lifetime ? '同步官网最新版本' : data.entitlement.updateUntil || '长期' }}</small>
          </div>
          <div class="summary-card">
            <span class="summary-label">可下载版本</span>
            <strong class="summary-value">{{ data.releases.length }}</strong>
            <small>已发布的可用源码包</small>
          </div>
          <div class="summary-card">
            <span class="summary-label">授权记录</span>
            <strong class="summary-value">{{ data.licenses.length }}</strong>
            <small>包含历史授权记录</small>
          </div>
        </div>

        <!-- 后端部署授权 -->
        <div v-if="primaryLicense" class="source-section deploy-section">
          <div class="section-head">
            <div>
              <h3>
                后端部署授权令牌
                <span class="section-badge">Ed25519 签名</span>
              </h3>
              <p class="section-desc">
                部署源码后端时必须配置官方签发的部署授权令牌，否则后端将拒绝启动。令牌与你的授权邮箱、授权码绑定，请妥善保管。
              </p>
            </div>
            <button
              v-if="primaryLicense.deploymentToken"
              class="link-action"
              type="button"
              @click="toggleToken"
            >
              {{ showFullToken ? '隐藏完整令牌' : '显示完整令牌' }}
            </button>
          </div>

          <template v-if="primaryLicense.deploymentToken">
            <div class="token-box">
              <pre class="token-preview">{{ displayToken }}</pre>
              <div class="token-actions">
                <el-button type="primary" @click="copyDeploymentToken">
                  复制部署令牌
                </el-button>
                <el-button @click="downloadDeploymentToken">下载授权文件</el-button>
              </div>
            </div>

            <div class="deploy-steps">
              <div class="deploy-step">
                <span class="step-no">1</span>
                <div>
                  <strong>复制令牌或下载授权文件</strong>
                  <p>点击上方按钮复制完整令牌，或下载 <code>source-license.lic</code> 授权文件。</p>
                </div>
              </div>
              <div class="deploy-step">
                <span class="step-no">2</span>
                <div>
                  <strong>配置到部署的后端</strong>
                  <p>
                    在 <code>deploy/server.env</code> 中添加
                    <code>SOURCE_LICENSE_TOKEN=你的令牌</code>，或把授权文件放到后端
                    <code>config/source-license.lic</code>。
                  </p>
                </div>
              </div>
              <div class="deploy-step">
                <span class="step-no">3</span>
                <div>
                  <strong>重启后端完成校验</strong>
                  <p>启动时会自动校验令牌签名与授权状态；未配置、被篡改或伪造的令牌将无法启动后端。</p>
                </div>
              </div>
            </div>

            <div class="deploy-note">
              <span>🛡️</span>
              <p>
                令牌由官方服务端私钥签名，源码中仅内置公钥用于验签，私钥不会随源码交付；请勿将令牌公开分享，避免被他人滥用。
              </p>
            </div>
          </template>
          <div v-else class="deploy-empty">
            当前授权暂未生成部署令牌，请刷新页面重试，或联系作者处理。
          </div>
        </div>

        <!-- 可下载版本 -->
        <div class="source-section">
          <div class="section-head">
            <div>
              <h3>可下载的源码版本</h3>
              <p class="section-desc">共 {{ data.releases.length }} 个已发布版本，按版本倒序展示，下载后可按部署文档运行</p>
            </div>
          </div>

          <div v-if="data.releases.length" class="release-list">
            <div v-for="(release, index) in data.releases" :key="release._id" class="release-card">
              <div class="release-head">
                <div class="release-info">
                  <div class="release-version">
                    <span class="version-tag">{{ release.version }}</span>
                    <span v-if="index === 0" class="latest-badge">最新版本</span>
                    <span class="release-title">{{ release.title }}</span>
                  </div>
                  <div class="release-meta">
                    <span>发布时间：{{ formatDate(release.publishedAt) }}</span>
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
                >
                  下载源码包
                </a>
                <el-tag v-else type="warning" effect="plain">联系客服获取</el-tag>
              </div>
              <div v-if="release.changelog" class="release-changelog-box">
                <div class="release-changelog-head">
                  <span class="changelog-dot"></span>
                  <span>更新说明</span>
                </div>
                <ChangelogContent
                  :content="release.changelog"
                  collapsible
                  :collapse-length="200"
                />
              </div>
              <div v-if="release.checksum" class="release-checksum">
                <span>SHA256：{{ release.checksum }}</span>
                <button type="button" class="mini-copy" @click="copyText(release.checksum, '校验值已复制')">
                  复制
                </button>
              </div>
            </div>
          </div>
          <div v-else class="source-empty-inline">
            <p>当前暂无可下载的已发布版本，源码更新后会通过邮件通知你，也可关注版本更新。</p>
          </div>
        </div>

        <!-- 授权记录 -->
        <div class="source-section">
          <div class="section-head">
            <div>
              <h3>我的授权记录</h3>
              <p class="section-desc">共 {{ data.licenses.length }} 条授权与历史记录</p>
            </div>
          </div>

          <div class="license-list">
            <div v-for="license in data.licenses" :key="license._id" class="license-card">
              <div class="license-head">
                <div class="license-title-wrap">
                  <span class="license-tier">{{ license.tierLabel }}</span>
                  <el-tag :type="statusTag(license.status)" size="small" effect="light" round>
                    {{ statusLabel(license.status) }}
                  </el-tag>
                </div>
                <span class="license-source">{{ sourceLabel(license.source) }}</span>
              </div>

              <div class="license-grid">
                <div class="license-item">
                  <span>服务类型</span>
                  <strong>{{ license.serviceTypeLabel }}</strong>
                </div>
                <div class="license-item">
                  <span>付费金额</span>
                  <strong>￥{{ formatMoney(license.paidAmount) }}</strong>
                </div>
                <div class="license-item">
                  <span>更新权益</span>
                  <strong>{{ license.lifetime ? '永久更新' : license.updateUntil || '长期' }}</strong>
                </div>
                <div class="license-item">
                  <span>购买时间</span>
                  <strong>{{ formatDate(license.purchasedAt) }}</strong>
                </div>
                <div class="license-item span-2">
                  <span>授权码</span>
                  <div class="value-copy-row">
                    <strong class="mono">{{ license.licenseKey }}</strong>
                    <button
                      v-if="license.licenseKey"
                      type="button"
                      class="mini-copy"
                      @click="copyText(license.licenseKey, '授权码已复制')"
                    >
                      复制
                    </button>
                  </div>
                </div>
                <div class="license-item span-2">
                  <span>订单号</span>
                  <strong class="mono">{{ license.orderNo }}</strong>
                </div>
              </div>

              <div v-if="license.status !== 'active'" class="license-revoked-tip">
                {{ license.status === 'refunded' ? '该授权已退款，不再支持下载与部署使用。' : '该授权已撤销，不再支持下载与部署使用。' }}
              </div>
            </div>
          </div>
        </div>

        <!-- 底部支持 -->
        <div class="source-support">
          <div class="support-copy">
            <strong>需要部署协助、升级授权或遇到下载问题？</strong>
            <span>添加作者微信 <b>LHQfighting</b>（备注猫步简历），可获取一对一技术支持与二次开发指导。</span>
          </div>
          <el-button round @click="copyText('LHQfighting', '作者微信已复制')">复制作者微信</el-button>
        </div>
      </template>
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { getMySourceLicenseAsync } from '@/http/api/sourceLicense';
  import { formatListDate } from '@/utils/common';
  import ChangelogContent from '@/components/ChangelogContent/index.vue';

  const router = useRouter();
  const loading = ref(true);
  const showFullToken = ref(false);
  const data = ref<any>({
    entitlement: { hasLicense: false, licenses: [] },
    licenses: [],
    releases: []
  });

  const TIER_RANK: Record<string, number> = {
    basic: 1,
    upgrade: 2,
    lifetime: 3
  };

  const primaryLicense = computed(() => {
    const active = (data.value.licenses || []).filter(
      (item: any) => item.status === 'active'
    );
    if (!active.length) return null;
    return [...active].sort((a, b) => {
      const rankDiff = (TIER_RANK[b.tier] || 0) - (TIER_RANK[a.tier] || 0);
      if (rankDiff !== 0) return rankDiff;
      return new Date(b.purchasedAt || 0).getTime() - new Date(a.purchasedAt || 0).getTime();
    })[0];
  });

  const displayToken = computed(() => {
    const token = String(primaryLicense.value?.deploymentToken || '');
    if (!token) return '';
    if (showFullToken.value) return token;
    if (token.length <= 64) return token;
    return `${token.slice(0, 34)}...${token.slice(-18)}`;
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
  const sourceLabel = (source: string) => {
    if (source === 'online') return '在线订单';
    if (source === 'legacy') return '历史迁移';
    if (source === 'manual') return '手工授权';
    return '';
  };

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

  const copyText = async (text: string, successMessage: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      ElMessage.success(successMessage);
    } catch (error) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        ElMessage.success(successMessage);
      } catch (err) {
        ElMessage.error('复制失败，请手动复制');
      }
      document.body.removeChild(textarea);
    }
  };

  const toggleToken = () => {
    showFullToken.value = !showFullToken.value;
  };
  const copyDeploymentToken = () => {
    copyText(primaryLicense.value?.deploymentToken || '', '部署授权令牌已复制');
  };
  const downloadDeploymentToken = () => {
    const token = primaryLicense.value?.deploymentToken || '';
    if (!token) return;
    const blob = new Blob([token], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `source-license-${primaryLicense.value?.licenseKey || 'maobu'}.lic`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    ElMessage.success('授权文件已下载');
  };

  const goWebCode = () => router.push('/webCode');
  const goSupport = () => copyText('LHQfighting', '作者微信已复制，添加请备注猫步简历');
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
    border-radius: 16px;
    background: #ffffff;
  }

  .source-empty-card {
    padding: 52px 20px;
    border-radius: 18px;
    background: linear-gradient(135deg, #f8faff 0%, #ffffff 100%);
    border: 1px solid #e6edfb;
    text-align: center;

    .empty-icon {
      width: 62px;
      height: 62px;
      margin: 0 auto 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 18px;
      background: #eef3ff;
      font-size: 28px;
    }

    h3 {
      margin: 0 0 8px;
      font-size: 18px;
      color: #162033;
    }

    p {
      margin: 0 auto 20px;
      max-width: 460px;
      font-size: 13px;
      line-height: 1.75;
      color: #7c8aa0;
    }
  }

  .source-hero-card {
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 18px;
    padding: 24px;
    border-radius: 18px;
    background: linear-gradient(135deg, #2b3fa8 0%, #4b57d6 55%, #6d4cd8 100%);
    color: #ffffff;
    overflow: hidden;
    box-shadow: 0 16px 36px rgba(43, 63, 168, 0.22);

    .hero-glow {
      position: absolute;
      width: 240px;
      height: 240px;
      right: -50px;
      top: -120px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(125, 211, 252, 0.45), transparent 68%);
      pointer-events: none;
    }

    .hero-main {
      position: relative;
      z-index: 1;
      min-width: 0;
    }

    .hero-eyebrow {
      font-size: 12px;
      color: rgba(229, 238, 255, 0.82);
    }

    .hero-title {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 6px 0 8px;
      font-size: 25px;
      font-weight: 800;

      .hero-tag {
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        color: #063a2d;
        background: #6ee7b7;
      }
    }

    .hero-sub {
      font-size: 12px;
      line-height: 1.6;
      color: rgba(229, 238, 255, 0.86);
    }

    .hero-actions {
      position: relative;
      z-index: 1;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      flex-shrink: 0;
    }

    .hero-btn {
      height: 38px;
      padding: 0 16px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.22);
      }

      &.primary {
        border-color: transparent;
        background: #ffffff;
        color: #2b3fa8;
      }
    }
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;

    .summary-card {
      padding: 14px 16px;
      border-radius: 14px;
      border: 1px solid #e8eef6;
      background: #ffffff;

      .summary-label {
        display: block;
        font-size: 11px;
        color: #94a3b8;
      }

      .summary-value {
        display: block;
        margin: 4px 0 3px;
        font-size: 19px;
        font-weight: 800;
        color: #162033;

        &.is-success {
          color: #0f9d6f;
        }
      }

      small {
        display: block;
        font-size: 11px;
        color: #8a97a8;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  .source-section {
    padding: 18px;
    border-radius: 16px;
    border: 1px solid #e8eef6;
    background: #ffffff;
  }

  .section-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 14px;

    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      color: #162033;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .section-desc {
      margin: 5px 0 0;
      font-size: 12px;
      line-height: 1.65;
      color: #8a97a8;
      word-break: normal;
    }

    .section-badge {
      display: inline-flex;
      padding: 2px 8px;
      border-radius: 999px;
      background: #eef3ff;
      color: #4457d6;
      font-size: 10px;
      font-weight: 700;
    }

    .link-action {
      flex-shrink: 0;
      border: none;
      background: transparent;
      color: #4457d6;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      padding: 2px 0;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  .deploy-section {
    background: linear-gradient(180deg, #fbfcff 0%, #ffffff 100%);
    border-color: #dfe8fb;
  }

  .token-box {
    display: flex;
    align-items: stretch;
    gap: 12px;
    padding: 12px;
    border-radius: 12px;
    background: #0f172a;
    border: 1px solid #1e293b;

    .token-preview {
      flex: 1;
      margin: 0;
      max-height: 72px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-all;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      line-height: 1.65;
      color: #c7d2fe;
    }

    .token-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
      justify-content: center;

      :deep(.el-button) {
        margin-left: 0;
      }
    }
  }

  .deploy-steps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-top: 14px;

    .deploy-step {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px;
      border-radius: 12px;
      background: #f8faff;
      border: 1px solid #e8eefb;

      .step-no {
        flex-shrink: 0;
        width: 22px;
        height: 22px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 7px;
        background: #4457d6;
        color: #ffffff;
        font-size: 11px;
        font-weight: 800;
      }

      strong {
        display: block;
        margin-bottom: 4px;
        font-size: 12px;
        color: #1e293b;
      }

      p {
        margin: 0;
        font-size: 11.5px;
        line-height: 1.65;
        color: #64748b;
        word-break: break-word;

        code {
          padding: 1px 4px;
          border-radius: 4px;
          background: #eef3ff;
          color: #3447c4;
          font-size: 10.5px;
          word-break: break-all;
        }
      }
    }
  }

  .deploy-note {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff8ec;
    border: 1px solid #f8e3bd;
    font-size: 11.5px;
    line-height: 1.65;
    color: #8a5b13;

    p {
      margin: 0;
      word-break: normal;
    }
  }

  .deploy-empty {
    padding: 18px;
    border-radius: 12px;
    background: #fff8ec;
    color: #8a5b13;
    font-size: 12px;
  }

  .release-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .release-card {
    padding: 14px;
    border-radius: 14px;
    border: 1px solid #e8eef6;
    background: #fbfcff;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:hover {
      border-color: #c9d5f5;
      box-shadow: 0 8px 20px rgba(31, 45, 86, 0.06);
    }

    .release-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .release-version {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 6px;

      .version-tag {
        padding: 2px 8px;
        border-radius: 7px;
        background: #eef3ff;
        color: #3447c4;
        font-size: 11px;
        font-weight: 800;
      }

      .latest-badge {
        padding: 2px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, #4457d6, #6d4cd8);
        color: #ffffff;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.2px;
      }

      .release-title {
        font-size: 14px;
        font-weight: 700;
        color: #162033;
      }
    }

    .release-meta {
      font-size: 11.5px;
      color: #94a3b8;
      line-height: 1.5;
      word-break: break-word;
    }

    .download-btn {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 34px;
      padding: 0 14px;
      border-radius: 9px;
      background: linear-gradient(135deg, #4457d6, #6d4cd8);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 6px 14px rgba(68, 87, 214, 0.22);
      transition: all 0.2s ease;

      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 8px 18px rgba(68, 87, 214, 0.3);
      }
    }

    .release-changelog-box {
      margin-top: 10px;
      padding: 10px 12px 8px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #edf2f8;

      .release-changelog-head {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 5px;
        font-size: 11.5px;
        font-weight: 700;
        color: #52627a;

        .changelog-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #5b6ee8;
        }
      }
    }

    .release-checksum {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 10.5px;
      color: #94a3b8;
      word-break: break-all;
    }
  }

  .mini-copy {
    flex-shrink: 0;
    border: 1px solid #dbe4f3;
    background: #ffffff;
    color: #4b5b70;
    border-radius: 6px;
    padding: 2px 8px;
    font-size: 10.5px;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      color: #3447c4;
      border-color: #b9c6f4;
      background: #f5f8ff;
    }
  }

  .source-empty-inline {
    padding: 26px 18px;
    border-radius: 12px;
    background: #f8fafc;
    text-align: center;

    p {
      margin: 0;
      font-size: 12.5px;
      color: #8a97a8;
      line-height: 1.7;
    }
  }

  .license-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .license-card {
    padding: 14px;
    border-radius: 14px;
    border: 1px solid #e8eef6;
    background: #ffffff;

    .license-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
    }

    .license-title-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .license-tier {
      font-size: 14px;
      font-weight: 700;
      color: #162033;
    }

    .license-source {
      font-size: 11px;
      color: #94a3b8;
    }

    .license-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px 16px;

      .license-item {
        min-width: 0;

        &.span-2 {
          grid-column: span 2;
        }

        > span {
          display: block;
          margin-bottom: 3px;
          font-size: 11px;
          color: #94a3b8;
        }

        strong {
          display: block;
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          line-height: 1.5;
          word-break: break-word;
        }

        .mono {
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 11.5px;
          word-break: break-all;
        }

        .value-copy-row {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;

          strong {
            flex: 1;
            min-width: 0;
          }
        }
      }
    }

    .license-revoked-tip {
      margin-top: 10px;
      padding: 8px 10px;
      border-radius: 8px;
      background: #fef2f2;
      color: #b91c1c;
      font-size: 11.5px;
      line-height: 1.6;
    }
  }

  .source-support {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 18px;
    border-radius: 16px;
    background: linear-gradient(135deg, #f3f7ff 0%, #f8f5ff 100%);
    border: 1px solid #e3e9fb;

    .support-copy {
      min-width: 0;

      strong {
        display: block;
        margin-bottom: 4px;
        font-size: 13px;
        color: #26345c;
      }

      span {
        font-size: 12px;
        line-height: 1.65;
        color: #64748b;

        b {
          color: #3447c4;
        }
      }
    }
  }

  @media screen and (max-width: 1000px) {
    .summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .deploy-steps {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media screen and (max-width: 768px) {
    .person-source-license {
      gap: 12px;
    }

    .source-hero-card {
      flex-direction: column;
      align-items: flex-start;
      padding: 18px;
      border-radius: 16px;

      .hero-title {
        font-size: 21px;
      }

      .hero-actions {
        width: 100%;

        .hero-btn {
          flex: 1;
        }
      }
    }

    .summary-grid {
      gap: 8px;

      .summary-card {
        padding: 11px 12px;
        border-radius: 12px;

        .summary-value {
          font-size: 16px;
        }
      }
    }

    .source-section {
      padding: 14px;
      border-radius: 14px;
    }

    .section-head {
      flex-direction: column;
      gap: 6px;

      .link-action {
        align-self: flex-start;
      }
    }

    .token-box {
      flex-direction: column;

      .token-preview {
        max-height: 94px;
      }

      .token-actions {
        flex-direction: row;

        :deep(.el-button) {
          flex: 1;
          margin-left: 0;
        }
      }
    }

    .release-card {
      .release-head {
        flex-direction: column;
      }

      .download-btn {
        width: 100%;
      }
    }

    .license-card {
      .license-grid {
        grid-template-columns: minmax(0, 1fr);

        .license-item.span-2 {
          grid-column: span 1;
        }
      }
    }

    .source-support {
      flex-direction: column;
      align-items: flex-start;
      padding: 14px;

      :deep(.el-button) {
        width: 100%;
      }
    }
  }
</style>
