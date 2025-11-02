<template>
  <view style="background-color: #ffffff;padding: 3.5%">
    <view :style="{ paddingTop: (safeAreaInsets!.top + 50) + 'rpx' }"></view>
    <view class="header">
      <view class="text">语伴</view>
      <view class="icon">
        <uni-icons type="star-filled" size="23"></uni-icons>
        <uni-icons type="search" size="23"></uni-icons>
      </view>
    </view>
  </view>
  <view class="main">
    <view v-for="card of userStore.userInfo!.identity === 0 ? cardListTea : cardListStu" :key="card.title" class="card"
      @tap="toPath(card.path)">
      <image :src="card.thumbnail" mode="aspectFit" style="width: 20%;height: 30%;"></image>
      <view class="title"> {{ card.title }}</view>
    </view>
  </view>
  <wd-popup v-model="joinClassVisible" :closable="true" custom-style="border-radius:32rpx;">
    <view class="join-class">
      <input type="text" v-model="classCode" placeholder="请输入班级代码" class="class-code" ref="newCategory">
      <view class="cancelOrConfirm">
        <wd-button type="info" size="large" @tap="joinClassVisible = false; classCode = ''">取消</wd-button>
        <wd-button size="large" @tap="joinClass">确认</wd-button>
      </view>
    </view>
  </wd-popup>
  <wd-popup v-model="createClassVisible" :closable="true" custom-style="border-radius:32rpx;">
    <view class="join-class">
      <input type="text" v-model="className" placeholder="请输入班级名称" class="class-code" ref="newCategory">
      <view class="cancelOrConfirm">
        <wd-button type="info" size="large" @tap="createClassVisible = false; className = '' ">取消</wd-button>
        <wd-button size="large" @tap="createClass">确认</wd-button>
      </view>
    </view>
  </wd-popup>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import safeAreaInsets from '@/utils/safearea';
import useUserStore from '@/stores/modules/user';
import useClassStore from '@/stores/modules/class';
import {reqCreateClass} from '@/api/class/index'
import type { Class } from '@/api/class/type';
const userStore = useUserStore()
const classStore = useClassStore()
const cardListStu = reactive([
  {
    title: "样本库",
    thumbnail: "/static/indexCard/sampleLibrary.png",
    path: "/pages/sampleLibrary/index",
    describe: "管理您的声音样本"
  },
  {
    title: "加入班级",
    thumbnail: "/static/indexCard/class.png",
    path: "/pages/joinClass/index",
    describe: ""
  },
  {
    title: "发音矫正",
    thumbnail: "/static/indexCard/pronunciation.png",
    path: "/pages/pronunciation/index",
    describe: "将PPT转换为有声演示"
  },
  {
    title: "今日复习",
    thumbnail: "/static/indexCard/knowledge.png",
    path: "/pages/review/index",
    describe: ""
  }
])
const cardListTea = reactive([
{
    title: "样本库",
    thumbnail: "/static/indexCard/sampleLibrary.png",
    path: "/pages/sampleLibrary/index",
    describe: "管理您的声音样本"
  },
  {
    title: "创建班级",
    thumbnail: "/static/indexCard/class.png",
    path: "/pages/createClass/index",
    describe: ""
  },
  {
    title: "发音矫正",
    thumbnail: "/static/indexCard/pronunciation.png",
    path: "/pages/pronunciation/index",
    describe: "将PPT转换为有声演示"
  },
  {
    title: "今日复习",
    thumbnail: "/static/indexCard/knowledge.png",
    path: "/pages/review/index",
    describe: ""
  }
])
const joinClassVisible = ref<boolean>(false)
const createClassVisible = ref<boolean>(false)
const classCode = ref<string>('')
const className = ref<string>('')
const toPath = (path: string) => {
  if (path === "/pages/joinClass/index") joinClassVisible.value = true
  else if(path === "/pages/createClass/index") createClassVisible.value = true
  else uni.navigateTo({ url: path })
}
const createClass = async () => {
  try {
    let newclass = await reqCreateClass(className.value)
    classStore.classList.push(newclass.data as Class)
    uni.showToast({
      icon: 'none',
      title: '创建成功'
    })
  } catch (error) {
    uni.showToast({
      icon: 'none',
      title: (error as Error).message
    })
  }
}
const joinClass = async () => {
  try {
    await classStore.joinClass(classCode.value)
    uni.showToast({
      icon: 'none',
      title: '加入成功'
    })
  } catch (error) {
    uni.showToast({
      icon: 'none',
      title: (error as Error).message
    })
  }
}
</script>
<style lang="scss" scoped>
.header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: -4%;

  .text {
    font-weight: 700;
    font-size: 40rpx;
  }

  .icon {
    margin-right: 3%;
    display: flex;
    gap: 20%;
    justify-content: center;
    align-items: center;
  }
}

.main {
  margin-top: 10%;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  align-items: center;
  gap: 4%;
  padding: 1%;

  .card {
    background: #ffffff;
    border-radius: 20rpx;
    box-shadow: rgba(14, 63, 126, 0.06) 0px 0px 0px 1px, rgba(42, 51, 70, 0.03) 0px 1px 1px -0.5px, rgba(42, 51, 70, 0.04) 0px 2px 2px -1px, rgba(42, 51, 70, 0.04) 0px 3px 3px -1.5px, rgba(42, 51, 70, 0.03) 0px 5px 5px -2.5px, rgba(42, 51, 70, 0.03) 0px 10px 10px -5px, rgba(42, 51, 70, 0.03) 0px 24px 24px -8px;
    margin-bottom: 5%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 45%;
    height: 200rpx;

    .title {
      font-size: larger;
    }
  }
}

.join-class {
  width: 600rpx;
  height: 400rpx;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;

  .class-code {
    margin-top: 100rpx;
    background: white;
    width: 500rpx;
    height: 100rpx;
  }

  .cancelOrConfirm {
    margin-top: 80rpx;
    display: flex;
    gap: 70rpx;
  }
}
</style>
