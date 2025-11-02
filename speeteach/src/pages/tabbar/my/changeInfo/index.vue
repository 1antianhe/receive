<template>
  <view class="container">
    <!-- 头像区域 -->
    <view class="avatar-section">
      <image class="avatar" :src="imgUrl" />
    </view>

    <!-- 信息列表 -->
    <uni-list class="info-list">
      <uni-list-item title="姓名" clickable :rightText="userInfo.name" showArrow @click="handleEdit('name')" />
      <uni-list-item title="性别" clickable :rightText="userInfo.gender" showArrow @click="handleEdit('gender')" />
      <uni-list-item clickable v-if="userStore.userInfo?.identity === 1" title="学号" :rightText="userInfo.studentId"
        showArrow @click="handleEdit('studentId')" />
      <uni-list-item title="账号管理" showArrow />
    </uni-list>

    <!-- 退出登录按钮 -->
    <view class="save-btn" @click="handleSave">
      <text>保存</text>
    </view>
    <!-- 弹窗组件 -->
    <wd-popup v-model="isPopupShow" position="bottom" round
      style="height: 400rpx; background-color: white; z-index: 9999;">
      <view class="edit-popup">
        <!-- 根据类型动态渲染内容 -->
        <block v-if="editingField === 'name'">
          <text>修改姓名</text>
          <input v-model="newName" placeholder="请输入姓名" />
        </block>
        <block v-if="editingField === 'gender'">
          <text>修改性别</text>
          <picker @change="handleGenderSelect" :range="genderOptions" class="gender-picker">
            <text class="picker-label">当前选择：</text>
            <text class="picker-value">{{ selectedGender }}</text>
            <uni-icons type="arrowdown" size="24" color="#666"></uni-icons> <!-- 添加下拉箭头图标 -->
          </picker>
        </block>
        <block v-if="editingField === 'studentId'">
          <text>修改学号</text>
          <input v-model="newStudentId" placeholder="请输入学号" />
        </block>

        <button @click="confirmEdit">确认</button>
        <button @click="cancelEdit">取消</button>
      </view>
    </wd-popup>
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app';
import { ref } from 'vue';
import {reqChangeInfo} from '@/api/user/index'
import useUserStore from '@/stores/modules/user';
import type { UserInfo } from '@/api/user/type';

const userStore = useUserStore();
const imgUrl = ref('');
const userInfo = ref({
  name: '',
  gender: '',
  studentId: ''
});

onLoad(() => {
  // 根据用户信息设置头像
  if (userStore.userInfo?.identity === 1) {
    if (userStore.userInfo?.gender === 0) {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-0ccf90cb-10fd-4964-91af-f55c624bedbc.png";
    } else {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-6440922a-e698-456e-9bb8-dd15d4a7932c.png";
    }
  } else {
    if (userStore.userInfo?.gender === 0) {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-612a2fd7-c798-44ef-b117-9049a5fa9ff5.png";
    } else {
      imgUrl.value = "http://49.235.154.48:10012/speeteach/2025-03-25-a5bd7f52-182c-4149-92b1-11f9b81b03b4.png";
    }
  }
  userInfo.value.name = userStore.userInfo?.name as string;
  userInfo.value.gender = useUserStore().userInfo?.gender as number === 0 ? "女" : "男"
  userInfo.value.studentId = userStore.userInfo?.student_number as string;
});
// 保存
const handleSave = () => {
  uni.showModal({
    title: '提示',
    content: '确定要保存吗？',
    success: async (res) => {
      if (res.confirm) {
        if (userStore.userInfo) {
        userStore.userInfo.name = userInfo.value.name;
        userStore.userInfo.student_number = userInfo.value.studentId;
        userStore.userInfo.gender = userInfo.value.gender === "女" ? 0 : 1;
        }
        await reqChangeInfo(userStore.userInfo as UserInfo)
      }
    }
  });
};

