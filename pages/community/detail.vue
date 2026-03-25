<template>
  <view class="guide-detail-container">
    <!-- 顶部封面区域 -->
    <view class="cover-section">
      <image
        class="cover-image"
        :src="guide.coverImage || '/static/placeholder.png'"
        mode="aspectFill"
        @error="handleImageError"
      ></image>
      <view class="cover-overlay">
        <view class="top-bar">
          <view class="back-btn" @tap="goBack">
            <text class="back-icon">←</text>
          </view>
          <view class="action-btns">
            <view class="action-btn" @tap="onShare">
              <text class="action-icon">🔗</text>
            </view>
            <view class="action-btn" @tap="onMore">
              <text class="action-icon">⋮</text>
            </view>
          </view>
        </view>
        <view class="cover-gradient"></view>
      </view>
    </view>

    <!-- 攻略信息卡片 -->
    <view class="info-card">
      <text class="guide-title">{{ guide.title }}</text>
      
      <!-- 作者信息 -->
      <view class="author-row">
        <image
          class="author-avatar"
          :src="guide.user?.avatar || '/static/avatar/default.png'"
          mode="aspectFill"
          @error="handleImageError"
        ></image>
        <view class="author-info">
          <text class="author-name">{{ guide.user ? guide.user.nickname : "匿名用户" }}</text>
          <text class="publish-time">{{ formatTime(guide.createTime) }}</text>
        </view>
      </view>

      <!-- 标签 -->
      <view class="tags-row" v-if="guide.tags && parseTags(guide.tags).length > 0">
        <view class="tag" v-for="(tag, index) in parseTags(guide.tags)" :key="index">
          <text class="tag-text">{{ tag }}</text>
        </view>
      </view>

      <!-- 浏览量 -->
      <view class="view-count">
        <text class="view-icon">👁️</text>
        <text class="view-text">{{ guide.viewCount || 0 }} 次浏览</text>
      </view>
    </view>

    <!-- 互动栏 (悬浮) -->
    <view class="interaction-bar">
     <!-- <view class="interaction-item" :class="{ active: isLiked }" @tap="onLike">
        <view class="interaction-icon-wrapper">
          <text class="interaction-icon">{{ isLiked ? '❤️' : '🤍' }}</text>
        </view>
        <text class="interaction-text">{{ guide.likeCount || 0 }}</text>
      </view> -->
      <view class="interaction-item" :class="{ active: isFavorited }" @tap="onFavorite">
        <view class="interaction-icon-wrapper">
          <text class="interaction-icon">{{ isFavorited ? '⭐' : '☆' }}</text>
        </view>
        <text class="interaction-text">{{ guide.favoriteCount || 0 }}</text>
      </view>
      <view class="interaction-item" @tap="scrollToComments">
        <view class="interaction-icon-wrapper">
          <text class="interaction-icon">💬</text>
        </view>
        <text class="interaction-text">{{ guide.commentCount || 0 }}</text>
      </view>
      <view class="interaction-item" @tap="onShare">
        <view class="interaction-icon-wrapper">
          <text class="interaction-icon">📤</text>
        </view>
        <text class="interaction-text">分享</text>
      </view>
    </view>

    <!-- 攻略内容 -->
    <view class="content-section">
      <view class="content-card">
        <view class="content-body">
          <rich-text class="content-text" :nodes="guide.content"></rich-text>
        </view>
        
        <!-- 关联景点 -->
        <view class="attraction-card" v-if="guide.attraction" @tap="goToAttraction(guide.attraction)">
          <image
            class="attraction-cover"
            :src="guide.attraction.coverImage || '/static/placeholder.png'"
            mode="aspectFill"
          ></image>
          <view class="attraction-info">
            <text class="attraction-name">{{ guide.attraction.name }}</text>
            <view class="attraction-meta">
              <view class="meta-item">
                <text class="meta-icon">📍</text>
                <text class="meta-text">{{ guide.attraction.address || '未知位置' }}</text>
              </view>
              <view class="meta-item">
                <text class="meta-icon">⭐</text>
                <text class="meta-text">{{ guide.attraction.rating || 0 }}分</text>
              </view>
            </view>
            <view class="attraction-tags">
              <text class="attraction-tag" v-if="guide.attraction.category">{{ guide.attraction.category }}</text>
              <text class="attraction-tag price" v-if="guide.attraction.minPrice">
                ¥{{ guide.attraction.minPrice }}起
              </text>
            </view>
          </view>
          <view class="go-btn">
            <text class="go-text">去游玩</text>
          </view>
        </view>

        <!-- 实用贴士 -->
        <!-- <view class="tips-section" v-if="guide.tips">
          <view class="tips-header">
            <text class="tips-icon">💡</text>
            <text class="tips-title">实用贴士</text>
          </view>
          <text class="tips-content">{{ guide.tips }}</text>
        </view> -->
      </view>
    </view>

    <!-- 评论区 -->
    <view class="comments-section" id="comments">
      <view class="comments-header">
        <text class="comments-title">评论</text>
        <text class="comments-count">({{ commentTotal  }})</text>
      </view>

      <view class="comment-input-card">
        <image
          class="comment-user-avatar"
          :src="userInfo?.avatar || '/static/avatar-default.png'"
          mode="aspectFill"
        ></image>
        <view class="comment-input-wrapper">
          <input
            class="comment-input"
            type="text"
            v-model="commentContent"
            placeholder="写下你的评论..."
            placeholder-class="comment-placeholder"
            @confirm="onSubmitComment"
          />
          <button 
            class="comment-submit-btn"
            :disabled="!commentContent.trim()"
            @tap="onSubmitComment"
            hover-class="none"
          >
            <text class="submit-icon">➤</text>
          </button>
        </view>
      </view>

      <view class="comments-list">
        <view v-if="loadingComments" class="loading-state">
          <text class="loading-text">加载评论中...</text>
        </view>
        <view v-else-if="comments.length === 0" class="empty-state">
          <text class="empty-icon">💬</text>
          <text class="empty-text">暂无评论，快来抢沙发吧！</text>
        </view>
        <view v-else class="comment-items">
          <view
            class="comment-item"
            v-for="comment in comments"
            :key="comment.id"
          >
            <image
              class="comment-avatar"
              :src="comment.user?.avatar || '/static/avatar-default.png'"
              mode="aspectFill"
              @error="handleImageError"
            ></image>
            <view class="comment-body">
              <view class="comment-header">
                <view class="comment-user-info">
                  <text class="comment-author">{{ comment.user ? comment.user.nickname : "匿名用户" }}</text>
                  <text class="comment-time">{{ formatTime(comment.createTime) }}</text>
                </view>
                <view class="comment-like" @tap="onLikeComment(comment)">
                  <text class="like-icon">{{ comment.isLiked ? '❤️' : '🤍' }}</text>
                  <text class="like-count">{{ comment.likeCount || 0 }}</text>
                </view>
              </view>
              <text class="comment-text">{{ comment.content }}</text>
              
              <view class="reply-section" v-if="comment.replies && comment.replies.length > 0">
                <view class="reply-item" v-for="reply in comment.replies" :key="reply.id">
                  <text class="reply-author">{{ reply.user?.nickname || '匿名' }}:</text>
                  <text class="reply-content">{{ reply.content }}</text>
                </view>
              </view>

              <view class="comment-actions">
                <view class="action-item" @tap="onReplyComment(comment)">
                  <text class="action-icon">💬</text>
                  <text class="action-text">回复</text>
                </view>
              </view>

              <view class="reply-input-card" v-if="replyTo?.id === comment.id">
                <input
                  class="reply-input"
                  type="text"
                  v-model="replyContent"
                  placeholder="写下你的回复..."
                  placeholder-class="reply-placeholder"
                  @confirm="onSubmitReply"
                  auto-focus
                />
                <view class="reply-btns">
                  <view class="reply-cancel-btn" @tap="cancelReply">
                    <text>取消</text>
                  </view>
                  <view class="reply-confirm-btn" :class="{ disabled: !replyContent.trim() }" @tap="onSubmitReply">
                    <text>发送</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="bottom-bar">
      <view class="bottom-input" @tap="focusComment">
        <text class="bottom-input-icon">💬</text>
        <text class="bottom-input-placeholder">说点什么...</text>
      </view>
      <view class="bottom-actions">
        <!-- <view class="bottom-action" :class="{ active: isLiked }" @tap="onLike">
          <text class="bottom-action-icon">{{ isLiked ? '❤️' : '🤍' }}</text>
          <text class="bottom-action-text">{{ guide.likeCount || 0 }}</text>
        </view> -->
        <view class="bottom-action" :class="{ active: isFavorited }" @tap="onFavorite">
          <text class="bottom-action-icon">{{ isFavorited ? '⭐' : '☆' }}</text>
          <text class="bottom-action-text">{{ guide.favoriteCount || 0 }}</text>
        </view>
        <view class="bottom-action" @tap="onShare">
          <text class="bottom-action-icon">📤</text>
          <text class="bottom-action-text">分享</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import {
  getGuideDetail,
  getComments,
  createComment,
  likeGuide,
  likeComment,
  checkFavorite,
  toggleFavorite,
  getFavoriteCount
} from "@/api/index.js";

