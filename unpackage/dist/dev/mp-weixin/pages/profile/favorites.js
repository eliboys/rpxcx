"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      statusBarHeight: 0,
      userId: 0,
      favoriteList: [],
      loading: false,
      isRefreshing: false,
      hasMore: true,
      // 当前接口不分页，默认为 true 或根据逻辑控制
      // 本地图片错误处理映射
      imageErrorMap: {}
    };
  },
  onLoad() {
    this.statusBarHeight = common_vendor.index.getSystemInfoSync().statusBarHeight;
    const userInfo = common_vendor.index.getStorageSync("userInfo");
    if (userInfo) {
      const userObj = typeof userInfo === "string" ? JSON.parse(userInfo) : userInfo;
      this.userId = userObj.id;
      this.loadFavorites();
    } else {
      common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      setTimeout(() => common_vendor.index.navigateBack(), 1500);
    }
  },
  onShow() {
    this.loadFavorites();
  },
  methods: {
    goBack() {
      common_vendor.index.navigateBack();
    },
    goToExplore() {
      common_vendor.index.switchTab({ url: "/pages/community/index" });
    },
    goToDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/community/detail?id=${id}`
      });
    },
    handleImageError(e, index) {
      this.$set(this.imageErrorMap, index, true);
    },
    getSafeImage(item, index) {
      if (this.imageErrorMap[index]) {
        return "/static/placeholder.png";
      }
      return item.coverImage || "/static/placeholder.png";
    },
    /**
     * 加载收藏列表
     */
    async loadFavorites() {
      if (this.loading && !this.isRefreshing)
        return;
      try {
        if (this.isRefreshing) {
          this.isRefreshing = false;
        } else {
          this.loading = true;
        }
        const res = await api_index.getUserFavoriteGuides(this.userId);
        let list = [];
        if (res && res.code === 200) {
          list = res.data || [];
        } else if (Array.isArray(res)) {
          list = res;
        }
        if (this.isRefreshing) {
          this.favoriteList = list;
          this.hasMore = list.length === 0;
          common_vendor.index.stopPullDownRefresh();
        } else {
          this.favoriteList = list;
          this.hasMore = false;
        }
      } catch (error) {
        console.error("加载收藏失败", error);
        common_vendor.index.showToast({ title: "加载失败", icon: "none" });
      } finally {
        this.loading = false;
        this.isRefreshing = false;
        setTimeout(() => {
          this.isRefreshing = false;
        }, 500);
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
      if (!this.hasMore || this.loading)
        return;
    },
    /**
     * 格式化数字 (例如 1200 -> 1.2k)
     */
    formatNumber(num) {
      if (!num && num !== 0)
        return "0";
      if (num >= 1e4) {
        return (num / 1e4).toFixed(1) + "w";
      }
      if (num >= 1e3) {
        return (num / 1e3).toFixed(1) + "k";
      }
      return num.toString();
    },
    /**
     * 取消收藏
     */
    async removeFavorite(guideId, index) {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要取消收藏这篇攻略吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              const userInfo = common_vendor.index.getStorageSync("userInfo");
              const userObj = typeof userInfo === "string" ? JSON.parse(userInfo) : userInfo;
              common_vendor.index.showLoading({ title: "操作中...", mask: true });
              await api_index.toggleFavorite(userObj.id, guideId, "GUIDE");
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({ title: "已取消收藏", icon: "success" });
              this.favoriteList.splice(index, 1);
              if (this.favoriteList.length === 0) {
              }
            } catch (error) {
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({ title: "操作失败", icon: "none" });
            }
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: !$data.loading && $data.favoriteList.length === 0
  }, !$data.loading && $data.favoriteList.length === 0 ? {
    b: common_vendor.o((...args) => $options.goToExplore && $options.goToExplore(...args))
  } : common_vendor.e({
    c: common_vendor.f($data.favoriteList, (item, index, i0) => {
      var _a, _b;
      return common_vendor.e({
        a: item.coverImage || "/static/placeholder.png",
        b: common_vendor.o(($event) => $options.handleImageError($event, index), item.id),
        c: item.isRecommended
      }, item.isRecommended ? {} : {}, {
        d: common_vendor.o(($event) => $options.removeFavorite(item.id, index), item.id),
        e: common_vendor.t(item.title),
        f: ((_a = item.user) == null ? void 0 : _a.avatar) || "/static/avatar/default.png",
        g: common_vendor.t(((_b = item.user) == null ? void 0 : _b.nickname) || "未知用户"),
        h: common_vendor.t($options.formatNumber(item.viewCount)),
        i: item.id,
        j: common_vendor.o(($event) => $options.goToDetail(item.id), item.id)
      });
    }),
    d: $data.loading && $data.favoriteList.length > 0
  }, $data.loading && $data.favoriteList.length > 0 ? {} : {}, {
    e: !$data.hasMore && $data.favoriteList.length > 0
  }, !$data.hasMore && $data.favoriteList.length > 0 ? {} : {}), {
    f: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args)),
    g: common_vendor.o((...args) => $options.onRefresh && $options.onRefresh(...args)),
    h: $data.isRefreshing
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-27b641db"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/profile/favorites.vue"]]);
wx.createPage(MiniProgramPage);
