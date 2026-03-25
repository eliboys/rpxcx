<template>
  <view class="container">
    <!-- 顶部导航栏 - 优化高度和间距 -->
    <view class="page-header">
      <view class="header-left">
        <text class="header-title">我的游记</text>
        <text class="header-count">{{ list.length }}篇</text>
      </view>
      <view class="header-right">
        <button class="publish-mini-btn" @click="goToPublish" size="mini">+ 发布</button>
      </view>
    </view>

    <!-- 列表区域 -->
    <scroll-view 
      scroll-y 
      class="list-container" 
      refresher-enabled 
      :refresher-triggered="refreshing" 
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
      :scroll-top="scrollTop"
    >
      <!-- 加载更多状态 -->
      <uni-load-more :status="loadMoreStatus" />

      <!-- 空状态 -->
      <view v-if="list.length === 0 && !loading && !refreshing" class="empty-state">
        <image src="/static/empty-list.png" mode="aspectFit" class="empty-image" />
        <text class="empty-text">还没有发布过游记哦</text>
        <button class="publish-btn" @click="goToPublish">去发布第一篇</button>
      </view>

      <!-- 列表内容 - 紧凑布局 -->
      <view v-else class="guide-list">
        <view 
          v-for="(item, index) in list" 
          :key="item.id" 
          class="guide-card"
          @click="goToDetail(item.id)"
        >
          <view class="card-wrapper">
            <!-- 左侧封面图 - 缩小尺寸 -->
            <view class="card-cover">
              <image 
                :src="item.coverImage || '/static/default-cover.png'" 
                mode="aspectFill" 
                class="cover-img"
              />
              <!-- 状态标签 - 更小巧 -->
              <view :class="['status-tag', getStatusClass(item.auditStatus)]">
                {{ getStatusText(item.auditStatus) }}
              </view>
            </view>

            <!-- 右侧内容区域 - 更紧凑 -->
            <view class="card-content">
              <view class="content-header">
                <text class="card-title">{{ item.title || '无标题' }}</text>
              </view>
              
              <text class="card-desc">{{ stripHtml(item.content) || '暂无内容' }}</text>
              
              <view class="card-footer">
                <view class="card-meta">
                  <text class="meta-item">
                    <text class="meta-icon">👁️</text>
                    <text class="meta-num">{{ formatNumber(item.viewCount) }}</text>
                  </text>
                  <text class="meta-item">
                    <text class="meta-icon">❤️</text>
                    <text class="meta-num">{{ formatNumber(item.likeCount) }}</text>
                  </text>
                  <text class="meta-time">{{ formatDate(item.createTime) }}</text>
                </view>

                <!-- 操作按钮 - 更紧凑 -->
                <view class="card-actions" @click.stop>
                  <button 
                    class="action-btn delete-btn" 
                    size="mini" 
                    plain
                    @click="confirmDelete(item.id, index)"
                  >
                    删除
                  </button>
                  <button 
                    v-if="item.auditStatus === '已拒绝' || item.auditStatus === 'rejected'" 
                    class="action-btn edit-btn" 
                    size="mini" 
                    plain
                    @click="goToEdit(item.id)"
                  >
                    修改
                  </button>
                </view>
              </view>
            </view>
          </view>

          <!-- 审核意见 - 紧凑样式 -->
          <view v-if="(item.auditStatus === '已拒绝' || item.auditStatus === 'rejected') && item.auditRemark" class="audit-remark">
            <text class="remark-icon">⚠️</text>
            <text class="remark-text">{{ item.auditRemark }}</text>
          </view>
        </view>
      </view>
      
      <!-- 底部提示 -->
      <view v-if="list.length > 0 && loadMoreStatus === 'noMore'" class="no-more-tip">
        <text class="no-more-text">—— 没有更多了 ——</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
// 引入适配后的 API 函数
import { getGuidesByUserId, deleteGuide } from '@/api/index.js'; 

