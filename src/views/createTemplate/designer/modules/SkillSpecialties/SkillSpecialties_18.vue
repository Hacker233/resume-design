<template>
  <div :style="boxStyle" class="table-skill-box">
    <slot name="module-title"></slot>
    <div v-if="hasFields" :style="headerRow">
      <span v-if="showName" :style="nameCell">技能名称</span>
      <span v-if="showLevel" :style="levelCell">熟练度</span>
      <span v-if="showDesc" :style="descCell">说明</span>
    </div>
    <template v-for="(item, index) in list" :key="index">
      <div v-if="hasFields" :style="rowStyle">
        <span v-if="showName" :style="nameCell">{{ item.skillName?.value }}</span>
        <span v-if="showLevel" :style="levelCell">{{ item.proficiency?.value }}</span>
        <span v-if="showDesc" :style="descCell">{{ item.introduce?.value }}</span>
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
  const levelCell = useGetCustomStyle(props.module, 'levelCell');
  const descCell = useGetCustomStyle(props.module, 'descCell');
  const list = computed(() => props.module.dataSource?.list?.value || []);
  const propShow = (key: string) => props.module.props?.[key]?.show !== false;
  const showName = computed(() => propShow('skillName'));
  const showLevel = computed(() => propShow('proficiency'));
  const showDesc = computed(() => propShow('introduce'));
  const hasFields = computed(() => showName.value || showLevel.value || showDesc.value);
</script>