export default {
  data() {
    return {
      guideId: 0,
      guide: {
        id: 0,
        title: "",
        content: "",
        coverImage: "",
        createTime: "",
        viewCount: 0,
        likeCount: 0,
        favoriteCount: 0,
        commentCount: 0, // 这个字段主要用于互动栏的角标
        tags: "",
        user: null,
        attraction: null,
      },
      loading: true,
      loadingComments: false,
      isLiked: false,
      isFavorited: false,
      commentContent: "",
      comments: [],       // 当前页的评论列表
      commentTotal: 0,    // 【新增】评论总数
      userInfo: null,
      replyTo: null,
      replyContent: "",
      isSubmitting: false,
      
      // 分页参数
      currentPage: 0,
      pageSize: 10,
      hasMore: true,
    };
  },
  onLoad(options) {
    let id = options.id;
    if (typeof id === "object" && id !== null) {
      id = id.id || id.toString();
    }

    if (id) {
      this.guideId = Number(id);
      this.loadGuideDetail(this.guideId);
    } else {
      uni.showToast({ title: "攻略ID无效", icon: "none" });
      setTimeout(() => uni.navigateBack(), 1500);
    }
    
    this.loadUserInfo();
  },
  onShareAppMessage() {
    return {
      title: this.guide.title || "精彩游记",
      path: `/pages/community/detail?id=${this.guide.id}`,
      imageUrl: this.guide.coverImage,
    };
  },
  methods: {
    goBack() {
      uni.navigateBack();
    },

    handleImageError(event) {
      if(event.target) {
        event.target.src = "/static/placeholder.png";
      }
    },

    parseTags(tagsStr) {
      if (!tagsStr) return [];
      return tagsStr.split(",").map((tag) => tag.trim()).filter((tag) => tag);
    },

    formatTime(time) {
      if (!time) return "";
      const date = new Date(time);
      const now = new Date();
      const diff = (now - date) / 1000;

      if (diff < 60) return "刚刚";
      if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
      if (diff < 2592000) return `${Math.floor(diff / 86400)}天前`;
      
      return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
    },

    loadUserInfo() {
      try {
        const userInfoStr = uni.getStorageSync("userInfo");
        if (userInfoStr) {
          this.userInfo = typeof userInfoStr === 'string' ? JSON.parse(userInfoStr) : userInfoStr;
        }
      } catch (e) {
        console.error("读取用户信息失败", e);
        this.userInfo = null;
      }
    },

    async loadGuideDetail(id) {
      try {
        this.loading = true;
        const res = await getGuideDetail(id);
        
        let detailData = null;
        if (res && res.code === 200 && res.data) {
          detailData = res.data; 
        } else if (res && res.id) {
          detailData = res;
        }

        if (!detailData || !detailData.id) {
          throw new Error("数据格式异常或攻略不存在");
        }

        this.guide = detailData;
        
        if (typeof this.guide.content !== 'string') {
           this.guide.content = String(this.guide.content || "");
        }

        // 加载评论
        this.loadComments();
        
        if (this.userInfo && this.userInfo.id) {
          this.initFavoriteStatus(id);
        }

        this.refreshFavoriteCount();

      } catch (error) {
        console.error("加载详情失败:", error);
        uni.showToast({ title: "加载失败：" + (error.message || "未知错误"), icon: "none" });
      } finally {
        this.loading = false;
      }
    },

    async refreshFavoriteCount() {
      try {
        const res = await getFavoriteCount(this.guide.id, 'GUIDE');
        let count = null;

        if (res && res.code === 200) {
          if (typeof res.data === 'number') count = res.data;
          else if (res.data && typeof res.data.data === 'number') count = res.data.data;
        } else if (typeof res === 'number') {
          count = res;
        } else if (res && typeof res.data === 'number') {
          count = res.data;
        }

        if (typeof count === 'number' && count >= 0) {
          this.guide.favoriteCount = count;
          return true;
        }
        return false;
      } catch (error) {
        console.error("刷新收藏数量失败", error);
        return false;
      }
    },

    async initFavoriteStatus(guideId) {
      if (!this.userInfo || !this.userInfo.id) return;
      try {
        const res = await checkFavorite(this.userInfo.id, guideId, 'GUIDE');
        let rawData = res.data || res;
        if (rawData && typeof rawData === 'object' && rawData.data !== undefined && rawData.isFavorited === undefined) {
            rawData = rawData.data;
        }
        if (typeof rawData === 'string') {
            try { rawData = JSON.parse(rawData); } catch(e){}
        }
        if (rawData && rawData.isFavorited !== undefined) {
          this.isFavorited = rawData.isFavorited;
        }
      } catch (e) {
        console.warn("获取收藏状态失败", e);
      }
    },

    /**
     * 【核心修改】加载评论列表，适配分页接口
     */
    async loadComments() {
      try {
        this.loadingComments = true;
        // 调用分页接口，传递 page 和 size
        const res = await getComments(this.guideId, this.currentPage, this.pageSize);
        
        // 适配后端返回结构：{ code: 200, data: { list: [...], total: 100, ... } }
        let responseData = res;
        if (res && res.code === 200 && res.data) {
          responseData = res.data;
        }

        if (responseData && responseData.list) {
          this.comments = responseData.list;
          this.commentTotal = responseData.total || 0;
          
          // 更新攻略对象上的评论角标数（保持同步）
          this.guide.commentCount = this.commentTotal;
        } else {
          // 兼容旧格式或直接返回数组的情况（虽然我们现在改了后端，但做个兜底）
          this.comments = Array.isArray(responseData) ? responseData : [];
          this.commentTotal = this.comments.length;
          this.guide.commentCount = this.commentTotal;
        }
      } catch (error) {
        console.error("加载评论失败:", error);
        uni.showToast({ title: "评论加载失败", icon: "none" });
        this.comments = [];
        this.commentTotal = 0;
      } finally {
        this.loadingComments = false;
      }
    },

    focusComment() {
      this.scrollToComments();
    },

    scrollToComments() {
      uni.pageScrollTo({ 
        selector: "#comments", 
        duration: 300,
        offset: 100 
      });
    },

    /**
     * 【核心修改】提交评论，去除重复定义，逻辑简化
     */
    async onSubmitComment() {
      if (this.isSubmitting) return;
      
      const content = this.commentContent ? this.commentContent.trim() : '';
      
      if (!content) {
        uni.showToast({ title: "请输入评论内容", icon: "none" });
        return;
      }
      
      if (!this.userInfo || !this.userInfo.id) {
        uni.showToast({ title: "请先登录", icon: "none" });
        return;
      }

      this.isSubmitting = true;
      uni.showLoading({ title: '发送中...', mask: true });

      try {
        const res = await createComment({
          guideId: this.guide.id,
          userId: this.userInfo.id,
          content: content,
        });

        // 统一处理响应数据
        let newComment = null;
        if (res && res.code === 200 && res.data) {
           newComment = res.data; // 假设后端直接返回 Comment 对象
        } else if (res && res.id) {
           newComment = res;
        }

        if (newComment) {
          // 数据补全
          if (!newComment.user) newComment.user = { ...this.userInfo };
          if (!newComment.createTime) newComment.createTime = new Date().toISOString();
          if (newComment.likeCount === undefined) newComment.likeCount = 0;
          if (!newComment.replies) newComment.replies = [];

          // 更新列表：插入到最前面
          this.comments.unshift(newComment);
          
          // 更新总数
          this.commentTotal++;
          this.guide.commentCount = this.commentTotal;

          // 清空输入框
          this.commentContent = "";
          
          uni.hideLoading();
          uni.showToast({ title: "评论成功", icon: "success" });
        } else {
          throw new Error(res.msg || "提交失败");
        }
      } catch (error) {
        console.error("评论提交失败:", error);
        uni.hideLoading();
        uni.showToast({ title: error.message || "评论失败", icon: "none" });
      } finally {
        this.isSubmitting = false;
      }
    },

    async onLike() {
      if (!this.userInfo) {
        uni.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      try {
        this.isLiked = !this.isLiked;
        this.guide.likeCount += this.isLiked ? 1 : -1;
        await likeGuide(this.guide.id);
        uni.showToast({ title: this.isLiked ? "点赞成功" : "已取消点赞", icon: "none" });
      } catch (error) {
        this.isLiked = !this.isLiked;
        this.guide.likeCount += this.isLiked ? -1 : 1;
        uni.showToast({ title: "操作失败", icon: "none" });
      }
    },

    async onFavorite() {
      if (!this.userInfo || !this.userInfo.id) {
        uni.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      uni.showLoading({ title: '处理中...', mask: true });
      const oldCount = this.guide.favoriteCount;
      const wasFavorited = this.isFavorited;

      try {
        const res = await toggleFavorite(this.userInfo.id, this.guide.id, 'GUIDE');
        let rawData = res.data || res;
        // 解析嵌套 data
        if (rawData && typeof rawData === 'object' && rawData.data !== undefined && rawData.isFavorited === undefined) {
            rawData = rawData.data;
        }
        if (typeof rawData === 'string') {
            try { rawData = JSON.parse(rawData); } catch(e){}
        }

        if (rawData && rawData.isFavorited !== undefined) {
          this.isFavorited = rawData.isFavorited;
          await this.refreshFavoriteCount();
          
          // 本地缓存逻辑
          let favoriteGuideIds = uni.getStorageSync('favoriteGuideIds') || [];
          if (this.isFavorited) {
            if (!favoriteGuideIds.includes(this.guide.id)) favoriteGuideIds.push(this.guide.id);
          } else {
            favoriteGuideIds = favoriteGuideIds.filter(id => id !== this.guide.id);
          }
          uni.setStorageSync('favoriteGuideIds', favoriteGuideIds);
          
          uni.showToast({ title: this.isFavorited ? "收藏成功" : "已取消收藏", icon: "success" });
        } else {
          throw new Error("状态解析失败");
        }
      } catch (error) {
        this.isFavorited = wasFavorited;
        this.guide.favoriteCount = oldCount;
        uni.showToast({ title: "操作失败", icon: "none" });
      } finally {
        uni.hideLoading();
      }
    },

    onShare() {
      // #ifdef MP-WEIXIN
      uni.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage", "shareTimeline"] });
      // #endif
      // #ifndef MP-WEIXIN
      uni.showToast({ title: "分享功能仅在微信小程序可用", icon: "none" });
      // #endif
    },

    onMore() {
      uni.showActionSheet({
        itemList: ["复制链接", "举报"],
        success: (res) => {
          if (res.tapIndex === 0) {
            const url = `https://your-domain.com/pages/community/detail?id=${this.guide.id}`;
            uni.setClipboardData({ data: url, success: () => uni.showToast({title: '链接已复制', icon:'none'}) });
          } else if (res.tapIndex === 1) {
            uni.showToast({ title: "举报功能开发中", icon: "none" });
          }
        },
      });
    },

    async onLikeComment(comment) {
      if (!this.userInfo) {
        uni.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      try {
        comment.isLiked = !comment.isLiked;
        comment.likeCount += comment.isLiked ? 1 : -1;
        await likeComment(comment.id);
      } catch (error) {
        comment.isLiked = !comment.isLiked;
        comment.likeCount += comment.isLiked ? -1 : 1;
        uni.showToast({ title: "操作失败", icon: "none" });
      }
    },

    onReplyComment(comment) {
      if (!this.userInfo) {
        uni.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      this.replyTo = comment;
      this.replyContent = "";
      // 简单的滚动，实际项目中可能需要更精确的计算
      uni.pageScrollTo({ duration: 300, offset: uni.pageInfo.windowHeight - 100 });
    },

    cancelReply() {
      this.replyTo = null;
      this.replyContent = "";
    },

    /**
     * 提交回复逻辑 (注意：后端需要支持回复接口)
     * 假设 createComment 也能处理 parentId，或者你需要一个专门的 createReply 接口
     * 这里假设你的 createComment 请求体中可以传 parentId
     */
    async onSubmitReply() {
      if (!this.replyContent.trim()) {
        uni.showToast({ title: "请输入回复内容", icon: "none" });
        return;
      }
      if (!this.replyTo) return;

      this.isSubmitting = true;
      try {
        // 注意：这里需要确保你的 createComment 接口支持 parentId 参数
        // 如果后端接口是单独的 createReply，请替换为对应的 api 函数
        const res = await createComment({
          guideId: this.guide.id,
          userId: this.userInfo.id,
          content: this.replyContent.trim(),
          parentId: this.replyTo.id // 关键：带上父评论ID
        });

        let newReply = res.data || res;
        if (newReply) {
           if (!newReply.user) newReply.user = { ...this.userInfo };
           if (!newReply.createTime) newReply.createTime = new Date().toISOString();

           // 本地追加回复到父评论的 replies 数组
           if (!this.replyTo.replies) {
             this.$set(this.replyTo, 'replies', []); // Vue 2 响应式添加数组
           }
           this.replyTo.replies.push(newReply);
           
           // 更新总数
           this.commentTotal++;
           this.guide.commentCount = this.commentTotal;

           this.cancelReply();
           uni.showToast({ title: "回复成功", icon: "success" });
        }
      } catch (error) {
        uni.showToast({ title: "回复失败", icon: "none" });
      } finally {
        this.isSubmitting = false;
      }
    },

    goToAttraction(attraction) {
      if (!attraction || !attraction.id) return;
      uni.navigateTo({ url: `/pages/attractions/detail?id=${attraction.id}` });
    },
  },
};
</script>

<style scoped>
/* 容器基础样式 */
.guide-detail-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%);
  padding-bottom: 140rpx; /* 留出底部栏空间 */
}

/* 封面区域 */
.cover-section {
  position: relative;
  height: 500rpx;
  width: 100%;
}

.cover-image {
  width: 100%;
  height: 100%;
  display: block;
}

.cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.top-bar {
  position: absolute;
  top: 60rpx; /* 避开状态栏 */
  left: 0;
  right: 0;
  padding: 0 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 10;
}

.back-btn, .action-btn {
  width: 70rpx;
  height: 70rpx;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10rpx);
}

.back-icon, .action-icon {
  font-size: 32rpx;
  color: #ffffff;
  line-height: 1;
}

.action-btns {
  display: flex;
  gap: 20rpx;
}

.cover-gradient {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 250rpx;
  background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
}

/* 信息卡片 */
.info-card {
  background: #ffffff;
  border-radius: 40rpx 40rpx 0 0;
  margin-top: -60rpx;
  position: relative;
  padding: 50rpx 40rpx 40rpx;
  box-shadow: 0 -10rpx 40rpx rgba(0, 0, 0, 0.05);
  z-index: 5;
}

.guide-title {
  font-size: 44rpx;
  font-weight: bold;
  color: #1a1a2e;
  line-height: 1.4;
  margin-bottom: 30rpx;
  display: block;
}

.author-row {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.author-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  margin-right: 20rpx;
  border: 4rpx solid #f0f0ff;
}

.author-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  display: block;
}

