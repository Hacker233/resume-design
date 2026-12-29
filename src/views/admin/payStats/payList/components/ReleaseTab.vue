<template>
  <div class="source-release-tab">
    <div class="release-toolbar">
      <el-form :inline="true" :model="query" size="default" class="release-filter-form">
        <el-form-item label="关键词：">
          <el-input v-model="query.keyword" placeholder="版本号 / 标题" clearable style="width: 190px" />
        </el-form-item>
        <el-form-item label="状态：">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="success" @click="openCreateDialog">新增源码版本</el-button>
        </el-form-item>
      </el-form>
      <div class="release-tip">
        新增版本时可直接从 changelog.md 导入版本号、标题和更新说明；上传源码包会自动识别文件名、大小与 SHA256。发送邮件前建议先预览收件人，默认只会向仍处于更新有效期且档位匹配的有效授权发送。
      </div>
    </div>

    <el-table
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      border
    >
      <el-table-column label="版本信息" min-width="210">
        <template #default="scope">
          <div class="cell-main">
            {{ scope.row.version }}
            <el-tag :type="releaseStatusMap[scope.row.status]?.tag || 'info'" size="small" style="margin-left: 6px">
              {{ releaseStatusMap[scope.row.status]?.label || scope.row.status }}
            </el-tag>
          </div>
          <div class="cell-sub">{{ scope.row.title }}</div>
        </template>
      </el-table-column>
      <el-table-column label="更新说明" min-width="230">
        <template #default="scope">
          <template v-if="scope.row.changelog">
            <div class="changelog-summary-text">{{ summarizeMarkdownForTable(scope.row.changelog, 42) }}</div>
            <button
              type="button"
              class="changelog-preview-link"
              @click="openChangelogPreview(scope.row)"
            >
              查看完整更新说明
            </button>
          </template>
          <span v-else class="cell-sub">-</span>
        </template>
      </el-table-column>
      <el-table-column label="下载地址" min-width="190">
        <template #default="scope">
          <a
            v-if="scope.row.downloadUrl"
            :href="scope.row.downloadUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="download-link"
          >{{ scope.row.fileName || scope.row.downloadUrl }}</a>
          <span v-else class="cell-sub">未填写</span>
          <div v-if="scope.row.checksum" class="cell-sub">SHA256: {{ scope.row.checksum }}</div>
        </template>
      </el-table-column>
      <el-table-column label="适用授权" min-width="150">
        <template #default="scope">
          <el-tag
            v-for="label in scope.row.targetTierLabels"
            :key="label"
            size="small"
            effect="plain"
            style="margin: 0 4px 4px 0"
          >{{ label }}</el-tag>
          <div class="cell-sub">{{ scope.row.requireUpdateValid ? '校验更新有效期' : '不校验更新有效期' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="发布时间" min-width="160">
        <template #default="scope">{{ formatDateTime(scope.row.publishedAt) }}</template>
      </el-table-column>
      <el-table-column label="发送统计" width="145">
        <template #default="scope">
          <div class="stat-line">成功 {{ scope.row.deliveryStats?.sent || 0 }}</div>
          <div class="stat-line">失败 {{ scope.row.deliveryStats?.failed || 0 }}</div>
          <div class="stat-line">待发 {{ (scope.row.deliveryStats?.pending || 0) + (scope.row.deliveryStats?.sending || 0) }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="265" fixed="right">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
          <el-button link type="primary" size="small" @click="openRecipients(scope.row)">预览收件人</el-button>
          <el-button link type="primary" size="small" @click="sendTestEmail(scope.row)">测试邮件</el-button>
          <el-button link type="success" size="small" @click="sendRelease(scope.row)">批量发送</el-button>
          <el-button
            v-if="(scope.row.deliveryStats?.failed || 0) + (scope.row.deliveryStats?.skipped || 0) > 0"
            link
            type="warning"
            size="small"
            @click="retryRelease(scope.row)"
          >重试失败</el-button>
          <el-button link type="primary" size="small" @click="openLogs(scope.row)">发送记录</el-button>
          <el-button
            v-if="scope.row.status === 'draft' && !(scope.row.deliveryStats?.total > 0)"
            link
            type="danger"
            size="small"
            @click="removeRelease(scope.row)"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="tableData.length" class="admin-mobile-cards">
      <div v-for="item in tableData" :key="item._id" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.version }} · {{ item.title }}</div>
          <el-tag :type="releaseStatusMap[item.status]?.tag || 'info'" size="small">
            {{ releaseStatusMap[item.status]?.label || item.status }}
          </el-tag>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row"><span class="admin-card-label">更新时间</span><span class="admin-card-value">{{ formatDateTime(item.publishedAt) }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">适用授权</span><span class="admin-card-value">{{ (item.targetTierLabels || []).join(' / ') }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">发送成功</span><span class="admin-card-value">{{ item.deliveryStats?.sent || 0 }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">发送失败</span><span class="admin-card-value">{{ item.deliveryStats?.failed || 0 }}</span></div>
          <div v-if="item.changelog" class="admin-card-row">
            <span class="admin-card-label">更新说明</span>
            <span class="admin-card-value">{{ summarizeMarkdownForTable(item.changelog, 60) }}</span>
          </div>
        </div>
        <div class="admin-card-actions">
          <el-button link type="primary" size="small" @click="openEditDialog(item)">编辑</el-button>
          <el-button v-if="item.changelog" link type="primary" size="small" @click="openChangelogPreview(item)">说明</el-button>
          <el-button link type="primary" size="small" @click="openRecipients(item)">收件人</el-button>
          <el-button link type="primary" size="small" @click="sendTestEmail(item)">测试</el-button>
          <el-button link type="success" size="small" @click="sendRelease(item)">发送</el-button>
          <el-button link type="primary" size="small" @click="openLogs(item)">记录</el-button>
        </div>
      </div>
    </div>
    <div v-else class="admin-empty admin-mobile-cards">暂无源码版本，点击「新增源码版本」创建第一个更新包</div>

    <Pagination
      :total="total"
      :limit="limit"
      is-page-sizes
      :current-page="currentPage"
      @handle-current-change="handleCurrentChange"
      @handle-size-change="handleSizeChange"
    ></Pagination>

    <!-- 新增 / 编辑版本 -->
    <el-dialog
      v-model="editVisible"
      :title="editMode === 'add' ? '新增源码版本' : '编辑源码版本'"
      width="min(760px, 95vw)"
      class="release-edit-dialog"
      append-to-body
      :close-on-click-modal="false"
    >
      <div class="release-edit-body">
        <!-- 更新日志快速填充 -->
        <div class="auto-fill-panel">
          <div class="auto-fill-head">
            <div class="auto-fill-title">
              <el-icon><MagicStick /></el-icon>
              <span>自动填充 / 对比上一版本</span>
            </div>
            <el-button
              link
              type="primary"
              size="small"
              :icon="Refresh"
              :loading="contextLoading"
              @click="refreshReleaseContext"
            >
              刷新日志
            </el-button>
          </div>
          <div class="auto-fill-row">
            <el-select
              v-model="selectedLogKey"
              filterable
              clearable
              :loading="contextLoading"
              placeholder="选择单个版本日志手动覆盖（默认按后端版本号汇总前后端更新）"
              class="log-select"
              @change="handleSelectLog"
            >
              <el-option-group label="前端更新日志（resume-design/changelog.md）">
                <el-option
                  v-for="entry in frontendEntries"
                  :key="entry.key"
                  :value="entry.key"
                  :label="`${entry.tag} · ${entry.date || '未标注日期'} · ${entry.summary}`"
                >
                  <div class="log-option">
                    <span class="log-version">{{ entry.tag }}</span>
                    <span class="log-date">{{ entry.date }}</span>
                    <span class="log-summary">{{ entry.summary }}</span>
                    <el-tag
                      v-if="releaseVersionMap[entry.tag]"
                      size="small"
                      type="info"
                      effect="plain"
                    >
                      已创建
                    </el-tag>
                  </div>
                </el-option>
              </el-option-group>
              <el-option-group label="后端更新日志（resume-server/changelog.md）">
                <el-option
                  v-for="entry in serverEntries"
                  :key="entry.key"
                  :value="entry.key"
                  :label="`${entry.tag} · ${entry.date || '未标注日期'} · ${entry.summary}`"
                >
                  <div class="log-option">
                    <span class="log-version">{{ entry.tag }}</span>
                    <span class="log-date">{{ entry.date }}</span>
                    <span class="log-summary">{{ entry.summary }}</span>
                    <el-tag
                      v-if="releaseVersionMap[entry.tag]"
                      size="small"
                      type="info"
                      effect="plain"
                    >
                      已创建
                    </el-tag>
                  </div>
                </el-option>
              </el-option-group>
            </el-select>
            <el-button
              type="primary"
              plain
              :icon="MagicStick"
              :disabled="!autoSuggestion.version || contextLoading"
              @click="applyInitialSuggestion(true)"
            >
              填入本次更新
            </el-button>
          </div>
          <div v-if="comparisonSummary" class="comparison-tip">
            {{ comparisonSummary }}
          </div>
          <div class="auto-fill-tip">
            <template v-if="autoFillInfo">{{ autoFillInfo }}</template>
            <template v-else>
              默认按后端 changelog.md 版本生成版本号，同时对比上一个已创建版本，把之后新增的前端 / 后端更新日志汇总为本次更新说明；首次发布从 2026 年 12 月起汇总。保存前仍可继续修改。
            </template>
            <span v-if="contextError" class="context-error">{{ contextError }}</span>
          </div>
        </div>

        <el-form ref="releaseFormRef" :model="releaseForm" :rules="releaseRules" label-width="96px" class="release-form">
          <div class="form-grid-two">
            <el-form-item label="版本号" prop="version">
              <el-input
                v-model="releaseForm.version"
                placeholder="如 v2.7.12"
                @blur="handleVersionBlur"
              />
            </el-form-item>
            <el-form-item label="版本标题" prop="title">
              <el-input v-model="releaseForm.title" placeholder="如 猫步简历源码 v2.7.12 更新" />
            </el-form-item>
          </div>

          <el-form-item label="更新说明">
            <div class="changelog-editor">
              <div class="changelog-editor-head">
                <span class="field-tip">支持 Markdown，用户授权中心和更新邮件会按标题、列表结构化展示</span>
                <el-radio-group v-model="changelogTab" size="small">
                  <el-radio-button label="edit">编辑</el-radio-button>
                  <el-radio-button label="preview">用户端预览</el-radio-button>
                </el-radio-group>
              </div>
              <el-input
                v-if="changelogTab === 'edit'"
                v-model="releaseForm.changelog"
                type="textarea"
                :rows="7"
                maxlength="100000"
                show-word-limit
                resize="vertical"
                placeholder="可在上方选择 changelog.md 中的版本自动填入，也可以直接输入更新内容"
              />
              <div v-else class="changelog-preview-box">
                <ChangelogContent
                  :content="releaseForm.changelog"
                  empty-text="暂无更新说明，请切回编辑输入或从更新日志选择"
                />
              </div>
            </div>
          </el-form-item>

          <el-form-item label="源码包">
            <div class="package-upload-box">
              <el-upload
                drag
                class="package-uploader"
                :show-file-list="false"
                :http-request="handleUploadPackage"
                :disabled="uploading"
                accept=".zip,.rar,.7z,.tar,.gz,.tgz"
              >
                <div class="upload-inner">
                  <el-icon class="upload-icon"><UploadFilled /></el-icon>
                  <div class="upload-title">
                    {{ uploading ? '正在上传并计算 SHA256...' : '点击或拖拽源码包到此处上传' }}
                  </div>
                  <div class="upload-desc">
                    支持 zip / rar / 7z / tar / gz / tgz，≤500MB；上传成功后自动填入下载地址、文件名、大小与 SHA256
                  </div>
                </div>
              </el-upload>

              <div v-if="releaseForm.downloadUrl || releaseForm.fileName" class="package-summary">
                <div class="package-summary-head">
                  <strong>当前源码包</strong>
                  <el-button link type="primary" size="small" @click="advancedOpen = !advancedOpen">
                    {{ advancedOpen ? '收起手动编辑' : '手动编辑下载信息' }}
                  </el-button>
                </div>
                <div class="package-summary-grid">
                  <div class="package-field">
                    <span>文件名</span>
                    <strong>{{ releaseForm.fileName || '-' }}</strong>
                  </div>
                  <div class="package-field">
                    <span>文件大小</span>
                    <strong>{{ releaseForm.fileSize || '-' }}</strong>
                  </div>
                  <div class="package-field span-2">
                    <span>SHA256</span>
                    <code>{{ releaseForm.checksum || '未计算（可手动填写）' }}</code>
                  </div>
                  <div class="package-field span-2">
                    <span>下载地址</span>
                    <a
                      v-if="releaseForm.downloadUrl"
                      :href="releaseForm.downloadUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                    >{{ releaseForm.downloadUrl }}</a>
                    <span v-else>-</span>
                  </div>
                </div>
              </div>
              <div v-else class="package-empty-tip">
                也可以不上传源码包，展开后方可手动填写外部下载链接。
              </div>

              <el-collapse-transition>
                <div v-show="advancedOpen" class="download-fields">
                  <div class="download-field span-2">
                    <label>源码下载地址</label>
                    <el-input
                      v-model="releaseForm.downloadUrl"
                      placeholder="上传源码包自动生成，或填写 MinIO / 网盘 / 对象存储下载链接"
                      @blur="handleDownloadUrlBlur"
                    />
                  </div>
                  <div class="download-field">
                    <label>文件名</label>
                    <el-input v-model="releaseForm.fileName" placeholder="如 maobu-resume-source-v2.7.12.zip" />
                  </div>
                  <div class="download-field">
                    <label>文件大小</label>
                    <el-input v-model="releaseForm.fileSize" placeholder="如 28.6 MB" />
                  </div>
                  <div class="download-field span-2">
                    <label>SHA256</label>
                    <el-input v-model="releaseForm.checksum" placeholder="源码包校验值" />
                  </div>
                </div>
              </el-collapse-transition>
            </div>
          </el-form-item>

          <div class="form-grid-two settings-grid">
            <el-form-item label="适用授权" prop="targetTiers">
              <el-checkbox-group v-model="releaseForm.targetTiers">
                <el-checkbox label="basic">基础版</el-checkbox>
                <el-checkbox label="upgrade">升级版</el-checkbox>
                <el-checkbox label="lifetime">永久更新版</el-checkbox>
              </el-checkbox-group>
              <div class="form-tip">
                当前新版本默认仅适用于永久更新版；基础版 / 升级版暂时不选中，历史授权仍可继续使用已有版本
              </div>
            </el-form-item>
            <el-form-item label="更新期校验">
              <div class="switch-row">
                <el-switch v-model="releaseForm.requireUpdateValid" />
                <span class="field-tip">关闭后不校验更新截止时间，只按适用授权档位发送</span>
              </div>
            </el-form-item>
          </div>

          <el-form-item label="版本状态">
            <el-radio-group v-model="releaseForm.status">
              <el-radio-button label="draft">草稿</el-radio-button>
              <el-radio-button label="published">已发布</el-radio-button>
              <el-radio-button label="archived">已归档</el-radio-button>
            </el-radio-group>
            <span class="status-help-tip">{{ statusHelpText }}</span>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="release-dialog-footer">
          <span class="footer-tip">保存后可在列表预览收件人、发送测试邮件或批量发送</span>
          <div class="footer-actions">
            <el-button :disabled="saving" @click="editVisible = false">取消</el-button>
            <el-button type="primary" :loading="saving" @click="saveRelease">保存</el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- 更新说明预览 -->
    <el-dialog
      v-model="changelogPreviewVisible"
      :title="`更新说明 - ${changelogPreviewRelease?.version || ''}`"
      width="min(680px, 94vw)"
      append-to-body
      class="release-changelog-preview-dialog"
    >
      <div v-if="changelogPreviewRelease" class="changelog-preview-dialog-body">
        <div class="preview-release-head">
          <div>
            <strong>{{ changelogPreviewRelease.title }}</strong>
            <span v-if="changelogPreviewRelease.publishedAt">
              发布于 {{ formatDateTime(changelogPreviewRelease.publishedAt) }}
            </span>
          </div>
          <el-tag :type="releaseStatusMap[changelogPreviewRelease.status]?.tag || 'info'" size="small">
            {{ releaseStatusMap[changelogPreviewRelease.status]?.label || changelogPreviewRelease.status }}
          </el-tag>
        </div>
        <div class="preview-changelog-box">
          <ChangelogContent :content="changelogPreviewRelease.changelog || ''" />
        </div>
      </div>
      <template #footer>
        <el-button @click="changelogPreviewVisible = false">关闭</el-button>
        <el-button
          type="primary"
          @click="changelogPreviewVisible = false; openEditDialog(changelogPreviewRelease)"
        >编辑此版本</el-button>
      </template>
    </el-dialog>

    <!-- 收件人预览 -->
    <el-dialog v-model="recipientsVisible" title="可发送收件人预览" width="780px" append-to-body>
      <div v-if="recipientsData" class="recipients-box">
        <div class="recipients-summary">
          <span>可发送：<strong>{{ recipientsData.summary?.eligibleCount || 0 }}</strong> 人</span>
          <span>更新期已过被排除：<strong>{{ recipientsData.summary?.excludedByUpdateCount || 0 }}</strong> 人</span>
          <span>已成功发送：<strong>{{ recipientsData.summary?.sentCount || 0 }}</strong> 人</span>
          <span>发送失败：<strong>{{ recipientsData.summary?.failedCount || 0 }}</strong> 人</span>
        </div>
        <el-table :data="recipientsData.recipients || []" max-height="380" border size="small">
          <el-table-column prop="email" label="用户邮箱" min-width="190" />
          <el-table-column prop="tierLabel" label="授权版本" width="110" />
          <el-table-column prop="updateUntil" label="更新截止" width="120">
            <template #default="scope">{{ scope.row.lifetime ? '永久' : (scope.row.updateUntil || '-') }}</template>
          </el-table-column>
          <el-table-column prop="updateEligible" label="更新有效" width="90">
            <template #default="scope">
              <el-tag :type="scope.row.updateEligible ? 'success' : 'warning'" size="small">
                {{ scope.row.updateEligible ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="deliveryStatus" label="发送状态" width="100">
            <template #default="scope">{{ deliveryStatusMap[scope.row.deliveryStatus] || '未发送' }}</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="recipientsVisible = false">关闭</el-button>
        <el-button
          v-if="recipientsRelease"
          type="primary"
          @click="sendRelease(recipientsRelease); recipientsVisible = false"
        >批量发送给可发送用户</el-button>
      </template>
    </el-dialog>

    <!-- 发送记录 -->
    <el-dialog v-model="logsVisible" :title="`发送记录 - ${logsRelease?.version || ''}`" width="820px" append-to-body>
      <div class="logs-filter-row">
        <el-input v-model="logsQuery.email" placeholder="按邮箱筛选" clearable style="width: 200px" @keyup.enter="loadLogs" />
        <el-select v-model="logsQuery.status" placeholder="全部状态" clearable style="width: 130px" @change="loadLogs">
          <el-option v-for="(label, key) in deliveryStatusMap" :key="key" :label="label" :value="key" />
        </el-select>
        <el-button type="primary" @click="loadLogs">刷新</el-button>
        <el-button @click="refreshCurrentReleases">刷新版本统计</el-button>
      </div>
      <el-table :data="logsData" max-height="420" border size="small">
        <el-table-column prop="email" label="用户邮箱" min-width="190" />
        <el-table-column prop="licenseTierLabel" label="授权版本" width="105" />
        <el-table-column prop="status" label="状态" width="95">
          <template #default="scope">
            <el-tag :type="logStatusTag(scope.row.status)" size="small">
              {{ deliveryStatusMap[scope.row.status] || scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attemptCount" label="尝试" width="70" />
        <el-table-column prop="sentAt" label="发送时间" min-width="155">
          <template #default="scope">{{ formatDateTime(scope.row.sentAt) }}</template>
        </el-table-column>
        <el-table-column prop="error" label="错误信息" min-width="200">
          <template #default="scope"><span class="cell-sub">{{ scope.row.error || '-' }}</span></template>
        </el-table-column>
      </el-table>
      <div class="logs-pagination">
        <Pagination
          :total="logsTotal"
          :limit="logsLimit"
          :current-page="logsPage"
          @handle-current-change="handleLogsPageChange"
        ></Pagination>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
  import { MagicStick, Refresh, UploadFilled } from '@element-plus/icons-vue';
  import ChangelogContent from '@/components/ChangelogContent/index.vue';
  import { formatListDate } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    buildAggregatedChangelog,
    buildChangelogWatermark,
    buildReleaseTitle,
    bumpPatchVersion,
    compareReleaseVersions,
    extractVersionFromFileName,
    filterEntriesFromDate,
    getEntriesAfterWatermark,
    normalizeReleaseVersion,
    parseChangelogEntries,
    summarizeMarkdownForTable,
    type ChangelogEntry
  } from '@/utils/changelog';
  import { FRONTEND_CHANGELOG_FILE, FRONTEND_CHANGELOG_RAW } from '@/utils/changelogSources';
  import {
    createSourceReleaseAsync,
    deleteSourceReleaseAsync,
    getSourceReleaseContextAsync,
    getSourceReleaseLogsAsync,
    getSourceReleaseRecipientsAsync,
    getSourceReleasesAsync,
    retrySourceReleaseAsync,
    sendSourceReleaseAsync,
    sendSourceReleaseTestEmailAsync,
    updateSourceReleaseAsync,
    uploadSourcePackageAsync
  } from '@/http/api/sourceLicense';

  const releaseStatusMap: Record<string, { label: string; tag: string }> = {
    draft: { label: '草稿', tag: 'info' },
    published: { label: '已发布', tag: 'success' },
    archived: { label: '已归档', tag: 'warning' }
  };
  const deliveryStatusMap: Record<string, string> = {
    pending: '待发送',
    sending: '发送中',
    sent: '已发送',
    failed: '发送失败',
    skipped: '已跳过'
  };
  const logStatusTag = (status: string) => {
    if (status === 'sent') return 'success';
    if (status === 'failed') return 'danger';
    if (status === 'skipped') return 'warning';
    if (status === 'sending') return 'primary';
    return 'info';
  };
  const formatDateTime = (value: any) => {
    if (!value) return '-';
    try {
      return formatListDate(value) || '-';
    } catch (error) {
      return '-';
    }
  };

  const query = reactive({
    keyword: '',
    status: ''
  });
  const page = ref(1);
  const limit = ref(10);
  const total = ref(0);
  const currentPage = ref(1);
  const tableData = ref<any[]>([]);

  const getList = async () => {
    const res = normalizeApiResponse(
      await getSourceReleasesAsync({
        keyword: query.keyword || undefined,
        status: query.status || undefined,
        page: page.value,
        limit: limit.value
      })
    );
    if (res.status === 200) {
      tableData.value = res.data?.list || [];
      total.value = res.data?.page?.count || 0;
      currentPage.value = res.data?.page?.currentPage || page.value;
    } else {
      ElMessage.error(res.message || '查询源码版本失败');
    }
  };
  onMounted(getList);
  const onSearch = () => {
    page.value = 1;
    currentPage.value = 1;
    getList();
  };
  const resetQuery = () => {
    query.keyword = '';
    query.status = '';
    onSearch();
  };
  const handleCurrentChange = (value: number) => {
    page.value = value;
    getList();
  };
  const handleSizeChange = (value: number) => {
    limit.value = value;
    page.value = 1;
    getList();
  };
  const refreshCurrentReleases = () => {
    getList();
    if (logsVisible.value) loadLogs();
  };

  // ==================== 新增 / 编辑版本 ====================
  const RELEASE_PREFS_KEY = 'sourceReleaseFormPrefs';
  const editVisible = ref(false);
  const editMode = ref<'add' | 'edit'>('add');
  const editingId = ref('');
  const saving = ref(false);
  const uploading = ref(false);
  const advancedOpen = ref(false);
  const changelogTab = ref<'edit' | 'preview'>('edit');
  const selectedLogKey = ref('');
  const autoFillInfo = ref('');
  const contextLoading = ref(false);
  const contextError = ref('');
  const releaseVersions = ref<any[]>([]);
  const serverEntries = ref<ChangelogEntry[]>([]);
  const changelogPreviewVisible = ref(false);
  const changelogPreviewRelease = ref<any>(null);

  const frontendEntries: ChangelogEntry[] = parseChangelogEntries(FRONTEND_CHANGELOG_RAW, {
    source: 'frontend',
    sourceLabel: '前端 changelog.md',
    sourceFile: FRONTEND_CHANGELOG_FILE
  });

  const allEntries = computed<ChangelogEntry[]>(() => [
    ...frontendEntries,
    ...serverEntries.value
  ]);

  const releaseVersionMap = computed<Record<string, any>>(() => {
    const map: Record<string, any> = {};
    for (const release of releaseVersions.value) {
      const tag = normalizeReleaseVersion(release.version);
      if (tag) map[tag] = release;
    }
    return map;
  });

  const FIRST_RELEASE_CHANGELOG_START = '2026.12.01';

  const previousRelease = computed<any>(() => {
    const list = releaseVersions.value.filter(
      (item: any) => !(editMode.value === 'edit' && item._id === editingId.value)
    );
    if (!list.length) return null;
    return [...list].sort((a: any, b: any) => {
      const aTime = new Date(a.publishedAt || a.createDate || 0).getTime();
      const bTime = new Date(b.publishedAt || b.createDate || 0).getTime();
      return bTime - aTime;
    })[0];
  });

  const releaseDiff = computed(() => {
    const prev = previousRelease.value;
    let frontendNew: ChangelogEntry[] = [];
    let serverNew: ChangelogEntry[] = [];

    if (!prev) {
      frontendNew = filterEntriesFromDate(
        frontendEntries,
        FIRST_RELEASE_CHANGELOG_START
      );
      serverNew = filterEntriesFromDate(
        serverEntries.value,
        FIRST_RELEASE_CHANGELOG_START
      );
      if (!frontendNew.length && frontendEntries.length) {
        frontendNew = frontendEntries.slice(0, 1);
      }
      if (!serverNew.length && serverEntries.value.length) {
        serverNew = serverEntries.value.slice(0, 1);
      }
    } else {
      const watermark = prev.changelogWatermark || null;
      const prevTag = normalizeReleaseVersion(prev.version);
      const frontendMark =
        watermark?.frontend ||
        (prevTag
          ? {
              version: prevTag.replace(/^v/i, ''),
              tag: prevTag,
              date: ''
            }
          : null);
      let serverMark = watermark?.server || null;
      if (!serverMark) {
        const rawDate = prev.publishedAt || prev.createDate || prev.updateDate;
        if (rawDate) {
          const date = new Date(rawDate);
          if (Number.isFinite(date.getTime())) {
            serverMark = {
              version: '',
              tag: '',
              date: `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(
                2,
                '0'
              )}.${String(date.getDate()).padStart(2, '0')}`
            };
          }
        }
      }
      frontendNew = getEntriesAfterWatermark(frontendEntries, frontendMark);
      serverNew = getEntriesAfterWatermark(serverEntries.value, serverMark);
    }

    const changelog = buildAggregatedChangelog(frontendNew, serverNew);
    const prevTag = prev ? normalizeReleaseVersion(prev.version) : '';
    let version = '';
    if (!prev) {
      // 源码版本按后端版本发布，同时汇总前后端更新日志
      version = serverEntries.value[0]?.tag || frontendEntries[0]?.tag || '';
    } else {
      const latestServerTag = serverEntries.value[0]?.tag || '';
      if (
        serverNew.length &&
        latestServerTag &&
        compareReleaseVersions(latestServerTag, prevTag) > 0
      ) {
        version = latestServerTag;
      } else {
        version = bumpPatchVersion(prevTag) || prevTag;
      }
    }
    return {
      prev,
      prevTag,
      frontendNew,
      serverNew,
      changelog,
      version,
      hasEntries: Boolean(changelog)
    };
  });

  const autoSuggestion = computed(() => {
    const diff = releaseDiff.value;
    let summary = '';
    if (!diff.prev) {
      summary = diff.hasEntries
        ? `首次发布：将汇总 ${FIRST_RELEASE_CHANGELOG_START} 起的日志（前端 ${diff.frontendNew.length} 条 · 后端 ${diff.serverNew.length} 条）`
        : `首次发布：未找到 ${FIRST_RELEASE_CHANGELOG_START} 起的更新日志，可手动填写或选择单个日志。`;
    } else {
      summary = diff.hasEntries
        ? `上一版本：${diff.prev.version}；本次新增前端 ${diff.frontendNew.length} 条 · 后端 ${diff.serverNew.length} 条日志`
        : `上一版本：${diff.prev.version}；暂无新增 changelog，已建议下一版本号，请补充更新说明`;
    }
    return {
      ...diff,
      title: diff.version ? buildReleaseTitle(diff.version) : '',
      summary
    };
  });

  const comparisonSummary = computed(() => autoSuggestion.value.summary);

  const statusHelpText = computed(() => {
    if (releaseForm.status === 'published') {
      return '发布后立即出现在符合条件用户的授权中心，可在列表预览收件人并批量发送邮件';
    }
    if (releaseForm.status === 'archived') {
      return '归档后不再作为最新版本展示，也不会参与后续发送';
    }
    return '草稿仅后台可见，可先上传源码包和整理更新说明，确认后再发布并发送邮件';
  });

  const readReleasePrefs = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(RELEASE_PREFS_KEY) || '{}');
      return {
        requireUpdateValid:
          raw.requireUpdateValid !== undefined ? Boolean(raw.requireUpdateValid) : true
      };
    } catch (error) {
      return {
        requireUpdateValid: true
      };
    }
  };

  const saveReleasePrefs = () => {
    try {
      localStorage.setItem(
        RELEASE_PREFS_KEY,
        JSON.stringify({
          requireUpdateValid: releaseForm.requireUpdateValid
        })
      );
    } catch (error) {
      // ignore
    }
  };

  const loadReleaseContext = async () => {
    contextLoading.value = true;
    contextError.value = '';
    try {
      const res = normalizeApiResponse(await getSourceReleaseContextAsync());
      if (res.status === 200 && res.data) {
        releaseVersions.value = Array.isArray(res.data.releases) ? res.data.releases : [];
        serverEntries.value = parseChangelogEntries(res.data.serverChangelog || '', {
          source: 'server',
          sourceLabel: '后端 changelog.md',
          sourceFile: 'resume-server/changelog.md'
        });
        if (!res.data.serverAvailable) {
          contextError.value = '未读取到后端 changelog.md，当前仅加载前端更新日志。';
        }
      } else {
        contextError.value = res.message || '读取更新日志失败，当前仅加载前端更新日志。';
      }
    } catch (error: any) {
      contextError.value = '读取后端更新日志失败，当前仅加载前端更新日志。';
    } finally {
      contextLoading.value = false;
    }
  };

  const fillFromEntry = (entry: ChangelogEntry) => {
    if (!entry) return;
    const body =
      entry.body.length > 100000
        ? `${entry.body.slice(0, 99999).trim()}…`
        : entry.body;
    releaseForm.version = entry.tag;
    releaseForm.title = buildReleaseTitle(entry.version);
    releaseForm.changelog = body;
    selectedLogKey.value = entry.key;
    autoFillInfo.value = `已手动选择 ${entry.sourceLabel} ${entry.tag}（${
      entry.date || '未标注日期'
    }），仅填入了该版本日志；如需连续汇总可点击「填入本次更新」。`;
    changelogTab.value = 'preview';
    nextTick(() => {
      releaseFormRef.value?.clearValidate?.('version');
      releaseFormRef.value?.clearValidate?.('title');
    });
  };

  const applyInitialSuggestion = () => {
    const suggestion = autoSuggestion.value;
    if (!suggestion.version && !suggestion.hasEntries) {
      autoFillInfo.value = '未找到可用的更新日志条目，可手动填写版本信息。';
      return;
    }
    if (suggestion.version) {
      releaseForm.version = suggestion.version;
      releaseForm.title = suggestion.title;
    }
    selectedLogKey.value = '';
    if (suggestion.hasEntries) {
      releaseForm.changelog =
        suggestion.changelog.length > 100000
          ? `${suggestion.changelog.slice(0, 99999).trim()}…`
          : suggestion.changelog;
      autoFillInfo.value = suggestion.prev
        ? `已对比上一版本 ${suggestion.prev.version}，汇总其后新增日志（前端 ${suggestion.frontendNew.length} 条、后端 ${suggestion.serverNew.length} 条），并填入版本号 ${suggestion.version}。`
        : `首次发布已汇总 ${FIRST_RELEASE_CHANGELOG_START} 起的更新日志（前端 ${suggestion.frontendNew.length} 条、后端 ${suggestion.serverNew.length} 条），版本号 ${suggestion.version}。`;
      changelogTab.value = 'preview';
    } else {
      releaseForm.changelog = '';
      autoFillInfo.value = suggestion.prev
        ? `已按上一版本 ${suggestion.prev.version} 建议下一版本号 ${suggestion.version}，但之后暂无新增 changelog，请补充本次更新说明。`
        : '未找到可用的更新日志条目，可手动填写版本信息。';
      changelogTab.value = 'edit';
    }
    nextTick(() => {
      releaseFormRef.value?.clearValidate?.('version');
      releaseFormRef.value?.clearValidate?.('title');
    });
  };

  const handleSelectLog = (key: string) => {
    if (!key) return;
    const entry = allEntries.value.find((item) => item.key === key);
    if (entry) fillFromEntry(entry);
  };

  const handleVersionBlur = () => {
    const version = normalizeReleaseVersion(releaseForm.version);
    if (version) releaseForm.version = version;
    const currentTitle = String(releaseForm.title || '').trim();
    const isAutoTitle = /^猫步简历(?:源码|后端)\s+v?\d/i.test(currentTitle);
    if (version && (!currentTitle || isAutoTitle)) {
      releaseForm.title = buildReleaseTitle(version);
    }
  };

  const handleDownloadUrlBlur = () => {
    const url = String(releaseForm.downloadUrl || '').trim();
    if (url && !String(releaseForm.fileName || '').trim()) {
      try {
        const pathname = new URL(url).pathname || '';
        const lastSegment = decodeURIComponent(pathname.split('/').filter(Boolean).pop() || '');
        if (lastSegment) releaseForm.fileName = lastSegment;
      } catch (error) {
        // ignore invalid URL
      }
    }
    if (!String(releaseForm.version || '').trim()) {
      const detected = extractVersionFromFileName(
        `${releaseForm.fileName || ''} ${url}`
      );
      if (detected) {
        releaseForm.version = detected;
        if (!String(releaseForm.title || '').trim()) {
          releaseForm.title = buildReleaseTitle(detected);
        }
        autoFillInfo.value = `已根据文件名识别版本号 ${detected} 并自动填入版本标题。`;
      }
    }
  };

  const refreshReleaseContext = async () => {
    await loadReleaseContext();
    if (editMode.value === 'add' && !releaseForm.version && !releaseForm.changelog) {
      applyInitialSuggestion();
    } else if (
      editMode.value === 'add' &&
      selectedLogKey.value &&
      !allEntries.value.some((item) => item.key === selectedLogKey.value)
    ) {
      selectedLogKey.value = '';
    }
    ElMessage.success('更新日志已刷新');
  };

  const openChangelogPreview = (row: any) => {
    changelogPreviewRelease.value = row;
    changelogPreviewVisible.value = true;
  };

  const handleUploadPackage = async (options: any) => {
    const file = options?.file;
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) {
      ElMessage.error('源码包不能超过 500MB，建议上传到对象存储后填写下载链接');
      options.onError?.(new Error('file too large'));
      return;
    }
    uploading.value = true;
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = normalizeApiResponse(await uploadSourcePackageAsync(formData));
      if (res.status === 200 && res.data?.downloadUrl) {
        const uploadedName = res.data.fileName || file.name || '';
        releaseForm.downloadUrl = res.data.downloadUrl;
        releaseForm.fileName = uploadedName;
        releaseForm.fileSize = res.data.fileSize || '';
        if (res.data.checksum) {
          releaseForm.checksum = res.data.checksum;
        }
        if (!String(releaseForm.version || '').trim()) {
          const detected = extractVersionFromFileName(uploadedName || file.name || '');
          if (detected) {
            releaseForm.version = detected;
            autoFillInfo.value = `已根据源码包文件名识别版本号 ${detected}。`;
          }
        }
        if (!String(releaseForm.title || '').trim() && String(releaseForm.version || '').trim()) {
          releaseForm.title = buildReleaseTitle(releaseForm.version);
        }
        advancedOpen.value = false;
        ElMessage.success('源码包上传成功，已自动填充下载地址、文件名、大小与 SHA256');
        options.onSuccess?.(res.data);
      } else {
        ElMessage.error(res.message || '源码包上传失败');
        options.onError?.(new Error(res.message || '上传失败'));
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '源码包上传失败');
      options.onError?.(error);
    } finally {
      uploading.value = false;
    }
  };

  const releaseFormRef = ref<FormInstance>();
  const releaseForm = reactive<any>({
    version: '',
    title: '',
    changelog: '',
    downloadUrl: '',
    fileName: '',
    fileSize: '',
    checksum: '',
    targetTiers: ['lifetime'],
    requireUpdateValid: true,
    status: 'draft'
  });
  const releaseRules: FormRules = {
    version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
    title: [{ required: true, message: '请输入版本标题', trigger: 'blur' }]
  };

  const resetReleaseForm = () => {
    const prefs = readReleasePrefs();
    releaseForm.version = '';
    releaseForm.title = '';
    releaseForm.changelog = '';
    releaseForm.downloadUrl = '';
    releaseForm.fileName = '';
    releaseForm.fileSize = '';
    releaseForm.checksum = '';
    releaseForm.targetTiers = ['lifetime'];
    releaseForm.requireUpdateValid = prefs.requireUpdateValid;
    releaseForm.status = 'draft';
    selectedLogKey.value = '';
    autoFillInfo.value = '';
    changelogTab.value = 'edit';
    advancedOpen.value = false;
    contextError.value = '';
    releaseFormRef.value?.clearValidate?.();
  };

  const openCreateDialog = async () => {
    editMode.value = 'add';
    editingId.value = '';
    resetReleaseForm();
    editVisible.value = true;
    await loadReleaseContext();
    applyInitialSuggestion();
  };

  const openEditDialog = (row: any) => {
    editMode.value = 'edit';
    editingId.value = row._id;
    releaseForm.version = row.version;
    releaseForm.title = row.title;
    releaseForm.changelog = row.changelog || '';
    releaseForm.downloadUrl = row.downloadUrl || '';
    releaseForm.fileName = row.fileName || '';
    releaseForm.fileSize = row.fileSize || '';
    releaseForm.checksum = row.checksum || '';
    releaseForm.targetTiers =
      Array.isArray(row.targetTiers) && row.targetTiers.length
        ? [...row.targetTiers]
        : ['lifetime'];
    releaseForm.requireUpdateValid = row.requireUpdateValid !== false;
    releaseForm.status = row.status || 'draft';
    const matched = allEntries.value.find(
      (entry) => entry.tag === normalizeReleaseVersion(row.version)
    );
    selectedLogKey.value = matched?.key || '';
    autoFillInfo.value = '';
    contextError.value = '';
    changelogTab.value = 'edit';
    advancedOpen.value = false;
    editVisible.value = true;
    if (!releaseVersions.value.length && !contextLoading.value) {
      loadReleaseContext();
    }
  };

  const saveRelease = async () => {
    if (!releaseFormRef.value) return;
    if (String(releaseForm.version || '').trim()) {
      releaseForm.version = normalizeReleaseVersion(releaseForm.version);
    }
    if (
      String(releaseForm.version || '').trim() &&
      !String(releaseForm.title || '').trim()
    ) {
      releaseForm.title = buildReleaseTitle(releaseForm.version);
    }
    try {
      await releaseFormRef.value.validate();
    } catch (error) {
      return;
    }
    if (!releaseForm.targetTiers?.length) {
      ElMessage.warning('请至少选择一个适用授权档位');
      return;
    }
    saving.value = true;
    try {
      const payload: any = {
        version: releaseForm.version,
        title: releaseForm.title,
        changelog: releaseForm.changelog,
        downloadUrl: releaseForm.downloadUrl,
        fileName: releaseForm.fileName,
        fileSize: releaseForm.fileSize,
        checksum: releaseForm.checksum,
        targetTiers: releaseForm.targetTiers,
        requireUpdateValid: releaseForm.requireUpdateValid,
        status: releaseForm.status
      };
      if (editMode.value === 'add') {
        payload.changelogWatermark = buildChangelogWatermark(
          frontendEntries[0],
          serverEntries.value[0]
        );
      }
      const res = normalizeApiResponse(
        editMode.value === 'add'
          ? await createSourceReleaseAsync(payload)
          : await updateSourceReleaseAsync(editingId.value, payload)
      );
      if (res.status === 200) {
        saveReleasePrefs();
        ElMessage.success(editMode.value === 'add' ? '创建版本成功' : '更新版本成功');
        editVisible.value = false;
        getList();
        loadReleaseContext();
      } else {
        ElMessage.error(res.message || '保存失败');
      }
    } finally {
      saving.value = false;
    }
  };

  const removeRelease = async (row: any) => {
    try {
      await ElMessageBox.confirm(
        `确认删除草稿版本 ${row.version}？删除后不可恢复。`,
        '删除版本',
        { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
      );
      const res = normalizeApiResponse(await deleteSourceReleaseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success('删除成功');
        getList();
      } else {
        ElMessage.error(res.message || '删除失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  // ==================== 收件人预览 ====================
  const recipientsVisible = ref(false);
  const recipientsData = ref<any>(null);
  const recipientsRelease = ref<any>(null);
  const openRecipients = async (row: any) => {
    recipientsRelease.value = row;
    const res = normalizeApiResponse(await getSourceReleaseRecipientsAsync(row._id));
    if (res.status === 200) {
      recipientsData.value = res.data;
      recipientsVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取可发送收件人失败');
    }
  };

  // ==================== 测试邮件 / 批量发送 / 重试 ====================
  const sendTestEmail = async (row: any) => {
    try {
      const { value } = await ElMessageBox.prompt(
        `将使用版本 ${row.version} 的邮件模板发送一封测试邮件，请输入接收测试邮件的邮箱：`,
        '发送测试邮件',
        {
          confirmButtonText: '发送测试',
          cancelButtonText: '取消',
          inputPlaceholder: 'test@example.com',
          inputValue: '91huajian@huajian.cn',
          inputPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          inputErrorMessage: '请输入正确的邮箱地址'
        }
      );
      const res = normalizeApiResponse(
        await sendSourceReleaseTestEmailAsync(row._id, { email: value })
      );
      if (res.status === 200) {
        ElMessage.success('测试邮件已发送，请检查收件箱');
      } else {
        ElMessage.error(res.message || '测试邮件发送失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  const sendRelease = async (row: any) => {
    try {
      const recipientsRes = normalizeApiResponse(
        await getSourceReleaseRecipientsAsync(row._id)
      );
      if (recipientsRes.status !== 200) {
        ElMessage.error(recipientsRes.message || '获取收件人失败');
        return;
      }
      const summary = recipientsRes.data?.summary || {};
      const eligible = Number(summary.eligibleCount) || 0;
      if (eligible <= 0) {
        ElMessage.warning('当前没有符合条件且需要发送的收件人');
        return;
      }
      await ElMessageBox.confirm(
        `版本 ${row.version} 当前可发送 ${eligible} 人（已成功 ${summary.sentCount || 0} 人，更新期已过排除 ${summary.excludedByUpdateCount || 0} 人）。确认加入发送队列？`,
        '批量发送源码更新邮件',
        { confirmButtonText: '确认发送', cancelButtonText: '取消', type: 'warning' }
      );
      const res = normalizeApiResponse(await sendSourceReleaseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success(
          `已加入队列：新排队 ${res.data?.queued || 0} 人，跳过 ${res.data?.skipped || 0} 人`
        );
        getList();
      } else {
        ElMessage.error(res.message || '批量发送失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  const retryRelease = async (row: any) => {
    try {
      await ElMessageBox.confirm(
        `将重新发送版本 ${row.version} 的失败 / 跳过邮件，是否继续？`,
        '重试失败邮件',
        { confirmButtonText: '重试', cancelButtonText: '取消', type: 'warning' }
      );
      const res = normalizeApiResponse(await retrySourceReleaseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success(`已重新加入队列 ${res.data?.queued || 0} 人`);
        getList();
      } else {
        ElMessage.error(res.message || '重试失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  // ==================== 发送记录 ====================
  const logsVisible = ref(false);
  const logsRelease = ref<any>(null);
  const logsData = ref<any[]>([]);
  const logsTotal = ref(0);
  const logsPage = ref(1);
  const logsLimit = ref(10);
  const logsQuery = reactive({
    email: '',
    status: ''
  });
  const loadLogs = async () => {
    if (!logsRelease.value?._id) return;
    const res = normalizeApiResponse(
      await getSourceReleaseLogsAsync(logsRelease.value._id, {
        email: logsQuery.email || undefined,
        status: logsQuery.status || undefined,
        page: logsPage.value,
        limit: logsLimit.value
      })
    );
    if (res.status === 200) {
      logsData.value = res.data?.list || [];
      logsTotal.value = res.data?.page?.count || 0;
    } else {
      ElMessage.error(res.message || '查询发送记录失败');
    }
  };
  const openLogs = (row: any) => {
    logsRelease.value = row;
    logsPage.value = 1;
    logsQuery.email = '';
    logsQuery.status = '';
    logsData.value = [];
    logsVisible.value = true;
    loadLogs();
  };
  const handleLogsPageChange = (value: number) => {
    logsPage.value = value;
    loadLogs();
  };
  onBeforeUnmount(() => {
    logsVisible.value = false;
  });
</script>

<style lang="scss" scoped>
  .source-release-tab {
    .release-toolbar {
      margin-bottom: 12px;
    }
    .release-filter-form {
      :deep(.el-form-item) {
        margin-bottom: 10px;
      }
    }
    .release-tip {
      padding: 9px 12px;
      border-radius: 9px;
      background: #f4f8ff;
      border: 1px solid #e1ecff;
      color: #5b6b82;
      font-size: 12px;
      line-height: 1.5;
    }
    .cell-main {
      font-size: 13px;
      color: #303133;
      line-height: 1.5;
      word-break: break-all;
    }
    .cell-sub {
      margin-top: 2px;
      font-size: 11px;
      color: #909399;
      line-height: 1.4;
      word-break: break-all;
    }
    .download-link {
      color: #3b6fe0;
      font-size: 12px;
      word-break: break-all;
      &:hover {
        text-decoration: underline;
      }
    }
    .stat-line {
      font-size: 12px;
      color: #606266;
      line-height: 1.6;
    }
    .form-tip {
      width: 100%;
      margin-top: 4px;
      font-size: 11px;
      color: #909399;
      line-height: 1.4;
    }
    .inline-tip {
      display: inline;
      width: auto;
      margin-left: 8px;
    }
    .upload-package-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 8px;
    }
    .recipients-summary {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      margin-bottom: 12px;
      padding: 10px 12px;
      border-radius: 9px;
      background: #f6f8fc;
      color: #4b5563;
      font-size: 12px;
      strong {
        color: #3158c9;
      }
    }
    .logs-filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }
    .logs-pagination {
      margin-top: 12px;
      display: flex;
      justify-content: flex-end;
    }

    .changelog-summary-text {
      font-size: 12px;
      line-height: 1.55;
      color: #606266;
      word-break: break-word;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .changelog-preview-link {
      margin-top: 4px;
      padding: 0;
      border: none;
      background: transparent;
      color: #4b63d8;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }

  }

  .release-edit-body {
    min-width: 0;
  }

  .auto-fill-panel {
    padding: 12px;
    margin-bottom: 16px;
    border-radius: 12px;
    border: 1px solid #dbe6fb;
    background: linear-gradient(135deg, #f5f8ff 0%, #f8fbff 100%);

    .auto-fill-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;
    }

    .auto-fill-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 700;
      color: #2d3f73;

      .el-icon {
        color: #5b6ee8;
        font-size: 15px;
      }
    }

    .auto-fill-row {
      display: flex;
      align-items: center;
      gap: 8px;

      .log-select {
        flex: 1;
        min-width: 0;
      }

      .el-button {
        flex-shrink: 0;
        margin-left: 0;
      }
    }

    .comparison-tip {
      margin-top: 7px;
      padding: 6px 9px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.72);
      border: 1px dashed #c9d9f5;
      font-size: 11.5px;
      line-height: 1.55;
      color: #4457a8;
    }

    .auto-fill-tip {
      margin-top: 7px;
      font-size: 11.5px;
      line-height: 1.6;
      color: #6f7f9b;

      .context-error {
        display: block;
        margin-top: 3px;
        color: #d97706;
      }
    }
  }

  .release-form {
    .form-grid-two {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .field-tip {
      font-size: 11.5px;
      line-height: 1.55;
      color: #8a95a6;
    }

    .changelog-editor {
      width: 100%;
      min-width: 0;
    }

    .changelog-editor-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 7px;
    }

    .changelog-preview-box {
      min-height: 170px;
      max-height: 320px;
      overflow-y: auto;
      padding: 12px 14px;
      border-radius: 8px;
      border: 1px solid #e4eaf3;
      background: #fbfcff;
      box-sizing: border-box;
    }

    .package-upload-box {
      width: 100%;
      min-width: 0;
    }

    .package-uploader {
      width: 100%;

      :deep(.el-upload),
      :deep(.el-upload-dragger) {
        width: 100%;
      }

      :deep(.el-upload-dragger) {
        padding: 18px 16px;
        border-radius: 12px;
        border: 1px dashed #cbd9ea;
        background: #fafcff;
        transition: all 0.18s ease;

        &:hover {
          border-color: #6c82e8;
          background: #f5f8ff;
        }
      }

      .upload-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        text-align: center;
      }

      .upload-icon {
        font-size: 28px;
        color: #5b6ee8;
      }

      .upload-title {
        font-size: 13px;
        font-weight: 700;
        color: #334155;
      }

      .upload-desc {
        font-size: 11.5px;
        line-height: 1.55;
        color: #8a95a6;
      }
    }

    .package-empty-tip {
      margin-top: 7px;
      font-size: 11.5px;
      color: #94a3b8;
    }

    .package-summary {
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #e4ebf5;
      background: #f8fafc;

      .package-summary-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;

        strong {
          font-size: 12.5px;
          color: #334155;
        }
      }

      .package-summary-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px 12px;
      }

      .package-field {
        min-width: 0;

        &.span-2 {
          grid-column: span 2;
        }

        > span {
          display: block;
          margin-bottom: 2px;
          font-size: 11px;
          color: #94a3b8;
        }

        strong,
        a,
        code {
          display: block;
          font-size: 12px;
          line-height: 1.5;
          color: #3f5166;
          word-break: break-all;
        }

        a {
          color: #4b63d8;
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }

        code {
          padding: 3px 6px;
          border-radius: 5px;
          background: #eef2f7;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 11px;
        }
      }
    }

    .download-fields {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px 12px;
      margin-top: 10px;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid #e7edf5;
      background: #ffffff;

      .download-field {
        min-width: 0;

        &.span-2 {
          grid-column: span 2;
        }

        label {
          display: block;
          margin-bottom: 4px;
          font-size: 11.5px;
          color: #6b7b8f;
        }
      }
    }

    .settings-grid {
      align-items: start;
    }

    .switch-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      min-height: 32px;
    }

    .status-help-tip {
      margin-left: 10px;
      font-size: 11.5px;
      line-height: 1.5;
      color: #8a95a6;
    }
  }

  .release-dialog-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    .footer-tip {
      font-size: 11.5px;
      color: #8a95a6;
    }

    .footer-actions {
      display: flex;
      gap: 8px;
      flex-shrink: 0;

      .el-button {
        margin-left: 0;
      }
    }
  }

  .changelog-preview-dialog-body {
    .preview-release-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;

      strong {
        display: block;
        font-size: 14px;
        color: #263449;
        margin-bottom: 3px;
      }

      span {
        font-size: 11.5px;
        color: #94a3b8;
      }
    }

    .preview-changelog-box {
      padding: 14px 16px;
      border-radius: 12px;
      border: 1px solid #e6edf5;
      background: #fbfcff;
      max-height: 56vh;
      overflow-y: auto;
    }
  }

  @media screen and (max-width: 768px) {
    .release-form {
      .form-grid-two,
      .download-fields {
        grid-template-columns: minmax(0, 1fr);
      }

      .download-fields .download-field.span-2,
      .package-summary .package-field.span-2 {
        grid-column: span 1;
      }

      .changelog-editor-head {
        flex-direction: column;
        align-items: flex-start;
      }

      .status-help-tip {
        display: block;
        margin: 8px 0 0;
      }
    }

    .auto-fill-panel .auto-fill-row {
      flex-direction: column;
      align-items: stretch;

      .el-button {
        width: 100%;
      }
    }

    .release-dialog-footer {
      flex-direction: column;
      align-items: stretch;

      .footer-tip {
        text-align: center;
      }

      .footer-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }
</style>

<style lang="scss">
  .release-edit-dialog {
    .el-dialog__body {
      padding-top: 10px;
      max-height: 74vh;
      overflow-y: auto;
    }

    .el-dialog__footer {
      padding-top: 12px;
      border-top: 1px solid #eef2f6;
    }

    .el-form-item {
      margin-bottom: 16px;
    }

    .el-form-item__label {
      color: #4b5563;
      font-size: 12.5px;
      font-weight: 600;
    }
  }

  .el-select-dropdown__item .log-option {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    width: 100%;

    .log-version {
      flex-shrink: 0;
      font-weight: 700;
      color: #3447c4;
    }

    .log-date {
      flex-shrink: 0;
      font-size: 11px;
      color: #94a3b8;
    }

    .log-summary {
      flex: 1;
      min-width: 0;
      font-size: 12px;
      color: #475569;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .el-tag {
      flex-shrink: 0;
    }
  }

  .release-changelog-preview-dialog {
    .el-dialog__body {
      padding-top: 8px;
    }
  }

  @media screen and (max-width: 768px) {
    .release-edit-dialog {
      .el-dialog__body {
        padding-left: 14px;
        padding-right: 14px;
        max-height: 76vh;
      }

      .el-dialog__footer {
        padding-left: 14px;
        padding-right: 14px;
      }
    }
  }
</style>
