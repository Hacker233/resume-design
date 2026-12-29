import {
  getAdminMenuListAsync,
  getIndexMenuListAsync,
  getOrgAdminMenuListAsync
} from '@/http/api/menu';
import { buildTree } from '@/utils/common';
import { defineStore } from 'pinia';

// 用户信息
export const useIndexMenuStore = defineStore('indexMenuStore', () => {
  const indexMenuList = ref<any>([]);
  const adminMenuList = ref<any>([]);
  const orgAdminMenuList = ref<any>([]);

  function saveIndexMenu(indexMenu: any) {
    indexMenuList.value = indexMenu;
  }

  function saveAdminMenu(indexMenu: any) {
    adminMenuList.value = indexMenu;
  }

  function saveOrgAdminMenu(indexMenu: any) {
    orgAdminMenuList.value = indexMenu;
  }

  // 查询首页导航信息
  async function getIndexMenuList() {
    const data = await getIndexMenuListAsync();
    if (data.status === 200) {
      const treeData = buildTree(data.data);
      console.log('首页导航菜单', treeData);
      saveIndexMenu(treeData);
    } else {
      ElMessage({
        message: data.message,
        type: 'error'
      });
    }
  }

  // 将后台菜单里的旧订单入口合并为一个“订单管理”入口
  function mergeOrderMenuItems(nodes: any[]): any[] {
    let mergedOrderItem: any = null;
    const walk = (list: any[]): any[] => {
      const result: any[] = [];
      for (const node of list || []) {
        const hasChildren = Array.isArray(node?.children) && node.children.length > 0;
        const nextNode = hasChildren
          ? { ...node, children: walk(node.children) }
          : { ...node };
        if (!hasChildren) {
          const path = String(node?.path || '');
          const name = String(node?.name || '');
          const title = String(node?.title || '');
          const isOrderEntry =
            /aliPayTradeList|yipayList|orderList/i.test(path) ||
            /^(AliPayTradeList|YipayList|OrderCenter|OrderList)$/.test(name) ||
            ['易支付订单', '当面付订单', '订单管理'].includes(title);
          if (isOrderEntry) {
            if (!mergedOrderItem) {
              mergedOrderItem = {
                ...nextNode,
                name: 'OrderCenter',
                title: '订单管理',
                path: '/admin/orderList'
              };
              result.push(mergedOrderItem);
            }
            continue;
          }
        }
        result.push(nextNode);
      }
      return result;
    };
    return walk(nodes);
  }

  // 查询管理页菜单信息
  // 优化「文章管理」菜单：文案更清晰，按「文章列表 → 发布文章 → 文章分类」排序
  function normalizeArticleMenu(nodes: any[]): any[] {
    const order: Record<string, number> = {
      articleList: 1,
      addArticle: 2,
      articleCategory: 3
    };
    const walk = (list: any[]): any[] =>
      (list || []).map((node) => {
        if (!Array.isArray(node?.children) || !node.children.length) {
          return node;
        }
        let children = walk(node.children);
        if (node.name === 'article-manage' || node.title === '文章管理') {
          children = children
            .map((child) => {
              if (child.name === 'addArticle') {
                return { ...child, title: '发布文章' };
              }
              return child;
            })
            .sort((a, b) => {
              const aOrder = order[a.name] ?? 99;
              const bOrder = order[b.name] ?? 99;
              return aOrder - bOrder || Number(a.index || 0) - Number(b.index || 0);
            });
        }
        return { ...node, children };
      });
    return walk(nodes);
  }

  async function getAdminMenuList() {
    const data = await getAdminMenuListAsync();
    if (data.data.status === 200) {
      const treeData = buildTree(data.data.data);
      const normalizedMenu = normalizeArticleMenu(mergeOrderMenuItems(treeData));
      console.log('首页导航菜单', normalizedMenu);
      saveAdminMenu(normalizedMenu);
    } else {
      ElMessage({
        message: data.data.message,
        type: 'error'
      });
    }
  }

  // 查询组织管理员管理页菜单
  async function getOrgAdminMenuList() {
    const data = await getOrgAdminMenuListAsync();
    if (data.data.status === 200) {
      const treeData = buildTree(data.data.data);
      console.log('组织管理员管理页菜单', treeData);
      saveOrgAdminMenu(treeData);
    } else {
      ElMessage({
        message: data.data.message,
        type: 'error'
      });
    }
  }

  return {
    indexMenuList,
    adminMenuList,
    orgAdminMenuList,
    saveIndexMenu,
    getAdminMenuList,
    getIndexMenuList,
    getOrgAdminMenuList
  };
});
