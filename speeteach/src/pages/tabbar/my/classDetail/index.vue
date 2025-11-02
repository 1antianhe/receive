<template>
    <view class="container">
        <!-- 学生人数 -->
        <view class="student-count">107人</view>

        <!-- 学生列表 -->
        <scroll-view class="student-list" scroll-y :show-scrollbar="false">
            <view v-for="(student, index) in studentList" :key="index" class="student-item">
                <view class="avatar">
                    <image :src="student.gender === 0 ? femaleAvatar : maleAvatar" class="avatar-img" />
                </view>
                <text class="name">{{ student.name }}</text>
                <text class="learning-time">{{ formatTime(student.seconds) }}</text>
            </view>
        </scroll-view>
    </view>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { reqRecordByClass } from '@/api/learnRecord';
import { onLoad } from '@dcloudio/uni-app';
import type { learnRcord } from '@/api/learnRecord/type';
import  useClassStore  from '@/stores/modules/class';

const classStore = useClassStore();
const femaleAvatar = "http://49.235.154.48:10012/speeteach/2025-03-25-0ccf90cb-10fd-4964-91af-f55c624bedbc.png";
const maleAvatar = "http://49.235.154.48:10012/speeteach/2025-03-25-6440922a-e698-456e-9bb8-dd15d4a7932c.png";
let studentLearnList :learnRcord[] = [];
onLoad(async()=>{
     let studentLearnListRes = await reqRecordByClass(classStore.thisClassId)
     studentLearnList = studentLearnListRes.data
})
const studentList = reactive([
    { name: '小陈',gender : 1,seconds: 0},
    { name: '小叶',gender : 0,seconds : 2000},
    { name: '小聪',gender : 1,seconds: 214},
    { name: '李敏',gender : 1,seconds : 1342},
    { name: '陈悦',gender : 1,seconds: 314},
    { name: '陈可',gender : 0,seconds : 4521},
]
);
const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    if(hours === 0) return `${minutes}分钟${remainingSeconds}秒`;
    return `${hours}小时${minutes}分钟${remainingSeconds}秒`;
};
</script>

<style lang="scss" scoped>
.container {
    background-color: #ffffff;
    height: 100vh;
}

.status-bar {
    display: flex;
    justify-content: space-between;
    padding: 12rpx 32rpx;
    font-size: 28rpx;

    .status-icons {
        display: flex;
        align-items: center;

        .status-icon {
            width: 40rpx;
            height: 40rpx;
            margin-left: 24rpx;
        }

        .battery {
            margin-left: 24rpx;
        }
    }
}

.nav-bar {
    display: flex;
    align-items: center;
    padding: 24rpx 32rpx;

    .back-icon {
        width: 48rpx;
        height: 48rpx;
    }

    .title {
        font-size: 36rpx;
        font-weight: 600;
        margin-left: 24rpx;
    }
}

.student-count {
    padding: 0 32rpx 24rpx;
    color: #666;
    font-size: 28rpx;
}

.student-list {
    height: calc(100vh - 280rpx);
    padding: 0 32rpx;
}

.student-item {
    display: flex;
    align-items: center;
    padding: 24rpx 0;
    border-bottom: 1rpx solid #eee;

    .avatar {
        width: 96rpx;
        height: 96rpx;
        border-radius: 50%;
        overflow: hidden;

        &-img {
            width: 100%;
            height: 100%;
        }
    }

    .name {
        font-size: 32rpx;
        margin-left: 32rpx;
    }
    .learning-time {
        font-size: 28rpx;
        margin-left: 32rpx;
        color: #999;
    }
}
</style>