.publish-time {
  font-size: 24rpx;
  color: #999;
  margin-top: 6rpx;
  display: block;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.tag {
  padding: 10rpx 24rpx;
  background: linear-gradient(135deg, #e8f4ff 0%, #f0e8ff 100%);
  border-radius: 20rpx;
}

.tag-text {
  font-size: 24rpx;
  color: #667eea;
}

.view-count {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.view-text {
  font-size: 26rpx;
  color: #999;
}

/* 悬浮互动栏 */
.interaction-bar {
  display: flex;
  justify-content: space-around;
  background: #ffffff;
  padding: 24rpx 0;
  margin: 0 40rpx;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.08);
  margin-top: -20rpx;
  position: relative;
  z-index: 10;
}

.interaction-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 20rpx;
  border-radius: 16rpx;
}

.interaction-item:active {
  background: #f5f5f5;
  transform: scale(0.95);
}

.interaction-icon {
  font-size: 44rpx;
  transition: transform 0.2s;
}

.interaction-item.active .interaction-icon {
  transform: scale(1.2);
}

.interaction-text {
  font-size: 24rpx;
  color: #666;
}

/* 内容区域 */
.content-section {
  padding: 40rpx;
}

.content-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.05);
}

.content-text {
  font-size: 32rpx;
  color: #333;
  line-height: 2;
}

