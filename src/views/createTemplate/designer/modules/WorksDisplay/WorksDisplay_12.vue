<template>
  <div :style="boxStyle" class="table-works-box">
    <slot name="module-title"></slot>
    <div v-if="hasFields" :style="headerRow">
      <span v-if="showName" :style="nameCell">作品名称</span>
      <span v-if="showLink" :style="linkCell">链接</span>
      <span v-if="showDesc" :style="descCell">简介</span>
    </div>
    <template v-for="(item, index) in list" :key="index">
      <div v-if="hasFields" :style="rowStyle">
        <span v-if="showName" :style="nameCell">{{ item.worksName?.value }}</span>
        <span v-if="showLink" :style="linkCell">{{
          /^https?:\/\/[^\s]+$/i.test(String(item.worksLink?.value || '').trim())
            ? item.worksLink.value
            : ''
        }}</span>
        <span v-if="showDesc" :style="descCell">{{ item.worksIntroduce?.value }}</span>
      </div>
    </template>
  </div>
</template>
<script lang="ts" setup>
  import { computed } from 'vue';
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  const props = defineProps<{ module: IModule }>();
  const boxStyle = useGetBoxStyle(props);
  const headerRow = useGetCustomStyle(props.module, 'headerRow');
  const rowStyle = useGetCustomStyle(props.module, 'rowStyle');
  const nameCell = useGetCustomStyle(props.module, 'nameCell');
  const linkCell = useGetCustomStyle(props.module, 'linkCell');
  const descCell = useGetCustomStyle(props.module, 'descCell');
  const list = computed(() => props.module.dataSource?.list?.value || []);
  const propShow = (key: string) => props.module.props?.[key]?.show !== false;
  const showName = computed(() => propShow('worksName'));
  const showLink = computed(() => propShow('worksLink'));
  const showDesc = computed(() => propShow('worksIntroduce'));
  const hasFields = computed(() => showName.value || showLink.value || showDesc.value);
</script>
