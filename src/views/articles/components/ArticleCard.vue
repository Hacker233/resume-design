<template>
  <article class="article-card" :class="{ 'is-featured': featured }">
    <router-link class="card-cover" :to="detailPath" :aria-label="article.title">
      <img
        v-if="article.cover"
        :src="article.cover"
        :alt="article.title"
        loading="lazy"
        class="cover-image"
      />
      <div v-else class="cover-fallback">
        <span class="fallback-category">{{ article.category || '求职攻略' }}</span>
        <strong>猫步简历 · 求职干货</strong>
      </div>
      <span v-if="article.featured" class="featured-badge">编辑推荐</span>
    </router-link>

    <div class="card-body">
      <div class="card-meta">
        <router-link
          v-if="article.category"
          class="card-category"
          :to="{ path: '/articles/', query: { category: article.category } }"
        >
          {{ article.category }}
        </router-link>
        <time class="card-date">{{ formatDate(article.publishedAt) }}</time>
      </div>

      <h3 class="card-title">
        <router-link :to="detailPath">{{ article.title }}</router-link>
      </h3>

      <p v-if="article.abstract" class="card-abstract">{{ article.abstract }}</p>

      <div class="card-footer">
        <div class="card-tags">
          <router-link
            v-for="tag in (article.tags || []).slice(0, 3)"
            :key="tag"
            class="card-tag"
            :to="{ path: '/articles/', query: { tag } }"
          >
            # {{ tag }}
          </router-link>
        </div>
        <div class="card-stats">
          <span>{{ Math.max(1, Number(article.readingTime) || 1) }} 分钟</span>
          <span v-if="article.views">· {{ article.views }} 阅读</span>
        </div>
      </div>
    </div>
  </article>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';

  const props = withDefaults(
    defineProps<{
      article: any;
      featured?: boolean;
    }>(),
    {
      featured: false
    }
  );

  const detailPath = computed(
    () => `/articles/${encodeURIComponent(props.article?.slug || props.article?._id || '')}/`
  );

  const formatDate = (value: any) => {
    if (!value) return '';
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
  };
</script>

<style lang="scss" scoped>
  .article-card {
    display: flex;
    flex-direction: column;
    background: #ffffff;
    border: 1px solid #e8eef6;
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    height: 100%;

    &:hover {
      transform: translateY(-4px);
      border-color: #c8e8dc;
      box-shadow: 0 16px 36px rgba(15, 80, 60, 0.1);

      .cover-image {
        transform: scale(1.04);
      }
    }

    &.is-featured {
      border-color: #bfe8d8;
    }
  }

  .card-cover {
    position: relative;
    display: block;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: linear-gradient(135deg, #eef7f4 0%, #eef3ff 100%);
    text-decoration: none;

    .cover-image {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
      transition: transform 0.4s ease;
    }

    .cover-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px;
      box-sizing: border-box;
      background:
        radial-gradient(circle at 85% 20%, rgba(52, 211, 153, 0.28), transparent 42%),
        linear-gradient(135deg, #0d2f29 0%, #134e45 56%, #1f3f7a 100%);
      color: #ffffff;

      .fallback-category {
        align-self: flex-start;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.2);
        font-size: 11px;
        font-weight: 600;
      }

      strong {
        font-size: 16px;
        line-height: 1.4;
        font-weight: 700;
        letter-spacing: 0.4px;
      }
    }

    .featured-badge {
      position: absolute;
      right: 12px;
      top: 12px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.72);
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      backdrop-filter: blur(6px);
    }
  }

  .card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 16px 18px 16px;
  }

  .card-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
    font-size: 12px;
    color: #8a97a8;

    .card-category {
      color: #0f9d6f;
      font-weight: 600;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .card-date {
      margin-left: auto;
    }
  }

  .card-title {
    margin: 0 0 10px;
    font-size: 17px;
    line-height: 1.5;
    font-weight: 700;
    color: #162033;

    a {
      color: inherit;
      text-decoration: none;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;

      &:hover {
        color: #0f9d6f;
      }
    }
  }

  .card-abstract {
    margin: 0 0 14px;
    font-size: 13px;
    line-height: 1.7;
    color: #64748b;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px dashed #edf2f7;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;

    .card-tag {
      font-size: 11px;
      color: #64748b;
      text-decoration: none;
      padding: 2px 6px;
      border-radius: 5px;
      background: #f4f7fb;

      &:hover {
        color: #0f9d6f;
        background: #eafaf3;
      }
    }
  }

  .card-stats {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    font-size: 11px;
    color: #94a3b8;
    white-space: nowrap;
  }

  @media screen and (max-width: 768px) {
    .article-card {
      border-radius: 14px;
    }

    .card-body {
      padding: 13px 14px 14px;
    }

    .card-title {
      font-size: 15px;
      margin-bottom: 8px;
    }

    .card-abstract {
      font-size: 12px;
      -webkit-line-clamp: 2;
      margin-bottom: 10px;
    }

    .card-cover .cover-fallback strong {
      font-size: 14px;
    }
  }
</style>
