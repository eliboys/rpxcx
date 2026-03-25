<template>
  <view class="detail-container">
    <!-- 景点封面图 - 优化为沉浸式轮播 -->
    <view class="cover-section">
      <swiper
        class="cover-swiper"
        :indicator-dots="true"
        :autoplay="true"
        :interval="3000"
        indicator-color="rgba(255,255,255,0.5)"
        indicator-active-color="#00bcd4"
      >
        <swiper-item v-for="(image, index) in images" :key="index">
          <image class="cover-image" :src="image" mode="aspectFill"></image>
        </swiper-item>
      </swiper>
      <!-- 图片计数器 -->
      <view class="image-counter" v-if="images.length > 1">
        <text class="counter-text">1/{{ images.length }}</text>
      </view>
    </view>

    <!-- 景点信息卡片 - 优化布局和间距 -->
    <view class="info-card">
      <view class="info-header">
        <view class="title-wrapper">
          <text class="name">{{ attraction.name }}</text>
          <view class="rating-badge">
            <text class="star">★</text>
            <text class="rating">{{ attraction.rating || 0 }}</text>
          </view>
        </view>
        <view class="view-count">
          <text class="view-icon">👁️</text>
          <text class="view-text">{{ attraction.viewCount || 0 }}人浏览</text>
        </view>
      </view>

      <!-- 标签区域 - 优化视觉样式 -->
      <view class="tags-wrapper" v-if="getTags(attraction.tags).length">
        <view
          class="tag"
          v-for="(tag, index) in getTags(attraction.tags)"
          :key="index"
        >
          {{ tag }}
        </view>
      </view>

      <!-- 关键信息网格 - 修改为3列，地址单独一行 -->
      <view class="info-grid">
        <view class="grid-item">
          <text class="grid-icon">🕒</text>
          <text class="grid-label">开放时间</text>
          <text class="grid-value">{{ attraction.openTime || "全天开放" }}</text>
        </view>
        <view class="grid-item">
          <text class="grid-icon">📞</text>
          <text class="grid-label">电话</text>
          <text class="grid-value">{{ attraction.phone || "暂无" }}</text>
        </view>
        <view class="grid-item">
          <text class="grid-icon">💰</text>
          <text class="grid-label">票价</text>
          <text class="grid-value price-value">{{ attraction.minPrice ? '¥' + attraction.minPrice : '免费' }}</text>
        </view>
      </view>

      <!-- 地址单独一行显示 -->
      <view class="address-row">
        <text class="address-icon">📍</text>
        <view class="address-content">
          <text class="address-label">详细地址</text>
          <text class="address-text">{{ attraction.address || "暂无地址信息" }}</text>
        </view>
      </view>

      <!-- AI 智能解读按钮 - 优化样式 -->
      <button
        class="ai-button"
        @tap="onAIInterpret"
        :disabled="aiLoading"
        :class="{ 'loading': aiLoading }"
      >
        <text class="ai-icon">🤖</text>
        <text>{{ aiLoading ? 'AI 思考中...' : 'AI 智能解读' }}</text>
      </button>
    </view>

    <!-- AI 解读内容区域 - 优化卡片样式 -->
    <view class="ai-section" v-if="aiInterpretation || aiError" :class="{ 'expanded': aiExpanded }">
      <view class="ai-header" @tap="toggleAISection">
        <view class="ai-title">
          <text class="ai-title-icon">🤖</text>
          <text class="ai-title-text">AI 智能解读</text>
        </view>
        <text class="toggle-icon">{{ aiExpanded ? '▼' : '▶' }}</text>
      </view>

      <!-- Loading 状态 -->
      <view v-if="aiLoading" class="ai-loading">
        <view class="loading-spinner"></view>
        <text class="loading-text">正在生成解读内容...</text>
      </view>

      <!-- 错误提示 -->
      <view v-else-if="aiError" class="ai-error">
        <text class="error-icon">⚠️</text>
        <text class="error-message">{{ aiError }}</text>
        <button class="retry-button" @tap="onAIInterpret">重试</button>
      </view>

      <!-- 解读内容 -->
      <view v-else-if="aiInterpretation && aiExpanded" class="ai-content">
        <view class="ai-content-item">
          <text class="item-title">📜 历史背景</text>
          <text class="item-text">{{ aiInterpretation }}</text>
        </view>
        <view class="ai-content-item">
          <text class="item-title">✨ 核心亮点</text>
          <text class="item-text">{{ aiInterpretation }}</text>
        </view>
        <view class="ai-content-item">
          <text class="item-title">💡 游览建议</text>
          <text class="item-text">{{ aiInterpretation }}</text>
        </view>
        <view class="ai-content-item">
          <text class="item-title">⚠️ 注意事项</text>
          <text class="item-text">{{ aiInterpretation }}</text>
        </view>
      </view>
    </view>

    <!-- 景点介绍卡片 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">📋 景点介绍</text>
      </view>
      <text class="section-content">{{ attraction.description || "暂无介绍" }}</text>
    </view>

    <!-- 注意事项卡片 -->
    <view class="section-card" v-if="attraction.notes">
      <view class="section-header">
        <text class="section-title">⚠️ 注意事项</text>
      </view>
      <text class="section-content notes-content">{{ attraction.notes }}</text>
    </view>

    <!-- 门票列表卡片 -->
    <view class="section-card">
      <view class="section-header">
        <text class="section-title">🎫 门票类型</text>
        <text class="ticket-count">{{ tickets.length }}种</text>
      </view>
      <view class="ticket-list">
        <view
          class="ticket-item"
          v-for="(ticket, index) in tickets"
          :key="index"
          @tap="onTicketTap(ticket)"
        >
          <view class="ticket-info">
            <text class="ticket-name">{{ ticket.name }}</text>
            <text class="ticket-desc" v-if="ticket.description">{{ ticket.description }}</text>
          </view>
          <view class="ticket-price-wrapper">
            <text class="ticket-price">¥{{ ticket.price }}</text>
            <text class="ticket-arrow">›</text>
          </view>
        </view>
        <view class="empty-tickets" v-if="!tickets.length">
          <text class="empty-text">暂无门票信息</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bottom-price">
        <text class="price-label">起价</text>
        <text class="price-number">{{ attraction.minPrice ? '¥' + attraction.minPrice : '免费' }}</text>
      </view>
      <button class="book-button" @tap="onBookingTap">立即预订</button>
    </view>
  </view>
