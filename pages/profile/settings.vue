<template>
  <view class="settings-container">
    <!-- 用户信息 -->
    <view class="section">
      <view class="section-title">
        <text>用户信息</text>
      </view>
      <view class="form-card">
        <view class="form-item">
          <text class="label">昵称</text>
          <input
            class="input"
            type="text"
            v-model="form.nickname"
            placeholder="请输入昵称"
            maxlength="20"
          />
        </view>
        <view class="form-item">
          <text class="label">手机号</text>
          <input
            class="input"
            type="number"
            v-model="form.phone"
            placeholder="请输入手机号"
            maxlength="11"
            disabled
          />
        </view>
        <view class="form-item">
          <text class="label">性别</text>
          <picker mode="selector" :range="genderOptions" @change="onGenderChange">
            <view class="picker-view">
              <text>{{ getGenderText(form.gender) }}</text>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 头像设置 -->
    <view class="section">
      <view class="section-title">
        <text>头像设置</text>
      </view>
      <view class="avatar-card">
        <image
          class="avatar-preview"
          :src="form.avatar || '/static/avatar/default.png'"
          mode="aspectFill"
          @tap="openAvatarSelectModal"  
        ></image>
        <text class="avatar-tip">点击更换头像</text>
      </view>
    </view>

    <!-- 账户安全 (新增) -->
    <view class="section">
      <view class="section-title">
        <text>账户安全</text>
      </view>
      <view class="security-card" @tap="openPasswordModal">
        <view class="security-item">
          <text class="security-label">登录密码</text>
          <view class="security-action">
            <text class="security-value">点击修改</text>
            <text class="arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 关于我们 -->
    <view class="section">
      <view class="section-title">
        <text>关于我们</text>
      </view>
      <view class="about-card">
        <view class="about-item">
          <text class="about-label">名称</text>
          <text class="about-value">“饶旅潮风”旅游小程序</text>
        </view>
        <view class="about-item">
          <text class="about-label">版本号</text>
          <text class="about-value">v1.0.0</text>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-section">
      <button class="btn btn-save" @tap="onSaveTap">保存资料修改</button>
    </view>

    <!-- 1. 头像选择弹窗 -->
    <view class="custom-modal" v-if="showAvatarModal" @tap="closeAvatarSelectModal">
      <view class="modal-content" @tap.stop>
        <view class="modal-title">选择头像</view>
        <view class="avatar-list">
          <view 
            class="avatar-item" 
            v-for="(item, index) in localAvatars" 
            :key="index"
            @tap="selectLocalAvatar(item)"
          >
            <image 
              class="avatar-img" 
              :src="item" 
              mode="aspectFill"
            ></image>
            <view class="selected-tag" v-if="tempAvatar === item">✓</view>
          </view>
        </view>
        <view class="modal-btns">
          <button class="btn-cancel" @tap="closeAvatarSelectModal">取消</button>
          <button class="btn-confirm" @tap="confirmAvatarChange">确认更换</button>
        </view>
      </view>
    </view>

    <!-- 2. 修改密码弹窗 (新增) -->
    <view class="custom-modal" v-if="showPasswordModal" @tap="closePasswordModal">
      <view class="modal-content password-modal-content" @tap.stop>
        <view class="modal-title">修改登录密码</view>
        
        <view class="pwd-form-item">
          <text class="pwd-label">原密码</text>
          <input
            class="pwd-input"
            type="password"
            v-model="passwordForm.oldPassword"
            placeholder="请输入当前密码"
            maxlength="20"
          />
        </view>
        
        <view class="pwd-form-item">
          <text class="pwd-label">新密码</text>
          <input
            class="pwd-input"
            type="password"
            v-model="passwordForm.newPassword"
            placeholder="6-20位新密码"
            maxlength="20"
          />
        </view>
        
        <view class="pwd-form-item">
          <text class="pwd-label">确认新密码</text>
          <input
            class="pwd-input"
            type="password"
            v-model="passwordForm.confirmPassword"
            placeholder="再次输入新密码"
            maxlength="20"
          />
        </view>

        <view class="modal-btns">
          <button class="btn-cancel" @tap="closePasswordModal">取消</button>
          <button class="btn-confirm" :disabled="isChangingPwd" @tap="onConfirmChangePassword">
            {{ isChangingPwd ? '修改中...' : '确定修改' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { updateUserInfo, updatePassword } from '@/api/index.js'

export default {
  data() {
    return {
      // 资料表单
      form: {
        nickname: '',
        phone: '',
        gender: 0,
        avatar: '',
        // 以下字段用于修复后端非空约束报错，从缓存加载
        status: 1, 
        birthday: ''
      },
      genderOptions: ['未知', '男', '女'], 
      
      // 头像相关
      localAvatars: [
        '/static/avatar/1.png', '/static/avatar/2.png', '/static/avatar/3.png',
        '/static/avatar/4.png', '/static/avatar/5.png', '/static/avatar/6.png',
        '/static/avatar/7.png', '/static/avatar/default.png'
      ],
      tempAvatar: '',
      showAvatarModal: false,

      // 密码相关 (新增)
      showPasswordModal: false,
      isChangingPwd: false,
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
    }
  },
  onLoad() {
    this.loadUserInfo()
  },
  methods: {
    /**
     * 加载用户信息
     */
    async loadUserInfo() {
      try {
        const userInfo = uni.getStorageSync('userInfo')
        if (userInfo) {
          this.form.nickname = userInfo.nickname || ''
          this.form.phone = userInfo.phone || ''
          this.form.gender = userInfo.gender || 0
          this.form.avatar = userInfo.avatar || ''
          
          // 关键：加载可能存在的其他字段，防止更新时为空
          this.form.status = userInfo.status || 1
          this.form.birthday = userInfo.birthday || ''
          
          console.log('用户信息加载完成', this.form)
        }
      } catch (error) {
        console.error('加载用户信息失败:', error)
      }
    },

    getGenderText(gender) {
      const textMap = { 0: '未知', 1: '男', 2: '女' }
      return textMap[gender] || '未知'
    },

    onGenderChange(e) {
      this.form.gender = Number(e.detail.value)
    },

    // --- 头像逻辑 ---
    openAvatarSelectModal() {
      this.tempAvatar = this.form.avatar
      this.showAvatarModal = true
    },
    closeAvatarSelectModal() {
      this.showAvatarModal = false
    },
    selectLocalAvatar(avatarUrl) {
      this.tempAvatar = avatarUrl
    },
    confirmAvatarChange() {
      if (!this.tempAvatar) {
        uni.showToast({ title: '请选择头像', icon: 'none' })
        return
      }
      this.form.avatar = this.tempAvatar
      this.closeAvatarSelectModal()
      uni.showToast({ title: '头像已更换', icon: 'success', duration: 1500 })
    },

    // --- 修改密码逻辑 (新增) ---
    openPasswordModal() {
      // 重置表单
      this.passwordForm = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
      this.showPasswordModal = true
    },
    closePasswordModal() {
      this.showPasswordModal = false
    },
    async onConfirmChangePassword() {
      const { oldPassword, newPassword, confirmPassword } = this.passwordForm

      // 1. 基础校验
      if (!oldPassword) {
        uni.showToast({ title: '请输入原密码', icon: 'none' }); return
      }
      if (!newPassword) {
        uni.showToast({ title: '请输入新密码', icon: 'none' }); return
      }
      if (newPassword.length < 6 || newPassword.length > 20) {
        uni.showToast({ title: '密码长度需6-20位', icon: 'none' }); return
      }
      if (newPassword !== confirmPassword) {
        uni.showToast({ title: '两次新密码不一致', icon: 'none' }); return
      }
      if (oldPassword === newPassword) {
        uni.showToast({ title: '新密码不能与原密码相同', icon: 'none' }); return
      }

      // 2. 获取用户ID
      const userInfo = uni.getStorageSync('userInfo')
      if (!userInfo || !userInfo.id) {
        uni.showToast({ title: '登录状态失效，请重新登录', icon: 'none' })
        setTimeout(() => uni.reLaunch({ url: '/pages/login/login' }), 1500)
        return
      }

      this.isChangingPwd = true

      try {
        // 3. 调用修改密码接口
        await updatePassword({
          id: userInfo.id,
          oldPassword: oldPassword,
          newPassword: newPassword
        })

        this.closePasswordModal()
        uni.showToast({ 
          title: '密码修改成功，请重新登录', 
          icon: 'success',
          duration: 2000
        })

        // 4. 修改成功后，为了安全，通常要求重新登录
        setTimeout(() => {
          uni.removeStorageSync('token')
          uni.removeStorageSync('userInfo')
          uni.reLaunch({ url: '/pages/login/login' })
        }, 2000)

      } catch (error) {
        console.error('修改密码失败:', error)
        uni.showToast({ 
          title: error.message || '原密码错误或修改失败', 
          icon: 'none',
          duration: 3000
        })
      } finally {
        this.isChangingPwd = false
      }
    },

    // --- 保存资料逻辑 (最终修复版) ---
    async onSaveTap() {
      // 1. 基础校验
      if (!this.form.nickname || this.form.nickname.trim() === '') {
        uni.showToast({ title: '请输入昵称', icon: 'none' });
        return;
      }

      uni.showLoading({ title: '保存中...', mask: true });

      try {
        const userInfo = uni.getStorageSync('userInfo');
        if (!userInfo || !userInfo.id) {
          uni.hideLoading();
          uni.showToast({ title: '登录失效', icon: 'none' });
          setTimeout(() => uni.reLaunch({ url: '/pages/login/login' }), 1500);
          return;
        }

        // 2. 构建更新数据
        const updateData = {
          ...userInfo,
          nickname: this.form.nickname.trim(),
          gender: this.form.gender,
          avatar: this.form.avatar || userInfo.avatar
        };

        if (this.form.phone) {
          updateData.phone = this.form.phone;
        }

        console.log('提交数据:', updateData);

        // 3. 调用接口
        await updateUserInfo(updateData);

        // 4. 更新本地缓存
        uni.setStorageSync('userInfo', updateData);

        uni.hideLoading();

        // 5. 显示成功提示
        uni.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 1500
        });

        // 6. 延时跳转
        setTimeout(() => {
          const pages = getCurrentPages();
          if (pages.length > 1) {
            uni.navigateBack({ delta: 1 });
          } else {
            uni.redirectTo({
              url: '/pages/profile/index',
              fail: () => {
                uni.reLaunch({ url: '/pages/index/index' });
              }
            });
          }
        }, 1200);

      } catch (error) {
        uni.hideLoading();
        console.error('保存失败:', error);
        
        const msg = (error && error.message) ? error.message : '保存失败，请重试';
        uni.showToast({
          title: msg,
          icon: 'none',
          duration: 3000
        });
      }
    }
  }
}
</script>

