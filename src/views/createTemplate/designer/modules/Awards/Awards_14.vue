<template>
  <div :style="boxStyle" class="table-awards-box">
    <slot name="module-title"></slot>
    <div v-if="hasFields" :style="headerRow">
      <span v-if="showDate" :style="dateCell">日期</span>
      <span v-if="showName" :style="nameCell">奖项</span>
      <span v-if="showGrade" :style="gradeCell">等级</span>
      <span v-if="showDesc" :style="descCell">说明</span>
    </div>
    <template v-for="(item, index) in list" :key="index">
      <div v-if="hasFields" :style="rowStyle">
        <span v-if="showDate" :style="dateCell">{{ item.date?.value }}</span>
        <span v-if="showName" :style="nameCell">{{ item.awardsName?.value }}</span>
        <span v-if="showGrade" :style="gradeCell">{{ item.awardsGrade?.value }}</span>
        <span v-if="showDesc" :style="descCell">{{ item.awardsAbstract?.value }}</span>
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
  const dateCell = useGetCustomStyle(props.module, 'dateCell');
  const nameCell = useGetCustomStyle(props.module, 'nameCell');
  const gradeCell = useGetCustomStyle(props.module, 'gradeCell');
  const descCell = useGetCustomStyle(props.module, 'descCell');
  const list = computed(() => props.module.dataSource?.list?.value || []);
  const propShow = (key: string) => props.module.props?.[key]?.show !== false;
  const showDate = computed(() => propShow('date'));
  const showName = computed(() => propShow('awardsName'));
  const showGrade = computed(() => propShow('awardsGrade'));
  const showDesc = computed(() => propShow('awardsAbstract'));
  const hasFields = computed(() => showDate.value || showName.value || showGrade.value || showDesc.value);
</script>