////
// 弹窗相关
const isPopupShow = ref(false); // 控制弹窗显示
const editingField = ref('');
const newName = ref('');
const newStudentId = ref('');
const selectedGender = ref(userInfo.value.gender);
const genderOptions = ref(['男', '女']);

// 点击编辑时触发
const handleEdit = (field: string) => {
  editingField.value = field;

  // 初始化当前值
  if (field === 'name') newName.value = userInfo.value.name;
  if (field === 'studentId') newStudentId.value = userInfo.value.studentId;
  if (field === 'gender') selectedGender.value = userInfo.value.gender;

  isPopupShow.value = true; // 打开弹窗
};

// 确认修改
const confirmEdit = () => {
  if (editingField.value === 'name') {
    userInfo.value.name = newName.value;
  } else if (editingField.value === 'gender') {
    userInfo.value.gender = selectedGender.value;
  } else if (editingField.value === 'studentId') {
    userInfo.value.studentId = newStudentId.value;
  }
  isPopupShow.value = false; // 关闭弹窗
};

// 取消修改
const cancelEdit = () => {
  isPopupShow.value = false; // 关闭弹窗
};

// 性别选择器
const handleGenderSelect = (e: any) => {
  selectedGender.value = genderOptions.value[e.detail.value];
};

</script>

<style lang="scss" scoped>
.container {
  padding: 20rpx 32rpx;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 88rpx;

  .title {
    font-size: 36rpx;
    font-weight: 500;
    color: #333;
  }

  .sub-title {
    font-size: 28rpx;
    color: #666;
  }
}

.avatar-section {
  display: flex;
  justify-content: center;
  margin: 60rpx 0;

  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background-color: #f0f0f0;
  }

  .camera-icon {
    position: absolute;
    bottom: -8rpx;
    right: -8rpx;
    background: rgba(0, 0, 0, 0.5);
    padding: 8rpx;
    border-radius: 50%;
  }
}

.info-list {
  ::v-deep .uni-list-item__container {
    height: 100rpx;
    display: flex;
    align-items: center;
  }

  ::v-deep .uni-list-item__content {
    flex: 1;
    display: flex;
  }

  ::v-deep .uni-list-item__content-title {
    font-size: 28rpx;
    color: #666;
  }

  ::v-deep .uni-list-item__extra-text {
    font-size: 28rpx;
    color: #333;
  }
}

.save-btn {
  position: fixed;
  bottom: 60rpx;
  left: 50%;
  transform: translateX(-50%);

  text {
    color: #007AFF;
    font-size: 32rpx;
  }
}

.edit-popup {
  padding: 40rpx;

  input {
    margin: 20rpx 0;
    height: 60rpx;
    border-bottom: 1rpx solid #ddd;
  }

  picker {
    margin: 20rpx 0;
    padding: 10rpx;
    background: #f0f0f0;
  }

  button {
    margin-top: 30rpx;
    width: 100%;
  }
}

:deep(.van-popover__content) {
  background: white;
  padding: 20rpx;
}

.picker-container {
  display: flex;
  align-items: center;
  padding: 0; // 移除内边距
  background: none; // 移除背景色
  border-radius: 0; // 移除圆角
  margin: 0; // 移除外边距
  font-size: 28rpx;
  color: #666;
}

.picker-label {
  margin-right: 10rpx;
}

.picker-value {
  flex: 1;
  text-align: right;
  margin-right: 20rpx;
}

.gender-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  background: #f8f8f8;
  border-radius: 12rpx;
  margin: 20rpx 0;
}

/* 按钮美化 */
button {
  background: linear-gradient(135deg, #007AFF, #56CCF2);
  color: white;
  border-radius: 24rpx;
  padding: 12rpx 0;
  box-shadow: 0 2rpx 4rpx rgba(0, 122, 255, 0.3);
  font-size: 28rpx;

  &:active {
    transform: scale(0.98);
  }
}

/* 输入框美化 */
input {
  font-size: 28rpx;
  padding: 10rpx 20rpx;
  border: 1rpx solid #eee;
  border-radius: 8rpx;
  background: #f5f5f5;
}
</style>