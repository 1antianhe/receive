<template>
  <view class="container">
    <view class="user-section" @click="changeInfo()">
      <image class="avatar" :src="imgUrl" mode="aspectFill" />
      <text class="username">{{ userStore.userInfo?.name }}</text>
    </view>
    <view class="function-list">
      <view v-for="(item, index) in functions" :key="index" class="list-item"
        @click="triggerFunction(item.functionName)">
        <view class="item-left">
          <uni-icons :type="item.icon" size="24" color="#666" />
          <text class="item-text">{{ item.title }}</text>
        </view>
        <uni-icons type="right" size="18" color="#999" />
      </view>
    </view>
  </view>
  <wd-popup v-model="setVoiceVisible" custom-style="border-radius: 20rpx;width: 50%;padding:2%" position="right">
    <view style="margin-top: 40%;font-weight: 600;">默认声音</view>
    <wd-picker :columns="voiceStore.sampleLibrary.map(s => s.name)" v-model="selectSampleName" placeholder="请选择声音"
      custom-style=" text-align: right;margin-right:15%" @confirm="handleConfirm"></wd-picker>
    <view class="advancedSetting">
      <view style="font-weight: 600;">高级设置</view>
      <wd-switch v-model="userStore.advancedSetting" :active-value="true" :inactive-value="false" active-color="#6a5acd"
        size="45rpx" />
    </view>
    <view v-if="userStore.advancedSetting" style="padding: 2%;">
      <view style="font-weight: 600;font-size: 30rpx;margin-top: 10%;">语气</view>
      <wd-picker :columns="toneList" v-model="userStore.voice.tone" placeholder="请选择语气"
        custom-style=" text-align: right;margin-right:15%"></wd-picker>
      <view style="font-weight: 600;font-size: 30rpx;margin-top: 6%;">方言</view>
      <wd-picker :columns="dialectList" v-model="userStore.voice.dialect" placeholder="请选择方言"
        custom-style=" text-align: right;margin-right:15%"></wd-picker>
      <view style="font-weight: 600;font-size: 30rpx;margin-top: 6%;">语速</view>
      <slider :value="parseInt(userStore.voice.speed)" activeColor="#6a5acd" backgroundColor="#e5e5e5"
        block-color="#ffffff" :block-size="20" :min="0.8" :max="1.2" :step="0.01" :show-value="true"
        @changing="sliderMove" />
      <view style="font-weight: 600;font-size: 30rpx;margin-top: 6%;">自定义</view>
      <textarea v-model="userStore.voice.customize" :show-confirm-bar="false"
        placeholder="请注意：当此自定义设置不为空时默认使用自定义设置，上述语气和方言设置会失效。您可以使用自定义设置，例如：使用天津话，语气要轻缓。" class="textarea-class"
        :maxlength="-1"></textarea>
    </view>
  </wd-popup>

</template>
<script lang="ts" setup>
import { ref } from 'vue';
import useUserStore from '@/stores/modules/user';
import useVoiceStore from '@/stores/modules/voice';
import { onLoad } from '@dcloudio/uni-app';
onLoad(() => {
  if (userStore.userInfo != null && userStore.userInfo.voice_sample_id != undefined
    && userStore.userInfo.voice_sample_id != null && userStore.userInfo.voice_sample_id != '') {
    selectSampleName.value = voiceStore.sampleLibrary.find(s => s.audioId === userStore.userInfo!.voice_sample_id)!.name
  }
  if (userStore.userInfo?.identity === 1) {
    if (userStore.userInfo?.gender === 0) {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-0ccf90cb-10fd-4964-91af-f55c624bedbc.png";
    }
    else {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-6440922a-e698-456e-9bb8-dd15d4a7932c.png";
    }
  }
  else {
    if (userStore.userInfo?.gender === 0) {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-612a2fd7-c798-44ef-b117-9049a5fa9ff5.png";
    }
    else {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-a5bd7f52-182c-4149-92b1-11f9b81b03b4.png";
    }
  }
})
const imgUrl = ref("");
const userStore = useUserStore()
const voiceStore = useVoiceStore()
let setVoiceVisible = ref<boolean>(false)
const setVoice = () => {
  setVoiceVisible.value = true;
}
let selectSampleName = ref<string>('')
const toneList = ['开心', '悲伤', '疑惑']
const dialectList = ['四川话', '郑州话', '武汉话', '天津话', '粤语']
const sliderMove = (event: any) => {
  userStore.voice.speed = (event.detail.value as number).toString()
}
const handleConfirm = (event: any) => {
  let name = event.value;
  userStore.userInfo!.voice_sample_id = voiceStore.sampleLibrary.find(s => s.name === name)!.audioId
  userStore.changeInfo(userStore.userInfo!)
}
const functions = ref([
  { title: '待办', icon: 'list', functionName: 'default' },
  { title: '课程', icon: 'calendar', functionName: 'default' },
  { title: '笔记本', icon: 'compose', functionName: 'default' },
  { title: '云盘', icon: 'cloud-upload', functionName: 'default' },
  { title: '班级', icon: 'staff-filled', functionName: 'class' },
  { title: '声音设置', icon: 'gear', functionName: 'setVoice' }
]);
const triggerFunction = (functionName: string) => {
  if (functionName === 'class') {
    uni.navigateTo({
      url: '/pages/tabbar/my/myClass/index'
    })
  }
  else if (functionName === 'setVoice') {
    setVoice();
  }
  else if (functionName === 'default') {
    uni.showToast({
      title: '暂未开放',
      icon: 'none',
      mask: true
    })
  }
};
const changeInfo = () => {
  uni.navigateTo({
    url: '/pages/tabbar/my/changeInfo/index'
  })
}
</script>

<style lang="scss" scoped>
.advancedSetting {
  display: flex;
  align-items: center;
  gap: 10%;
  margin-top: 5%;
}

.textarea-class {
  width: 100%;
  padding: 2%;
}

.container {
  padding: 20rpx 30rpx;
  background-color: #f5f5f5;
  min-height: 80vh;
  margin-top: 80rpx;
}

.user-section {
  display: flex;
  align-items: center;
  padding: 40rpx 20rpx;
  background-color: #fff;
  border-radius: 16rpx;
  margin-bottom: 30rpx;

  .avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background-color: #eee;
    margin-right: 30rpx;
  }

  .username {
    font-size: 36rpx;
    font-weight: 500;
    color: #333;
  }
}

.function-list {
  background-color: #fff;
  border-radius: 16rpx;
  margin-bottom: 30rpx;

  .list-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #eee;

    &:last-child {
      border-bottom: none;
    }

    .item-left {
      display: flex;
      align-items: center;

      .item-text {
        font-size: 32rpx;
        color: #333;
        margin-left: 30rpx;
      }
    }
  }
}

.bottom-section {
  background-color: #fff;
  border-radius: 16rpx;

  .links {
    padding: 30rpx;
    border-top: 1rpx solid #eee;

    .link-text {
      display: block;
      font-size: 26rpx;
      color: #999;
      line-height: 1.8;
    }
  }
}
</style>