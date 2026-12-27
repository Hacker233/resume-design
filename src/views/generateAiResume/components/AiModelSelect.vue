<template>
  <div class="aimodel-select">
    <AiModelSelect :ai-type="aiType" @handle-model-change="handleModelChange" />
  </div>
</template>
<script setup lang="ts">
  import AiModelSelect from '@/components/AiModelSelect/AiModelSelect.vue';

  // 使用的AI用途
  const aiType = ref('generateResume');

  const selectedModel = ref(''); // 选中的模型
  const payValue = ref(0); // 需要的简币
  const aiModelObj = ref<any>({}); // 选中的模型对象

  // 监听选中的模型
  const handleModelChange = (item: any) => {
    selectedModel.value = item.value;
    payValue.value = item.payValue;
    aiModelObj.value = item.modelObj;
  };

  defineExpose({
    selectedModel,
    payValue,
    aiModelObj
  });
</script>
<style lang="scss" scoped>
  .aimodel-select {
    width: 100%;
    box-sizing: border-box;
    padding: 0;
    background: transparent;
    border-radius: 0;
    position: relative;
  }
</style>