<style scoped>
.settings-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
  position: relative;
}

/* 区块 */
.section {
  background-color: #ffffff;
  padding: 30rpx;
  margin: 20rpx;
  border-radius: 16rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  padding-bottom: 15rpx;
  border-bottom: 2rpx solid #00bcd4;
}

/* 表单 */
.form-card,
.about-card,
.avatar-card {
  padding: 0 20rpx;
}

.form-item {
  margin-bottom: 30rpx;
}

.label {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 15rpx;
  display: block;
}

.input {
  width: 100%;
  height: 80rpx;        /* 固定高度 */
  padding: 0 30rpx;      /* 上下内边距为0，左右30rpx */
  background-color: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  line-height: 80rpx;    /* 行高等于高度，实现垂直居中 */
  border: none;
  outline: none;
  box-sizing: border-box;
}

.input:focus {
  background-color: #ffffff;
}

.input[disabled] {
  opacity: 0.6;
  background-color: #eeeeee;
}

.picker-view {
  padding: 24rpx 30rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 1rpx solid #e0e0e0;
  text-align: center;
  font-size: 28rpx;
  color: #333333;
}

/* 头像 */
.avatar-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0;
}

.avatar-preview {
  width: 200rpx;
  height: 200rpx;
  border-radius: 100rpx;
  margin-bottom: 20rpx;
  border: 4rpx solid #00bcd4;
}

