<template>
  <div :style="boxStyle" class="table-edu-box">
    <slot name="module-title"></slot>
    <div v-if="hasRowFields" :style="headerRow">
      <span v-if="showDate" :style="dateCell">时间</span>
      <span v-if="showSchool" :style="schoolCell">学校</span>
      <span v-if="showMajor" :style="majorCell">专业</span>
      <span v-if="showDegree" :style="degreeCell">学历</span>
    </div>
    <template v-for="(item, index) in list" :key="index">
      <div v-if="hasRowFields" :style="rowStyle">
        <span v-if="showDate" :style="dateCell">{{ displayDate(item.date?.value) }}</span>
        <span v-if="showSchool" :style="schoolCell">{{ item.schoolName?.value }}</span>
        <span v-if="showMajor" :style="majorCell">{{ item.specialized?.value }}</span>
        <span v-if="showDegree" :style="degreeCell">{{ item.degree?.value }}</span>
      </div>
      <div v-if="showCourse && item.majorCourse?.value" :style="courseRow">
        <span :style="courseLabel">主修课程</span>
        <span :style="courseText" v-dompurify-html="item.majorCourse.value"></span>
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
  const headerRow = useGetCustomStyle(props.module, 'headerRow');
  const rowStyle = useGetCustomStyle(props.module, 'rowStyle');
  const dateCell = useGetCustomStyle(props.module, 'dateCell');
  const schoolCell = useGetCustomStyle(props.module, 'schoolCell');
  const majorCell = useGetCustomStyle(props.module, 'majorCell');
  const degreeCell = useGetCustomStyle(props.module, 'degreeCell');
  const courseRow = useGetCustomStyle(props.module, 'courseRow');
  const courseLabel = useGetCustomStyle(props.module, 'courseLabel');
  const courseText = useGetCustomStyle(props.module, 'courseText');
  const list = computed(() => props.module.dataSource?.list?.value || []);
  const propShow = (key: string) => props.module.props?.[key]?.show !== false;
  const showDate = computed(() => propShow('date'));
  const showSchool = computed(() => propShow('schoolName'));
  const showMajor = computed(() => propShow('specialized'));
  const showDegree = computed(() => propShow('degree'));
  const showCourse = computed(() => propShow('majorCourse'));
  const hasRowFields = computed(
    () => showDate.value || showSchool.value || showMajor.value || showDegree.value
  );
  const displayDate = (value: any) => (value ? formatDate(value) : '');
</script>
