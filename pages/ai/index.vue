<template>
  <view class="ai-container">
    <!-- 固定顶部导航栏 -->
    <view class="ai-navbar">
      <view class="nav-left">
      </view>
      <view class="nav-center">
        <text class="nav-title">🤖 小饶助手</text>
        <text class="nav-status" :class="{ 'online': !isLoading }">
          {{ isLoading ? '思考中...' : '在线' }}
        </text>
      </view>
      <view class="nav-right">
        <text class="nav-clear" @tap="onClearContext">🗑️</text>
      </view>
    </view>

    <!-- 聊天消息列表 - 固定高度，自动滚动 -->
    <scroll-view
      class="message-list"
      scroll-y="true"
      :scroll-into-view="scrollIntoView"
      :scroll-with-animation="true"
      :enhanced="true"
      :show-scrollbar="true"
      refresher-enabled
      @refresherrefresh="onRefresh"
    >
      <!-- 欢迎卡片 -->
      <view class="welcome-card" v-if="messages.length === 1">
        <view class="welcome-avatar">🤖</view>
        <view class="welcome-content">
          <text class="welcome-title">您好！我是“饶旅潮风”小饶</text>
          <text class="welcome-desc">您的专属旅游助手，我可以帮您：</text>
          <view class="welcome-features">
            <view class="feature-item">
              <text class="feature-icon">🏞️</text>
              <text class="feature-text">景点推荐</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">🍜</text>
              <text class="feature-text">美食攻略</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">🗺️</text>
              <text class="feature-text">路线规划</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">💡</text>
              <text class="feature-text">游玩建议</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 消息列表 -->
      <view
        class="message-item"
        :class="'message-' + message.role"
        v-for="(message, index) in messages"
        :key="index"
        :id="'msg-' + index"
      >
        <!-- AI 头像 -->
        <view class="message-avatar" v-if="message.role === 'ai'">
          <view class="avatar-bg ai-bg">
            <text class="avatar-icon">🤖</text>
          </view>
        </view>

        <!-- 消息气泡 -->
        <view class="message-bubble" :class="{ 'loading-bubble': message.loading }">
          <!-- Loading 状态动画 -->
          <view class="loading-animation" v-if="message.loading">
            <view class="dot dot1"></view>
            <view class="dot dot2"></view>
            <view class="dot dot3"></view>
          </view>
          
          <!-- 消息内容 -->
          <view class="message-content" v-else>
            <!-- 渲染富文本（支持换行和链接） -->
            <text class="message-text">{{ message.content }}</text>
            
            <!-- 如果是行程规划，显示快捷操作 -->
            <view class="message-actions" v-if="message.content && message.content.includes('日游')">
              <button class="action-btn" @tap="onSaveItinerary(message)">保存行程</button>
              <button class="action-btn" @tap="onShareItinerary(message)">分享行程</button>
            </view>
          </view>
        </view>

        <!-- 用户头像 -->
        <view class="message-avatar" v-if="message.role === 'user'">
          <view class="avatar-bg user-bg">
            <text class="avatar-icon">👤</text>
          </view>
        </view>
      </view>

      <!-- 底部空白 -->
      <view class="list-bottom"></view>
    </scroll-view>

    <!-- 快捷输入悬浮球 - 固定在消息区域右侧 -->
	<!-- && messages.length > 1 -->
    <view class="quick-floating" v-if="!isLoading " @tap="showQuickMenu = !showQuickMenu">
      <text class="floating-icon">⚡</text>
    </view>

    <!-- 快捷菜单 - 跟随悬浮球 -->
    <view class="quick-menu" v-if="showQuickMenu">
      <view class="menu-header">
        <text class="menu-title">快捷提问</text>
        <text class="menu-close" @tap="showQuickMenu = false">✕</text>
      </view>
      <scroll-view class="menu-list" scroll-y>
        <view
          class="menu-item"
          v-for="(tag, index) in quickTags"
          :key="index"
          @tap="onQuickTagTap(tag)"
        >
          <text class="menu-icon">{{ tagIcons[index % tagIcons.length] }}</text>
          <text class="menu-text">{{ tag }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 固定底部输入区域 -->
    <view class="input-section" :class="{ 'input-focus': isInputFocused }">
      <view class="input-wrapper">
        <input
          class="input-field"
          type="text"
          v-model="inputText"
          :placeholder="isLoading ? 'AI思考中，请稍候...' : '输入您的问题...'"
          @confirm="onSendTap"
          :disabled="isLoading"
          @focus="isInputFocused = true"
          @blur="isInputFocused = false"
          confirm-type="send"
        />
        <button 
          class="send-btn" 
          @tap="onSendTap" 
          :disabled="isLoading || !inputText.trim()"
          :class="{ 'has-text': inputText.trim() }"
        >
          <text class="send-icon">{{ isLoading ? '⋯' : '➤' }}</text>
        </button>
      </view>

      <!-- 快捷标签滚动条 -->
      <scroll-view class="quick-scroll" scroll-x show-scrollbar="false">
        <view class="quick-tags">
          <view
            class="quick-tag"
            :class="{ 'itinerary-tag': tag.includes('日游') }"
            v-for="(tag, index) in [...quickTags, ...itineraryTags]"
            :key="index"
            @tap="onQuickTagTap(tag)"
          >
            <text class="tag-icon">{{ getTagIcon(tag) }}</text>
            <text class="tag-text">{{ tag }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import { chatWithKimi } from "@/api/index.js";
import { planItinerary } from "@/api/kimi.js";
import {
  addUserMessage,
  addAssistantMessage,
  getAPIMessages,
  clearAIContext,
} from "@/utils/ai-context.js";

export default {
  data() {
    return {
      messages: [
        {
          role: "ai",
          content: "您好！我是“饶旅潮风”小饶，您的旅游助手，有什么可以帮您的吗？",
          time: new Date(),
        },
      ],
      inputText: "",
      scrollIntoView: "",
      quickTags: [
        "饶平热门景点推荐",
        "饶平特产有哪些",
        "景点特色介绍",
        "门票价格查询",
        "游玩路线规划",
        "最佳旅游时间",
        "交通出行方式",
        "当地美食推荐",
        "住宿建议",
        "注意事项提醒",
      ],
      itineraryTags: [
        "饶平3日游",
        "饶平黄冈1日游",
      ],
      tagIcons: ["🏞️", "🍜", "🗺️", "💡", "🕒", "🚗", "🍽️", "🏨", "⚠️"],
      isLoading: false,
      isInputFocused: false,
      showQuickMenu: false,
    };
  },
  onLoad() {
    this.loadChatHistory();
  },
  methods: {
    async onSendTap() {
      if (!this.inputText.trim() || this.isLoading) return;

      const userMessage = this.inputText.trim();

      // 添加用户消息
      const userMsg = {
        role: "user",
        content: userMessage,
        time: new Date(),
      };
      this.messages.push(userMsg);
      addUserMessage(userMessage);
      
      this.inputText = "";
      this.scrollToBottom();
      this.showQuickMenu = false;

      // 添加 AI Loading 消息
      const loadingIndex = this.messages.length;
      this.messages.push({
        role: "ai",
        time: new Date(),
        loading: true,
      });

      this.isLoading = true;
      this.scrollToBottom();

      try {
        const history = getAPIMessages();
        const apiHistory = history.length > 0 ? history.slice(0, -1) : [];

        const aiResponse = await chatWithKimi(userMessage, apiHistory);

        // 移除 loading
        this.messages.splice(loadingIndex, 1);

        // 添加 AI 回复
        this.messages.push({
          role: "ai",
          content: aiResponse,
          time: new Date(),
        });

        addAssistantMessage(aiResponse);
        this.scrollToBottom();
        this.saveChatHistory();
      } catch (error) {
        console.error("[AI] 调用失败:", error);

        this.messages.splice(loadingIndex, 1);

        let errorMessage = "抱歉，我遇到了一些问题，请稍后再试。";
        if (error.message) {
          errorMessage = `抱歉，${error.message}`;
        }

        this.messages.push({
          role: "ai",
          content: errorMessage,
          time: new Date(),
        });

        this.scrollToBottom();
      } finally {
        this.isLoading = false;
      }
    },

    onClearContext() {
      uni.showModal({
        title: "确认清空",
        content: "确定要清空所有对话记录吗？",
        success: (res) => {
          if (res.confirm) {
            clearAIContext();
            this.messages = [
              {
                role: "ai",
                content: "您好！我是“饶旅潮风”小饶，您的旅游助手，有什么可以帮您的吗？",
                time: new Date(),
              },
            ];
            uni.removeStorageSync("chat_history");
            uni.showToast({
              title: "已清空对话",
              icon: "success",
            });
          }
        },
      });
    },

    onQuickTagTap(tag) {
      if (this.isLoading) {
        uni.showToast({
          title: "请等待当前消息发送完成",
          icon: "none",
        });
        return;
      }

      // 检查是否是行程规划
      if (tag.includes("日游")) {
        this.onItineraryTap(tag);
      } else {
        this.inputText = tag;
        this.onSendTap();
      }
    },

    async onItineraryTap(itinerary) {
      if (this.isLoading) return;

      const match = itinerary.match(/(.+?)(\d+)日游/);
      if (match) {
        const destination = match[1];
        const days = match[2];

        uni.showLoading({
          title: "AI 正在规划行程...",
          mask: true,
        });

        // 添加用户消息
        this.messages.push({
          role: "user",
          content: itinerary,
          time: new Date(),
        });

        this.scrollToBottom();

        try {
          const itineraryPlan = await planItinerary({
            destination: destination,
            days: days,
            budget: "不限",
            travelers: "1",
            preferences: "自由行",
          });

          uni.hideLoading();

          this.messages.push({
            role: "ai",
            content: itineraryPlan,
            time: new Date(),
          });

          addAssistantMessage(itineraryPlan);
          this.scrollToBottom();
          this.saveChatHistory();

          uni.showToast({
            title: "行程规划成功",
            icon: "success",
          });
        } catch (error) {
          uni.hideLoading();
          console.error("行程规划失败:", error);

          this.messages.push({
            role: "ai",
            content: "抱歉，行程规划失败，请稍后再试。",
            time: new Date(),
          });

          this.scrollToBottom();
        }
      }
    },

    onBack() {
      uni.navigateBack();
    },

    onRefresh() {
      // 下拉刷新逻辑
      setTimeout(() => {
        uni.stopPullDownRefresh();
      }, 1000);
    },

    onSaveItinerary(message) {
      uni.showToast({
        title: "行程已保存",
        icon: "success",
      });
    },

    onShareItinerary(message) {
      uni.showActionSheet({
        itemList: ["分享给好友", "分享到朋友圈"],
        success: (res) => {
          uni.showToast({
            title: "分享功能开发中",
            icon: "none",
          });
        },
      });
    },

    getTagIcon(tag) {
      if (tag.includes("日游")) return "🗺️";
      if (tag.includes("美食")) return "🍜";
      if (tag.includes("景点")) return "🏞️";
      if (tag.includes("门票")) return "💰";
      if (tag.includes("交通")) return "🚗";
      if (tag.includes("住宿")) return "🏨";
      return "💡";
    },

    formatTime(time) {
      if (!time) return "";
      const date = new Date(time);
      const now = new Date();
      const diff = now - date;

      // 今天内显示时间
      if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
        return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
      }
      // 昨天显示"昨天 HH:mm"
      if (diff < 48 * 60 * 60 * 1000 && date.getDate() === now.getDate() - 1) {
        return `昨天 ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
      }
      // 更早显示日期
      return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    },

    scrollToBottom() {
      this.$nextTick(() => {
        this.scrollIntoView = "msg-" + (this.messages.length - 1);
      });
    },

    saveChatHistory() {
      try {
        const messagesToSave = this.messages.slice(-50).map(msg => ({
          ...msg,
          loading: false // 不保存loading状态
        }));
        uni.setStorageSync("chat_history", JSON.stringify(messagesToSave));
      } catch (error) {
        console.error("[AI] 保存对话历史失败:", error);
      }
    },

    loadChatHistory() {
      try {
        const historyData = uni.getStorageSync("chat_history");
        if (historyData) {
          const historyMessages = JSON.parse(historyData);
          const validMessages = historyMessages.filter((msg) => !msg.loading);
          if (validMessages.length > 0) {
            this.messages = validMessages;
            setTimeout(() => {
              this.scrollToBottom();
            }, 300);
          }
        }
      } catch (error) {
        console.error("[AI] 加载对话历史失败:", error);
      }
    },
  },
};
</script>

<style scoped>
.ai-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f6f9fc 0%, #f0f5fa 100%);
  overflow: hidden;
}

/* 固定顶部导航栏 */
.ai-navbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 30rpx 20rpx;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  position: relative;
  z-index: 100;
  box-shadow: 0 2rpx 20rpx rgba(0, 0, 0, 0.05);
}

.nav-left, .nav-right {
  width: 80rpx;
}

.nav-back {
  font-size: 40rpx;
  color: #00bcd4;
  font-weight: bold;
}

.nav-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 6rpx;
}

.nav-status {
  font-size: 22rpx;
  color: #999;
}

.nav-status.online {
  color: #4caf50;
}

.nav-clear {
  font-size: 40rpx;
  color: #ff6b6b;
}

/* 消息列表 - 固定高度，自动滚动 */
.message-list {
  flex: 1;
  padding: 20rpx 30rpx;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* 欢迎卡片 */
.welcome-card {
  width: 80%;
  background: linear-gradient(135deg, #ffffff, #f8faff);
  border-radius: 32rpx;
  padding: 40rpx;
  margin: 20rpx 0 40rpx;
  box-shadow: 0 10rpx 30rpx rgba(0, 188, 212, 0.1);
  border: 1rpx solid rgba(0, 188, 212, 0.2);
  display: flex;
  align-items: flex-start;
}

.welcome-avatar {
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(135deg, #00bcd4, #0097a7);
  border-radius: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60rpx;
  margin-right: 30rpx;
  box-shadow: 0 8rpx 20rpx rgba(0, 188, 212, 0.3);
}

.welcome-content {
  flex: 1;
}

.welcome-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #2c3e50;
  display: block;
  margin-bottom: 16rpx;
}

.welcome-desc {
  font-size: 28rpx;
  color: #6c757d;
  display: block;
  margin-bottom: 30rpx;
}

.welcome-features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.feature-icon {
  font-size: 40rpx;
  margin-bottom: 8rpx;
}

.feature-text {
  font-size: 22rpx;
  color: #00bcd4;
}

/* 消息项 */
.message-item {
  display: flex;
  margin-bottom: 30rpx;
  align-items: flex-start;
}

.message-item.message-ai {
  justify-content: flex-start;
}

.message-item.message-user {
  justify-content: flex-end;
}

/* 头像 */
.message-avatar {
  margin: 0 16rpx;
  flex-shrink: 0;
}

.avatar-bg {
  width: 70rpx;
  height: 70rpx;
  border-radius: 35rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.ai-bg {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.user-bg {
  background: linear-gradient(135deg, #00bcd4, #0097a7);
}

/* 消息气泡 */
.message-bubble {
  max-width: 70%;
  position: relative;
}

.message-content {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  position: relative;
}

.message-ai .message-content {
  background: #ffffff;
  border-top-left-radius: 8rpx;
}

.message-user .message-content {
  background: linear-gradient(135deg, #00bcd4, #0097a7);
  color: #ffffff;
  border-top-right-radius: 8rpx;
}

.message-text {
  font-size: 28rpx;
  line-height: 1.8;
  word-break: break-word;
  white-space: pre-wrap;
}

/* 消息操作按钮 */
.message-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.action-btn {
  flex: 1;
  padding: 12rpx 0;
  background: rgba(255, 255, 255, 0.2);
  border: 1rpx solid rgba(255, 255, 255, 0.3);
  border-radius: 40rpx;
  color: #ffffff;
  font-size: 24rpx;
}

/* Loading 动画 */
.loading-animation {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx 30rpx;
  background: #ffffff;
  border-radius: 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.dot {
  width: 16rpx;
  height: 16rpx;
  background: #00bcd4;
  border-radius: 8rpx;
  margin: 0 6rpx;
  animation: loading 1.4s infinite ease-in-out;
}

.dot1 { animation-delay: -0.32s; }
.dot2 { animation-delay: -0.16s; }
.dot3 { animation-delay: 0s; }

@keyframes loading {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

/* 快捷悬浮球 - 固定在消息区域右侧 */
.quick-floating {
  position: fixed;
  right: 30rpx;
  bottom: 340rpx;
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(135deg, #00bcd4, #0097a7);
  border-radius: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 30rpx rgba(0, 188, 212, 0.4);
  z-index: 90;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10rpx); }
}

.floating-icon {
  font-size: 48rpx;
  color: #ffffff;
}

/* 快捷菜单 - 固定在悬浮球上方 */
.quick-menu {
  position: fixed;
  right: 30rpx;
  bottom: 460rpx;
  width: 500rpx;
  max-height: 600rpx;
  background: #ffffff;
  border-radius: 32rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.2);
  z-index: 95;
  overflow: hidden;
}

.menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  border-bottom: 1rpx solid #e0e0e0;
}

.menu-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #2c3e50;
}

.menu-close {
  font-size: 32rpx;
  color: #999;
  padding: 10rpx;
}

.menu-list {
  max-height: 500rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  transition: background 0.2s;
}

.menu-item:active {
  background: #f5f5f5;
}

.menu-icon {
  width: 60rpx;
  font-size: 36rpx;
  margin-right: 20rpx;
}

.menu-text {
  font-size: 28rpx;
  color: #2c3e50;
}

/* 固定底部输入区域 */
.input-section {
  flex-shrink: 0;
  background: #ffffff;
  padding: 20rpx 30rpx;
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  z-index: 90;
}

.input-section.input-focus {
  padding-bottom: 30rpx;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #f5f7fa;
  border-radius: 60rpx;
  padding: 4rpx 4rpx 4rpx 30rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s;
}

.input-wrapper:focus-within {
  border-color: #00bcd4;
  background: #ffffff;
  box-shadow: 0 0 0 4rpx rgba(0, 188, 212, 0.1);
}

.input-field {
  flex: 1;
  height: 80rpx;
  font-size: 30rpx;
  color: #2c3e50;
  background: transparent;
}

.input-field::placeholder {
  color: #adb5bd;
}

.input-field:disabled {
  opacity: 0.6;
}

.send-btn {
  width: 88rpx;
  height: 88rpx;
  background: #e9ecef;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  padding: 0;
  transition: all 0.3s;
}

.send-btn.has-text {
  background: linear-gradient(135deg, #00bcd4, #0097a7);
}

.send-btn.has-text .send-icon {
  color: #ffffff;
}

.send-btn[disabled] {
  opacity: 0.5;
}

.send-icon {
  font-size: 40rpx;
  color: #adb5bd;
  transform: rotate(90deg);
}

/* 快捷标签滚动条 */
.quick-scroll {
  margin-top: 20rpx;
  white-space: nowrap;
  padding: 4rpx 0;
}

.quick-tags {
  display: inline-flex;
  gap: 16rpx;
}

.quick-tag {
  display: inline-flex;
  align-items: center;
  padding: 14rpx 28rpx;
  background: #ffffff;
  border-radius: 50rpx;
  font-size: 26rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
  border: 1rpx solid #e9ecef;
  transition: all 0.2s;
}

.quick-tag:active {
  transform: scale(0.95);
  background: #f8f9fa;
}

.tag-icon {
  margin-right: 8rpx;
  font-size: 28rpx;
}

.tag-text {
  color: #2c3e50;
}

.itinerary-tag {
  background: linear-gradient(135deg, #fff3e0, #ffe0b2);
  border-color: #ffb74d;
  color: #f57c00;
}

.itinerary-tag .tag-text {
  color: #e65100;
}

.list-bottom {
  height: 40rpx;
}
</style>