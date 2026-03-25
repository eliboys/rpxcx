"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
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
        commentCount: 0,
        // 这个字段主要用于互动栏的角标
        tags: "",
        user: null,
        attraction: null
      },
      loading: true,
      loadingComments: false,
      isLiked: false,
      isFavorited: false,
      commentContent: "",
      comments: [],
      // 当前页的评论列表
      commentTotal: 0,
      // 【新增】评论总数
      userInfo: null,
      replyTo: null,
      replyContent: "",
      isSubmitting: false,
      // 分页参数
      currentPage: 0,
      pageSize: 10,
      hasMore: true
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
      common_vendor.index.showToast({ title: "攻略ID无效", icon: "none" });
      setTimeout(() => common_vendor.index.navigateBack(), 1500);
    }
    this.loadUserInfo();
  },
  onShareAppMessage() {
    return {
      title: this.guide.title || "精彩游记",
      path: `/pages/community/detail?id=${this.guide.id}`,
      imageUrl: this.guide.coverImage
    };
  },
  methods: {
    goBack() {
      common_vendor.index.navigateBack();
    },
    handleImageError(event) {
      if (event.target) {
        event.target.src = "/static/placeholder.png";
      }
    },
    parseTags(tagsStr) {
      if (!tagsStr)
        return [];
      return tagsStr.split(",").map((tag) => tag.trim()).filter((tag) => tag);
    },
    formatTime(time) {
      if (!time)
        return "";
      const date = new Date(time);
      const now = /* @__PURE__ */ new Date();
      const diff = (now - date) / 1e3;
      if (diff < 60)
        return "刚刚";
      if (diff < 3600)
        return `${Math.floor(diff / 60)}分钟前`;
      if (diff < 86400)
        return `${Math.floor(diff / 3600)}小时前`;
      if (diff < 2592e3)
        return `${Math.floor(diff / 86400)}天前`;
      return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      });
    },
    loadUserInfo() {
      try {
        const userInfoStr = common_vendor.index.getStorageSync("userInfo");
        if (userInfoStr) {
          this.userInfo = typeof userInfoStr === "string" ? JSON.parse(userInfoStr) : userInfoStr;
        }
      } catch (e) {
        console.error("读取用户信息失败", e);
        this.userInfo = null;
      }
    },
    async loadGuideDetail(id) {
      try {
        this.loading = true;
        const res = await api_index.getGuideDetail(id);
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
        if (typeof this.guide.content !== "string") {
          this.guide.content = String(this.guide.content || "");
        }
        this.loadComments();
        if (this.userInfo && this.userInfo.id) {
          this.initFavoriteStatus(id);
        }
        this.refreshFavoriteCount();
      } catch (error) {
        console.error("加载详情失败:", error);
        common_vendor.index.showToast({ title: "加载失败：" + (error.message || "未知错误"), icon: "none" });
      } finally {
        this.loading = false;
      }
    },
    async refreshFavoriteCount() {
      try {
        const res = await api_index.getFavoriteCount(this.guide.id, "GUIDE");
        let count = null;
        if (res && res.code === 200) {
          if (typeof res.data === "number")
            count = res.data;
          else if (res.data && typeof res.data.data === "number")
            count = res.data.data;
        } else if (typeof res === "number") {
          count = res;
        } else if (res && typeof res.data === "number") {
          count = res.data;
        }
        if (typeof count === "number" && count >= 0) {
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
      if (!this.userInfo || !this.userInfo.id)
        return;
      try {
        const res = await api_index.checkFavorite(this.userInfo.id, guideId, "GUIDE");
        let rawData = res.data || res;
        if (rawData && typeof rawData === "object" && rawData.data !== void 0 && rawData.isFavorited === void 0) {
          rawData = rawData.data;
        }
        if (typeof rawData === "string") {
          try {
            rawData = JSON.parse(rawData);
          } catch (e) {
          }
        }
        if (rawData && rawData.isFavorited !== void 0) {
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
        const res = await api_index.getComments(this.guideId, this.currentPage, this.pageSize);
        let responseData = res;
        if (res && res.code === 200 && res.data) {
          responseData = res.data;
        }
        if (responseData && responseData.list) {
          this.comments = responseData.list;
          this.commentTotal = responseData.total || 0;
          this.guide.commentCount = this.commentTotal;
        } else {
          this.comments = Array.isArray(responseData) ? responseData : [];
          this.commentTotal = this.comments.length;
          this.guide.commentCount = this.commentTotal;
        }
      } catch (error) {
        console.error("加载评论失败:", error);
        common_vendor.index.showToast({ title: "评论加载失败", icon: "none" });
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
      common_vendor.index.pageScrollTo({
        selector: "#comments",
        duration: 300,
        offset: 100
      });
    },
    /**
     * 【核心修改】提交评论，去除重复定义，逻辑简化
     */
    async onSubmitComment() {
      if (this.isSubmitting)
        return;
      const content = this.commentContent ? this.commentContent.trim() : "";
      if (!content) {
        common_vendor.index.showToast({ title: "请输入评论内容", icon: "none" });
        return;
      }
      if (!this.userInfo || !this.userInfo.id) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      this.isSubmitting = true;
      common_vendor.index.showLoading({ title: "发送中...", mask: true });
      try {
        const res = await api_index.createComment({
          guideId: this.guide.id,
          userId: this.userInfo.id,
          content
        });
        let newComment = null;
        if (res && res.code === 200 && res.data) {
          newComment = res.data;
        } else if (res && res.id) {
          newComment = res;
        }
        if (newComment) {
          if (!newComment.user)
            newComment.user = { ...this.userInfo };
          if (!newComment.createTime)
            newComment.createTime = (/* @__PURE__ */ new Date()).toISOString();
          if (newComment.likeCount === void 0)
            newComment.likeCount = 0;
          if (!newComment.replies)
            newComment.replies = [];
          this.comments.unshift(newComment);
          this.commentTotal++;
          this.guide.commentCount = this.commentTotal;
          this.commentContent = "";
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({ title: "评论成功", icon: "success" });
        } else {
          throw new Error(res.msg || "提交失败");
        }
      } catch (error) {
        console.error("评论提交失败:", error);
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: error.message || "评论失败", icon: "none" });
      } finally {
        this.isSubmitting = false;
      }
    },
    async onLike() {
      if (!this.userInfo) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      try {
        this.isLiked = !this.isLiked;
        this.guide.likeCount += this.isLiked ? 1 : -1;
        await api_index.likeGuide(this.guide.id);
        common_vendor.index.showToast({ title: this.isLiked ? "点赞成功" : "已取消点赞", icon: "none" });
      } catch (error) {
        this.isLiked = !this.isLiked;
        this.guide.likeCount += this.isLiked ? -1 : 1;
        common_vendor.index.showToast({ title: "操作失败", icon: "none" });
      }
    },
    async onFavorite() {
      if (!this.userInfo || !this.userInfo.id) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "处理中...", mask: true });
      const oldCount = this.guide.favoriteCount;
      const wasFavorited = this.isFavorited;
      try {
        const res = await api_index.toggleFavorite(this.userInfo.id, this.guide.id, "GUIDE");
        let rawData = res.data || res;
        if (rawData && typeof rawData === "object" && rawData.data !== void 0 && rawData.isFavorited === void 0) {
          rawData = rawData.data;
        }
        if (typeof rawData === "string") {
          try {
            rawData = JSON.parse(rawData);
          } catch (e) {
          }
        }
        if (rawData && rawData.isFavorited !== void 0) {
          this.isFavorited = rawData.isFavorited;
          await this.refreshFavoriteCount();
          let favoriteGuideIds = common_vendor.index.getStorageSync("favoriteGuideIds") || [];
          if (this.isFavorited) {
            if (!favoriteGuideIds.includes(this.guide.id))
              favoriteGuideIds.push(this.guide.id);
          } else {
            favoriteGuideIds = favoriteGuideIds.filter((id) => id !== this.guide.id);
          }
          common_vendor.index.setStorageSync("favoriteGuideIds", favoriteGuideIds);
          common_vendor.index.showToast({ title: this.isFavorited ? "收藏成功" : "已取消收藏", icon: "success" });
        } else {
          throw new Error("状态解析失败");
        }
      } catch (error) {
        this.isFavorited = wasFavorited;
        this.guide.favoriteCount = oldCount;
        common_vendor.index.showToast({ title: "操作失败", icon: "none" });
      } finally {
        common_vendor.index.hideLoading();
      }
    },
    onShare() {
      common_vendor.index.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage", "shareTimeline"] });
    },
    onMore() {
      common_vendor.index.showActionSheet({
        itemList: ["复制链接", "举报"],
        success: (res) => {
          if (res.tapIndex === 0) {
            const url = `https://your-domain.com/pages/community/detail?id=${this.guide.id}`;
            common_vendor.index.setClipboardData({ data: url, success: () => common_vendor.index.showToast({ title: "链接已复制", icon: "none" }) });
          } else if (res.tapIndex === 1) {
            common_vendor.index.showToast({ title: "举报功能开发中", icon: "none" });
          }
        }
      });
    },
    async onLikeComment(comment) {
      if (!this.userInfo) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      try {
        comment.isLiked = !comment.isLiked;
        comment.likeCount += comment.isLiked ? 1 : -1;
        await api_index.likeComment(comment.id);
      } catch (error) {
        comment.isLiked = !comment.isLiked;
        comment.likeCount += comment.isLiked ? -1 : 1;
        common_vendor.index.showToast({ title: "操作失败", icon: "none" });
      }
    },
    onReplyComment(comment) {
      if (!this.userInfo) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      this.replyTo = comment;
      this.replyContent = "";
      common_vendor.index.pageScrollTo({ duration: 300, offset: common_vendor.index.pageInfo.windowHeight - 100 });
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
        common_vendor.index.showToast({ title: "请输入回复内容", icon: "none" });
        return;
      }
      if (!this.replyTo)
        return;
      this.isSubmitting = true;
      try {
        const res = await api_index.createComment({
          guideId: this.guide.id,
          userId: this.userInfo.id,
          content: this.replyContent.trim(),
          parentId: this.replyTo.id
          // 关键：带上父评论ID
        });
        let newReply = res.data || res;
        if (newReply) {
          if (!newReply.user)
            newReply.user = { ...this.userInfo };
          if (!newReply.createTime)
            newReply.createTime = (/* @__PURE__ */ new Date()).toISOString();
          if (!this.replyTo.replies) {
            this.$set(this.replyTo, "replies", []);
          }
          this.replyTo.replies.push(newReply);
          this.commentTotal++;
          this.guide.commentCount = this.commentTotal;
          this.cancelReply();
          common_vendor.index.showToast({ title: "回复成功", icon: "success" });
        }
      } catch (error) {
        common_vendor.index.showToast({ title: "回复失败", icon: "none" });
      } finally {
        this.isSubmitting = false;
      }
    },
    goToAttraction(attraction) {
      if (!attraction || !attraction.id)
        return;
      common_vendor.index.navigateTo({ url: `/pages/attractions/detail?id=${attraction.id}` });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a, _b;
  return common_vendor.e({
    a: $data.guide.coverImage || "/static/placeholder.png",
    b: common_vendor.o((...args) => $options.handleImageError && $options.handleImageError(...args)),
    c: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    d: common_vendor.o((...args) => $options.onShare && $options.onShare(...args)),
    e: common_vendor.o((...args) => $options.onMore && $options.onMore(...args)),
    f: common_vendor.t($data.guide.title),
    g: ((_a = $data.guide.user) == null ? void 0 : _a.avatar) || "/static/avatar/default.png",
    h: common_vendor.o((...args) => $options.handleImageError && $options.handleImageError(...args)),
    i: common_vendor.t($data.guide.user ? $data.guide.user.nickname : "匿名用户"),
    j: common_vendor.t($options.formatTime($data.guide.createTime)),
    k: $data.guide.tags && $options.parseTags($data.guide.tags).length > 0
  }, $data.guide.tags && $options.parseTags($data.guide.tags).length > 0 ? {
    l: common_vendor.f($options.parseTags($data.guide.tags), (tag, index, i0) => {
      return {
        a: common_vendor.t(tag),
        b: index
      };
    })
  } : {}, {
    m: common_vendor.t($data.guide.viewCount || 0),
    n: common_vendor.t($data.isFavorited ? "⭐" : "☆"),
    o: common_vendor.t($data.guide.favoriteCount || 0),
    p: $data.isFavorited ? 1 : "",
    q: common_vendor.o((...args) => $options.onFavorite && $options.onFavorite(...args)),
    r: common_vendor.t($data.guide.commentCount || 0),
    s: common_vendor.o((...args) => $options.scrollToComments && $options.scrollToComments(...args)),
    t: common_vendor.o((...args) => $options.onShare && $options.onShare(...args)),
    v: $data.guide.content,
    w: $data.guide.attraction
  }, $data.guide.attraction ? common_vendor.e({
    x: $data.guide.attraction.coverImage || "/static/placeholder.png",
    y: common_vendor.t($data.guide.attraction.name),
    z: common_vendor.t($data.guide.attraction.address || "未知位置"),
    A: common_vendor.t($data.guide.attraction.rating || 0),
    B: $data.guide.attraction.category
  }, $data.guide.attraction.category ? {
    C: common_vendor.t($data.guide.attraction.category)
  } : {}, {
    D: $data.guide.attraction.minPrice
  }, $data.guide.attraction.minPrice ? {
    E: common_vendor.t($data.guide.attraction.minPrice)
  } : {}, {
    F: common_vendor.o(($event) => $options.goToAttraction($data.guide.attraction))
  }) : {}, {
    G: common_vendor.t($data.commentTotal),
    H: ((_b = $data.userInfo) == null ? void 0 : _b.avatar) || "/static/avatar-default.png",
    I: common_vendor.o((...args) => $options.onSubmitComment && $options.onSubmitComment(...args)),
    J: $data.commentContent,
    K: common_vendor.o(($event) => $data.commentContent = $event.detail.value),
    L: !$data.commentContent.trim(),
    M: common_vendor.o((...args) => $options.onSubmitComment && $options.onSubmitComment(...args)),
    N: $data.loadingComments
  }, $data.loadingComments ? {} : $data.comments.length === 0 ? {} : {
    P: common_vendor.f($data.comments, (comment, k0, i0) => {
      var _a2, _b2, _c;
      return common_vendor.e({
        a: ((_a2 = comment.user) == null ? void 0 : _a2.avatar) || "/static/avatar-default.png",
        b: common_vendor.o((...args) => $options.handleImageError && $options.handleImageError(...args), comment.id),
        c: common_vendor.t(comment.user ? comment.user.nickname : "匿名用户"),
        d: common_vendor.t($options.formatTime(comment.createTime)),
        e: common_vendor.t(comment.isLiked ? "❤️" : "🤍"),
        f: common_vendor.t(comment.likeCount || 0),
        g: common_vendor.o(($event) => $options.onLikeComment(comment), comment.id),
        h: common_vendor.t(comment.content),
        i: comment.replies && comment.replies.length > 0
      }, comment.replies && comment.replies.length > 0 ? {
        j: common_vendor.f(comment.replies, (reply, k1, i1) => {
          var _a3;
          return {
            a: common_vendor.t(((_a3 = reply.user) == null ? void 0 : _a3.nickname) || "匿名"),
            b: common_vendor.t(reply.content),
            c: reply.id
          };
        })
      } : {}, {
        k: common_vendor.o(($event) => $options.onReplyComment(comment), comment.id),
        l: ((_b2 = $data.replyTo) == null ? void 0 : _b2.id) === comment.id
      }, ((_c = $data.replyTo) == null ? void 0 : _c.id) === comment.id ? {
        m: common_vendor.o((...args) => $options.onSubmitReply && $options.onSubmitReply(...args), comment.id),
        n: $data.replyContent,
        o: common_vendor.o(($event) => $data.replyContent = $event.detail.value, comment.id),
        p: common_vendor.o((...args) => $options.cancelReply && $options.cancelReply(...args), comment.id),
        q: !$data.replyContent.trim() ? 1 : "",
        r: common_vendor.o((...args) => $options.onSubmitReply && $options.onSubmitReply(...args), comment.id)
      } : {}, {
        s: comment.id
      });
    })
  }, {
    O: $data.comments.length === 0,
    Q: common_vendor.o((...args) => $options.focusComment && $options.focusComment(...args)),
    R: common_vendor.t($data.isFavorited ? "⭐" : "☆"),
    S: common_vendor.t($data.guide.favoriteCount || 0),
    T: $data.isFavorited ? 1 : "",
    U: common_vendor.o((...args) => $options.onFavorite && $options.onFavorite(...args)),
    V: common_vendor.o((...args) => $options.onShare && $options.onShare(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-88eb7588"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/community/detail.vue"]]);
_sfc_main.__runtimeHooks = 2;
wx.createPage(MiniProgramPage);
