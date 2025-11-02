<template>
    <view style="background: #ffffff;min-height: 100vh;">
        <view class="main">
            <view class="header">
                <textarea placeholder="标题" class="title" placeholder-style="font-size:40rpx;color:#c1bdbd"
                    v-model="messageStore.message.title" :auto-height="true" :adjust-position="true"
                    :show-confirm-bar="false" disabled></textarea>
                <view class="picker">
                    <wd-picker :columns="classStore.classList.map(c => c.className)"
                        v-model="messageStore.message.classId" placeholder="无班级" custom-style=" text-align: right"
                        disabled></wd-picker>
                </view>
            </view>
            <view class="hint">
                <view>{{ formatDate(null, "M月d日 HH:mm", true) }}</view>
                <view class="shu">|</view>
                <view> {{ messageStore.message.content.length }}字</view>
                <view class="radio">
                    <wd-radio-group v-model="messageStore.message.messageType" shape="button"
                        @change="changeMessageType">
                        <wd-radio :value="0">文本</wd-radio>
                        <wd-radio :value="1">文件</wd-radio>
                    </wd-radio-group>
                </view>
            </view>
            <textarea placeholder="开始书写" class="textarea" placeholder-style="font-size:30rpx"
                v-model="messageStore.message.content" :maxlength="-1" :adjust-position="true" :auto-height="true"
                :show-confirm-bar="false" disabled></textarea>
            <view class="operate">
                <button class="addNote" @tap="addNote">加入笔记</button>
                <button class="success" v-if="userStore.userInfo?.identity == 0" @tap="audit(1)">通过</button>
                <button class="refuse" v-if="userStore.userInfo?.identity == 0" @tap="audit(-1)">拒绝</button>
            </view>
        </view>
    </view>
</template>

<script lang="ts" setup>
import formatDate from '@/utils/timeFormat';
import useMessageStore from '@/stores/modules/message';
import useClassStore from '@/stores/modules/class';
import useUserStore from '@/stores/modules/user';
import useNoteStore from '@/stores/modules/note';
const noteStore = useNoteStore()
const userStore = useUserStore()
const messageStore = useMessageStore()
const classStore = useClassStore()
let type = messageStore.message.messageType
const changeMessageType = () => {
    messageStore.message.messageType = type
}
const addNote = async () => {
    noteStore.note.categoryId = "``````````````"
    noteStore.note.title = messageStore.message.title
    noteStore.note.content = messageStore.message.content
    await noteStore.addNote();
    console.log(111)
    uni.showToast({
        icon: 'none',
        title: '添加成功',
    })
    uni.switchTab({ url: '/pages/tabbar/message/index' })
}
const audit = async (status: number) => {
    messageStore.message.status = status
    await messageStore.auditMessage();
    uni.switchTab({ url: '/pages/tabbar/message/index' })
}
</script>

<style lang="scss" scoped>
.main {
    padding: 6%;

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

        .radio {
            width: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin-left: auto;
        }
    }

    .textarea {
        margin-top: 10%;
        font-size: 30rpx;
        width: 100%
    }

    .operate {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 10%;

        .addNote {
            border-radius: 20rpx;
            color: white;
            background: #6a5acd;
            font-size: 27rpx;
            width: 25%;

            &:active {
                background: #4e429e;
            }
        }

        .success {
            border-radius: 20rpx;
            width: 19%;
            color: white;
            font-size: 27rpx;
            background: #2fc0be;

            &:active {
                background: #28a2a0;
            }
        }

        .refuse {
            width: 19%;
            border-radius: 20rpx;
            color: white;
            background: #fd4949;
            font-size: 27rpx;

            &:active {
                background: red;
            }
        }
    }
}
</style>