/* 深度选择器修正富文本样式 */
.content-text ::deep p {
  margin-bottom: 20rpx;
  text-indent: 2em;
}
.content-text ::deep img {
  max-width: 100%;
  height: auto;
  border-radius: 12rpx;
  margin: 20rpx 0;
  display: block;
}

/* 景点卡片 */
.attraction-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
  border-radius: 20rpx;
  padding: 24rpx;
  margin-top: 40rpx;
  border: 2rpx solid #e8e8ff;
}

.attraction-cover {
  width: 160rpx;
  height: 160rpx;
  border-radius: 16rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.attraction-info {
  flex: 1;
  min-width: 0;
}

.attraction-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #1a1a2e;
  margin-bottom: 12rpx;
  display: block;
}

.attraction-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-bottom: 12rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #666;
}

.attraction-tags {
  display: flex;
  gap: 12rpx;
}

.attraction-tag {
  padding: 8rpx 16rpx;
  background: #f0f0ff;
  border-radius: 12rpx;
  font-size: 22rpx;
  color: #667eea;
}

.attraction-tag.price {
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  color: #ff6b35;
}

.go-btn {
  padding: 16rpx 24rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 24rpx;
  flex-shrink: 0;
}

.go-text {
  font-size: 24rpx;
  color: #ffffff;
  font-weight: 500;
}

