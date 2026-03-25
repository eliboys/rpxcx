<template>
  <view class="detail-container">
    <!-- 订单状态 -->
    <view class="status-section">
      <view class="status-card" :class="'status-' + order.status">
        <text class="status-icon">{{ getStatusIcon(order.status) }}</text>
        <text class="status-text">{{ getStatusText(order.status) }}</text>
      </view>
    </view>

    <!-- 订单信息 -->
    <view class="info-section">
      <view class="section-title">
        <text>订单信息</text>
      </view>
      <view class="info-card">
        <view class="info-row">
          <text class="label">订单号</text>
          <text class="value">{{ order.orderNo }}</text>
        </view>
        <view class="info-row">
          <text class="label">下单时间</text>
          <text class="value">{{ order.createTime }}</text>
        </view>
        <view class="info-row">
          <text class="label">游玩日期</text>
          <text class="value">{{ order.visitDate }}</text>
        </view>
      </view>
    </view>

    <!-- 景点信息 -->
    <view class="attraction-section">
      <view class="section-title">
        <text>景点信息</text>
      </view>
      <view class="attraction-card">
        <image 
          class="attraction-image" 
          :src="order.attractionCoverImage || '/static/placeholder.png'" 
          mode="aspectFill"
          @error="handleImageError"
        ></image>
        <view class="attraction-info">
          <text class="name">{{ order.attractionName || '未知景点' }}</text>
          <text class="desc">{{ order.attractionDescription || '精彩景点，等你来探索' }}</text>
          <text class="address">{{ order.attractionAddress || '' }}</text>
        </view>
      </view>
    </view>

    <!-- 门票信息 -->
    <view class="ticket-section">
      <view class="section-title">
        <text>门票信息</text>
      </view>
      <view class="ticket-card">
        <view class="ticket-row">
          <text class="label">门票类型</text>
          <text class="value">{{ order.ticketTypeName || '未知' }}</text>
        </view>
        <view class="ticket-row">
          <text class="label">数量</text>
          <text class="value">{{ order.quantity }}</text>
        </view>
        <view class="ticket-row">
          <text class="label">单价</text>
          <text class="value price">¥{{ order.ticketTypePrice || (order.totalAmount / order.quantity).toFixed(2) }}</text>
        </view>
        <view class="ticket-row total">
          <text class="label">总价</text>
          <text class="value price">¥{{ order.totalAmount }}</text>
        </view>
      </view>
    </view>

    <!-- 游客信息 -->
    <view class="visitor-section">
      <view class="section-title">
        <text>游客信息</text>
      </view>
      <view class="visitor-card">
        <view class="visitor-row">
          <text class="label">姓名</text>
          <text class="value">{{ order.visitorName }}</text>
        </view>
        <view class="visitor-row">
          <text class="label">手机号</text>
          <text class="value">{{ order.visitorPhone }}</text>
        </view>
      </view>
    </view>

    <!-- 底部操作：未支付状态 -->
    <view class="bottom-section" v-if="order.status === 'unpaid'">
      <button class="btn btn-cancel" @tap="onCancelTap">取消订单</button>
      <button class="btn btn-pay" @tap="onPayTap">立即支付</button>
    </view>

    <!-- 底部操作：待使用状态 (新增退款按钮) -->
    <view class="bottom-section" v-if="order.status === 'toUse'">
      <button class="btn btn-refund" @tap="onRefundTap">申请退款</button>
      <button class="btn btn-disabled" disabled>去使用</button>
    </view>

    <!-- 提示：其他结束状态 (已使用/已完成/已退款/已取消) -->
    <view class="tip-section" v-if="['used', 'completed', 'refunded', 'cancelled'].includes(order.status)">
      <text class="tip-text">
        {{ statusTipMap[order.status] || '订单已结束' }}
      </text>
    </view>
  </view>
</template>

<script>
// 1. 引入新增的 updateOrderStatus 方法
import { getOrderDetail, cancelOrder, updateOrderStatus } from '@/api/index.js'

