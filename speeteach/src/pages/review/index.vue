<template>
    <view style="background: #ffffff;min-height: 100vh;">
        <view :style="{ paddingTop: (safeAreaInsets!.top + 0) + 'rpx' }"></view>
        <view class="main">
            <view class="header">
                <view placeholder="标题" class="title" placeholder-style="font-size:40rpx;color:#c1bdbd"
                    :auto-height="true" :adjust-position="true" :show-confirm-bar="false">{{ noteStore.note.title }}
                </view>
                <!--   <view class="picker">
                    <wd-picker :columns="noteStore.categoryList.map(c => c.name)" v-model="noteStore.note.categoryId"
                        placeholder="请选择分类" disabled custom-style=" text-align: right"></wd-picker>
                </view> -->
            </view>
            <view class="hint">
                <view>{{ formatDate(null, "M月d日 HH:mm", true) }}</view>
                <view class="shu">|</view>
                <view> {{ noteStore.note.content.length }}字</view>
            </view>
            <!-- <textarea placeholder="开始书写" class="textarea" placeholder-style="font-size:30rpx" v-model="noteStore.note.content"
          :maxlength="-1" :adjust-position="true" :auto-height="true" :show-confirm-bar="false"></textarea>
           -->
            <view class="content">
                {{ noteStore.note.content }}
            </view>
        </view>

        <view class="float-button-container">
            <view class="sub-buttons" :style="{
                opacity: showSubButtons ? 1 : 0,
                transform: showSubButtons ? 'translateY(0)' : 'translateY(100%)',
                pointerEvents: showSubButtons ? 'auto' : 'none'
            }">
                <view class="sub-btn animate__animated"
                    :class="showSubButtons ? 'animate__fadeInUp' : 'animate__fadeOutDown'" @tap="playAudio()">
                    <uni-icons type="sound-filled" size="28" color="#fff"></uni-icons>
                </view>
                <view class="sub-btn animate__animated"
                    :class="showSubButtons ? 'animate__fadeInUp' : 'animate__fadeOutDown'" @tap="getNext()">
                    <uni-icons size="28" color="#fff"><text style="font-size: 22px;">过</text></uni-icons>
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
import type { TextVoiceForm } from '@/api/textVoice/type';
import safeAreaInsets from '@/utils/safearea';
import { reqTextVoice } from '@/api/textVoice';
import { reqGetReview, reqReview } from '@/api/note/index'
import { reqAddRecord } from '@/api/learnRecord';
const noteStore = useNoteStore()
const voiceStore = useVoiceStore()
const userStore = useUserStore()
import { ref } from 'vue';
import type { Note } from '@/api/note/type';
import { onLoad, onUnload } from '@dcloudio/uni-app';


const showSubButtons = ref(false);
const innerAudioContext = uni.createInnerAudioContext();
let audio = null as String | null;

let reviewList: Note[];
let index = 0;
let toastShown = false;
const toggleSubButtons = () => {
    showSubButtons.value = !showSubButtons.value;
};
onLoad(async () => {
    startTimer();
    let temp = await reqGetReview();
    reviewList = temp.data;
    if (reviewList == null || reviewList.length == 0) {
        uni.showToast({
            icon: 'none',
            title: '今日已完成',
            duration: 2000,
            success: () => {
                uni.reLaunch({
                    url: '/pages/tabbar/index/index',
                })
            }
        })
    }
    noteStore.note.noteId = reviewList[index].noteId
    noteStore.note.content = reviewList[index].content
    noteStore.note.title = reviewList[index].title
    /*  noteStore.note.categoryId = noteStore.categoryList.find(c => c.categoryId === reviewList[index].categoryId)?.name!
     if (noteStore.note.categoryId === undefined || noteStore.note.categoryId == null) noteStore.note.categoryId = '' */
    noteStore.note.addOrUpdate = false
})
onUnload(() => {
    stopTimer();
})
const getNext = async () => {
    reqReview(noteStore.note.noteId)
    index++;
    console.log(reviewList.length)
    if (index >= reviewList.length) {
        uni.showToast({
            icon: 'none',
            title: '今日已完成',
            duration: 50000,
            success: () => {
                uni.reLaunch({
                    url: '/pages/tabbar/index/index',
                })
            }
        })
    } else {
        noteStore.note.noteId = reviewList[index].noteId
        noteStore.note.content = reviewList[index].content
        noteStore.note.title = reviewList[index].title
        noteStore.note.addOrUpdate = false
    }
}
const getStandarVoice = async () => {
    const voice_sample_id = userStore.userInfo?.voice_sample_id
    if (voice_sample_id === undefined || voice_sample_id == null || voice_sample_id === '') {
        uni.showToast({
            icon: 'none',
            title: '今日任务已完成',
            duration: 5000,
            complete: () => {
                if (!toastShown) {
                    toastShown = true;
                    uni.reLaunch({
                        url: '/pages/tabbar/index/index'
                    });
                }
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
// 计时器状态
const timerId = ref<number | null>(null)
const elapsedTime = ref(0)
// 自定义终止逻辑（需自行实现）
const onStop = async() => {
  console.log('计时终止时执行的操作')
  console.log('累计时间:', elapsedTime.value)
  await reqAddRecord(elapsedTime.value / 1000)
}
// 启动计时（修复版）
const startTimer = () => {
  if (!timerId.value) {
    timerId.value = setInterval(() => {  // 移除 window. 前缀
      elapsedTime.value += 1000
    }, 1000)
  }
}

// 停止计时（同步移除 window. 前缀）
const stopTimer = () => {
  if (timerId.value) {
    clearInterval(timerId.value)  // 移除 window. 前缀
    timerId.value = null
    onStop()
  }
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

    .content {
        margin-top: 10%;
        font-size: 30rpx;
        color: #000000;
        line-height: 1.6;
        white-space: pre-wrap;
        user-select: none;
    }
}

.float-button-container {
    position: fixed;
    right: 40rpx;
    bottom: 160rpx;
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