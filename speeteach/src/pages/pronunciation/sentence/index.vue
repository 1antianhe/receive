<template>
    <view class="container">
        <!-- 评分区域 -->
        <view class="score-container">
            <view class="score-card">
                <text class="score-title">流利分</text>
                <text class="score-value">{{ fluencyScore }}</text>
            </view>
            <view class="score-card">
                <text class="score-title">标准分</text>
                <text class="score-value">{{ standardScore }}</text>
            </view>
            <view class="score-card">
                <text class="score-title">总分</text>
                <text class="score-value">{{ totalScore }}</text>
            </view>
        </view>

        <!-- 句子展示 -->
        <view class="sentence-box">
            <text v-for="(item, index) in words" :key="index"
                :class="[{ 'highlight': item.index >= 0 && wordScores[item.index] < 80 }, 'word-item']">
                {{ item.text }}
            </text>
        </view>

        <!-- 控制按钮 -->
        <view class="control-buttons">
            <button class="icon-btn" @tap="playStandard">
                <uni-icons type="headphones" size="32" color="#007AFF" />
                <text class="btn-text">标准发音</text>
            </button>
            <button class="icon-btn" @tap="toggleRecording" :class="{ 'recording': isRecording }">
                <uni-icons type="mic" size="32" :color="isRecording ? '#fff' : '#007AFF'" />
                <text class="btn-text">{{ isRecording ? '停止录音' : '开始录音' }}</text>
            </button>
            <button class="icon-btn" @tap="playRecording">
                <uni-icons type="sound" size="32" color="#007AFF" />
                <text class="btn-text">自己</text>
            </button>
        </view>

        <!-- 提交按钮 -->
        <button class="submit-btn" @tap="submitRecording">提交评测</button>
    </view>
</template>

<script lang="ts">
import { reqRandomSentece, reqSentenceDetect } from '@/api/pronuciation';
import useVoiceStore from '@/stores/modules/voice';
import useUserStore from '@/stores/modules/user';
import { reqTextVoice } from '@/api/textVoice';
import type { TextVoiceForm } from '@/api/textVoice/type';

const recorderManager = uni.getRecorderManager();
const innerAudioContext = uni.createInnerAudioContext();
const voiceStore = useVoiceStore()
const userStore = useUserStore()
const successAudioPath = '/static/pronunciation/success.mp3' as string
const errorAudioPath = '/static/pronunciation/error.mp3' as string

