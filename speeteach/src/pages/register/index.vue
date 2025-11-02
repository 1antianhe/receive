<template>
  <view style="background: #ffffff; min-height: 100vh">
    <view :style="{ paddingTop: (safeAreaInsets!.top + 0) + 'rpx' }"></view>
    <view class="logo">
      <image src="/src/static/other/logo.png" mode="aspectFit" style="width: 15%;" />
    </view>
    <view class="main">
      <view class="input" style="margin-top: -15%;">
        <view class="hint">账号</view>
        <input type="text" placeholder="请输入用户名" v-model="userStore.registerForm.username" class="text"
          placeholder-style="font-size:30rpx"></input>
      </view>
      <view class="input">
        <view class="hint">密码</view>
        <input type="text" placeholder="请输入密码" password v-model="userStore.registerForm.password" class="text"
          placeholder-style="font-size:30rpx"></input>
      </view>
      <view class="identity">
        <view class="identity-hint">身份</view>
        <view class="identity-radio">
          <wd-radio-group v-model="userStore.registerForm.identity" checked-color="#6a5acd" inline shape="button">
            <wd-radio :value="1">学生</wd-radio>
            <wd-radio :value="0">老师</wd-radio>
          </wd-radio-group>
        </view>
      </view>
      <button class="register" hover-class="button-hover" @tap="register">注册</button>
    </view>
  </view>
  <view class="bottom">
    注册即表示同意<view style="color: #6a5acd;">《隐私政策》</view>和<view style="color: #6a5acd;">《用户协议》</view>
  </view>
</template>

<script lang="ts" setup>
import useUserStore from '@/stores/modules/user';
import safeAreaInsets from '@/utils/safearea';
import { onShow } from '@dcloudio/uni-app';
onShow(() => {
  userStore.registerForm.username = ''
  userStore.registerForm.password = ''
  userStore.registerForm.identity = 1
})
const userStore = useUserStore()
const register = async () => {
  if (userStore.registerForm.username === '' || userStore.registerForm.password === '') {
    uni.showToast({
      icon: 'none',
      title: "用户名或密码不能为空"
    })
  } else {
    try {
      await userStore.register()
      uni.navigateTo({ url: '/pages/login/index' })
    } catch (error) {
      uni.showToast({
        icon: 'none',
        title: (error as Error).message
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.logo {
  display: flex;
  justify-content: center;
}

.main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .input {
    width: 72%;
    margin-bottom: 6%;

    .hint {
      margin-bottom: 1%;
      font-size: 32rpx;
      color: #374151;
      margin-bottom: 2%;
      font-weight: 700;
    }

    .text {
      border-radius: 20rpx;
      background: #f9fafb;
      padding: 4%;
    }
  }

  .identity {
    width: 72%;
    margin-bottom: 6%;

    .identity-hint {
      margin-bottom: 1%;
      font-size: 32rpx;
      color: #374151;
      margin-bottom: 2%;
      font-weight: 700;
    }

    .identity-radio {
      display: flex;
      justify-content: center;
    }
  }

  .register {
    width: 73%;
    border-radius: 20rpx;
    color: white;
    background: #6a5acd;
  }
}

.bottom {
  display: flex;
  color: #6b7280;
  justify-content: center;
  font-size: 24rpx;
  margin-top: -20%;
}

.button-hover {
  background: #4e429e !important;
}
</style>