</template>

<script>
import {
  getAttractionDetail,
  getAttractionTickets,
  interpretAttraction,
} from "@/api/index.js";

export default {
  data() {
    return {
      attractionId: null,
      attraction: {},
      images: [],
      tickets: [],
      loading: false,
      aiLoading: false,
      aiError: "",
      aiInterpretation: null,
      aiExpanded: true,
    };
  },
  onLoad(options) {
    if (options.id) {
      this.attractionId = options.id;
      this.loadAttractionDetail();
    }
  },
  onShareAppMessage() {
    return {
      title: this.attraction.name,
      path: `/pages/attractions/detail?id=${this.attractionId}`,
      imageUrl: this.attraction.coverImage,
    };
  },
  methods: {
    async loadAttractionDetail() {
      this.loading = true;
      try {
        const [detailRes, ticketsRes] = await Promise.all([
          getAttractionDetail(this.attractionId),
          getAttractionTickets(this.attractionId),
        ]);

        this.attraction = detailRes || {};
        this.tickets = ticketsRes || [];

        if (this.attraction.images) {
          this.images = this.attraction.images
            .split(",")
            .filter((img) => img.trim());
        } else if (this.attraction.coverImage) {
          this.images = [this.attraction.coverImage];
        } else {
          this.images = [];
        }

        uni.setNavigationBarTitle({
          title: this.attraction.name,
        });
      } catch (error) {
        console.error("加载景点详情失败:", error);
        uni.showToast({
          title: "加载失败",
          icon: "none",
        });
      } finally {
        this.loading = false;
      }
    },

    getTags(tagsStr) {
      if (!tagsStr) return [];
      return tagsStr
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);
    },

    onTicketTap(ticket) {
      uni.navigateTo({
        url: `/pages/attractions/ticket?attractionId=${this.attractionId}&ticketId=${ticket.id}`,
      });
    },

    onBookingTap() {
      if (this.tickets.length > 0) {
        this.onTicketTap(this.tickets[0]);
      } else {
        uni.showToast({
          title: "暂无可售门票",
          icon: "none",
        });
      }
    },

    async onAIInterpret() {
      if (this.aiLoading) return;

      this.aiLoading = true;
      this.aiError = "";
      this.aiInterpretation = null;

      try {
        const { name, description, tags, address, openTime } = this.attraction;
        const interpretation = await interpretAttraction({
          name,
          description,
          tags: tags || "",
          address,
          openTime,
        });

        this.aiInterpretation = interpretation;
        this.aiExpanded = true;

        uni.showToast({
          title: "AI 解读完成",
          icon: "success",
        });
      } catch (error) {
        console.error("AI 解读失败:", error);
        this.aiError = error.message || "AI 解读失败，请稍后再试";
      } finally {
        this.aiLoading = false;
      }
    },

    toggleAISection() {
      this.aiExpanded = !this.aiExpanded;
    },
  },
};
</script>

