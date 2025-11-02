<template>
  <view style="background: #ffffff;">
    <view :style="{ paddingTop: (safeAreaInsets!.top + 100) + 'rpx' }"></view>
    <view class="header">
      <view class="search">
        <uni-search-bar v-model="searchText" bgColor="#f3f4f6" placeholder="笔记标题检索" radius="13"
          cancelButton="none"></uni-search-bar>
      </view>
      <view class="icon"><uni-icons type="folder-add-filled" size="25" color="#ffffff" @tap="newCategory"></uni-icons>
      </view>
    </view>
    <scroll-view scroll-x :scroll-with-animation="true"
      :style="{ height: userStore.screen.windowHeight * 0.13 + 'rpx' }" class="scroll-view-x" :show-scrollbar="false">
      <view class="categoryList">
        <view class="category" :class="{ selectedCategory: isAllSelectedCategory() }" @tap="selectedCategoryId = ''">
          <view :style="{ fontSize: categoryNameSize + 'rpx' }">全部</view>
        </view>
        <view v-for="category of noteStore.categoryList" :key="category.categoryId" class="category"
          :class="{ selectedCategory: isSelectedCategory(category) }" @tap="chooseCategory(category)">
          <view :style="{ fontSize: categoryNameSize + 'rpx' }"> {{ category.name }}</view>
        </view>
      </view>
    </scroll-view>
    <view class="hint">
      <view>笔记标题</view>
      <view>保存时间</view>
    </view>
    <view class="divider" style="width: 94%;margin-left: 3%;"></view>
    <view class="noteList">
      <view class="note" v-for="note of noteListFilter" :key="note.noteId" @tap="updateNote(note)">
        <view class="header">
          <view class="title">{{ note.title }}</view>
          <view class="updatetime">{{ formatDate(note.updatedAt, "yyyy-MM-dd", false) }}</view>
        </view>
        <view class="body">{{ sliceString(note.content, 45) }}</view>
        <view class="divider"></view>
      </view>
    </view>
    <wd-pagination :show-icon="true" :total="noteStore.pageNote.total" :page-size="noteStore.pageNote.size"
      v-model="noteStore.pageNote.current" @change="changePage" />
  </view>
  <wd-popup v-model="addCategoryVisible" :closable="true" custom-style="border-radius:32rpx;">
    <view class="addCategory">
      <input type="text" v-model="newCategoryName" placeholder="请输入新分类名" class="category-name"
        ref="newCategory"></input>
      <view class="cancelOrConfirm">
        <wd-button type="info" size="large" @tap="addCategoryVisible = false">取消</wd-button>
        <wd-button size="large" @tap="addCategory">确认</wd-button>
      </view>
    </view>
  </wd-popup>
  <view class="play">
    <uni-icons type="sound-filled" size="30" color="#ffffff" @tap="changePlay" v-if="isStopPlay"></uni-icons>
    <wd-icon name="stop" size="30px" color="#ffffff" @tap="changePlay" v-else></wd-icon>
  </view>
  <view class="add" @tap="addNote">
    <uni-icons type="plusempty" size="30" color="#ffffff"></uni-icons>
  </view>
</template>

