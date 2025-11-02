<template>
  <view :style="{ paddingTop: (safeAreaInsets!.top + 100) + 'rpx' }" class="top">
    <text style="font-weight: 700; font-size: 40rpx;">样本库</text>
    <view class="upload" @tap="upload">
      <uni-icons type="plusempty" size="23" color="#3176ff"></uni-icons>
      <text>上传音频</text>
    </view>
  </view>
  <view class="length">全部文件（{{ voiceStore.sampleLibrary.length }}）</view>
  <view v-for="voice of voiceStore.sampleLibrary" :key="voice.audioId">
    <view class="main">
      <view class="voice">
        <image src="/static/other/stop.png" class="img" @tap="stop(voice)" v-if="voice.isPlaying" mode="aspectFit" />
        <image src="/static/other/play.png" class="img" @tap="play(voice)" v-else mode="aspectFit" />
        <view class="info">
          <text class="main-title" :style="{ color: voice.isPlaying ? '#1673ff' : '' }">{{ voice.name }}</text>
          <text class="sub-title" :style="{ color: voice.isPlaying ? '#1673ff' : '' }">{{
            getTime(voice.createdAt) }}</text>
        </view>
        <view class="operates">
          <view class="operate">
            <view class="icon">
              <uni-icons type="redo-filled" size="20" color="#959393"></uni-icons>
            </view>
            <text class="describe">分享</text>
          </view>
          <view class="operate">
            <view class="icon">
              <uni-icons type="pulldown" size="20" color="#959393"></uni-icons>
            </view>
            <text class="describe">导出</text>
          </view>
          <view class="operate">
            <view class="icon" @tap="more(voice)">
              <uni-icons type="more" size="20" color="#959393"></uni-icons>
            </view>
            <text class="describe">更多</text>
          </view>
        </view>
      </view>
    </view>
    <view class="actions">
      <view :style="{ color: voice.isPlaying ? '#1673ff' : '' }" class="action"> {{ voice.referenceText }}</view>
    </view>
  </view>
  <wd-popup v-model="addText" custom-style="border-radius: 20rpx;height: 48%;" position="top">
    <view class="custom-txt ">请输入与选择音频内容相同的文字</view>
    <textarea v-model="text" placeholder="在此输入..." class="custom-input" :show-confirm-bar="false"></textarea>
    <view class="two-button">
      <button @tap="confirm" class="confirm" hover-class="button-hover-confirm">确认</button>
      <button type="default" @tap="cancel" class="cancel">取消</button>
    </view>
  </wd-popup>
  <wd-popup v-model="moreVisible" custom-style="border-radius: 20rpx;height: 20%;" position="bottom">
    <view class="more-operates">
      <view class="more-operate">
        <view class="more-icon" style="background: #3176ff;">
          <uni-icons type="compose" size="23" color="#ffffff"> </uni-icons>
        </view>
        <text class="more-text">重命名</text>
      </view>
      <view class="more-operate" @tap="deleteSample">
        <view class="more-icon" style="background: #f33b3d;">
          <uni-icons type="trash-filled" size="23" color="#ffffff"> </uni-icons>
        </view>
        <text class="more-text">删除</text>
      </view>
    </view>
    <button class="more-cancel" @tap="moreVisible = false">取消</button>
  </wd-popup>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import safeAreaInsets from '@/utils/safearea';