export default {
    data() {
        return {
            isRecording: false as boolean,
            audioPath: null as string | null,
            standardAudio: null as string | null,
            fluencyScore: "?" as number | string,
            standardScore: "?" as number | string,
            totalScore: "?" as number | string,
            sentenceText: '' as string,
            isRejected: null as boolean | null,
            except_info: 0 as number,
            wordScores: [] as number[],
            showNextButton: false as boolean, // 提交后显示下一句按钮
            autoNextTimer: null as any  // 自动切换倒计时
        }
    },
    computed: {
        words() {
            const segments = this.sentenceText
                .split(/(\w+[\'-]?\w*)|([,.;:!?])/g)
                .filter(item => item && item !== ' ');

            type wordRes = {
                text: string,
                index: number
            }
            let wordIndex = 0;
            const result: wordRes[] = [];

            segments.forEach(segment => {
                const isWord = /[a-zA-Z]/.test(segment);

                result.push({
                    text: segment,
                    index: isWord ? wordIndex++ : -1
                });
            });
            return result;
        }
    },
    onLoad() {
        this.initData();
        //this.getStandarVoice(); 
        //this.sentenceText = "Sometimes I just want to escape from everything."
        recorderManager.onStop((res) => {
            if (res.tempFilePath) {
                this.audioPath = res.tempFilePath;
                wx.showToast({ title: '录音成功' });
            }
        });

        recorderManager.onError((err) => {
            wx.showToast({ title: `录音失败: ${err.errMsg}` });
            this.isRecording = false;
        });
    },
    methods: {
        async initData() {
            const sentenceRes = await reqRandomSentece();
            console.log("句子返回数据\n" + sentenceRes);
            this.sentenceText = sentenceRes.data as string;
        },
        toggleRecording() {
            if (this.isRecording) {
                this.stopRecording();
            } else {
                this.audioPath = null;
                this.standardScore = '?';
                this.totalScore = '?';
                this.fluencyScore = '?';
                this.wordScores = [];
                this.startRecording();
            }
            this.isRecording = !this.isRecording;
        },
        clearPreviousData() {
            this.audioPath = null;
            this.isRecording = false;
            this.standardAudio = null;
            this.standardScore = '?';
            this.totalScore = '?';
            this.fluencyScore = '?';
            this.isRejected = null;
            this.except_info = 0,
            this.wordScores = [];
            this.showNextButton = false; // 提交后显示下一句按钮
            this.autoNextTimer = null  // 自动切换倒计时
        },
        startRecording() {
            recorderManager.start({
                format: 'acc',
                duration: 60000
            });
        },
        stopRecording() {
            recorderManager.stop();
        },
        async playStandard() {
            if (this.standardAudio == null) {
                await this.getStandarVoice()
            }
            this.playAudio(this.standardAudio as string);
            return;
        },
        async getStandarVoice() {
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
                    text: this.sentenceText,
                }
                const base64 = await reqTextVoice(0,data);
                this.standardAudio = base64;
            }
        },
        playRecording() {
            if (!this.audioPath) {
                uni.showToast({
                    title: '您还没有录音',
                });
            } else {
                this.playAudio(this.audioPath);
            }
        },
        playAudio(path: string) {
            if (innerAudioContext.src === path) {
                innerAudioContext.seek(0);
            } else {
                innerAudioContext.stop();
                innerAudioContext.src = path;
            }
            innerAudioContext.play();
        },
        cancelAutoNext() {
            clearTimeout(this.autoNextTimer);
        },
        autoNext() {
            this.resetPage(); // 调用重置页面的方法
        },

        resetPage() {
            // 重置页面状态
            this.clearPreviousData();
            this.initData();
            //this.getStandarVoice();
        },
        async submitRecording() {
            const res = await reqSentenceDetect(this.audioPath!, this.sentenceText) as any;
            console.log(res);
            if (res.code === 200) {
                const result = res.data.xml_result.read_sentence.rec_paper.read_chapter;
                this.fluencyScore = Math.round(result.fluency_score);
                this.standardScore = Math.round(result.accuracy_score);
                this.totalScore = Math.round(result.total_score);
                this.isRejected = result.is_rejected;
                this.except_info = result.except_info;

                const tempArray = result.sentence.word;
                let flag = true;
                for (let i = 0; i < tempArray.length; i++) {
                    if (tempArray[i].index != null) {
                        this.wordScores.push(tempArray[i].total_score);
                        //第一个是判断单词分数，第二个是判断有没有缺读或者多读
                        if (tempArray[i].total_score < 80 || tempArray[i].dp_message != 0) {
                            flag = false;
                        }
                    }
                }
                if (flag && !this.isRejected && this.except_info == 0) {
                    this.playAudio(successAudioPath);
                    uni.showToast({
                        title: '5s后继续练习',
                        icon: 'none'
                    });
                    this.autoNextTimer = setTimeout(() => this.autoNext(), 5000); // 5秒后自动切换
                }
                else {
                    this.playAudio(errorAudioPath);
                }

            }
        }
    }
}
</script>

<style>
.container {
    padding: 20px;
    background: #f0f8ff;
    min-height: 100vh;
}

.score-container {
    display: flex;
    justify-content: space-between;
    margin-bottom: 30px;
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.score-card {
    flex: 1;
    text-align: center;
    position: relative;
}

.score-card:not(:last-child)::after {
    content: '';
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    height: 40px;
    width: 1px;
    background: #eee;
}

.score-title {
    display: block;
    color: #666;
    font-size: 14px;
    margin-bottom: 8px;
}

.score-value {
    font-size: 24px;
    font-weight: bold;
    color: #333;
}

/* 句子展示 */
.word-item {
    font-size: 20px;
    font-weight: 500;
    color: #333;
    padding: 0 1px;
    /* 减少左右内边距 */
    border-radius: 2px;
    margin-right: 3px;
    position: relative;
    left: 0.5px;
    /* 向右微量偏移 */
}

.word-item:last-child {
    margin-right: 0;
    /* 最后一个单词取消外边距 */
}

.sentence-box {
    background: #fff;
    padding: 25px;
    border-radius: 12px;
    margin: 20px 0;
    min-height: 120px;
    display: flex;
    justify-content: center;
    padding: 25px 15px;
    letter-spacing: -0.03em;
    /* 抵消边缘字母间隙 */
    flex-wrap: wrap;
    align-items: center;
    gap: 0;
    /* 清除gap间隔 */
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

/* 控制按钮 */
.control-buttons {
    display: flex;
    justify-content: space-between;
    margin: 40px 0;
    gap: 15px;
}

.icon-btn {
    flex: 1;
    background: #fff;
    border-radius: 12px;
    padding: 15px 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.btn-text {
    font-size: 12px;
    color: #666;
    margin-top: 8px;
}

.recording {
    background: #FF4444 !important;
}

.submit-btn {
    background: #FFA500;
    color: white;
    border-radius: 25px;
    padding: 12px 0;
    font-size: 16px;
    box-shadow: 0 4px 6px rgba(255, 165, 0, 0.2);
}

.highlight {
    position: relative;
    animation: enhanced-pulse 1.2s ease-in-out infinite;
    transform-origin: center;
    will-change: transform, filter;
}

@keyframes enhanced-pulse {
    0% {
        transform: scale(1) translateZ(0);
        text-shadow: none;
    }

    50% {
        transform: scale(1.02) translateZ(20px);
        color: #ff2222;
        text-shadow: 0 0 12px rgba(255, 34, 34, 0.3),
            0 2px 4px rgba(0, 0, 0, 0.1);
    }

    100% {
        transform: scale(1) translateZ(0);
        text-shadow: none;
    }
}

/* 移动端触控反馈 */
.highlight:active {
    animation: none;
    transform: scale(0.95);
}

/*方案二 简朴效果 未使用*/
.sample_highlight {
    color: #ff4444;
    /* 错误色号使用品牌色盘 */
    font-weight: 600;
    text-decoration: underline dotted;
    /* 辅助色盲用户识别 */
    text-underline-offset: 3px;
}

.icon-btn {
    transition: all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

.icon-btn:active {
    transform: scale(0.92);
    background: rgba(0, 122, 255, 0.1) !important;
}
</style>