<template>
  <view class="bookings-container">
    <!-- 1. 头部区域 (保持渐变风格) -->
    <view class="header-section">
      <view class="header-bg"></view>
      <view class="header-content">
        <text class="header-title">行程预订</text>
        <text class="header-subtitle">探索精彩，即刻出发</text>
      </view>
    </view>

    <!-- 2. 核心功能区  -->
    <view class="list-section">
      <!-- <view class="section-title">常用服务</view> -->
      
      <view class="list-wrapper">
        <!-- 景点预订 -->
        <view class="list-card" hover-class="list-card-active" @tap="onAttractionsTap">
          <view class="card-icon-box blue">
            <text class="card-icon">🎫</text>
          </view>
          <view class="card-info">
            <text class="card-title">热门景点</text>
            <text class="card-desc">浏览热门景点，选择门票类型</text>
          </view>
          <view class="card-arrow">
            <text class="arrow-icon">›</text>
          </view>
        </view>

        <!-- 我的订单 -->
        <view class="list-card" hover-class="list-card-active" @tap="onMyOrdersTap">
          <view class="card-icon-box orange">
            <text class="card-icon">📋</text>
          </view>
          <view class="card-info">
            <text class="card-title">我的订单</text>
            <text class="card-desc">查看和管理您的订单记录</text>
          </view>
          <view class="card-arrow">
            <text class="arrow-icon">›</text>
          </view>
        </view>

        <!-- 景点搜索 -->
        <view class="list-card" hover-class="list-card-active" @tap="onSearchTap">
          <view class="card-icon-box green">
            <text class="card-icon">🔍</text>
          </view>
          <view class="card-info">
            <text class="card-title">查找景点</text>
            <text class="card-desc">精准搜索心仪的目的地</text>
          </view>
          <view class="card-arrow">
            <text class="arrow-icon">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 3. 小贴士区域 -->
    <view class="tips-section">
      <view class="tips-card">
        <view class="tips-header">
          <text class="tips-icon">💡</text>
          <text class="tips-title">预订小贴士</text>
        </view>
        <view class="tips-list">
          <view class="tip-row">
            <text class="dot">•</text>
            <text class="text">提前1-2天预订通常享更多优惠</text>
          </view>
          <view class="tip-row">
            <text class="dot">•</text>
            <text class="text">请留意景区开放时间，避免跑空</text>
          </view>
          <!-- <view class="tip-row">
            <text class="dot">•</text>
            <text class="text">入园请携带身份证，实名购票</text>
          </view> -->
        </view>
      </view>
    </view>
    
    <view style="height: 40rpx;"></view>
  </view>
</template>

<script>
export default {
  methods: {
    onAttractionsTap() {
      uni.navigateTo({ url: '/pages/attractions/list?sortBy=booking_desc' })
    },
    onMyOrdersTap() {
      const token = uni.getStorageSync('token')
      if (!token) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => uni.navigateTo({ url: '/pages/profile/login' }), 1500)
        return
      }
      uni.navigateTo({ url: '/pages/profile/orders' })
    },
    onSearchTap() {
      uni.navigateTo({ url: '/pages/attractions/list' })
    }
  },
  onShow() {
   
    },
}
</script>

<style lang="scss" scoped>
$bg-color: #f7f8fa;
$card-radius: 16rpx;

.bookings-container {
  min-height: 100vh;
  background-color: $bg-color;
}

/* --- 头部区域 --- */
.header-section {
  position: relative;
  height: 340rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .header-bg {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    z-index: 1;
  }
  
  .header-content {
    position: relative;
    z-index: 2;
    text-align: center;
    color: #ffffff;
    
    .header-title {
      font-size: 48rpx;
      font-weight: bold;
      display: block;
      margin-bottom: 16rpx;
    }
    .header-subtitle {
      font-size: 28rpx;
      opacity: 0.9;
    }
  }
}

/* --- 列表功能区 (关键修改) --- */
.list-section {
  margin-top: -40rpx; /* 轻微重叠 */
  position: relative;
  z-index: 3;
  padding: 0 30rpx;
  
  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    padding-left: 10rpx;
  }
  
  .list-wrapper {
    display: flex;
    flex-direction: column; /* 垂直排列 */
    gap: 24rpx; /* 卡片间距 */
    
    .list-card {
      width: 92%; /* 占满整行，消除右侧空白 */
      background: #ffffff;
      border-radius: $card-radius;
      padding: 30rpx;
      display: flex;
      align-items: center; /* 垂直居中 */
      box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.06);
      position: relative;
      overflow: hidden;
      
      &-active {
        transform: scale(0.98);
        background-color: #f9f9f9;
      }
      
      /* 左侧图标区 */
      .card-icon-box {
        width: 100rpx;
        height: 100rpx;
        border-radius: 24rpx; /* 圆角矩形或圆形 */
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 24rpx;
        flex-shrink: 0; /* 防止被压缩 */
        
        &.blue { background: rgba(79, 172, 254, 0.15); color: #4facfe; }
        &.orange { background: rgba(255, 152, 0, 0.15); color: #ff9800; }
        &.green { background: rgba(76, 175, 80, 0.15); color: #4caf50; }
        
        .card-icon {
          font-size: 50rpx;
        }
      }
      
      /* 中间文字区 */
      .card-info {
        flex: 1; /* 占据剩余空间 */
        display: flex;
        flex-direction: column;
        justify-content: center;
        
        .card-title {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
          margin-bottom: 8rpx;
        }
        
        .card-desc {
          font-size: 24rpx;
          color: #999;
          line-height: 1.4;
        }
      }
      
      /* 右侧箭头 */
      .card-arrow {
        margin-left: 10rpx;
        color: #ccc;
        
        .arrow-icon {
          font-size: 40rpx;
          font-weight: bold;
        }
      }
    }
  }
}

/* --- 小贴士区域 --- */
.tips-section {
  padding: 40rpx 30rpx;
  
  .tips-card {
    background: #fff;
    border-radius: $card-radius;
    padding: 30rpx;
    box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
    border-left: 8rpx solid #ff9800;
    
    .tips-header {
      display: flex;
      align-items: center;
      margin-bottom: 20rpx;
      .tips-icon { font-size: 32rpx; margin-right: 10rpx; }
      .tips-title { font-size: 28rpx; font-weight: bold; color: #333; }
    }
    
    .tips-list {
      .tip-row {
        display: flex;
        align-items: flex-start;
        margin-bottom: 12rpx;
        .dot { color: #ff9800; margin-right: 12rpx; font-weight: bold; font-size: 28rpx; line-height: 1.5; }
        .text { font-size: 26rpx; color: #666; line-height: 1.6; flex: 1; }
      }
    }
  }
}
</style>