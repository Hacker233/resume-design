<template>
  <section ref="statsSectionRef" class="home-stats">
    <div class="home-stats__inner">
      <introduce-title-vue
        title="网站统计"
        subtitle="从网站开放以来服务用户的相关数据"
        title-color="#0f172a"
        subtitle-color="#64748b"
      />

      <ul ref="ulNumberRef" class="stats-grid">
        <li class="stat-card">
          <span class="stat-card__icon">
            <svg-icon icon-name="icon-fangwenliang" size="34px" color="#0ea472" />
          </span>
          <p class="stat-number" :class="getNumberSizeClass(webData.trafficnumber)">
            <count-to
              ref="numberRef3"
              class="number"
              :start-val="0"
              :end-val="webData.trafficnumber"
              separator=","
              :duration="4000"
            />
            <span>次</span>
          </p>
          <h3>累计访问量</h3>
        </li>

        <li v-config:open_sign class="stat-card">
          <span class="stat-card__icon">
            <svg-icon icon-name="icon-renwu-ren" size="34px" color="#0ea472" />
          </span>
          <p class="stat-number" :class="getNumberSizeClass(webData.usernumber)">
            <count-to
              ref="numberRef1"
              class="number"
              :start-val="0"
              :end-val="webData.usernumber"
              separator=","
              :duration="4000"
            />
            <span>人</span>
          </p>
          <h3>累计注册</h3>
        </li>

        <li class="stat-card">
          <span class="stat-card__icon">
            <svg-icon icon-name="icon-caogaoxiang" size="34px" color="#0ea472" />
          </span>
          <p class="stat-number" :class="getNumberSizeClass(webData.resumenumber)">
            <count-to
              ref="numberRef2"
              class="number"
              :start-val="0"
              :end-val="webData.resumenumber"
              :duration="4000"
              separator=","
            />
            <span>份</span>
          </p>
          <h3>累计制作简历</h3>
        </li>

        <li class="stat-card stat-card--online">
          <span class="stat-card__icon">
            <svg-icon icon-name="icon-qunzuduoren" size="34px" color="#0ea472" />
          </span>
          <p class="stat-number">
            <span class="number online-number" :class="{ 'number-changed': isNumberChanged }">
              {{ onlineCount }}
            </span>
            <span>人</span>
          </p>
          <h3>
            <span class="live-dot" aria-hidden="true"></span>
            实时在线人数
          </h3>
          <p class="last-updated">最后更新：{{ lastUpdatedTime }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script lang="ts" setup>
  import { ref, reactive, onMounted, onUnmounted } from 'vue';
  import { getWebAnalycDataAsync } from '@/http/api/user';
  import { getOnlineUsersCountAsync, sendHeartbeatAsync } from '@/http/api/website';
  import IntroduceTitleVue from './IntroduceTitle.vue';
  import { CountTo } from 'vue3-count-to';

  interface IWebData {
    usernumber: undefined | number;
    resumenumber: undefined | number;
    trafficnumber: undefined | number;
  }

  const webData = reactive<IWebData>({
    usernumber: 0,
    resumenumber: 0,
    trafficnumber: 0
  });

  const getNumberSizeClass = (value: any) => {
    const num = Number(value);
    const length = Number.isFinite(num)
      ? Math.max(1, Math.round(num)).toLocaleString('en-US').length
      : 1;
    return {
      'number-size-md': length >= 8 && length <= 9,
      'number-size-sm': length >= 10 && length <= 11,
      'number-size-xs': length >= 12
    };
  };

  const getWebAnalycData = async () => {
    try {
      const data = await getWebAnalycDataAsync();
      if (data.status === 200) {
        webData.usernumber = data.data.usernumber;
        webData.resumenumber = data.data.resumenumber;
        webData.trafficnumber = data.data.trafficnumber;
      }
    } catch (_) {
      // 统计数据加载失败不影响页面展示
    }
  };
  getWebAnalycData();

  const onlineCount = ref(0);
  const isNumberChanged = ref(false);
  const lastUpdatedTime = ref('');
  const userId = ref(Math.random().toString(36).substring(2, 15));

  const updateLastUpdatedTime = () => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    lastUpdatedTime.value = `${hours}:${minutes}:${seconds}`;
  };

  const getOnlineCount = async () => {
    try {
      const data = await getOnlineUsersCountAsync();
      if (data.status === 200) {
        const newCount = data.data.count;
        if (newCount !== onlineCount.value) {
          isNumberChanged.value = true;
          setTimeout(() => {
            isNumberChanged.value = false;
          }, 1000);
        }
        onlineCount.value = newCount;
        updateLastUpdatedTime();
      }
    } catch (_) {
      // 在线人数刷新失败保持上一次数据
    }
  };

  const sendHeartbeat = async () => {
    try {
      await sendHeartbeatAsync(userId.value);
    } catch (_) {
      // ignore heartbeat errors
    }
  };

  const statsSectionRef = ref<HTMLElement | null>(null);
  const numberRef1 = ref<any>(null);
  const numberRef2 = ref<any>(null);
  const numberRef3 = ref<any>(null);

  let onlineTimerId: ReturnType<typeof setInterval> | null = null;
  let heartbeatTimerId: ReturnType<typeof setInterval> | null = null;
  let sectionObserver: IntersectionObserver | null = null;
  let sectionVisible = false;
  let statsLoaded = false;
  let countersStarted = false;

  const startCounters = () => {
    if (countersStarted) return;
    countersStarted = true;
    numberRef1.value?.start?.();
    numberRef2.value?.start?.();
    numberRef3.value?.start?.();
  };

  const startTimers = () => {
    if (!onlineTimerId) onlineTimerId = setInterval(getOnlineCount, 30000);
    if (!heartbeatTimerId) heartbeatTimerId = setInterval(sendHeartbeat, 45000);
  };

  const stopTimers = () => {
    if (onlineTimerId) {
      clearInterval(onlineTimerId);
      onlineTimerId = null;
    }
    if (heartbeatTimerId) {
      clearInterval(heartbeatTimerId);
      heartbeatTimerId = null;
    }
  };

  const syncRuntime = () => {
    const pageVisible = document.visibilityState !== 'hidden';
    if (sectionVisible && pageVisible) {
      if (!statsLoaded) {
        statsLoaded = true;
        getWebAnalycData();
      }
      getOnlineCount();
      sendHeartbeat();
      startTimers();
    } else {
      stopTimers();
    }
  };

  const handleVisibilityChange = () => {
    syncRuntime();
  };

  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (typeof IntersectionObserver === 'undefined' || !statsSectionRef.value) {
      sectionVisible = true;
      startCounters();
      syncRuntime();
      return;
    }

    sectionObserver = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some((entry) => entry.isIntersecting);
        if (isIntersecting === sectionVisible) return;
        sectionVisible = isIntersecting;
        if (sectionVisible) {
          startCounters();
          syncRuntime();
        } else {
          stopTimers();
        }
      },
      { threshold: 0.08 }
    );
    sectionObserver.observe(statsSectionRef.value);
  });

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    sectionObserver?.disconnect();
    sectionObserver = null;
    stopTimers();
  });
