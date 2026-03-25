<template>
  <view class="login-container">
    <!-- 动态背景 -->
    <view class="bg-pattern"></view>
    
    <!-- 主要内容 -->
    <view class="main-content">
      <!-- Logo区域 -->
      <view class="logo-section">
        <view class="logo-wrapper">
          <text class="logo-icon">✈️</text>
        </view>
        <text class="brand-name">饶旅潮风</text>
        <text class="brand-slogan">潮汕风味，等您品尝</text>
      </view>

      <!-- 登录卡片 -->
      <view class="card">
        <!-- 标签页切换 -->
        <view class="tab-header">
          <view 
            class="tab-item" 
            :class="{ active: activeTab === 'login' }"
            @tap="activeTab = 'login'"
          >
            <text>登录</text>
          </view>
          <view 
            class="tab-item" 
            :class="{ active: activeTab === 'register' }"
            @tap="activeTab = 'register'"
          >
            <text>注册</text>
          </view>
        </view>

        <!-- 登录表单 -->
        <view class="form-content" v-if="activeTab === 'login'">
          <view class="input-group">
            <view class="input-wrapper" :class="{ focused: focusField === 'phone', error: phoneError }">
              <text class="input-icon">📱</text>
              <input
                class="input-field"
                type="number"
                v-model="phone"
                placeholder="请输入手机号"
                maxlength="11"
                @focus="focusField = 'phone'; phoneError = ''"
                @blur="focusField = ''; validatePhone()"
              />
            </view>
            <text class="error-text" v-if="phoneError">{{ phoneError }}</text>
          </view>

          <view class="input-group">
            <view class="input-wrapper" :class="{ focused: focusField === 'password', error: passwordError }">
              <text class="input-icon">🔒</text>
              <input
                class="input-field"
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                placeholder="请输入6-20位密码"
                maxlength="20"
                @focus="focusField = 'password'; passwordError = ''"
                @blur="focusField = ''; validatePassword()"
              />
              <view class="toggle-icon" @tap="showPassword = !showPassword">
                <text>{{ showPassword ? '👁️' : '👁️‍🗨️' }}</text>
              </view>
            </view>
            <text class="error-text" v-if="passwordError">{{ passwordError }}</text>
          </view>

          <view class="form-options">
            <view class="remember-item" @tap="rememberMe = !rememberMe">
              <view class="checkbox" :class="{ checked: rememberMe }">
                <text v-if="rememberMe">✓</text>
              </view>
              <text class="checkbox-label">记住我</text>
            </view>
            <text class="forgot-link" @tap="onForgotPassword">忘记密码?</text>
          </view>

          <button 
            class="submit-btn" 
            :class="{ disabled: !canLogin }"
            :disabled="!canLogin || isLoading"
            @tap="onLogin"
          >
            <text>{{ isLoading ? '登录中...' : '登录' }}</text>
          </button>
        </view>

        <!-- 注册表单 -->
        <view class="form-content" v-else>
          <view class="input-group">
            <view class="input-wrapper" :class="{ focused: focusField === 'phone', error: regPhoneError }">
              <text class="input-icon">📱</text>
              <input
                class="input-field"
                type="number"
                v-model="regPhone"
                placeholder="请输入手机号"
                maxlength="11"
                @focus="focusField = 'phone'; regPhoneError = ''"
                @blur="focusField = ''; validateRegPhone()"
              />
            </view>
            <text class="error-text" v-if="regPhoneError">{{ regPhoneError }}</text>
          </view>

          <view class="input-group">
            <view class="input-wrapper" :class="{ focused: focusField === 'nickname', error: nicknameError }">
              <text class="input-icon">👤</text>
              <input
                class="input-field"
                v-model="nickname"
                placeholder="请输入昵称"
                maxlength="20"
                @focus="focusField = 'nickname'; nicknameError = ''"
                @blur="focusField = ''; validateNickname()"
              />
            </view>
            <text class="error-text" v-if="nicknameError">{{ nicknameError }}</text>
          </view>

          <view class="input-group">
            <view class="input-wrapper" :class="{ focused: focusField === 'password', error: regPasswordError }">
              <text class="input-icon">🔒</text>
              <input
                class="input-field"
                :type="showPassword ? 'text' : 'password'"
                v-model="regPassword"
                placeholder="请输入6-20位密码"
                maxlength="20"
                @focus="focusField = 'password'; regPasswordError = ''"
                @blur="focusField = ''; validateRegPassword()"
              />
            </view>
            <text class="error-text" v-if="regPasswordError">{{ regPasswordError }}</text>
          </view>

          <view class="input-group">
            <view class="input-wrapper" :class="{ focused: focusField === 'confirmPassword', error: confirmPasswordError }">
              <text class="input-icon">✅</text>
              <input
                class="input-field"
                :type="showPassword ? 'text' : 'password'"
                v-model="confirmPassword"
                placeholder="请确认密码"
                maxlength="20"
                @focus="focusField = 'confirmPassword'; confirmPasswordError = ''"
                @blur="focusField = ''; validateConfirmPassword()"
              />
            </view>
            <text class="error-text" v-if="confirmPasswordError">{{ confirmPasswordError }}</text>
          </view>

          <button 
            class="submit-btn register-btn" 
            :class="{ disabled: !canRegister }"
            :disabled="!canRegister || isRegistering"
            @tap="onRegister"
          >
            <text>{{ isRegistering ? '注册中...' : '注册' }}</text>
          </button>
        </view>

        <!-- 第三方登录 -->
        <view class="social-section" v-if="activeTab === 'login'">
          <view class="divider">
            <view class="divider-line"></view>
            <text class="divider-text">其他登录方式</text>
            <view class="divider-line"></view>
          </view>
          
          <view class="social-options">
            <view class="social-btn wechat" @tap="onWechatLogin">
              <text>💬</text>
            </view>
            <view class="social-btn qq" @tap="onQQLogin">
              <text>💭</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 协议提示 -->
      <view class="agreement-tip" v-if="activeTab === 'register'">
        <text class="tip-text">注册即表示同意</text>
        <text class="link-text">《用户协议》</text>
        <text class="tip-text">和</text>
        <text class="link-text">《隐私政策》</text>
      </view>
    </view>
  </view>
