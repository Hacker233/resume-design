<template>
  <div class="resume-use-card-list-box">
    <button
      v-for="(item, index) in list"
      :key="index"
      type="button"
      class="card-item"
      @click="handleToCard(item)"
    >
      <span class="img-box">
        <img
          :src="getAssetsImagesFile(item.src)"
          :alt="item.title"
          :title="item.title"
          loading="lazy"
          decoding="async"
        />
      </span>
      <span class="title-box">
        <span class="title-box__dot" aria-hidden="true"></span>
        <h3>{{ item.title }}</h3>
        <svg class="title-box__arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12h14M13 6l6 6-6 6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { getAssetsImagesFile } from '@/utils/common';

  const list = ref<any>([
    { title: '实习简历', src: 'card-1.png' },
    { title: '校招简历', src: 'card-2.png' },
    { title: '社招简历', src: 'card-3.png' },
    { title: '留学简历', src: 'card-4.png' },
    { title: '考研复试', src: 'card-5.png' },
    { title: '内推简历', src: 'card-6.png' }
  ]);

  const router = useRouter();
  const handleToCard = (item: any) => {
    router.push({
      path: '/resume',
      query: {
        templateUse: item.title
      }
    });
  };
</script>

<style lang="scss" scoped>
  .resume-use-card-list-box {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 16px;
    width: 100%;
    padding: 0;
    box-sizing: border-box;
  }

  .card-item {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    padding: 0;
    border: 1px solid rgba(15, 23, 42, 0.07);
    border-radius: 16px;
    background: #fff;
    color: inherit;
    font-family: inherit;
    text-align: left;
    overflow: hidden;
    cursor: pointer;
    box-shadow: 0 3px 12px rgba(15, 23, 42, 0.03);
    transition:
      transform 0.22s ease,
      box-shadow 0.22s ease,
      border-color 0.22s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.26);
      box-shadow: 0 14px 30px rgba(15, 23, 42, 0.09);
      transform: translateY(-5px);

      .title-box__arrow {
        opacity: 1;
        transform: translateX(0);
      }
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  .img-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    aspect-ratio: 1 / 1.15;
    padding: 14px 10px 6px;
    box-sizing: border-box;
    background: linear-gradient(180deg, #f8fbff 0%, #eff7f4 100%);
    overflow: hidden;

    img {
      display: block;
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      transition: transform 0.3s ease;
    }
  }

  .card-item:hover .img-box img {
    transform: scale(1.04);
  }

  .title-box {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 46px;
    padding: 0 11px;
    border-top: 1px solid rgba(15, 23, 42, 0.05);
    background: #fff;

    h3 {
      flex: 1;
      min-width: 0;
      margin: 0;
      padding: 0;
      color: #1e293b;
      font-size: 14px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .title-box__dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #0ea472;
    flex-shrink: 0;
  }

  .title-box__arrow {
    width: 14px;
    height: 14px;
    color: #0b8f65;
    opacity: 0;
    transform: translateX(-3px);
    transition:
      opacity 0.18s ease,
      transform 0.18s ease;
    flex-shrink: 0;
  }

  @media screen and (max-width: 1024px) {
    .resume-use-card-list-box {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
  }

  @media screen and (max-width: 560px) {
    .resume-use-card-list-box {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .card-item {
      border-radius: 13px;
    }

    .img-box {
      aspect-ratio: 1 / 1.05;
      padding: 10px 8px 4px;
    }

    .title-box {
      min-height: 42px;
      padding: 0 9px;
      gap: 5px;

      h3 {
        font-size: 13px;
      }
    }

    .title-box__arrow {
      display: none;
    }
  }
</style>
