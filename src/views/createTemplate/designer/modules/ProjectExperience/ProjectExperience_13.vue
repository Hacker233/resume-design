<template>
  <div :style="boxStyle" class="table-exp-box">
    <slot name="module-title"></slot>
    <template v-for="(item, index) in list" :key="index">
      <div v-if="showDate || showMain || showRole" :style="rowStyle">
        <span v-if="showDate" :style="dateCell">{{ displayDate(item.date?.value) }}</span>
        <span v-if="showMain" :style="mainCell">{{ item[fieldKeys.main]?.value }}</span>
        <span v-if="showRole" :style="roleCell">{{ item[fieldKeys.role]?.value }}</span>
      </div>
      <div v-if="showContent || showBodyLabel" :style="bodyRow">
        <span v-if="showBodyLabel" :style="bodyLabel">{{ item.contentTtile?.value || '内容' }}</span>
        <div v-if="showContent" :style="bodyContent">
          <template v-if="getLines(item).length">
            <p
              v-for="(line, lineIndex) in getLines(item)"
              :key="lineIndex"
              :style="bulletLine"
              v-dompurify-html="line"
            ></p>
          </template>
          <div v-else :style="richContent" v-dompurify-html="getRich(item)"></div>
        </div>
      </div>
    </template>
  </div>
</template>
<script lang="ts" setup>
  import { computed } from 'vue';
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  import { formatDate } from '@/utils/common';
  const props = defineProps<{ module: IModule }>();
  const boxStyle = useGetBoxStyle(props);
  const rowStyle = useGetCustomStyle(props.module, 'rowStyle');
  const dateCell = useGetCustomStyle(props.module, 'dateCell');
  const mainCell = useGetCustomStyle(props.module, 'mainCell');
  const roleCell = useGetCustomStyle(props.module, 'roleCell');
  const bodyRow = useGetCustomStyle(props.module, 'bodyRow');
  const bodyLabel = useGetCustomStyle(props.module, 'bodyLabel');
  const bodyContent = useGetCustomStyle(props.module, 'bodyContent');
  const bulletLine = useGetCustomStyle(props.module, 'bulletLine');
  const richContent = useGetCustomStyle(props.module, 'richContent');
  const list = computed(() => props.module.dataSource?.list?.value || []);
  const propShow = (key: string) => props.module.props?.[key]?.show !== false;
  const fieldKeys = computed(() => {
    if (props.module.category === 'campus_experience') {
      return { main: 'campusBriefly', role: 'campusDuty', content: 'campusContent', hasContentTitle: false };
    }
    return { main: 'companyName', role: 'posts', content: 'jobContent', hasContentTitle: true };
  });
  const showDate = computed(() => propShow('date'));
  const showMain = computed(() => propShow(fieldKeys.value.main));
  const showRole = computed(() => propShow(fieldKeys.value.role));
  const showContent = computed(() => propShow(fieldKeys.value.content));
  const showContentTitle = computed(() => fieldKeys.value.hasContentTitle && propShow('contentTtile'));
  const showBodyLabel = computed(() => (fieldKeys.value.hasContentTitle ? showContentTitle.value : showContent.value));
  const displayDate = (value: any) => (value ? formatDate(value) : '');
  const getLines = (item: any) => {
    const value = item?.[fieldKeys.value.content]?.value;
    if (!Array.isArray(value)) return [];
    return value.map((line: any) => line?.content?.value ?? line?.value ?? '');
  };
  const getRich = (item: any) => item?.[fieldKeys.value.content]?.value || '';
</script>
<style lang="scss" scoped>
  p { margin: 0; }
  .table-exp-box :deep(ul) { margin: 0; padding-left: 18px; }
</style>
