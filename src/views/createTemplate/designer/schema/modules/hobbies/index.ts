import commonCss from '../../commonCss';
import commonDataSource from '../../commonDataSource';
import commonProps from '../../commonProps';
import { cloneDeep } from 'lodash';
import Hobbies_1 from './Hobbies_1';
import Hobbies_2 from './Hobbies_2';
import Hobbies_3 from './Hobbies_3';
import Hobbies_13 from './Hobbies_13';
import Hobbies_4 from './Hobbies_4';
import Hobbies_5 from './Hobbies_5';
import Hobbies_6 from './Hobbies_6';
import Hobbies_7 from './Hobbies_7';
import Hobbies_8 from './Hobbies_8';
import Hobbies_9 from './Hobbies_9';
import Hobbies_10 from './Hobbies_10';
import Hobbies_11 from './Hobbies_11';
import Hobbies_12 from './Hobbies_12';
import Hobbies_14 from './Hobbies_14';
import Hobbies_15 from './Hobbies_15';
import Hobbies_16 from './Hobbies_16';

const hobbies = {
  id: 'hobbies', // 模块id
  moduleChName: '兴趣爱好', // 模块中文名
  category: 'hobbies', // 模块分了
  icon: 'icon-xingquaihao', // 模块图标
  props: commonProps['hobbies'], // 公共的props
  dataSource: cloneDeep(commonDataSource['hobbies']), // 该分类下公用数据源
  css: commonCss['hobbies'],
  list: [
    Hobbies_1,
    Hobbies_2,
    Hobbies_3,
    Hobbies_4,
    Hobbies_5,
    Hobbies_6,
    Hobbies_7,
    Hobbies_8,
    Hobbies_9,
    Hobbies_10,
    Hobbies_11,
    Hobbies_12,
    Hobbies_13,
    Hobbies_14,
    Hobbies_15,
    Hobbies_16
  ]
};

export default hobbies;
