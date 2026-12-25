import { getIntegralPayNumberAsync } from '@/http/api/common';
import moment from 'moment';

// 月份范围格式转化：['2015-5', '2019-6'] -> 2015.05 - 2019.06
export const legoFormatDate = (dataArray: Array<string> | string): string => {
  if (Array.isArray(dataArray)) {
    const startDate = moment(new Date(dataArray[0])).format('YYYY.MM').split('-').join('.');
    let endDate;
    if (dataArray[1] === '至今') {
      endDate = '至今';
    } else {
      endDate = moment(new Date(dataArray[1])).format('YYYY.MM').split('-').join('.');
    }
    return `${startDate}-${endDate}`;
  } else {
    return moment(new Date(dataArray)).format('YYYY.MM').split('-').join('.');
  }
};

// 日期范围格式转化：['2015-5-12', '2019-6-12'] -> 2015.05.12 - 2019.06.12
export const legoFormatDateRange = (dataArray: Array<string> | string): string => {
  if (Array.isArray(dataArray)) {
    const startDate = moment(new Date(dataArray[0]))
      .format('YYYY.MM.DD')
      .split('-')
      .join('.');
    let endDate;
    if (dataArray[1] === '至今') {
      endDate = '至今';
    } else {
      endDate = moment(new Date(dataArray[1]))
        .format('YYYY.MM.DD')
        .split('-')
        .join('.');
    }
    return `${startDate}-${endDate}`;
  } else {
    return moment(new Date(dataArray)).format('YYYY.MM.DD').split('-').join('.');
  }
};

// 根据类型查询所需要的简币数
export const getIntegralPayNumber = (integralPayType: string) => {
  return new Promise(async (resolve) => {
    const params = {
      integralPayType: integralPayType
    };
    const data = await getIntegralPayNumberAsync(params);
    resolve(data.data.integral_pay_num);
  });
};