<style scoped>
.detail-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  padding-bottom: 120rpx;
}

/* 封面图区域 - 优化样式 */
.cover-section {
  position: relative;
  background: #1a1a1a;
}

.cover-swiper {
  height: 550rpx;
}

.cover-image {
  width: 100%;
  height: 100%;
}

.image-counter {
  position: absolute;
  bottom: 30rpx;
  right: 30rpx;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  padding: 8rpx 24rpx;
  border-radius: 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.counter-text {
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 500;
}

/* 信息卡片 */
.info-card {
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  margin-top: -30rpx;
  padding: 40rpx 30rpx;
  position: relative;
  box-shadow: 0 -8rpx 30rpx rgba(0, 0, 0, 0.05);
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30rpx;
}

.title-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
}

.name {
  font-size: 44rpx;
  font-weight: 700;
  color: #2c3e50;
  letter-spacing: 1rpx;
}

.rating-badge {
  display: inline-flex;
  align-items: center;
  background: linear-gradient(135deg, #fff5e6, #ffe4cc);
  padding: 8rpx 20rpx;
  border-radius: 40rpx;
  border: 1rpx solid #ffd8b0;
}

.star {
  color: #ff9800;
  font-size: 32rpx;
  margin-right: 6rpx;
}

.rating {
  color: #ff7043;
  font-size: 32rpx;
  font-weight: 700;
}

.view-count {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  padding: 10rpx 20rpx;
  border-radius: 40rpx;
}

.view-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
  opacity: 0.7;
}

.view-text {
  font-size: 24rpx;
  color: #6c757d;
}

/* 标签区域 */
.tags-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 30rpx;
}

.tag {
  background: linear-gradient(135deg, #e0f7fa, #b2ebf2);
  color: #00838f;
  font-size: 24rpx;
  font-weight: 500;
  padding: 10rpx 28rpx;
  border-radius: 40rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 188, 212, 0.2);
}

/* 信息网格 - 3列布局 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  padding: 20rpx 0;
  margin-bottom: 20rpx;
  background: #f8f9fa;
  border-radius: 24rpx;
  padding: 30rpx 20rpx;
}

.grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.grid-icon {
  font-size: 36rpx;
  margin-bottom: 10rpx;
}

.grid-label {
  font-size: 22rpx;
  color: #6c757d;
  margin-bottom: 6rpx;
}

.grid-value {
  font-size: 24rpx;
  color: #2c3e50;
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.price-value {
  color: #ff5722;
}

/* 地址单独一行样式 */
.address-row {
  display: flex;
  align-items: flex-start;
  background: #f0f9ff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 30rpx;
  border: 1rpx solid #e1f0fa;
}

.address-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
  line-height: 1.4;
}

.address-content {
  flex: 1;
}

.address-label {
  display: block;
  font-size: 24rpx;
  color: #6c757d;
  margin-bottom: 8rpx;
}

.address-text {
  display: block;
  font-size: 28rpx;
  color: #2c3e50;
  font-weight: 500;
  line-height: 1.5;
  word-break: break-all;
}