import { onLoad } from '@dcloudio/uni-app';
import formatDate from '@/utils/timeFormat';
onLoad(() => {
  voiceStore.updateAudioList()
})
//要删除的audio
let willDeleteAudioId = ref<string>('')
//删除声音
const deleteSample = async () => {
  await voiceStore.deleteAudio(willDeleteAudioId.value)
  if (willDeleteAudioId.value === playingId.value) audioContext.stop()
  moreVisible.value = false
}
const more = (voice: SampleLibrary) => {
  willDeleteAudioId.value = voice.audioId
  moreVisible.value = true
}
//格式化时间
const getTime = (time: string) => {
  return formatDate(time, "yyyy-MM-dd HH:mm", false)
}
//输入文字
let text = ref<string>('')
//暂存选择的file文件
let file = ref<UniApp.ChooseFile | null>(null)
//获取音频仓库
import useVoiceStore from '@/stores/modules/voice';
import type { AudioForm, SampleLibrary } from '@/api/sampleLibrary/type';
import { reqUploadAudio, reqUploadFile } from '@/api/sampleLibrary';
const voiceStore = useVoiceStore()
//点击上传音频
const upload = () => {
  uni.chooseMessageFile({
    type: 'file',
    count: 1,
    success: async (res) => {
      file.value = res.tempFiles[0]
      //展示弹窗
      addText.value = true
    },
  })
}
//补充文字弹出层
let addText = ref<boolean>(false)
//确认上传
const confirm = async () => {
  addText.value = false
  const tempFile = file.value
  const result = await reqUploadFile(tempFile!.path)
  const data: AudioForm = {
    name: tempFile!.name,
    fileUrl: result.data,
    referenceText: text.value,
  }
  cancel()
  await reqUploadAudio(data)
  voiceStore.updateAudioList()
}
//取消上传
const cancel = () => {
  addText.value = false
  text.value = ''
  file.value = null
}
//分享
let shareVisible = ref<boolean>(false)
//更多
let moreVisible = ref<boolean>(false)
//正在播放的audioId
let playingId = ref<string>('');
//停止播放
const stop = (voice: SampleLibrary) => {
  audioContext.stop()
  playingId.value = ""
  voice.isPlaying = false
}
const audioContext = uni.createInnerAudioContext()
//开始播放
const play = async (voice: SampleLibrary) => {
  if (playingId.value != voice.audioId) {
    audioContext.stop()
    voiceStore.sampleLibrary.forEach((s: SampleLibrary) => {
      if (s.audioId === playingId.value) {
        s.isPlaying = false
      }
    })
    audioContext.src = voice.fileUrl
    audioContext.onEnded(()=>{
      voice.isPlaying = false
    })
    audioContext.play()
    audioContext.onError(() => {
      voice.isPlaying = false
    })
    playingId.value = voice.audioId
    voice.isPlaying = true
  } else {
    audioContext.play()
    playingId.value = voice.audioId
    voice.isPlaying = true
  }
}
</script>
<style lang='scss' scoped>
.more-cancel {
  height: 4.5vh;
  background: #f33b3d;
  font-size: 30rpx;
  width: 80%;
  color: white;
  margin-top: 5%;
}

.more-operates {
  display: flex;
  margin-top: 10%;

  .more-operate {
    width: 50%;
    height: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    .more-icon {
      display: flex;
      justify-content: center;
      align-items: center;
      aspect-ratio: 1 / 1;
      border-radius: 100%;
      width: 20%;
    }

    .more-text {
      font-size: 20rpx;
    }
  }
}

.custom-txt {
  margin-top: 15%;
  text-align: center;
}

.custom-input {
  margin-top: 3%;
  background: #f1f1f1;
  width: 74%;
  height: 23vh;
  margin-left: 10%;
  padding: 3%;
  border-radius: 20rpx;
}

.two-button {
  margin-top: 5%;
  display: flex;

  .confirm {
    background: #6a5acd;
    width: 30%;
    color: white;
  }

  .cancel {
    width: 30%;
  }
}

.button-hover-confirm {
  background: #4e429e !important;
}

.top {
  background: #ffffff;
  display: flex;
  height: 5vh;
  justify-content: space-between;
  padding-left: 5%;
  padding-right: 5%;

  .upload {
    margin-top: 2%;
    display: flex;
    color: #3176ff
  }
}

.length {
  padding: 4%;
  font-weight: 700;
}

.main {
  padding-left: 4%;
  padding-right: 4%;

  .voice {
    padding: 3%;
    display: flex;
    background: #ffffff;
    border-top-right-radius: 20rpx;
    border-top-left-radius: 20rpx;

    .img {
      width: 5vh;
      height: 5vh;
    }

    .info {
      display: flex;
      flex-direction: column;
      padding-left: 2%;
      width: 40%;

      .main-title {
        font-size: 29rpx;
        margin-bottom: 3%;
      }

      .sub-title {
        font-size: 23rpx;
        color: #959393;
      }
    }

    .operates {
      display: flex;
      align-items: center;
      width: 50%;
      gap: 20%;

      .operate {
        display: flex;
        flex-direction: column;

        .icon {
          display: flex;
          justify-content: center;
          align-items: center;
          aspect-ratio: 1 / 1;
          border: 1px solid #959393;
          border-radius: 100%;
        }

        .describe {
          font-size: 23rpx;
          color: #959393;
        }
      }

    }
  }
}

.actions {
  padding-left: 4%;
  padding-right: 4%;
  margin-bottom: 5%;

  .action {
    background: #ffffff;
    border-bottom-right-radius: 20rpx;
    border-bottom-left-radius: 20rpx;
    padding-left: 3%;
    padding-right: 3%;
    font-size: 27rpx;
    color: #626262;
    padding-bottom: 4%;
  }
}
</style>