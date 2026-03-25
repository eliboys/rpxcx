<template>
  <view class="profile-container">
    <!-- 顶部简洁头部 -->
    <view class="header-bar">
      <text class="header-title">我的</text>
      <view class="header-icon" @tap="onSettingsTap">
        <text>⚙️</text>
      </view>
    </view>

    <!-- 用户信息区域 -->
    <view class="user-section" @tap="onUserInfoTap">
      <view class="avatar-container">
        <image 
          class="avatar" 
          :src="userInfo.avatar || '/static/avatar-default.png'" 
          mode="aspectFill"
        ></image>
        <view class="online-dot" v-if="isLoggedIn"></view>
      </view>
      
      <view class="user-details" v-if="isLoggedIn">
        <text class="nickname">{{ userInfo.nickname || '游客' }}</text>
        <text class="user-phone">{{ formatPhone(userInfo.phone) }}</text>
      </view>
      
      <view class="guest-info" v-else>
        <text class="guest-text">点击登录</text>
        <text class="guest-sub">登录后享受更多服务</text>
      </view>
      
      <view class="arrow-icon" v-if="isLoggedIn">
        <!-- <text>›</text> -->
      </view>
    </view>

    <!-- 菜单列表 -->
    <view class="menu-list">
      <view class="menu-item" @tap="onOrdersTap">
        <view class="menu-left">
          <view class="menu-icon orders-icon">
            <text>📋</text>
          </view>
          <text class="menu-text">我的订单</text>
        </view>
        <view class="menu-right">
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="menu-item" @tap="onFavoritesTap">
        <view class="menu-left">
          <view class="menu-icon favorite-icon">
            <text>❤️</text>
          </view>
          <text class="menu-text">我的收藏</text>
        </view>
        <view class="menu-right">
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="menu-item" @tap="onMyGuidesTap">
        <view class="menu-left">
          <view class="menu-icon guide-icon">
            <text>✍️</text>
          </view>
          <text class="menu-text">我的游记</text>
        </view>
        <view class="menu-right">
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="menu-item" @tap="onAboutTap">
        <view class="menu-left">
          <view class="menu-icon about-icon">
            <text>ℹ️</text>
          </view>
          <text class="menu-text">关于我们</text>
        </view>
        <view class="menu-right">
          <text class="arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 退出登录按钮 -->
    <view class="logout-btn" v-if="isLoggedIn" @tap="onLogoutTap">
      <text>退出登录</text>
    </view>

    <!-- 底部安全距离 -->
    <view class="safe-bottom"></view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      userInfo: {},
      isLoggedIn: false,
      isVip: false,
      userLevel: '',
      userStats: {
        orders: 0,
        favorites: 0,
        points: 0
      },
      orderCount: 0
    }
  },
  // 1. 页面首次加载时执行
  onLoad() {
    this.refreshPageData();
  },
  // 2. 页面每次显示时执行（包括从其他页面返回）
  onShow() {
    console.log('页面重新显示，正在刷新数据...');
    this.refreshPageData();
  },
  methods: {
    /**
     * 核心刷新方法：统一处理登录状态检查和数据获取
     */
    refreshPageData() {
      this.checkLoginStatus();
      
      if (this.isLoggedIn) {
        this.fetchUserData(); // 如果已登录，获取最新用户数据
      }
    },

    checkLoginStatus() {
      const token = uni.getStorageSync('token');
      const userInfo = uni.getStorageSync('userInfo');
      
      // 判断是否登录
      const wasLoggedIn = this.isLoggedIn;
      this.isLoggedIn = !!token && !!userInfo;
      
      // 如果状态发生变化（比如刚登录或刚退出），可以做一些额外处理
      if (wasLoggedIn !== this.isLoggedIn) {
        console.log('登录状态变更:', this.isLoggedIn);
      }

      this.userInfo = userInfo || {};
    },

    /**
     * 模拟获取最新用户数据（实际项目中请替换为 uni.request 请求后端 API）
     */
    fetchUserData() {
      // 模拟网络请求延迟，让你看到刷新效果
      // 实际开发中，这里应该是: uni.request({ url: '/api/user/info' ... })
      
      console.log('正在从服务器同步最新用户数据...');
      
      // 模拟数据变化
      this.isVip = Math.random() > 0.7;
      this.userLevel = this.isVip ? 'VIP' : 'Lv.' + Math.floor(Math.random() * 5 + 1);
      
      // 模拟订单数可能发生变化
      this.userStats = {
        orders: Math.floor(Math.random() * 10),
        favorites: Math.floor(Math.random() * 20),
        points: Math.floor(Math.random() * 2000)
      };
      this.orderCount = this.userStats.orders;
    },

    formatPhone(phone) {
      if (!phone) return '';
      return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    },

    onUserInfoTap() {
      if (!this.isLoggedIn) {
        this.onLoginTap();
      }
    },

    onOrdersTap() {
      if (!this.isLoggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      uni.navigateTo({ url: '/pages/profile/orders' });
    },

    onFavoritesTap() {
      if (!this.isLoggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      uni.navigateTo({ url: '/pages/profile/favorites' });
    },

    onMyGuidesTap() {
      if (!this.isLoggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      uni.navigateTo({ url: '/pages/community/myGuides' });
    },

    onSettingsTap() {
      if (!this.isLoggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      uni.navigateTo({ url: '/pages/profile/settings' });
    },

    onAboutTap() {
      uni.showModal({
        title: '关于我们',
        content: 'Travel Plus - 探索世界，记录美好\n版本 1.0.0',
        showCancel: false
      });
    },

    onLogoutTap() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            uni.removeStorageSync('token');
            uni.removeStorageSync('userInfo');
            uni.removeStorageSync('userId');
            
            // 清空本地数据
            this.isLoggedIn = false;
            this.userInfo = {};
            this.userStats = { orders: 0, favorites: 0, points: 0 };
            
            uni.showToast({
              title: '已退出登录',
              icon: 'success',
              duration: 1500
            });
          }
        }
      });
    },

    onLoginTap() {
      uni.navigateTo({ url: '/pages/profile/login' });
    }
  }
}
</script>

