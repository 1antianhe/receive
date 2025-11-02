<template>
    <view style="background: #ffffff; min-height: 100vh">
        <view :style="{ paddingTop: (safeAreaInsets!.top + 150) + 'rpx' }"></view>
        <view class="header">
            <view class="title">消息中心</view>
            <view class="send-message" @tap="addMessage"><uni-icons type="plusempty" size="20" class="add-category"
                    color="#3176ff"></uni-icons>发布消息</view>
        </view>
        <view class="messageList">
            <view class="message" :class="{ shrink: activeIndex === message.messageId }"
                @touchstart="startLongPress(message)" @touchend="endLongPress"
                v-for="message of messageStore.pageMessage.records" :key="message.messageId"
                @tap="checkMessage(message, $event)">
                <view class="message-header">
                    <view class="title">{{ message.title }}</view>
                    <view class="createtime">{{ formatDate(message.createdAt, "yyyy-MM-dd", false) }}</view>
                </view>
                <view class="body">
                    <view>来自：{{ getClassName(message) }}</view>
                    <view class="teacher-audit" v-if="userStore.userInfo?.identity === 0">待审核</view>
                </view>
                <!-- <button v-if="activeAddIndex === message.messageId"
                    :class="{ 'add-btn': true, 'visible': activeAddIndex === message.messageId }"
                    @tap="addAsNote(message,$event)">加入笔记</button> -->
            </view>
        </view>
        <wd-pagination :show-icon="true" :total="messageStore.pageMessage.total"
            :page-size="messageStore.pageMessage.size" v-model="messageStore.pageMessage.current"
            @change="changePage" />
    </view>
</template>

<script lang="ts" setup>
import { onLoad, onShow } from '@dcloudio/uni-app';
import useUserStore from '@/stores/modules/user';
import useMessageStore from '@/stores/modules/message';
import useClassStore from '@/stores/modules/class';
import type { Message } from '@/api/message/type';
import formatDate from '@/utils/timeFormat';
import safeAreaInsets from '@/utils/safearea';
import { ref } from 'vue';
const messageStore = useMessageStore()
const userStore = useUserStore()
const classStore = useClassStore()
onLoad(async () => {
    initPage()
})
onShow(async () => {
    await getMessage()
})
//添加发送消息
const addMessage = async () => {
    await messageStore.addMessageBefore()
    uni.navigateTo({ url: '/pages/tabbar/message/addMessage/index' })
}
//查看审核消息
const checkMessage = async (message: Message, event: Event) => {
    Object.assign(messageStore.message, message)
    uni.navigateTo({ url: '/pages/tabbar/message/checkMessage/index' })
}
//初始化页码
const initPage = () => {
    messageStore.pageMessage.current = 1
    messageStore.pageMessage.total = 0
    messageStore.pageMessage.size = 10
}
//根据身份获取消息
const getMessage = async () => {
    if (userStore.userInfo?.identity === 1) await messageStore.messageStudent(createData(messageStore.pageMessage.current))
    if (userStore.userInfo?.identity === 0) await messageStore.messageTeacher(createData(messageStore.pageMessage.current))
}
//根据班级id获取名字
const getClassName = (message: Message) => {
    return classStore.classList.find(c => c.classId === message.classId)?.className
}
const createData = (pageNumber: number) => {
    return {
        pageNumber,
        pageSize: 10
    }
}
//改变当前页
const changePage = async (e: any) => {
    if (userStore.userInfo?.identity === 0) await messageStore.messageTeacher(createData(messageStore.pageMessage.current = e.value))
    if (userStore.userInfo?.identity === 1) await messageStore.messageStudent(createData(messageStore.pageMessage.current = e.value))
}
//根据身份和审核状态添加背景色
// const getBgColor = (message: Message) => {
//     if (userStore.userInfo?.identity === 0) {
//         return message.status === 1 ? 'yes-bgColor ' : message.status == -1 ? 'no-bgcolor' : 'will-bgcolor'
//     }
//     return 'will-bgcolor'
// }
const shrinkClass = ref(''); // 用来控制动画的类名
let pressTimer: any = null; // 计时器

// 设置长按阈值，假设长按 100ms
const LONG_PRESS_THRESHOLD = 100;

const startLongPress = (message: Message) => {
    // 启动长按计时器
    pressTimer = setTimeout(() => {
        // 长按超过阈值，触发动画
        activeIndex.value = message.messageId;
        activeAddIndex.value = message.messageId
    }, LONG_PRESS_THRESHOLD);
};

const endLongPress = () => {
    // 触摸结束时，清除计时器
    clearTimeout(pressTimer);
    // 如果长按没有触发，取消动画
    activeIndex.value = ''
};
let activeIndex = ref<string>('')
let activeAddIndex = ref<string>('')
// const addAsNote = (message: Message,event:Event) => {
//     event.stopImmediatePropagation();
// }
</script>

<style lang="scss" scoped>
.header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding-left: 3%;
    padding-right: 2%;
    margin-bottom: 8%;

    .title {
        font-size: 40rpx;
        font-weight: 700;
    }

    .send-message {
        margin-right: 5%;
        display: flex;
        font-size: 30rpx;
        color: #3176ff;
    }
}

.messageList {
    padding-left: 3%;
    padding-right: 3%;

    .message {
        position: relative;
        box-shadow: rgba(17, 17, 26, 0.05) 0px 1px 0px, rgba(17, 17, 26, 0.1) 0px 0px 8px;
        padding: 4%;
        border-radius: 20rpx;
        margin-top: 4%;
        transition: background 0.15s ease, transform 0.2s ease;

        /* 平滑过渡效果 */
        &:active {
            background: #e0e0e0;
        }

        &.shrink {
            background: #e0e0e0;
            /* 长按时改变的背景颜色 */
        }

        /* 如果你想要平滑的缩放动画 */
        .message-header {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .title {
                font-size: 30rpx;
                font-weight: 700;
            }

            .createtime {
                color: #9ca3af;
                font-size: 20rpx;
            }
        }

        .body {
            margin-top: 2.5%;
            color: #6b7280;
            font-size: 22rpx;
            display: flex;
            justify-content: space-between;

            .teacher-audit {
                border-radius: 15rpx;
                padding-left: 2%;
                padding-right: 2%;
                padding-top: 0.7%;
                padding-bottom: 0.7%;
                background: #eff6ff;
                color: #3176ff;
            }
        }
    }
}

@keyframes shrink {
    0% {
        transform: scale(1);
        /* 初始状态：原始大小 */
    }

    100% {
        transform: scale(0.95);
        /* 最终状态：缩小到95% */
    }
}

.shrink {
    animation: shrink 0.1s ease-in-out forwards;
    /* 长按后触发动画 */
}

// .add-btn {
//     position: absolute;
//     top: 0%;
//     right: 10rpx;
//     /* 在右边位置 */
//     transform: translateY(-50%);
//     /* 使按钮垂直居中 */
//     color: rgb(0, 0, 0);
//     border: none;
//     border-radius: 10rpx;
//     // padding: 10rpx;
//     height: 40%;
//     width: 25%;
//     font-size: 24rpx;
//     cursor: pointer;
//     visibility: hidden;
//     /* 默认隐藏 */
//     opacity: 0;
//     /* 初始透明 */
//     transition: opacity 0.2s ease;

//     &.visible {
//         visibility: visible;
//         opacity: 1;
//     }
// }</style>