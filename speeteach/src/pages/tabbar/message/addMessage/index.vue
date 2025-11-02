<template>
  <view style="height: 10rpx;"></view>
  <view class="main">
    <view class="header">
      <view class="left">
        <input placeholder="标题" style="height: 50rpx; font-size: 40rpx;font-weight: 550;"
          placeholder-style="font-size:40rpx;color:#c1bdbd" v-model="messageStore.message.title" />
        <view class="hint">
          <view>{{ formatDate(null, "M月d日 HH:mm", true) }}</view>
          <view class="shu">|</view>
          <view> {{ messageStore.message.content.length }}字</view>
        </view>
      </view>
      <view class="right">
        <view>
          <wd-picker :columns="classStore.classList.map(c => c.className)" v-model="messageStore.message.classId"
            placeholder="请选择班级"></wd-picker>
        </view>
        <view>
          <wd-radio-group v-model="messageStore.message.messageType" shape="button" @change="changeMessageType">
            <wd-radio :value="0">文本</wd-radio>
            <wd-radio :value="1">文件</wd-radio>
          </wd-radio-group>
        </view>
        <wd-button custom-style="width:40%;margin-top:10%" @tap="sendMessage">发送</wd-button>
      </view>
    </view>
    <view style="min-height: 940rpx;background: white" v-if="messageStore.message.messageType === 0">
      <textarea placeholder="开始书写" style="margin-top: 20rpx;font-size: 30rpx;width: 100%"
        placeholder-style="font-size:30rpx" v-model="messageStore.message.content" :maxlength="-1"
        :adjust-position="true" :auto-height="true"></textarea>
    </view>
    <view v-if="messageStore.message.messageType === 1">
      <view @tap="selectMessageFile" v-if="getNull()" style="margin-top:2%">选择文件</view>
      <view v-else style="margin-top:2%">{{ file.name }}</view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import formatDate from '@/utils/timeFormat';
import useMessageStore from '@/stores/modules/message';
import useClassStore from '@/stores/modules/class';
import { ref } from 'vue';
import { reqUploadFile } from '@/api/sampleLibrary';
const messageStore = useMessageStore()
const classStore = useClassStore()
let file = ref<any>(null)
//发送消息
const sendMessage = async () => {
  console.log(messageStore.message.messageType, [0, 1].includes(messageStore.message.messageType))
  if (!messageStore.message.classId || messageStore.message.classId === '') {
    uni.showToast({
      icon: 'none',
      title: '请选择班级'
    })
  } else if (messageStore.message.messageType === undefined
    || messageStore.message.messageType === null
    || ![0, 1].includes(messageStore.message.messageType)) {
    uni.showToast({
      icon: 'none',
      title: '请选择文本或文件'
    })
  }
  else if(messageStore.message.messageType===1 && file.value===null){
    uni.showToast({
      icon: 'none',
      title: '未选择文件'
    })
  } else {
      if (messageStore.message.messageType === 0) {
        await messageStore.sendMessage()
        uni.switchTab({ url: '/pages/tabbar/message/index' })
      }
      else {
        const result = await reqUploadFile(file.value.path)
        messageStore.message.content = result.data
        messageStore.message.title = file.value.name
        await messageStore.sendMessage()
        uni.switchTab({ url: '/pages/tabbar/message/index' })
      }
  }
}
//改变消息类型
const changeMessageType = (e: any) => {
  messageStore.message.messageType = e.value
}
//选择文件
const getNull = () => {
  if (file.value === null) return true
  return false
}
const selectMessageFile = () => {
  uni.chooseMessageFile({
    type: 'file',
    count: 1,
    success: async (res) => {
      file.value = res.tempFiles[0]
    },
  })
}
</script>

<style lang="scss" scoped>
.delete-note {
  position: fixed;
  top: 7rpx;
  left: 550rpx;
}

.add-note {
  margin-left: 670rpx;
}

.main {
  height: 100vh;
  background: #ffffff;
  padding: 25rpx;

  .header {
    display: flex;

    .left {
      width: 60%;

      .hint {
        height: 70rpx;
        display: flex;
        align-items: center;
        font-size: 25rpx;
        color: #6c6c6c;

        .shu {
          margin-left: 20rpx;
          margin-right: 20rpx;
          font-size: 20rpx;
          color: #b9b9b9;
        }
      }
    }

    .right {
      display: flex;
      flex-direction: column;
    }
  }


}
</style>