<script lang="ts" setup>
import { onLoad, onShow } from '@dcloudio/uni-app';
import useNoteStore from '@/stores/modules/note';
import type { Category, Note } from '@/api/note/type';
import { ref, computed } from 'vue'
import useVoiceStore from '@/stores/modules/voice';
import useUserStore from '@/stores/modules/user';
import { reqTextVoice } from '@/api/textVoice';
import type { AdvancedVoiceForm, TextVoiceForm } from '@/api/textVoice/type';
import formatDate from '@/utils/timeFormat';
import { sliceString } from '@/utils/stringFormat';
import safeAreaInsets from '@/utils/safearea';
const voiceStore = useVoiceStore()
const userStore = useUserStore()
const noteStore = useNoteStore()
onLoad(async () => {
  await initPage()
})
onShow(async () => {
  await noteStore.getCategory()
  await noteStore.getNote(createData(noteStore.pageNote.current))
})
//添加分类弹窗是否显示
let addCategoryVisible = ref<boolean>(false)
//要添加分类的名称
let newCategoryName = ref<string>('')
//新分类输入框ref
let newCategoryRef = ref()
const newCategory = () => {
  addCategoryVisible.value = true
  // newCategoryRef.value.focus()
}
//添加分类
const addCategory = async () => {
  if (newCategoryName.value != '') {
    console.log(newCategoryName.value)
    await noteStore.addCategory(newCategoryName.value)
    newCategoryName.value = ''
    addCategoryVisible.value = false
  }
}
//计算经标签和查询框过滤后的笔记列表
let noteListFilter = computed(() => {
  allAfterStopPlay()
  const noteList = noteStore.pageNote.records
  return noteList.filter(n => {
    if (selectedCategoryId.value === '' || selectedCategoryId.value === n.categoryId) {
      if (searchText.value === '' || n.title.includes(searchText.value)) {
        return n
      }
    }
  })
})
//设置查询笔记列表参数
const createData = (pageNumber: number) => {
  return {
    pageNumber,
    pageSize: 10
  }
}
//初始化当前页,每页最大数,总数
const initPage = async () => {
  noteStore.pageNote.current = 1
  noteStore.pageNote.size = 10
  noteStore.pageNote.total = 0
}
//搜索框内容
let searchText = ref<string>('')
//已选择分类id
let selectedCategoryId = ref<string>('')
//选择分类
const chooseCategory = (category: Category) => {
  if (selectedCategoryId.value === category.categoryId) {
    selectedCategoryId.value = ''
  } else {
    selectedCategoryId.value = category.categoryId
  }
}
//判断是否已选择了分类
const isSelectedCategory = (category: Category) => {
  if (selectedCategoryId.value === category.categoryId) return true
  return false
}
//是否没有选择分类,没有则选择全部
const isAllSelectedCategory = () => {
  return selectedCategoryId.value === '' ? true : false
}
//改变当前页
const changePage = async (e: any) => {
  allAfterStopPlay()
  await noteStore.getNote(createData(noteStore.pageNote.current = e.value))
}
//是否暂停播放
let isStopPlay = ref<boolean>(true)
//播放结束需要的操作
const allAfterStopPlay = () => {
  audioContext.stop()
  isStopPlay.value = true
}
//播放或暂停
const changePlay = async () => {
  if (!isStopPlay.value) {
    allAfterStopPlay()
  } else {
    const voice_sample_id = userStore.userInfo?.voice_sample_id
    if (voice_sample_id === undefined || voice_sample_id == null || voice_sample_id === '') {
      uni.showToast({
        icon: 'none',
        title: '请先设置默认声音',
      })
    } else {
      isStopPlay.value = false
      const voice = voiceStore.sampleLibrary.find(s => s.audioId === voice_sample_id)
      const data: TextVoiceForm = {
        reference_audio_url: voice!.fileUrl,
        reference_text: voice!.referenceText,
        text: '',
      }
      const data1: AdvancedVoiceForm = {
        reference_audio_url: voice!.fileUrl,
        text: '',
        instruct: userStore.voice.customize == '' ? userStore.voice.dialect + "," + userStore.voice.tone + "语气" : userStore.voice.customize,
        speed: userStore.voice.speed,
      };
      try {
        for (const note of noteListFilter.value) {
          console.log("高级配置：", data1)
          let base64: string = ''
          if (isStopPlay.value) break
          if (userStore.advancedSetting) {
            data1.text = note.content;
            base64 = await reqTextVoice(1, data1);
          } else {
            data.text = note.content
            base64 = await reqTextVoice(0, data)
          }
          await playAudioBase64(base64)
        }
        console.log("所有音频播放完毕");
        isStopPlay.value = true
      } catch (error) {
        isStopPlay.value = true
        console.error("播放错误，已终止:", error);
      }
    }
  }
}
const audioContext = uni.createInnerAudioContext(); // 只创建一个音频上下文
// 播放单个 Base64，返回 Promise，等待播放完成
const playAudioBase64 = async (base64: string) => {
  return new Promise((resolve, reject) => {
    audioContext.src = base64
    audioContext.autoplay = true
    audioContext.play();
    // 监听播放完成
    audioContext.onEnded(() => {
      if (isStopPlay.value) {
        reject("播放已停止");
      }
      resolve("播放完成"); // 继续下一个
    });

    // 监听播放错误
    audioContext.onError((err) => {
      reject(err.errMsg);
    });
  });
};
//跳转到添加页面
const addNote = async () => {
  allAfterStopPlay()
  await noteStore.clearNote()
  uni.navigateTo({ url: "/pages/tabbar/note/addNote/index" })
}
//跳转到更新页面
const updateNote = (note: Note) => {
  allAfterStopPlay()
  noteStore.note.noteId = note.noteId
  noteStore.note.content = note.content
  noteStore.note.title = note.title
  noteStore.note.categoryId = noteStore.categoryList.find(c => c.categoryId === note.categoryId)?.name!
  if (noteStore.note.categoryId === undefined || noteStore.note.categoryId == null) noteStore.note.categoryId = ''
  noteStore.note.addOrUpdate = false
  uni.navigateTo({ url: "/pages/tabbar/note/updateNote/index" })
}
//分类标签文字大小
let categoryNameSize = computed(() => {
  return userStore.screen.windowWidth * 0.075
})
</script>