</script>

<style lang="scss" scoped>
  .home-stats {
    width: 100%;
    padding: 78px 0 82px;
    background:
      radial-gradient(circle at 50% 0%, rgba(220, 252, 231, 0.34), transparent 42%),
      #f8fafc;
  }

  .home-stats__inner {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .stat-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 210px;
    padding: 24px 16px;
    box-sizing: border-box;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 18px;
    background: #fff;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
    text-align: center;
    transition:
      transform 0.22s ease,
      box-shadow 0.22s ease,
      border-color 0.22s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.22);
      box-shadow: 0 14px 32px rgba(15, 23, 42, 0.08);
      transform: translateY(-4px);
    }

    h3 {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin: 12px 0 0;
      color: #64748b;
      font-size: 13.5px;
      font-weight: 550;
      letter-spacing: 0.01em;
    }
  }

  .stat-card__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 54px;
    height: 54px;
    margin-bottom: 12px;
    border-radius: 16px;
    background: linear-gradient(135deg, #ecfbf5, #eef5ff);
  }

  .stat-number {
    display: flex;
    align-items: baseline;
    justify-content: center;
    max-width: 100%;
    margin: 0;
    background: linear-gradient(135deg, #0f172a 0%, #0b8f65 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.02em;
    white-space: nowrap;

    .number {
      font-size: 38px;
      font-weight: 800;
      line-height: 1.1;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    > span {
      margin-left: 3px;
      font-size: 14px;
      font-weight: 600;
    }

    &.number-size-md .number {
      font-size: 30px;
    }

    &.number-size-sm .number {
      font-size: 24px;
    }

    &.number-size-xs .number {
      font-size: 20px;
    }
  }

  .stat-card--online {
    border-color: rgba(14, 164, 114, 0.24);
    background:
      radial-gradient(circle at 50% 0%, rgba(167, 243, 208, 0.28), transparent 60%),
      #fff;

    .last-updated {
      margin: 6px 0 0;
      background: none;
      color: #94a3b8;
      font-size: 11px;
      letter-spacing: 0;
      -webkit-text-fill-color: #94a3b8;
    }

    .online-number {
      transition: all 0.4s ease;

      &.number-changed {
        animation: numberPop 0.9s ease;
      }
    }
  }

  .live-dot {
    position: relative;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #10b981;

    &::after {
      content: '';
      position: absolute;
      inset: -4px;
      border: 1px solid rgba(16, 185, 129, 0.4);
      border-radius: 50%;
      animation: livePulse 1.8s ease-out infinite;
    }
  }

  @keyframes livePulse {
    0% {
      opacity: 0.8;
      transform: scale(0.7);
    }
    100% {
      opacity: 0;
      transform: scale(1.7);
    }
  }

  @keyframes numberPop {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.12);
    }
    100% {
      transform: scale(1);
    }
  }

  @media screen and (max-width: 900px) {
    .home-stats {
      padding: 58px 0 54px;
    }

    .home-stats__inner {
      padding: 0 16px;
    }

    .stats-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .stat-card {
      min-height: 176px;
      padding: 18px 10px;
      border-radius: 15px;

      h3 {
        margin-top: 10px;
        font-size: 12.5px;
      }
    }

    .stat-card__icon {
      width: 44px;
      height: 44px;
      margin-bottom: 10px;
      border-radius: 13px;
    }

    .stat-number .number {
      font-size: 30px;
    }

    .stat-number.number-size-md .number {
      font-size: 25px;
    }

    .stat-number.number-size-sm .number {
      font-size: 20px;
    }

    .stat-number.number-size-xs .number {
      font-size: 16px;
    }

    .stat-number > span {
      font-size: 12px;
    }
  }

  @media screen and (max-width: 560px) {
    .home-stats {
      padding: 44px 0 42px;
    }

    .home-stats__inner {
      padding: 0 14px;
    }

    .stat-card {
      min-height: 156px;
      padding: 14px 8px;
    }

    .stat-card--online .last-updated {
      font-size: 10px;
    }
  }
</style>
