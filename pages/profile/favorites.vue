<template>
  <view class="favorite-container">
    <!-- <view class="custom-nav" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <view class="back-btn" @tap="goBack">
          <text class="iconfont">❮</text>
        </view>
        <text class="nav-title">我的收藏</text>
        <view class="placeholder"></view> 
      </view>
    </view> -->

    <!-- 内容区域 -->
    <scroll-view 
      scroll-y 
      class="content-scroll" 
      @scrolltolower="loadMore"
      refresher-enabled 
      @refresherrefresh="onRefresh"
      :refresher-triggered="isRefreshing"
    >
      <!-- 空状态 -->
      <view v-if="!loading && favoriteList.length === 0" class="empty-state">
        <image src="/static/empty-favorite.png" mode="aspectFit" class="empty-icon"></image>
        <text class="empty-text">暂无收藏的攻略</text>
        <text class="empty-sub">快去探索精彩游记吧~</text>
        <button class="go-explore-btn" @tap="goToExplore">去逛逛</button>
      </view>

      <!-- 列表 -->
      <view v-else class="guide-list">
        <view 
          class="guide-card" 
          v-for="(item, index) in favoriteList" 
          :key="item.id"
          @tap="goToDetail(item.id)"
        >
          <!-- 封面图 -->
          <view class="card-image-wrapper">
            <image 
              :src="item.coverImage || '/static/placeholder.png'" 
              mode="aspectFill" 
              class="card-image"
              @error="handleImageError($event, index)"
            ></image>
            <!-- 精选标签 -->
            <view v-if="item.isRecommended" class="rec-tag">精选</view>
            <!-- 取消收藏按钮 -->
            <view class="unfav-btn" @tap.stop="removeFavorite(item.id, index)">
              <text class="iconfont">X</text>
            </view>
          </view>

          <!-- 内容信息 -->
          <view class="card-content">
            <text class="card-title">{{ item.title }}</text>
            
            <!-- 作者信息 -->
            <view class="author-row">
              <image 
                :src="item.user?.avatar || '/static/avatar/default.png'" 
                mode="aspectFill" 
                class="author-avatar"
              ></image>
              <text class="author-name">{{ item.user?.nickname || '未知用户' }}</text>
            </view>

            <!-- 数据统计 -->
            <view class="stats-row">
              <view class="stat-item">
                <text class="stat-icon">👁️</text>
                <text class="stat-num">{{ formatNumber(item.viewCount) }}</text>
              </view>
              <!-- <view class="stat-item">
                <text class="stat-icon">❤️</text>
                <text class="stat-num">{{ formatNumber(item.likeCount) }}</text>
              </view>
              <view class="stat-item">
                <text class="stat-icon">💬</text>
                <text class="stat-num">{{ formatNumber(item.commentCount) }}</text>
              </view>
              <view class="stat-item">
                <text class="stat-icon">⭐</text>
                <text class="stat-num">{{ formatNumber(item.favoriteCount) }}</text>
              </view> -->
            </view>
          </view>
        </view>

        <!-- 加载提示 -->
        <view v-if="loading && favoriteList.length > 0" class="loading-more">
          <text>加载中...</text>
        </view>
        <view v-if="!hasMore && favoriteList.length > 0" class="no-more">
          <text>— 到底了 —</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { getUserFavoriteGuides, toggleFavorite } from '@/api/index.js'; 