.avatar-tip {
  text-align: center;
  font-size: 24rpx;
  color: #00bcd4;
}

/* 关于 */
.about-item {
  display: flex;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.about-item:last-child {
  border-bottom: none;
}

.about-label {
  font-size: 26rpx;
  color: #666666;
  width: 200rpx;
  flex-shrink: 0;
}

.about-value {
  flex: 1;
  font-size: 26rpx;
  color: #333333;
}

/* 底部按钮 */
.bottom-section {
  padding: 30rpx;
}

.btn {
  width: 100%;
  padding: 0;
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 12rpx;
  font-size: 32rpx;
  border: none;
  text-align: center;
}

.btn-save {
  background-color: #00bcd4;
  color: #ffffff;
}

.btn-save:active {
  background-color: #008c9e;
}

/* 自定义弹窗样式 */
.custom-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  width: 650rpx;
  background-color: #fff;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.2);
  animation: scaleIn 0.2s ease;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #eee;
}

.avatar-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  justify-content: center;
  margin-bottom: 40rpx;
  max-height: 500rpx;
  overflow-y: auto;
  padding: 10rpx;
}

.avatar-item {
  position: relative;
  width: 120rpx;
  height: 120rpx;
  cursor: pointer;
}

.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 60rpx;
  border: 2rpx solid #eee;
  transition: all 0.2s ease;
}

.avatar-item:active .avatar-img {
  border-color: #00bcd4;
  transform: scale(0.95);
}

.selected-tag {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 36rpx;
  height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  background-color: #00bcd4;
  color: #fff;
  border-radius: 50%;
  font-size: 24rpx;
  font-weight: bold;
  border: 2rpx solid #fff;
}