export default {
  data() {
    return {
      orderId: null,
      order: {},
      loading: false,
      // 状态提示文案映射
      statusTipMap: {
        'used': '您已游玩，感谢光临！',
        'completed': '订单已完成，期待您的再次光临！',
        'refunded': '订单已退款，款项将原路返回。',
        'cancelled': '订单已取消。'
      }
    }
  },
  onLoad(options) {
    if (options.id) {
      this.orderId = options.id
      this.loadOrderDetail()
    }
  },
  methods: {
    /**
     * 加载订单详情
     */
    async loadOrderDetail() {
      this.loading = true
      try {
        const order = await getOrderDetail(this.orderId)
        this.order = order || {}

        uni.setNavigationBarTitle({
          title: '订单详情'
        })
      } catch (error) {
        console.error('加载订单详情失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取状态图标
     */
    getStatusIcon(status) {
      const iconMap = {
        'unpaid': '⏰',
        'toUse': '🎫',
        'used': '✅',
        'completed': '✨',
        'refunded': '💰',
        'cancelled': '🚫'
      }
      return iconMap[status] || '📋'
    },

    /**
     * 获取状态文本
     */
    getStatusText(status) {
      const statusMap = {
        'unpaid': '待支付',
        'toUse': '待使用',
        'used': '已使用',
        'completed': '已完成',
        'refunded': '已退款',
        'cancelled': '已取消'
      }
      return statusMap[status] || status
    },

    /**
     * 图片加载失败处理
     */
    handleImageError() {
      // 可以在这里设置默认图逻辑，template 中已做兜底
    },

    /**
     * 取消订单
     */
    async onCancelTap() {
      uni.showModal({
        title: '提示',
        content: '确定要取消订单吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await cancelOrder(this.orderId)
              uni.showToast({
                title: '订单已取消',
                icon: 'success',
                duration: 1500
              })

              setTimeout(() => {
                this.loadOrderDetail() // 刷新当前页
              }, 1500)
            } catch (error) {
              console.error('取消订单失败:', error)
              uni.showToast({
                title: error.response?.data?.message || '取消失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },

    /**
     * 【修改】立即支付
     * 调用后端接口，将状态从 unpaid 改为 toUse
     */
    async onPayTap() {
      uni.showModal({
        title: '确认支付',
        content: `确认支付 ¥${this.order.totalAmount} 吗？`,
        success: async (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '支付中...' })
            try {
              // 调用后端接口更新状态为 'toUse'
              await updateOrderStatus(this.orderId, 'toUse')
              
              uni.hideLoading()
              uni.showToast({
                title: '支付成功',
                icon: 'success'
              })

              // 延迟后刷新页面数据，展示最新状态
              setTimeout(() => {
                this.loadOrderDetail()
              }, 1000)
            } catch (error) {
              uni.hideLoading()
              console.error('支付失败:', error)
              uni.showToast({
                title: error.response?.data?.message || '支付失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },

    /**
     * 【新增】申请退款
     * 调用后端接口，将状态从 toUse 改为 refunded
     */
    async onRefundTap() {
      uni.showModal({
        title: '确认退款',
        content: '确定要申请退款吗？退款后订单不可恢复。',
        confirmColor: '#ff5722', // 红色确认按钮
        success: async (res) => {
          if (res.confirm) {
            uni.showLoading({ title: '退款处理中...' })
            try {
              // 调用后端接口更新状态为 'refunded'
              await updateOrderStatus(this.orderId, 'refunded')
              
              uni.hideLoading()
              uni.showToast({
                title: '退款成功',
                icon: 'success'
              })

              // 延迟后刷新页面数据，展示最新状态
              setTimeout(() => {
                this.loadOrderDetail()
              }, 1000)
            } catch (error) {
              uni.hideLoading()
              console.error('退款失败:', error)
              uni.showToast({
                title: error.response?.data?.message || '退款失败',
                icon: 'none'
              })
            }
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.detail-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
}

/* 状态卡片 */
.status-section {
  padding: 30rpx;
}

.status-card {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.status-icon {
  font-size: 60rpx;
  margin-right: 20rpx;
}

.status-text {
  font-size: 32rpx;
  font-weight: bold;
}

.status-card.status-unpaid {
  background-color: #fff3e0;
  color: #ff9800;
}

.status-card.status-toUse {
  background-color: #e3f2fd;
  color: #00bcd4;
}

.status-card.status-used,
.status-card.status-completed {
  background-color: #e8f5e9;
  color: #4caf50;
}

.status-card.status-refunded {
  background-color: #ffebee;
  color: #ff5722;
}

.status-card.status-cancelled {
  background-color: #f5f5f5;
  color: #9e9e9e;
}

/* 信息卡片 */
.info-section,
.attraction-section,
.ticket-section,
.visitor-section {
  background-color: #ffffff;
  padding: 30rpx;
  margin: 20rpx;
  border-radius: 16rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  padding-bottom: 15rpx;
  border-bottom: 2rpx solid #00bcd4;
}

.info-card,
.attraction-card,
.ticket-card,
.visitor-card {
  padding: 0 20rpx;
}

.info-row,
.ticket-row,
.visitor-row {
  display: flex;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.info-row:last-child,
.ticket-row:last-child,
.visitor-row:last-child {
  border-bottom: none;
}

.label {
  font-size: 26rpx;
  color: #666666;
  width: 180rpx;
  flex-shrink: 0;
}

.value {
  flex: 1;
  font-size: 26rpx;
  color: #333333;
}

.price {
  font-weight: bold;
}

.ticket-row.total {
  padding-top: 20rpx;
  margin-top: 10rpx;
  border-top: 2rpx solid #00bcd4;
  border-bottom: none;
}

.attraction-image {
  width: 100%;
  height: 300rpx;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.name {
  font-size: 30rpx;
  color: #333333;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.desc,
.address {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
  margin-bottom: 10rpx;
}

/* 底部操作 */
.bottom-section {
  padding: 30rpx;
  display: flex;
  gap: 20rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #ffffff;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
  z-index: 100;
}

.btn {
  flex: 1;
  padding: 28rpx 0;
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 12rpx;
  font-size: 32rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #666666;
  border: 2rpx solid #999999;
}

.btn-pay {
  background-color: #00bcd4;
  color: #ffffff;
}

/* 新增：退款按钮样式 */
.btn-refund {
  background-color: #fff3e0;
  color: #ff5722;
  border: 2rpx solid #ff5722;
}

/* 新增：禁用按钮样式 */
.btn-disabled {
  background-color: #f5f5f5;
  color: #cccccc;
  border: none;
}

/* 提示 */
.tip-section {
  text-align: center;
  padding: 30rpx;
  margin-bottom: 100rpx; /* 给底部留空间 */
}

.tip-text {
  font-size: 28rpx;
  color: #999999;
}
</style>