<style scoped>
/* 样式部分保持不变 */
.profile-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 60rpx 30rpx 20rpx;
  background: #ffffff;
}

.header-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.header-icon {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.user-section {
  display: flex;
  align-items: center;
  padding: 30rpx;
  margin: 20rpx 30rpx;
  background: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.avatar-container {
  position: relative;
  margin-right: 24rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: #f0f0f0;
}

.online-dot {
  position: absolute;
  bottom: 4rpx;
  right: 4rpx;
  width: 20rpx;
  height: 20rpx;
  background: #07c160;
  border-radius: 50%;
  border: 4rpx solid #ffffff;
}

.user-details {
  flex: 1;
}

.nickname {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.user-phone {
  font-size: 26rpx;
  color: #999;
  display: block;
  margin-bottom: 12rpx;
}

.guest-info {
  flex: 1;
}

.guest-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.guest-sub {
  font-size: 24rpx;
  color: #999;
}

.arrow-icon {
  font-size: 36rpx;
  color: #ccc;
}

.menu-list {
  margin: 20rpx 30rpx;
  background: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background: #fafafa;
}

.menu-left {
  display: flex;
  align-items: center;
}

.menu-icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  font-size: 28rpx;
}

.orders-icon { background: #e3f2fd; }
.favorite-icon { background: #fce4ec; }
.guide-icon { background: #fff3e0; }
.about-icon { background: #fff8e1; }

.menu-text {
  font-size: 30rpx;
  color: #333;
}

.menu-right {
  display: flex;
  align-items: center;
}

.arrow {
  font-size: 32rpx;
  color: #ccc;
}

.logout-btn {
  margin: 40rpx 30rpx 0;
  padding: 28rpx;
  background: #ffffff;
  border-radius: 20rpx;
  text-align: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.logout-btn text {
  font-size: 30rpx;
  color: #ff5722;
}

.safe-bottom {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
}
</style>