/* AI 按钮 */
.ai-button {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 60rpx;
  font-size: 30rpx;
  font-weight: 500;
  border: none;
  margin: 20rpx 0 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.ai-button::after {
  display: none;
}

.ai-button.loading {
  opacity: 0.8;
  background: linear-gradient(135deg, #a8a8a8, #8a8a8a);
}

.ai-icon {
  font-size: 36rpx;
  margin-right: 12rpx;
}

/* AI 解读区域 */
.ai-section {
  background: #ffffff;
  margin: 20rpx 30rpx;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.ai-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  background: linear-gradient(135deg, #f3e5f5, #e1bee7);
  cursor: pointer;
}

.ai-title {
  display: flex;
  align-items: center;
}

.ai-title-icon {
  font-size: 40rpx;
  margin-right: 16rpx;
}

.ai-title-text {
  font-size: 32rpx;
  font-weight: 700;
  color: #4a148c;
}

.toggle-icon {
  font-size: 32rpx;
  color: #7b1fa2;
  transition: transform 0.3s;
}

/* AI 加载状态 */
.ai-loading {
  padding: 60rpx 30rpx;
  text-align: center;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  margin: 0 auto 20rpx;
  border: 4rpx solid #f3f3f3;
  border-top: 4rpx solid #7b1fa2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  color: #7b1fa2;
  font-size: 28rpx;
}

/* AI 错误状态 */
.ai-error {
  padding: 60rpx 30rpx;
  text-align: center;
}

.error-icon {
  font-size: 64rpx;
  display: block;
  margin-bottom: 20rpx;
}

.error-message {
  color: #dc3545;
  font-size: 28rpx;
  display: block;
  margin-bottom: 30rpx;
}

.retry-button {
  background: #7b1fa2;
  color: #ffffff;
  font-size: 28rpx;
  padding: 16rpx 48rpx;
  border-radius: 40rpx;
  border: none;
  display: inline-block;
}

/* AI 内容 */
.ai-content {
  padding: 30rpx;
  max-height: 800rpx;
  overflow-y: auto;
}

.ai-content-item {
  margin-bottom: 30rpx;
  padding-bottom: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.ai-content-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.item-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 16rpx;
}

.item-text {
  display: block;
  font-size: 28rpx;
  color: #6c757d;
  line-height: 1.8;
}

/* 通用卡片样式 */
.section-card {
  background: #ffffff;
  margin: 20rpx 30rpx;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #2c3e50;
}

.ticket-count {
  font-size: 26rpx;
  color: #00bcd4;
  background: #e0f7fa;
  padding: 6rpx 20rpx;
  border-radius: 40rpx;
}

.section-content {
  font-size: 28rpx;
  color: #6c757d;
  line-height: 1.8;
  display: block;
}

.notes-content {
  color: #ff7043;
  background: #fff3e0;
  padding: 24rpx;
  border-radius: 16rpx;
}

/* 门票列表 */
.ticket-list {
  margin-top: 10rpx;
}

.ticket-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.ticket-item:last-child {
  border-bottom: none;
}

.ticket-info {
  flex: 1;
}

.ticket-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #2c3e50;
  display: block;
  margin-bottom: 8rpx;
}

.ticket-desc {
  font-size: 24rpx;
  color: #999999;
  display: block;
}

.ticket-price-wrapper {
  display: flex;
  align-items: center;
}

.ticket-price {
  font-size: 40rpx;
  font-weight: 700;
  color: #ff5722;
  margin-right: 16rpx;
}

.ticket-arrow {
  font-size: 40rpx;
  color: #cccccc;
}

.empty-tickets {
  text-align: center;
  padding: 40rpx 0;
}

.empty-text {
  color: #999999;
  font-size: 28rpx;
}

/* 底部栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.bottom-price {
  flex: 1;
}

.price-label {
  font-size: 24rpx;
  color: #999999;
  display: block;
  margin-bottom: 4rpx;
}

.price-number {
  font-size: 44rpx;
  font-weight: 700;
  color: #ff5722;
}

.book-button {
  width: 260rpx;
  height: 88rpx;
  line-height: 88rpx;
  background: linear-gradient(135deg, #00bcd4, #0097a7);
  color: #ffffff;
  border-radius: 60rpx;
  font-size: 32rpx;
  font-weight: 600;
  border: none;
  margin: 0;
  box-shadow: 0 8rpx 20rpx rgba(0, 188, 212, 0.3);
}

.book-button::after {
  display: none;
}
</style>