export default {
  data() {
    return {
      list: [],
      loading: false,
      refreshing: false, // 控制下拉刷新动画
      page: 1,
      pageSize: 8, // 减小每页数量
      hasMore: true,
      userId: null,
      loadMoreStatus: 'more', // 'more', 'loading', 'noMore'
      scrollTop: 0,
    };
  },
  onLoad() {
    this.initUser();
  },
  onShow() {
    if (this.userId) {
          console.log('🔄 页面显示，强制刷新列表...');
          this.refreshList();
        }
  },
  methods: {
    initUser() {
      const userInfo = uni.getStorageSync('userInfo');
      let user = userInfo;
      if (typeof userInfo === 'string') {
        try { user = JSON.parse(userInfo); } catch(e) { user = null; }
      }

      if (!user || !user.id) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        setTimeout(() => uni.navigateTo({ url: '/pages/profile/login' }), 1500);
        return;
      }
      this.userId = user.id;
      this.loadList(false);
    },

    onRefresh() {
      this.refreshing = true;
      this.loadList(true);
    },

    loadMore() {
      if (!this.loading && this.hasMore) {
        this.loadList(false);
      }
    },

    refreshList() {
      this.refreshing = true;
      this.loadList(true);
    },

    async loadList(isRefresh = false) {
      if (this.loading) return;
      if (!this.hasMore && !isRefresh) {
        if (isRefresh) this.finishRefresh();
        return;
      }

      this.loading = true;
      if (isRefresh) {
        this.page = 1;
      } else {
        this.loadMoreStatus = 'loading';
      }

      try {
        const res = await getGuidesByUserId(this.userId, {
          page: this.page - 1, 
          size: this.pageSize,
          sort: 'createTime,desc'
        });

        console.log('API 返回原始数据:', res);

        // 兼容多种返回结构
        let dataList = [];
        if (res.data && res.data.content) {
          dataList = res.data.content;
        } else if (res.content) {
          dataList = res.content;
        } else if (res.records) {
          dataList = res.records;
        } else if (Array.isArray(res)) {
          dataList = res;
        }

        console.log('解析到的数据条数:', dataList.length);

        if (dataList.length < this.pageSize) {
          this.hasMore = false;
          this.loadMoreStatus = 'noMore';
        } else {
          this.hasMore = true;
          this.loadMoreStatus = 'more';
        }

        if (isRefresh) {
          this.list = dataList;
        } else {
          this.list = [...this.list, ...dataList];
        }

        this.page++;

      } catch (error) {
        console.error('加载失败', error);
        uni.showToast({ title: error.message || '加载失败', icon: 'none' });
        this.loadMoreStatus = 'more';
      } finally {
        this.loading = false;
        if (isRefresh) {
          this.finishRefresh();
        }
      }
    },

    finishRefresh() {
      this.refreshing = false;
      uni.stopPullDownRefresh();
    },

    confirmDelete(id, index) {
      uni.showModal({
        title: '确认删除',
        content: '删除后无法恢复，确定要删除这篇游记吗？',
        success: (res) => {
          if (res.confirm) {
            this.handleDelete(id, index);
          }
        }
      });
    },

    async handleDelete(id, index) {
      uni.showLoading({ title: '删除中...' });
      try {
        await deleteGuide(id);
        uni.showToast({ title: '删除成功', icon: 'success' });
        this.list.splice(index, 1);
        if (this.list.length === 0) {
          this.hasMore = false;
          this.loadMoreStatus = 'noMore';
        }
      } catch (error) {
        console.error(error);
        uni.showToast({ title: error.message || '删除失败', icon: 'none' });
      } finally {
        uni.hideLoading();
      }
    },

    goToDetail(id) {
      uni.navigateTo({ url: `/pages/community/guide-detail?id=${id}` });
    },

    goToPublish() {
      uni.navigateTo({ url: '/pages/community/post' });
    },

    goToEdit(id) {
      uni.navigateTo({ url: `/pages/community/post?id=${id}` });
    },

    getStatusClass(status) {
      const map = {
        'pending': 'status-pending', '待审核': 'status-pending',
        'approved': 'status-approved', '已通过': 'status-approved',
        'rejected': 'status-rejected', '已拒绝': 'status-rejected'
      };
      return map[status] || 'status-pending';
    },

    getStatusText(status) {
      const map = {
        'pending': '待审核', '待审核': '待审核',
        'approved': '已通过', '已通过': '已通过',
        'rejected': '未通过', '已拒绝': '未通过'
      };
      return map[status] || '未知状态';
    },

    stripHtml(html) {
      if (!html) return '暂无内容';
      // 移除HTML标签并限制长度
      const text = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      return text.length > 30 ? text.substring(0, 30) + '...' : text;
    },

    formatDate(dateStr) {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}.${m}.${d}`; // 改为点分隔，更紧凑
    },

    formatNumber(num) {
      if (!num && num !== 0) return '0';
      if (num > 9999) return (num / 10000).toFixed(1) + 'w';
      if (num > 999) return (num / 1000).toFixed(1) + 'k';
      return num.toString();
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #f8f9fa;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 - 更紧凑 */
.page-header {
  padding: 20rpx 24rpx;
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
  border-bottom: 1rpx solid #f0f0f0;

  .header-left {
    display: flex;
    align-items: baseline;
    gap: 16rpx;

    .header-title {
      font-size: 34rpx;
      font-weight: 600;
      color: #2c3e50;
    }
    
    .header-count {
      font-size: 24rpx;
      color: #95a5a6;
      background: #f0f2f4;
      padding: 4rpx 12rpx;
      border-radius: 24rpx;
    }
  }

  .publish-mini-btn {
    font-size: 24rpx;
    height: 56rpx;
    line-height: 56rpx;
    padding: 0 24rpx;
    background: linear-gradient(135deg, #00bcd4, #0097a7);
    color: #fff;
    border-radius: 28rpx;
    border: none;
    margin: 0;
    
    &::after {
      display: none;
    }
  }
}

/* 列表容器 */
.list-container {
  flex: 1;
  height: calc(100vh - 98rpx);
  width: 100%;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;

  .empty-image {
    width: 240rpx;
    height: 240rpx;
    margin-bottom: 24rpx;
    opacity: 0.7;
  }
  
  .empty-text {
    font-size: 28rpx;
    color: #95a5a6;
    margin-bottom: 32rpx;
  }
  
  .publish-btn {
    background: linear-gradient(135deg, #00bcd4, #0097a7);
    color: #fff;
    border-radius: 40rpx;
    font-size: 28rpx;
    padding: 16rpx 48rpx;
    border: none;
    
    &::after {
      display: none;
    }
  }
}

/* 列表 - 更紧凑 */
.guide-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 16rpx;
}

/* 卡片 - 缩小整体尺寸 */
.guide-card {
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
  border: 1rpx solid #f0f0f0;
}

.card-wrapper {
  display: flex;
  padding: 16rpx;
  gap: 16rpx;
}

/* 左侧封面 - 缩小尺寸 */
.card-cover {
  position: relative;
  width: 160rpx;
  height: 160rpx;
  flex-shrink: 0;
  border-radius: 12rpx;
  overflow: hidden;

  .cover-img {
    width: 100%;
    height: 100%;
    background-color: #f5f5f5;
  }

  .status-tag {
    position: absolute;
    top: 6rpx;
    left: 6rpx;
    padding: 2rpx 10rpx;
    border-radius: 16rpx;
    font-size: 18rpx;
    font-weight: 500;
    color: #fff;
    backdrop-filter: blur(2px);
    line-height: 1.4;
    
    &.status-pending { background-color: rgba(255, 193, 7, 0.9); }
    &.status-approved { background-color: rgba(76, 175, 80, 0.9); }
    &.status-rejected { background-color: rgba(244, 67, 54, 0.9); }
  }
}

/* 右侧内容 - 更紧凑 */
.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0; // 防止文本溢出

  .content-header {
    margin-bottom: 6rpx;
  }

  .card-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #2c3e50;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.4;
  }

  .card-desc {
    font-size: 22rpx;
    color: #7f8c8d;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-bottom: 8rpx;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .card-meta {
    display: flex;
    align-items: center;
    gap: 16rpx;
    font-size: 20rpx;
    color: #95a5a6;

    .meta-item {
      display: flex;
      align-items: center;
      
      .meta-icon {
        font-size: 22rpx;
        margin-right: 4rpx;
      }
      
      .meta-num {
        font-size: 20rpx;
      }
    }

    .meta-time {
      font-size: 20rpx;
      color: #bdc3c7;
    }
  }

  .card-actions {
    display: flex;
    gap: 8rpx;

    .action-btn {
      font-size: 20rpx;
      height: 44rpx;
      line-height: 44rpx;
      padding: 0 16rpx;
      border-radius: 22rpx;
      margin: 0;
      border-width: 1rpx;
      
      &.delete-btn {
        color: #ff6b6b;
        border-color: #ff6b6b;
        background: #fff;
      }
      
      &.edit-btn {
        color: #00bcd4;
        border-color: #00bcd4;
        background: #fff;
      }
      
      &::after {
        display: none;
      }
    }
  }
}

/* 审核意见 - 更紧凑 */
.audit-remark {
  background-color: #fff1f0;
  padding: 10rpx 16rpx;
  border-top: 1rpx solid #ffe6e6;
  display: flex;
  align-items: center;
  gap: 8rpx;
  
  .remark-icon {
    font-size: 24rpx;
  }
  
  .remark-text {
    flex: 1;
    color: #ff6b6b;
    font-size: 22rpx;
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

/* 底部提示 */
.no-more-tip {
  text-align: center;
  padding: 30rpx 0 40rpx;
  
  .no-more-text {
    font-size: 24rpx;
    color: #bdc3c7;
  }
}
</style>