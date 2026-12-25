<template>
  <div :style="boxStyle" class="table-base-info">
    <div :style="userInfoBlock">
      <hj-avatar-1 v-if="module.props.avatar.show" :module="module"></hj-avatar-1>
      <div :style="nameAbstractBox">
        <hj-name-1 v-if="module.props.name.show" :module="module"></hj-name-1>
        <hj-abstract-1 v-if="module.props.abstract.show" :module="module"></hj-abstract-1>
        <hj-user-base-info-1 :module="module"></hj-user-base-info-1>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  import hjAvatar1 from '../components/hj-avatar-1.vue';
  import hjName1 from '../components/hj-name-1.vue';
  import hjAbstract1 from '../components/hj-abstract-1.vue';
  import hjUserBaseInfo1 from '../components/hj-user-base-info-1.vue';
  const props = defineProps<{ module: IModule }>();
  const boxStyle = useGetBoxStyle(props);
  const userInfoBlock = useGetCustomStyle(props.module, 'userInfoBlock');
  const nameAbstractBox = useGetCustomStyle(props.module, 'nameAbstractBox');
</script>
