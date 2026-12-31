import { cloneDeep } from 'lodash';
import commonCss from '../../commonCss';
import commonDataSource from '../../commonDataSource';
import commonProps from '../../commonProps';
import Image_1 from './Image_1';
import Image_2 from './Image_2';

const image = {
  id: 'image', // 模块id
  moduleChName: '图片', // 模块中文名
  category: 'image', // 模块分类
  icon: 'icon-tupian', // 模块图标
  props: commonProps['image'], // 公共的props
  dataSource: cloneDeep(commonDataSource['image']), // 该分类下公用数据源
  css: commonCss['image'],
  list: [
    Image_1,
    Image_2
  ]
};

export default image;