.modal-btns {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  padding: 0;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: none;
  text-align: center;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #666;
}

.btn-cancel:active {
  background-color: #e0e0e0;
}

.btn-confirm {
  background-color: #00bcd4;
  color: #fff;
}

.btn-confirm:active {
  background-color: #008c9e;
}

/* 确保弹窗在H5和App端都能正常显示 */
@media (min-width: 768px) {
  .modal-content {
    width: 600rpx;
  }
}
.settings-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
  position: relative;
}
.section {
  background-color: #ffffff;
  padding: 30rpx;
  margin: 20rpx;
  border-radius: 16rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  padding-bottom: 15rpx;
  border-bottom: 2rpx solid #00bcd4;
}
.form-card, .about-card, .avatar-card, .security-card {
  padding: 0 20rpx;
}
.form-item { margin-bottom: 30rpx; }
.label {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 15rpx;
  display: block;
}
.input {
  width: 100%;
  height: 80rpx;
  padding: 0 30rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  line-height: 80rpx;
  border: none;
  box-sizing: border-box;
}
.input[disabled] { opacity: 0.6; background-color: #eeeeee; }
.picker-view {
  padding: 24rpx 30rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 1rpx solid #e0e0e0;
  text-align: center;
  font-size: 28rpx;
  color: #333333;
}

/* 头像样式 */
.avatar-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0;
}
.avatar-preview {
  width: 200rpx;
  height: 200rpx;
  border-radius: 100rpx;
  margin-bottom: 20rpx;
  border: 4rpx solid #00bcd4;
}
.avatar-tip {
  text-align: center;
  font-size: 24rpx;
  color: #00bcd4;
}

/* 新增：账户安全样式 */
.security-card {
  padding: 10rpx 0;
}
.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 10rpx;
  border-bottom: 1rpx solid #f5f5f5;
}
.security-label {
  font-size: 28rpx;
  color: #333;
}
.security-action {
  display: flex;
  align-items: center;
}
.security-value {
  font-size: 28rpx;
  color: #00bcd4;
  margin-right: 10rpx;
}
.arrow {
  font-size: 32rpx;
  color: #ccc;
  font-weight: bold;
}

/* 关于样式 */
.about-item {
  display: flex;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.about-item:last-child { border-bottom: none; }
.about-label {
  font-size: 26rpx;
  color: #666666;
  width: 200rpx;
  flex-shrink: 0;
}
.about-value {
  flex: 1;
  font-size: 26rpx;
  color: #333333;
}

/* 底部按钮 */
.bottom-section { padding: 30rpx; }
.btn {
  width: 100%;
  padding: 0;
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 12rpx;
  font-size: 32rpx;
  border: none;
  text-align: center;
}
.btn-save {
  background-color: #00bcd4;
  color: #ffffff;
}
.btn-save:active { background-color: #008c9e; }

/* 弹窗通用样式 */
.custom-modal {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
  animation: fadeIn 0.2s ease;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.modal-content {
  width: 650rpx;
  background-color: #fff;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.2);
  animation: scaleIn 0.2s ease;
}
/* 密码弹窗稍微高一点 */
.password-modal-content {
  width: 650rpx; 
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #eee;
}

/* 头像列表 */
.avatar-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  justify-content: center;
  margin-bottom: 40rpx;
  max-height: 500rpx;
  overflow-y: auto;
  padding: 10rpx;
}
.avatar-item {
  position: relative;
  width: 120rpx;
  height: 120rpx;
}
.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 60rpx;
  border: 2rpx solid #eee;
}
.selected-tag {
  position: absolute;
  bottom: 0; right: 0;
  width: 36rpx; height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  background-color: #00bcd4;
  color: #fff;
  border-radius: 50%;
  font-size: 24rpx;
  border: 2rpx solid #fff;
}

/* 密码表单样式 */
.pwd-form-item {
  margin-bottom: 24rpx;
}
.pwd-label {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}
.pwd-input {
  width: 100%;
  height: 80rpx;
  padding: 0 20rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  line-height: 80rpx;
  box-sizing: border-box;
}

/* 弹窗按钮 */
.modal-btns {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
}
.btn-cancel, .btn-confirm {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  padding: 0;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: none;
  text-align: center;
}
.btn-cancel {
  background-color: #f5f5f5;
  color: #666;
}
.btn-confirm {
  background-color: #00bcd4;
  color: #fff;
}
.btn-confirm[disabled] {
  opacity: 0.6;
}

@media (min-width: 768px) {
  .modal-content { width: 600rpx; }
}
</style>