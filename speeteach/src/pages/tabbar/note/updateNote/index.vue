<template>
  <view style="background: #ffffff;min-height: 100vh;">
    <view :style="{ paddingTop: (safeAreaInsets!.top + 50) + 'rpx' }"></view>
    <view class="main">
      <view class="operate">
        <uni-icons type="arrow-left" size="30" @tap="backNote"></uni-icons>
        <view class="delete-save">
          <uni-icons type="trash-filled" size="28" @tap="deleteNote" v-if="!noteStore.note.addOrUpdate"></uni-icons>
          <uni-icons type="checkmarkempty" size="28" @tap="addOrUpdate"></uni-icons>
        </view>
      </view>
      <view class="header">
        <textarea placeholder="标题" class="title" placeholder-style="font-size:40rpx;color:#c1bdbd"
          v-model="noteStore.note.title" :auto-height="true" :adjust-position="true"
          :show-confirm-bar="false"></textarea>
        <view class="picker">
          <wd-picker :columns="noteStore.categoryList.map(c => c.name)" v-model="noteStore.note.categoryId"
            placeholder="请选择分类" custom-style=" text-align: right"></wd-picker>
        </view>
      </view>
      <view class="hint">
        <view>{{ formatDate(null, "M月d日 HH:mm", true) }}</view>
        <view class="shu">|</view>
        <view> {{ noteStore.note.content.length }}字</view>
      </view>
      <textarea placeholder="开始书写" class="textarea" placeholder-style="font-size:30rpx" v-model="noteStore.note.content"
        :maxlength="-1" :adjust-position="true" :auto-height="true" :show-confirm-bar="false"></textarea>
    </view>

    <view class="float-button-container">
      <view class="sub-buttons" :style="{
        opacity: showSubButtons ? 1 : 0,
        transform: showSubButtons ? 'translateY(0)' : 'translateY(100%)',
        pointerEvents: showSubButtons ? 'auto' : 'none'
      }">
        <view class="sub-btn animate__animated" :class="showSubButtons ? 'animate__fadeInUp' : 'animate__fadeOutDown'"
          @tap="playAudio()">
          <uni-icons type="sound-filled" size="28" color="#fff"></uni-icons>
        </view>
        <view class="sub-btn animate__animated" :class="showSubButtons ? 'animate__fadeInUp' : 'animate__fadeOutDown'"
          @tap="handleSubButton('remind')">
          <uni-icons size="28" color="#fff"><text style="font-size: 22px;">AI</text></uni-icons>
        </view>
      </view>
      <view class="main-btn animate__animated" @tap="toggleSubButtons"
        :class="showSubButtons ? 'animate__rotateIn' : 'animate__heartBeat'">
        <uni-icons :type="showSubButtons ? 'close' : 'plus'" size="40" color="#fff"></uni-icons>
      </view>
    </view>
  </view>

</template>

<script lang="ts" setup>
import useNoteStore from '@/stores/modules/note';
import useUserStore from '@/stores/modules/user';
import useVoiceStore from '@/stores/modules/voice';
import formatDate from '@/utils/timeFormat';
import type { NoteForm } from '@/api/note/type';
import type { TextVoiceForm } from '@/api/textVoice/type';
import safeAreaInsets from '@/utils/safearea';
import { reqTextVoice } from '@/api/textVoice';
const noteStore = useNoteStore()
const voiceStore = useVoiceStore()
const userStore = useUserStore()
import { ref } from 'vue';


const showSubButtons = ref(false);
const innerAudioContext = uni.createInnerAudioContext();
let audio = null as String | null;

const toggleSubButtons = () => {
  showSubButtons.value = !showSubButtons.value;
};

const getStandarVoice = async () => {
  const voice_sample_id = userStore.userInfo?.voice_sample_id
  if (voice_sample_id === undefined || voice_sample_id == null || voice_sample_id === '') {
    uni.showToast({
      icon: 'none',
      title: '请先设置默认声音',
      duration: 2000,
      success: () => {
        uni.reLaunch({
          url: '/pages/tabbar/index/index',
        })
      }
    })

  } else {
    const voice = voiceStore.sampleLibrary.find(s => s.audioId === voice_sample_id)
    const data: TextVoiceForm = {
      reference_audio_url: voice!.fileUrl,
      reference_text: voice!.referenceText,
      text: noteStore.note.content,
    }
    const base64 = await reqTextVoice(0, data);
    audio = base64;
  }
}
const playAudio = async () => {
  if (audio == null) {
    await getStandarVoice();
  }
  play(audio as string);
}
const play = (path: string) => {
  if (innerAudioContext.src === path) {
    innerAudioContext.seek(0);
  } else {
    innerAudioContext.stop();
    innerAudioContext.src = path;
  }
  innerAudioContext.play();
}