</template>

<script>
// 导入API请求方法（请确保/api/index.js中的接口地址和参数格式正确）
import { login, register } from '@/api/index.js'

export default {
  data() {
    return {
      activeTab: 'login',
      phone: '',
      password: '',
      showPassword: false,
      rememberMe: false,
      focusField: '',
      
      // 注册
      regPhone: '',
      regPassword: '',
      confirmPassword: '',
      nickname: '',
      
      // 错误提示
      phoneError: '',
      passwordError: '',
      regPhoneError: '',
      nicknameError: '',
      regPasswordError: '',
      confirmPasswordError: '',
      
      // 状态
      isLoading: false,
      isRegistering: false
    }
  },
  computed: {
    // 登录按钮可用状态（需通过所有校验）
    canLogin() {
      return !this.phoneError && !this.passwordError && 
             this.phone.length === 11 && this.password.length >= 6 && this.password.length <= 20
    },
    // 注册按钮可用状态（需通过所有校验）
    canRegister() {
      return !this.regPhoneError && !this.nicknameError && !this.regPasswordError && !this.confirmPasswordError &&
             this.regPhone.length === 11 && 
             this.regPassword.length >= 6 && this.regPassword.length <= 20 &&
             this.regPassword === this.confirmPassword &&
             this.nickname.trim().length > 0
    }
  },
  onLoad() {
    // 加载记住的密码
    this.loadSavedCredentials()
  },
  methods: {
    // 加载保存的账号密码
    loadSavedCredentials() {
      const savedPhone = uni.getStorageSync('savedPhone')
      const savedPassword = uni.getStorageSync('savedPassword')
      if (savedPhone && savedPassword) {
        this.phone = savedPhone
        this.password = savedPassword
        this.rememberMe = true
      }
    },
    
    // 手机号格式校验（匹配后端规则：^1[3-9]\\d{9}$）
    validatePhone() {
      if (!this.phone) {
        this.phoneError = '手机号不能为空'
      } else if (!/^1[3-9]\d{9}$/.test(this.phone)) {
        this.phoneError = '请输入正确的手机号'
      } else {
        this.phoneError = ''
      }
    },
    
    // 登录密码校验
    validatePassword() {
      if (!this.password) {
        this.passwordError = '密码不能为空'
      } else if (this.password.length < 6 || this.password.length > 20) {
        this.passwordError = '密码长度必须在6-20位之间'
      } else {
        this.passwordError = ''
      }
    },
    
    // 注册手机号校验
    validateRegPhone() {
      if (!this.regPhone) {
        this.regPhoneError = '手机号不能为空'
      } else if (!/^1[3-9]\d{9}$/.test(this.regPhone)) {
        this.regPhoneError = '请输入正确的手机号'
      } else {
        this.regPhoneError = ''
      }
    },
    
    // 昵称校验
    validateNickname() {
      if (!this.nickname.trim()) {
        this.nicknameError = '昵称不能为空'
      } else if (this.nickname.length > 20) {
        this.nicknameError = '昵称长度不能超过20位'
      } else {
        this.nicknameError = ''
      }
    },
    
    // 注册密码校验
    validateRegPassword() {
      if (!this.regPassword) {
        this.regPasswordError = '密码不能为空'
      } else if (this.regPassword.length < 6 || this.regPassword.length > 20) {
        this.regPasswordError = '密码长度必须在6-20位之间'
      } else {
        this.regPasswordError = ''
      }
    },
    
    // 确认密码校验
    validateConfirmPassword() {
      if (!this.confirmPassword) {
        this.confirmPasswordError = '请确认密码'
      } else if (this.confirmPassword !== this.regPassword) {
        this.confirmPasswordError = '两次输入的密码不一致'
      } else {
        this.confirmPasswordError = ''
      }
    },
    
    // 登录逻辑
    async onLogin() {
      // 提交前再次校验
      this.validatePhone()
      this.validatePassword()
      if (!this.canLogin) return
      
      this.isLoading = true
      
      try {
        // 调用后端登录接口
        const res = await login({
          phone: this.phone,
          password: this.password
        })
        
        console.log('后端返回原始数据:', res)
    
        if (!res || !res.token) {
          throw new Error(res.message || '登录失败：未获取到 Token')
        }
        
        // 保存记住密码
        if (this.rememberMe) {
          uni.setStorageSync('savedPhone', this.phone)
          uni.setStorageSync('savedPassword', this.password)
        } else {
          uni.removeStorageSync('savedPhone')
          uni.removeStorageSync('savedPassword')
        }
        
        uni.setStorageSync('token', res.token)
        uni.setStorageSync('userInfo', res.user)
        uni.setStorageSync('userId', res.user.id)
        
        uni.showToast({ title: '登录成功', icon: 'success' })
        
        setTimeout(() => {
          uni.switchTab({ url: '/pages/home/index' })
        }, 1500)
        
      } catch (error) {
        console.error('登录失败:', error)
        uni.showToast({ 
          title: error.message || '登录失败，请检查账号密码', 
          icon: 'none',
          duration: 3000
        })
      } finally {
        this.isLoading = false
      }
    },
    
    // 注册逻辑
    async onRegister() {
      // 提交前再次校验
      this.validateRegPhone()
      this.validateNickname()
      this.validateRegPassword()
      this.validateConfirmPassword()
      if (!this.canRegister) return
      
      this.isRegistering = true
     
	   try {
	      const res = await register({
	        phone: this.regPhone,
	        password: this.regPassword,
	        nickname: this.nickname.trim()
	      })
	      
	      console.log('注册返回:', res)
	     
	      if (!res || !res.id) {
	         throw new Error(res.message || '注册失败')
	      }
	      
	      uni.showToast({ title: '注册成功，请登录', icon: 'success' })
	      
	      setTimeout(() => {
	        this.activeTab = 'login'
	        this.phone = this.regPhone
	        // 清空表单
	        this.regPhone = ''
	        this.regPassword = ''
	        this.confirmPassword = ''
	        this.nickname = ''
	      }, 1500)
	    } catch (error) {
	      console.error('注册失败:', error)
	      uni.showToast({ 
	        title: error.message || '注册失败', 
	        icon: 'none',
	        duration: 3000
	      })
	    } finally {
	      this.isRegistering = false
	    }
	  
    },
    
    // 忘记密码
    onForgotPassword() {
      uni.showToast({ title: '忘记密码功能开发中', icon: 'none' })
    },
    
    // 微信登录
    onWechatLogin() {
      uni.showToast({ title: '微信登录功能开发中', icon: 'none' })
    },
    
    // QQ登录
    onQQLogin() {
      uni.showToast({ title: 'QQ登录功能开发中', icon: 'none' })
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: #f8f9fa;
  position: relative;
}

/* 动态背景 */
.bg-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 20%, rgba(102, 126, 234, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.1) 0%, transparent 50%);
}

