<template>
  <div class="customer-service">
    <el-popover popper-class="customer-service-box-popover" placement="left" trigger="click">
      <template #reference>
        <div class="box-icon">
          <svg-icon icon-name="icon-kefu" color="#fff" size="24px"></svg-icon>
        </div>
      </template>
      <div v-viewer class="customer-service-box-content">
        <p>如果您在使用过程中有任何问题，请及时联系我！也可加入交流群进行反馈！</p>
        <div class="qrcode-container">
          <div
            v-for="(item, index) in vxQunList.filter((item: any) => item.name !== '关注公众号')"
            :key="index"
            class="add-wechat"
          >
            <img
              :src="item.qr_code"
              :alt="`${item.name} 二维码`"
              :title="`扫描二维码添加 ${item.name}`"
              loading="lazy"
            />
            <h5>{{ item.name }}</h5>
          </div>
        </div>
      </div>
    </el-popover>
  </div>
</template>
<script setup lang="ts">
  import { getVXQunListUnauthAsync } from '@/http/api/website';

  // 查询微信微信群列表
  const vxQunList = ref<any>([]);
  const getVXQunListUnauth = async () => {
    vxQunList.value = [];
    const data = await getVXQunListUnauthAsync();
    if (data.status === 200) {
      vxQunList.value = data.data;
    } else {
      ElMessage.error(data.data.message);
    }
  };
  getVXQunListUnauth();
</script>
<style lang="scss" scoped>
  .customer-service {
    position: fixed;
    right: 6px;
    bottom: 150px;
    z-index: 9999;
    cursor: move;
    user-select: none;
    transition: all 0.3s ease;
    &:hover {
      transform: scale(1.05);
    }
  }
  .customer-service {
    .box-icon {
      width: 46px;
      height: 46px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      border-radius: 50%;
      background: linear-gradient(135deg, #7ab1f0, #5a9ae6);
      position: relative;
      box-shadow: 0 4px 12px rgba(122, 177, 240, 0.3);
      cursor: pointer;
      transition: all 0.3s;
      &:hover {
        transform: scale(1.03);
        box-shadow: 0 6px 16px rgba(122, 177, 240, 0.4);
      }
    }
  }
</style>
<style lang="scss">
  .customer-service-box-popover {
    width: 320px !important;
    padding: 16px 14px 10px !important;
    border: 1px solid #eef2f6 !important;
    border-radius: 14px !important;
    box-shadow: 0 10px 30px rgba(17, 24, 39, 0.14) !important;

    .customer-service-box-content {
      min-width: 0;
      color: #333;
      font-size: 14px;
      line-height: 1.6;

      p {
        margin: 0 0 14px;
        color: #1fa889;
        font-size: 14px;
        font-weight: 500;
        line-height: 1.55;
        text-align: center;
      }

      .qrcode-container {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px 8px;
        align-items: start;
      }

      .add-wechat {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 0;
        margin-bottom: 0;

        img {
          display: block;
          width: 100%;
          max-width: 92px;
          height: auto;
          aspect-ratio: 1 / 1;
          margin-bottom: 8px;
          object-fit: contain;
          background: #fff;
          border: 1px solid #edf0f2;
          border-radius: 10px;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.07);
          cursor: pointer;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
          }
        }

        h5 {
          max-width: 100%;
          margin: 0;
          overflow: hidden;
          color: #2cbd99;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.4;
          text-align: center;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  @media screen and (max-width: 768px) {
    .customer-service-box-popover {
      width: min(320px, calc(100vw - 70px)) !important;
      max-width: calc(100vw - 70px) !important;
      padding: 14px 12px 8px !important;
      border-radius: 14px !important;

      .customer-service-box-content {
        p {
          margin-bottom: 12px;
          font-size: 13px;
          line-height: 1.5;
          text-wrap: balance;
        }

        .qrcode-container {
          gap: 10px 6px;
        }

        .add-wechat {
          img {
            margin-bottom: 6px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);

            &:hover {
              transform: none;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
            }
          }

          h5 {
            font-size: 12px;
          }
        }
      }
    }
  }
</style>
