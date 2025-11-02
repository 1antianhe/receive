<template>
    <view class="container">
  
      <!-- 课程列表 -->
      <view class="course-list">
        <view 
          v-for="myclass in classList" 
          :key="myclass.classId" 
          class="course-item"
          clickable="true"
          @click="toClass(myclass.classId)"
        >
          <!-- 课程图标 -->
          <view class="course-icon">
            <image 
              :src="defaultIcon" 
              class="icon-image"
            />
          </view>
  
          <!-- 课程信息 -->
          <view class="course-info">
            <text class="course-name">{{ myclass.className }}</text>
          </view>
  
          <!-- 右侧箭头 -->
          <uni-icons type="arrowright" size="20" color="#999" />
        </view>
      </view>
    </view>
  </template>
  
  <script setup lang="ts">
  import useClassStore from '@/stores/modules/class';

  const classStore = useClassStore();
  const classList = classStore.classList;
  // 图标路径（请替换为实际路径）
  const defaultIcon = 'http://49.235.154.48:10012/speeteach/2025-03-29-c64c7392-7c5e-4690-895c-7b065e622b60.png';
  
  const toClass = (classId:string)=>{
        classStore.thisClassId = classId;
        uni.navigateTo({
            url: '/pages/tabbar/my/classDetail/index'
        })
  }

  </script>
  
  <style lang="scss" scoped>
  .container {
    padding: 20rpx 30rpx;
    background-color: #f5f5f5;
  }
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 0;
  
    .title {
      font-size: 36rpx;
      font-weight: bold;
    }
  }
  
  .course-list {
    .course-item {
      display: flex;
      align-items: center;
      padding: 30rpx;
      margin-bottom: 20rpx;
      background-color: #fff;
      border-radius: 16rpx;
      box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
  
      .course-icon {
        width: 100rpx;
        height: 100rpx;
        margin-right: 24rpx;
      
        .icon-image {
          width: 100%;
          height: 100%;
          border-radius: 16rpx;
        }
      }
  
      .course-info {
        flex: 1;
        display: flex;
        flex-direction: column;
      
        .course-name {
          font-size: 32rpx;
          margin-bottom: 8rpx;
        }
      
        .teacher {
          font-size: 26rpx;
          color: #666;
          margin-bottom: 4rpx;
        }
      
        .school {
          font-size: 24rpx;
          color: #999;
        }
      }
    }
  }
  </style>