/* 实用贴士 */
.tips-section {
  margin-top: 40rpx;
  padding: 30rpx;
  background: linear-gradient(135deg, #fff9e6 0%, #fff3cd 100%);
  border-radius: 20rpx;
  border-left: 8rpx solid #ffc107;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.tips-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #856404;
}

.tips-content {
  font-size: 28rpx;
  color: #666;
  line-height: 1.8;
}

/* 评论区 */
.comments-section {
  padding: 40rpx;
  background: #ffffff;
  margin: 0 40rpx 40rpx;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.05);
}

.comments-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 30rpx;
}

.comments-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #1a1a2e;
}

.comments-count {
  font-size: 28rpx;
  color: #999;
}

.comment-input-card {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f0ff 100%);
  border-radius: 20rpx;
  margin-bottom: 40rpx;
}

.comment-user-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.comment-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  background: #ffffff;
  border-radius: 36rpx;
  padding: 0 24rpx;
  border: 2rpx solid #e8e8ff;
}

.comment-input {
  flex: 1;
  height: 80rpx;
  font-size: 28rpx;
  color: #333;
}

.comment-submit-btn {
  width: 64rpx;
  height: 64rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  padding: 0;
  margin: 0;
  line-height: 0;
}

.submit-icon {
  font-size: 28rpx;
  color: #ffffff;
}