/* 主内容 */
.main-content {
  position: relative;
  z-index: 1;
  padding: 80rpx 40rpx 60rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Logo区域 */
.logo-section {
  text-align: center;
  margin-bottom: 60rpx;
}

.logo-wrapper {
  width: 140rpx;
  height: 140rpx;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24rpx;
  box-shadow: 0 20rpx 40rpx rgba(102, 126, 234, 0.3);
}

.logo-icon {
  font-size: 64rpx;
}

.brand-name {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 12rpx;
}

.brand-slogan {
  display: block;
  font-size: 26rpx;
  color: #999;
}

/* 登录卡片 */
.card {
  width: 100%;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.05);
}

/* 标签页 */
.tab-header {
  display: flex;
  background: #f5f5f5;
  border-radius: 16rpx;
  padding: 6rpx;
  margin-bottom: 40rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 22rpx 0;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s;
}

.tab-item.active {
  background: #fff;
  color: #333;
  font-weight: 500;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

/* 表单 */
.form-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.input-group {
  margin-bottom: 28rpx;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border: 2rpx solid transparent;
  border-radius: 16rpx;
  padding: 0 24rpx;
  transition: all 0.3s;
}

.input-wrapper.focused {
  background: #fff;
  border-color: #667eea;
}

/* 错误状态样式 */
.input-wrapper.error {
  border-color: #e53e3e;
  background: #fff5f5;
}

.input-icon {
  font-size: 28rpx;
  margin-right: 16rpx;
}

.input-field {
  flex: 1;
  height: 96rpx;
  font-size: 28rpx;
  color: #333;
}

.toggle-icon {
  padding: 10rpx;
  font-size: 26rpx;
}

/* 错误提示文本 */
.error-text {
  font-size: 24rpx;
  color: #e53e3e;
  margin-top: 8rpx;
  margin-left: 12rpx;
  display: block;
  line-height: 1.2;
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}

.remember-item {
  display: flex;
  align-items: center;
}

.checkbox {
  width: 36rpx;
  height: 36rpx;
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
}

.checkbox.checked {
  background: #667eea;
  border-color: #667eea;
}

.checkbox text {
  color: #fff;
  font-size: 22rpx;
}

.checkbox-label {
  font-size: 26rpx;
  color: #666;
}

.forgot-link {
  font-size: 26rpx;
  color: #667eea;
}

/* 提交按钮 */
.submit-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.3);
}

.submit-btn text {
  font-size: 30rpx;
  color: #fff;
  font-weight: 500;
}

.submit-btn.disabled {
  opacity: 0.6;
}

.register-btn {
  background: linear-gradient(135deg, #48bb78, #38a169);
  box-shadow: 0 8rpx 24rpx rgba(72, 187, 120, 0.3);
}

/* 第三方登录 */
.social-section {
  margin-top: 48rpx;
}

.divider {
  display: flex;
  align-items: center;
  margin-bottom: 32rpx;
}

.divider-line {
  flex: 1;
  height: 1rpx;
  background: #eee;
}

.divider-text {
  padding: 0 24rpx;
  font-size: 24rpx;
  color: #999;
}

.social-options {
  display: flex;
  justify-content: center;
  gap: 48rpx;
}

.social-btn {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
}

.social-btn.wechat {
  background: linear-gradient(135deg, #07c160, #06ae56);
}

.social-btn.qq {
  background: linear-gradient(135deg, #12b7f5, #09a3ee);
}

/* 协议提示 */
.agreement-tip {
  margin-top: 32rpx;
  text-align: center;
}

.tip-text {
  font-size: 24rpx;
  color: #999;
}

.link-text {
  font-size: 24rpx;
  color: #667eea;
}
</style>