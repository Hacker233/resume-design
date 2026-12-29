<!-- 新增/编辑文章分类弹窗 -->
<template>
  <el-dialog
    :model-value="dialogArticleVisible"
    :title="title"
    width="min(460px, 92vw)"
    :close-on-click-modal="!sureLoading"
    :close-on-press-escape="!sureLoading"
    :show-close="!sureLoading"
    append-to-body
    class="category-dialog"
    @update:model-value="handleVisibleChange"
    @closed="handleClosed"
  >
    <el-form
      ref="ruleFormRef"
      :model="ruleForm"
      :rules="rules"
      label-position="top"
      size="default"
      @submit.prevent="submit(ruleFormRef)"
    >
      <el-form-item label="分类名称" prop="name">
        <el-input
          ref="inputRef"
          v-model="ruleForm.name"
          maxlength="20"
          show-word-limit
          clearable
          placeholder="请输入分类名称，例如：求职攻略"
          @keyup.enter="submit(ruleFormRef)"
        />
      </el-form-item>
      <div class="dialog-tip">
        <el-icon><InfoFilled /></el-icon>
        <span v-if="isEdit">
          修改分类名称后，该分类下的文章分类会同步更新，不会产生孤立分类。
        </span>
        <span v-else>分类名称建议 2-10 个字，用于文章归类与前台筛选。</span>
      </div>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button :disabled="sureLoading" @click="cancle">取消</el-button>
        <el-button type="primary" :loading="sureLoading" @click="submit(ruleFormRef)">
          {{ isEdit ? '保存修改' : '添加分类' }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
  import { computed, nextTick, reactive, ref, watch } from 'vue';
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
  import { InfoFilled } from '@element-plus/icons-vue';
  import { addArticleCategoryAsync, articleCategoryUpdateAsync } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const emit = defineEmits(['cancle', 'updateSuccess']);
  interface TDialog {
    dialogArticleVisible: boolean;
    row: any;
    btnText: string;
    title: string;
  }
  const props = withDefaults(defineProps<TDialog>(), {
    dialogArticleVisible: false,
    row: null,
    btnText: '添加',
    title: '新增分类'
  });

  const isEdit = computed(() => Boolean(props.row?._id));
  const ruleForm = reactive({
    name: ''
  });
  const rules = reactive<FormRules>({
    name: [
      { required: true, message: '请输入分类名称', trigger: 'blur' },
      {
        validator: (_rule: any, value: any, callback: any) => {
          const name = String(value || '').trim();
          if (!name) {
            callback(new Error('请输入分类名称'));
            return;
          }
          if (name.length < 2) {
            callback(new Error('分类名称至少 2 个字符'));
            return;
          }
          if (name.length > 20) {
            callback(new Error('分类名称不能超过 20 个字符'));
            return;
          }
          callback();
        },
        trigger: ['blur', 'change']
      }
    ]
  });

  const ruleFormRef = ref<FormInstance>();
  const inputRef = ref<any>(null);
  const sureLoading = ref(false);

  const resetForm = () => {
    ruleForm.name = '';
    ruleFormRef.value?.clearValidate();
  };

  watch(
    () => props.dialogArticleVisible,
    async (visible) => {
      if (!visible) return;
      ruleForm.name = props.row?.name || '';
      await nextTick();
      ruleFormRef.value?.clearValidate();
      setTimeout(() => inputRef.value?.focus?.(), 150);
    },
    { immediate: true }
  );

  const handleVisibleChange = (visible: boolean) => {
    if (!visible && !sureLoading.value) {
      cancle();
    }
  };

  const handleClosed = () => {
    resetForm();
  };

  const cancle = () => {
    if (sureLoading.value) return;
    emit('cancle');
  };

  const submit = async (formEl: FormInstance | undefined) => {
    if (!formEl || sureLoading.value) return;
    const valid = await formEl.validate().catch(() => false);
    if (!valid) return;
    const name = ruleForm.name.trim();
    sureLoading.value = true;
    try {
      const response = isEdit.value
        ? await articleCategoryUpdateAsync({ id: props.row._id, name })
        : await addArticleCategoryAsync({ name });
      const res = normalizeApiResponse(response);
      if (res.status === 200) {
        ElMessage.success(isEdit.value ? '分类修改成功' : '分类添加成功');
        emit('updateSuccess');
      } else {
        ElMessage.error(res.message || (isEdit.value ? '修改分类失败' : '添加分类失败'));
      }
    } catch (error: any) {
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || (isEdit.value ? '修改分类失败' : '添加分类失败'));
      }
    } finally {
      sureLoading.value = false;
    }
  };
</script>

<style lang="scss" scoped>
  .dialog-tip {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 9px 11px;
    border-radius: 9px;
    background: #f5f9fc;
    border: 1px dashed #dbe7f0;
    font-size: 12px;
    line-height: 1.6;
    color: #6b7c93;

    .el-icon {
      flex-shrink: 0;
      margin-top: 2px;
      color: #5b9bd5;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;

    .el-button {
      min-width: 88px;
      margin-left: 0;
    }
  }
</style>
