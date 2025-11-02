<template>
  <view style="background: #ffffff;min-height: 100vh;">
    <view :style="{ paddingTop: (safeAreaInsets!.top + 0) + 'rpx' }"></view>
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
  </view>
</template>

<script lang="ts" setup>
import useNoteStore from '@/stores/modules/note';
import formatDate from '@/utils/timeFormat';
import type { NoteForm } from '@/api/note/type';
import safeAreaInsets from '@/utils/safearea';
const noteStore = useNoteStore()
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
</style>