export default {
  data() {
    return {
      statusBarHeight: 0,
      userId: 0,
      favoriteList: [],
      loading: false,
      isRefreshing: false,
      hasMore: true, // 当前接口不分页，默认为 true 或根据逻辑控制
      
      // 本地图片错误处理映射
      imageErrorMap: {}
    };
  },
  onLoad() {
    // 获取状态栏高度
    this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight;
    
    // 获取当前登录用户 ID
    const userInfo = uni.getStorageSync('userInfo');
    if (userInfo) {
      const userObj = typeof userInfo === 'string' ? JSON.parse(userInfo) : userInfo;
      this.userId = userObj.id;
      this.loadFavorites();
    } else {
      uni.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 1500);
    }
  },
  onShow() {
    // 页面显示时可选是否刷新，防止在其他页面取消收藏后这里没更新
    this.loadFavorites(); 
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    goToExplore() {
      uni.switchTab({ url: '/pages/community/index' }); // 假设首页路径
    },

    goToDetail(id) {
      uni.navigateTo({
        url: `/pages/community/detail?id=${id}`
      });
    },

    handleImageError(e, index) {
      // 记录错误，显示占位图
      this.$set(this.imageErrorMap, index, true);
    },

    getSafeImage(item, index) {
      if (this.imageErrorMap[index]) {
        return '/static/placeholder.png';
      }
      return item.coverImage || '/static/placeholder.png';
    },

    /**
     * 加载收藏列表
     */
    async loadFavorites() {
      if (this.loading && !this.isRefreshing) return;

      try {
        if (this.isRefreshing) {
          this.isRefreshing = false; // 重置刷新状态会在 finally 或成功后由组件控制，这里手动控制逻辑
        } else {
          this.loading = true;
        }

        // 调用后端接口
        // 注意：根据你的后端定义，路径是 /favorites/guides/list/{userId}
        // 假设 api 函数封装好了
        const res = await getUserFavoriteGuides(this.userId);

        let list = [];
        if (res && res.code === 200) {
          list = res.data || [];
        } else if (Array.isArray(res)) {
          list = res;
        }

        if (this.isRefreshing) {
          this.favoriteList = list;
          this.hasMore = list.length === 0; // 如果为空，视为无更多
          uni.stopPullDownRefresh(); // 如果使用原生下拉
        } else {
          this.favoriteList = list;
          this.hasMore = false; // 因为接口不分页，一次全拿完了
        }

      } catch (error) {
        console.error("加载收藏失败", error);
        uni.showToast({ title: '加载失败', icon: 'none' });
      } finally {
        this.loading = false;
        this.isRefreshing = false;
        // 停止自定义刷新动画
        setTimeout(() => { this.isRefreshing = false }, 500); 
      }
    },

    /**
     * 下拉刷新
     */
    onRefresh() {
      this.isRefreshing = true;
      this.imageErrorMap = {};
      this.loadFavorites();
    },

    /**
     * 上拉加载 (由于后端不分页，这里仅做演示，实际不会触发新请求)
     */
    loadMore() {
      if (!this.hasMore || this.loading) return;
      // 如果后端改为分页，这里调用 loadFavorites(page + 1)
    },

    /**
     * 格式化数字 (例如 1200 -> 1.2k)
     */
    formatNumber(num) {
      if (!num && num !== 0) return '0';
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w';
      }
      if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
      }
      return num.toString();
    },

    /**
     * 取消收藏
     */
    async removeFavorite(guideId, index) {
      uni.showModal({
        title: '提示',
        content: '确定要取消收藏这篇攻略吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              // 调用取消收藏接口
              // 假设 toggleFavorite 能处理取消逻辑，或者你有专门的 deleteFavorite 接口
              // 这里假设 toggleFavorite(userId, guideId, type)
              const userInfo = uni.getStorageSync('userInfo');
              const userObj = typeof userInfo === 'string' ? JSON.parse(userInfo) : userInfo;
              
              uni.showLoading({ title: '操作中...', mask: true });
              
              await toggleFavorite(userObj.id, guideId, 'GUIDE');
              
              uni.hideLoading();
              uni.showToast({ title: '已取消收藏', icon: 'success' });

              // 本地移除
              this.favoriteList.splice(index, 1);
              
              // 如果列表空了，触发空状态
              if (this.favoriteList.length === 0) {
                // 可选：重新加载或直接留空
              }
            } catch (error) {
              uni.hideLoading();
              uni.showToast({ title: '操作失败', icon: 'none' });
            }
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
/* 变量定义 */
$primary-color: #ff9800;
$text-main: #333;
$text-sub: #999;
$bg-color: #f5f6f7;
$card-bg: #ffffff;

.favorite-container {
  min-height: 100vh;
  background-color: $bg-color;
  padding-bottom: 20rpx;
}

/* 自定义导航栏 */
.custom-nav {
  background-color: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05);
  
  .nav-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 88rpx;
    padding: 0 30rpx;
    
    .nav-title {
      font-size: 34rpx;
      font-weight: bold;
      color: $text-main;
    }
    
    .back-btn, .placeholder {
      width: 60rpx;
      text-align: center;
      font-size: 40rpx;
      color: $text-main;
    }
    .placeholder {
      opacity: 0; /* 隐形占位 */
    }
  }
}

