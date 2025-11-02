<template>
  <view class="container">
    <swiper :current="current" @change="onSwiperChange" class="swiper-container" :autoplay="false" :circular="false"
      :vertical="false" :disable-touch="false" :display-multiple-items="1" :duration="500">
      <!-- 单词页 -->
      <swiper-item>
        <view class="swiper-item word-bg">
          <image src="http://49.235.154.48:10012/speeteach/2025-03-13-9b258e61-5834-4b03-af00-670ca9f6efb5.png"
            class="bg-image" mode="aspectFill" />
          <view class="content">
            <text class="title">Word Mastery</text>
            <button class="action-btn word-btn" @tap="navigateToWordPage">
              Start Learning
            </button>
            <view class="stats-container">
              <text class="stats-text">5000+ 常用词汇</text>
            </view>
          </view>
        </view>
      </swiper-item>

      <!-- 短句页 -->
      <swiper-item>
        <view class="swiper-item phrase-bg">
          <image src="http://49.235.154.48:10012/speeteach/2025-03-13-0a21a510-fc77-4bdf-ad0d-891e8a3206d6.png"
            class="bg-image" mode="aspectFill" />
          <view class="content">
            <text class="title">Phrase Expert</text>
            <button class="action-btn phrase-btn" @tap="navigateToPhrasePage">
              Start Practicing
            </button>
            <view class="stats-container">
              <text class="stats-text">1000+ 实用短句</text>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>


<script setup lang="ts">
import { ref } from 'vue';
const current = ref(0);

const onSwiperChange = (event: any) => {
  current.value = event.detail.current;
};

const navigateToWordPage = () => {
  uni.navigateTo({ url: '/pages/pronunciation/word/index' });
};

const navigateToPhrasePage = () => {
  uni.navigateTo({ url: '/pages/pronunciation/sentence/index' });
};
</script>

<style lang="scss" scoped>
.container {
  height: 100vh;
  position: relative;
}

.swiper-container {
  width: 100%;
  height: 100%;
}

.swiper-item {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;

  .bg-image {
    position: absolute;
    width: 100%;
    height: 100%;
    filter: brightness(0.7);
    z-index: 0;
    object-fit: cover;
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(180deg,
        rgba(0, 0, 0, 0.3) 0%,
        rgba(0, 0, 0, 0.6) 100%);
    z-index: 1;
  }
}

.content {
  position: absolute;
  top: 30%;
  /* 整体下移 */
  left: 0;
  right: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 40rpx;
}

.title {
  font-size: 64rpx;
  color: #fff;
  margin-bottom: 80rpx !important;
  /* 减少标题与按钮间距 */
  text-align: center;
  text-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.3);
  letter-spacing: 4rpx;
  line-height: 1.3;
}

/* 新增统计信息容器 */
.stats-container {
  position: absolute;
  bottom: 25vh;
  /* 固定在视图底部 */
  left: 0;
  right: 0;
  text-align: center;
  z-index: 3;
}

.stats-text {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
}

.action-btn {
  width: 80%;
  height: 160rpx;
  border-radius: 80rpx;
  padding: 28rpx 0;
  margin-top: 40rpx;
  /* 增加按钮上间距 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow:
    0 8rpx 24rpx rgba(0, 0, 0, 0.2),
    inset 0 2rpx 4rpx rgba(255, 255, 255, 0.3);
  transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);

  &::after {
    border: none;
  }

  &:active {
    transform: scale(0.96);
    opacity: 0.92;
  }

  &.word-btn {
    background: linear-gradient(135deg,
        rgba(74, 144, 226, 0.95),
        rgba(100, 181, 246, 0.95));
  }

  &.phrase-btn {
    background: linear-gradient(135deg,
        rgba(246, 173, 85, 0.95),
        rgba(255, 197, 123, 0.95));
  }

  .btn-text {
    font-size: 36rpx;
    font-weight: 500;
    color: #fff;
  }
}

@media (max-height: 600px) {
  .content {
    top: 25%;
  }

  .title {
    font-size: 56rpx;
    margin-bottom: 60rpx !important;
  }

  .stats-container {
    bottom: 20vh;
  }
}
</style>