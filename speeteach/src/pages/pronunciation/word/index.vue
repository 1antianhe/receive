<template>
    <view class="container">
        <!-- 评分区域 -->
        <view class="score-container">
            <view class="score-card">
                <text class="score-title">分数</text>
                <text class="score-value">{{ totalScore }}</text>
            </view>
        </view>

        <!-- 句子展示 -->
        <view class="sentence-box">
            <text :class="[{ 'highlight': wordSocre != null && wordSocre < 80 }, 'word-item']">
                {{ WordText }}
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
import { reqRandomWord, reqWordDetect } from '@/api/pronuciation';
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
            totalScore: "?" as number | string,
            WordText: '' as string,
            wordSocre: null as number | null,
            isRejected: null as boolean | null,
            except_info: 0 as number,
            autoNextTimer: null as any  // 自动切换倒计时
        }
    },
    computed: {
    },
    onLoad() {
        this.initData();
        //this.getStandarVoice(); 
        //this.WordText = "Hello"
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
            const wordRes = await reqRandomWord();
            console.log("句子返回数据\n" + wordRes);
            this.WordText = wordRes.data as string;
        },
        toggleRecording() {
            if (this.isRecording) {
                this.stopRecording();
            } else {
                this.audioPath = null;
                this.totalScore = '?';
                this.startRecording();
                this.wordSocre = null;
            }
            this.isRecording = !this.isRecording;
        },
        clearPreviousData() {
            this.audioPath = null;
            this.isRecording = false;
            this.standardAudio = null;
            this.totalScore = '?';
            this.isRejected = null;
            this.except_info = 0,
                this.wordSocre = null;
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
                    text: this.WordText,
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
            const res = await reqWordDetect(this.audioPath!, this.WordText) as any;
            console.log(res);
            if (res.code === 200) {
                const result = res.data.xml_result.read_word.rec_paper.read_word;
                this.totalScore = Math.round(result.total_score);
                this.isRejected = result.is_rejected;
                this.except_info = result.except_info;
                this.wordSocre = this.totalScore as number;
                if (this.wordSocre >= 80 && !this.isRejected && this.except_info == 0) {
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
.sentence-box {
    background: #fff;
    padding: 25px;
    border-radius: 12px;
    margin: 20px 0;
    min-height: 120px;
    display: flex;
    justify-content: center;
    /* 新增：水平居中 */
    align-items: center;
    /* 已有：垂直居中 */
    gap: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.word-item {
    display: inline-flex;
    justify-content: center;
    font-size: 20px;
    font-weight: 500;
    color: #333;
    padding: 1px 2px;
    border-radius: 2px;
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
    background: rgb(74, 144, 226);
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