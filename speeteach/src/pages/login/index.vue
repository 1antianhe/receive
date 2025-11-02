<template>
  <view style="background: #ffffff; min-height: 100vh">
    <view :style="{ paddingTop: (safeAreaInsets!.top + 0) + 'rpx' }"></view>
    <view class="logo">
      <image src="/src/static/other/logo.png" mode="aspectFit" style="width: 15%;" />
    </view>
    <view class="main">
      <view class="input" style="margin-top: -15%;">
        <view class="hint">账号</view>
        <input type="text" placeholder="请输入用户名" v-model="username"></input>
      </view>
      <view class="input">
        <view class="hint">密码</view>
        <input type="text" placeholder="请输入密码" password v-model="password"></input>
      </view>
      <button class="login" hover-class="button-hover" @tap="login">登录</button>
      <view class="operate">
        <view>忘记密码</view>
        <view @tap="toRegister">点击注册</view>
      </view>
    </view>
  </view>
  <view class="bottom">
    登陆即表示同意<view style="color: #6a5acd;">《隐私政策》</view>和<view style="color: #6a5acd;">《用户协议》</view>
  </view>
</template>

<script lang="ts" setup>
import useUserStore from '@/stores/modules/user';
import safeAreaInsets from '@/utils/safearea';
import { ref } from 'vue';
import type { LoginForm } from '@/api/user/type';
import { onShow } from '@dcloudio/uni-app';
const userStore = useUserStore()
onShow(() => {
  if (userStore.registerForm.username != '' && userStore.registerForm.password != null) {
    username.value = userStore.registerForm.username
    password.value = userStore.registerForm.password
    userStore.registerForm.username = ''
    userStore.registerForm.password = ''
    userStore.registerForm.identity = 1
  }
})
let username = ref<string>('')
let password = ref<string>('')
const login = async () => {
  if (username.value === '' || password.value === '') {
    uni.showToast({
      icon: 'none',
      title: "用户名或密码不能为空"
    })
  } else {
    const loginForm: LoginForm = {
      username: username.value,
      password: password.value,
      identity: -1
    }
    try {
      await userStore.login(loginForm)
      uni.switchTab({ url: '/pages/tabbar/index/index' })
    } catch (error) {
      uni.showToast({
        icon: 'none',
        title: (error as Error).message
      })
    }
  }
}
const toRegister = () => {
  uni.navigateTo({ url: '/pages/register/index' })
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
    width: 67%;
    background: #f9fafb;
    padding-top: 2%;
    padding-bottom: 2%;
    padding-left: 3%;
    padding-right: 3%;
    border-radius: 30rpx;
    border: 1px solid #e5e7eb;
    margin-bottom: 5%;

    .hint {
      margin-bottom: 1%;
      font-size: 30rpx;
      color: #6b7280;
    }
  }

  .operate {
    margin-top: 4%;
    display: flex;
    width: 73%;
    justify-content: space-between;
    color: #6a5acd;
    font-size: 27rpx;
  }

  .login {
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