/* 滚动区域 */
.content-scroll {
  height: calc(100vh - 88rpx); /* 减去导航高度，根据实际调整 */
  box-sizing: border-box;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  
  .empty-icon {
    width: 300rpx;
    height: 300rpx;
    margin-bottom: 30rpx;
    opacity: 0.8;
  }
  
  .empty-text {
    font-size: 32rpx;
    color: $text-main;
    margin-bottom: 10rpx;
  }
  
  .empty-sub {
    font-size: 26rpx;
    color: $text-sub;
    margin-bottom: 50rpx;
  }
  
  .go-explore-btn {
    background-color: $primary-color;
    color: #fff;
    border-radius: 40rpx;
    font-size: 28rpx;
    padding: 15rpx 60rpx;
    border: none;
    
    &::after {
      border: none;
    }
  }
}

/* 列表样式 */
.guide-list {
  padding: 20rpx;
}

.guide-card {
  background-color: $card-bg;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.03);
  display: flex;
  flex-direction: row; /* 横向布局：左图右文 */
  height: 240rpx;
  
  /* 如果是纵向布局，把 flex-direction 改为 column，并调整高度为 auto */
  
  .card-image-wrapper {
    position: relative;
    width: 320rpx;
    height: 100%;
    flex-shrink: 0;
    
    .card-image {
      width: 100%;
      height: 100%;
      background-color: #eee;
    }
    
    .rec-tag {
      position: absolute;
      top: 10rpx;
      left: 10rpx;
      background-color: rgba(255, 152, 0, 0.9);
      color: #fff;
      font-size: 20rpx;
      padding: 4rpx 12rpx;
      border-radius: 4rpx;
      font-weight: bold;
    }
    
    .unfav-btn {
      position: absolute;
      top: 10rpx;
      right: 10rpx;
      width: 50rpx;
      height: 50rpx;
      background-color: rgba(0,0,0,0.5);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 24rpx;
      backdrop-filter: blur(4px);
      
      &:active {
        background-color: rgba(0,0,0,0.7);
      }
    }
  }
  
  .card-content {
    flex: 1;
    padding: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    
    .card-title {
      font-size: 30rpx;
      font-weight: bold;
      color: $text-main;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2; /* 限制2行 */
      overflow: hidden;
      margin-bottom: 10rpx;
    }
    
    .author-row {
      display: flex;
      align-items: center;
      margin-bottom: 10rpx;
      
      .author-avatar {
        width: 40rpx;
        height: 40rpx;
        border-radius: 50%;
        margin-right: 12rpx;
        background-color: #eee;
      }
      
      .author-name {
        font-size: 24rpx;
        color: $text-sub;
        max-width: 200rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    
    .stats-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .stat-item {
        display: flex;
        align-items: center;
        font-size: 22rpx;
        color: $text-sub;
        
        .stat-icon {
          margin-right: 4rpx;
          font-size: 24rpx;
        }
        
        .stat-num {
          font-family: Arial, sans-serif;
        }
      }
    }
  }
}

/* 加载提示 */
.loading-more, .no-more {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: $text-sub;
}
</style>