.comment-items {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.comment-item {
  display: flex;
  gap: 20rpx;
}

.comment-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.comment-body {
  flex: 1;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.comment-author {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.comment-time {
  font-size: 22rpx;
  color: #999;
}

.comment-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.8;
  display: block;
}

.reply-section {
  margin-top: 16rpx;
  padding: 20rpx;
  background: #f8f9fa;
  border-radius: 16rpx;
}

.reply-item {
  margin-bottom: 12rpx;
  font-size: 26rpx;
  line-height: 1.6;
}

.reply-author {
  color: #667eea;
  font-weight: 500;
}

.comment-actions {
  display: flex;
  gap: 32rpx;
  margin-top: 16rpx;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.action-text {
  font-size: 26rpx;
  color: #999;
}

.reply-input-card {
  margin-top: 20rpx;
  padding: 20rpx;
  background: #f8f9fa;
  border-radius: 16rpx;
}

.reply-input {
  width: 100%;
  height: 72rpx;
  background: #ffffff;
  border-radius: 36rpx;
  padding: 0 24rpx;
  font-size: 26rpx;
  color: #333;
  border: 2rpx solid #e8e8ff;
  margin-bottom: 16rpx;
  box-sizing: border-box;
}

.reply-btns {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
}

.reply-cancel-btn {
  padding: 12rpx 32rpx;
  background: #f0f0f0;
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #666;
}

.reply-confirm-btn {
  padding: 12rpx 32rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #ffffff;
}

.reply-confirm-btn.disabled {
  opacity: 0.5;
}

/* 底部固定栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 40rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-shadow: 0 -8rpx 30rpx rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.bottom-input {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 36rpx;
  padding: 20rpx 30rpx;
  margin-right: 30rpx;
}

.bottom-input-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
}

.bottom-input-placeholder {
  font-size: 28rpx;
  color: #999;
}

.bottom-actions {
  display: flex;
  gap: 40rpx;
}

.bottom-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.bottom-action-icon {
  font-size: 40rpx;
  transition: transform 0.2s;
}

.bottom-action.active .bottom-action-icon {
  transform: scale(1.2);
}

.bottom-action-text {
  font-size: 22rpx;
  color: #999;
}

/* 通用加载/空状态 */
.loading-state, .empty-state {
  text-align: center;
  padding: 60rpx 0;
}
.empty-icon {
  font-size: 72rpx;
  display: block;
  margin-bottom: 20rpx;
}
.loading-text, .empty-text {
  font-size: 28rpx;
  color: #999;
}
</style>