<style lang="scss" scoped>
.addCategory {
  width: 600rpx;
  height: 400rpx;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;

  .category-name {
    margin-top: 100rpx;
    background: white;
    width: 500rpx;
    height: 100rpx;
  }

  .cancelOrConfirm {
    margin-top: 80rpx;
    display: flex;
    gap: 70rpx;
  }
}

.play {
  border-radius: 100%;
  padding: 1.5%;
  background: #3176ff;
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
}

.add {
  border-radius: 100%;
  padding: 1.5%;
  background: #3176ff;
  position: fixed;
  right: 40rpx;
  bottom: 230rpx;
}

.selectedCategory {
  background: #3176ff !important;
  color: white;
}

.header {
  display: flex;
  flex-direction: row;
  align-items: center;

  .search {
    width: 86%;
  }

  .icon {
    padding: 1%;
    width: 8%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #3176ff;
    border-radius: 50%;
    aspect-ratio: 1 / 1;
  }
}

//隐藏分类滚动条
.scroll-view-x ::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.scroll-view-x {
  white-space: nowrap;
  padding-left: 3%;
  padding-right: 3%;

  .categoryList {
    display: flex;
    gap: 2%;
    align-items: center;
    height: 100%;

    .category {
      background: #f3f4f6;
      text-align: center;
      display: flex;
      align-items: center;
      border-radius: 20rpx;
      height: 70%;
      padding-left: 3%;
      padding-right: 3%;
    }
  }
}

.hint {
  margin-top: 4%;
  display: flex;
  justify-content: space-between;
  padding-left: 3%;
  padding-right: 3%;
  font-size: 27rpx;
  color: #6b7280;
}

.divider {
  height: 1px;
  background-color: #e5e7eb;
  margin-top: 4%;
  margin-bottom: 4%;
}

.noteList {
  padding-left: 3%;
  padding-right: 3%;

  .note {
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .title {
        font-size: 35rpx;
      }

      .updatetime {
        color: #9ca3af;
        font-size: 25rpx;
      }
    }

    .body {
      color: #6b7280;
      font-size: 27rpx;
      margin-top: 2%;
    }
  }
}
</style>