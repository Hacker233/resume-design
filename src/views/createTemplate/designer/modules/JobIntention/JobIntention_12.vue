<template>
  <div :style="boxStyle" class="table-job-intention">
    <slot name="module-title"></slot>
    <div v-for="item in fields" :key="item.key" v-show="item.show" :style="rowStyle">
      <span :style="labelCell">{{ item.label }}</span>
      <span :style="valueCell">{{ item.value }}</span>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { computed } from 'vue';
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  const props = defineProps<{ module: IModule }>();
  const boxStyle = useGetBoxStyle(props);
  const rowStyle = useGetCustomStyle(props.module, 'rowStyle');
  const labelCell = useGetCustomStyle(props.module, 'labelCell');
  const valueCell = useGetCustomStyle(props.module, 'valueCell');
  const fields = computed(() => {
    const ds: any = props.module.dataSource || {};
    const show = (key: string) => props.module.props?.[key]?.show !== false;
    return [
      { key: 'intendedPositions', label: '意向岗位', value: ds.intendedPositions?.value, show: show('intendedPositions') },
      { key: 'intendedCity', label: '意向城市', value: ds.intendedCity?.value, show: show('intendedCity') },
      { key: 'expectSalary', label: '期望薪资', value: ds.expectSalary?.value, show: show('expectSalary') },
      { key: 'jobStatus', label: '求职状态', value: ds.jobStatus?.value, show: show('jobStatus') },
      { key: 'jobSearchType', label: '工作类型', value: ds.jobSearchType?.value, show: show('jobSearchType') }
    ];
  });
</script>