const handleSubButton = (type: string) => {
  console.log('点击功能:', type);
  // 这里添加具体业务逻辑
  toggleSubButtons(); // 操作后自动关闭菜单
};
const backNote = () => {
  uni.switchTab({ url: '/pages/tabbar/note/index' })
}
const deleteNote = async () => {
  await noteStore.deleteNote()
  uni.switchTab({ url: '/pages/tabbar/note/index' })
}
const addOrUpdate = () => {
  if (noteStore.note.addOrUpdate) addNote()
  else updateNote()
}
const addNote = async () => {
  await noteStore.addNote()
  uni.switchTab({ url: '/pages/tabbar/note/index' })
}
const updateNote = async () => {
  const note: NoteForm = {
    noteId: noteStore.note.noteId,
    content: noteStore.note.content,
    categoryId: noteStore.note.categoryId,
    title: noteStore.note.title
  }
  await noteStore.updateNote()
  uni.switchTab({ url: '/pages/tabbar/note/index' })
}
</script>

<style lang="scss" scoped>
.main {
  padding: 6%;

  .operate {
    margin-top: 2%;
    margin-bottom: 4%;
    display: flex;
    justify-content: space-between;

    .delete-save {
      display: flex;
      justify-content: space-between;
      width: 20%;
    }
  }

  .header {
    display: flex;
    align-items: center;

    .title {
      font-size: 45rpx;
      font-weight: 700;
    }

    .picker {
      width: 60%;
    }
  }

  .hint {
    margin-top: 2%;
    display: flex;
    align-items: center;
    font-size: 25rpx;
    color: #6c6c6c;

    .shu {
      margin-left: 3%;
      margin-right: 3%;
      font-size: 20rpx;
      color: #b9b9b9;
    }
  }

  .textarea {
    margin-top: 10%;
    font-size: 30rpx;
    width: 100%
  }
}

.float-button-container {
  position: fixed;
  right: 40rpx;
  bottom: 100rpx;
  z-index: 1000;
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 40rpx;

  .main-btn {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, #2A7FFF, #004EFF);
    box-shadow: 0 8rpx 20rpx rgba(42, 127, 255, 0.3);
    display: flex;
    justify-content: center;
    align-items: center;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;

    // 微光效果
    &::after {
      content: '';
      position: absolute;
      top: -2px;
      left: -2px;
      right: -2px;
      bottom: -2px;
      background: linear-gradient(45deg, rgba(255, 255, 255, 0.2), transparent);
      border-radius: 50%;
      opacity: 0.6;
    }

    &:active {
      transform: scale(0.9);
      box-shadow: 0 4rpx 12rpx rgba(42, 127, 255, 0.5);
    }
  }

  .sub-buttons {
    display: flex;
    flex-direction: column;
    gap: 40rpx;

    .sub-btn {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: linear-gradient(45deg, #00C6FF, #2A7FFF);
      box-shadow: 0 4rpx 12rpx rgba(0, 198, 255, 0.3);
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      transition: all 0.3s ease;

      .tooltip {
        position: absolute;
        right: 100rpx;
        background: rgba(0, 55, 122, 0.9);
        color: white;
        padding: 8rpx 20rpx;
        border-radius: 8rpx;
        font-size: 24rpx;
        white-space: nowrap;
        opacity: 0;
        transition: opacity 0.2s;
        pointer-events: none;
      }

      &:hover {
        transform: translateY(-6rpx);
        box-shadow: 0 6rpx 16rpx rgba(0, 198, 255, 0.4);
      }

      &:active {
        transform: scale(0.95);

        .tooltip {
          opacity: 1;
        }
      }
    }
  }

  // 脉冲动画
  @keyframes pulse-blue {
    0% {
      box-shadow: 0 0 0 0 rgba(42, 127, 255, 0.4);
    }

    70% {
      box-shadow: 0 0 0 20rpx rgba(42, 127, 255, 0);
    }

    100% {
      box-shadow: 0 0 0 0 rgba(42, 127, 255, 0);
    }
  }

  .animate__pulse {
    animation: pulse-blue 2s infinite;
  }
}
</style>