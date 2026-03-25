"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      userInfo: {},
      isLoggedIn: false,
      isVip: false,
      userLevel: "",
      userStats: {
        orders: 0,
        favorites: 0,
        points: 0
      },
      orderCount: 0
    };
  },
  // 1. 页面首次加载时执行
  onLoad() {
    this.refreshPageData();
  },
  // 2. 页面每次显示时执行（包括从其他页面返回）
  onShow() {
    console.log("页面重新显示，正在刷新数据...");
    this.refreshPageData();
  },
  methods: {
    /**
     * 核心刷新方法：统一处理登录状态检查和数据获取
     */
    refreshPageData() {
      this.checkLoginStatus();
      if (this.isLoggedIn) {
        this.fetchUserData();
      }
    },
    checkLoginStatus() {
      const token = common_vendor.index.getStorageSync("token");
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      const wasLoggedIn = this.isLoggedIn;
      this.isLoggedIn = !!token && !!userInfo;
      if (wasLoggedIn !== this.isLoggedIn) {
        console.log("登录状态变更:", this.isLoggedIn);
      }
      this.userInfo = userInfo || {};
    },
    /**
     * 模拟获取最新用户数据（实际项目中请替换为 uni.request 请求后端 API）
     */
    fetchUserData() {
      console.log("正在从服务器同步最新用户数据...");
      this.isVip = Math.random() > 0.7;
      this.userLevel = this.isVip ? "VIP" : "Lv." + Math.floor(Math.random() * 5 + 1);
      this.userStats = {
        orders: Math.floor(Math.random() * 10),
        favorites: Math.floor(Math.random() * 20),
        points: Math.floor(Math.random() * 2e3)
      };
      this.orderCount = this.userStats.orders;
    },
    formatPhone(phone) {
      if (!phone)
        return "";
      return phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
    },
    onUserInfoTap() {
      if (!this.isLoggedIn) {
        this.onLoginTap();
      }
    },
    onOrdersTap() {
      if (!this.isLoggedIn) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/profile/orders" });
    },
    onFavoritesTap() {
      if (!this.isLoggedIn) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/profile/favorites" });
    },
    onMyGuidesTap() {
      if (!this.isLoggedIn) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/community/myGuides" });
    },
    onSettingsTap() {
      if (!this.isLoggedIn) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/profile/settings" });
    },
    onAboutTap() {
      common_vendor.index.showModal({
        title: "关于我们",
        content: "Travel Plus - 探索世界，记录美好\n版本 1.0.0",
        showCancel: false
      });
    },
    onLogoutTap() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.removeStorageSync("userInfo");
            common_vendor.index.removeStorageSync("userId");
            this.isLoggedIn = false;
            this.userInfo = {};
            this.userStats = { orders: 0, favorites: 0, points: 0 };
            common_vendor.index.showToast({
              title: "已退出登录",
              icon: "success",
              duration: 1500
            });
          }
        }
      });
    },
    onLoginTap() {
      common_vendor.index.navigateTo({ url: "/pages/profile/login" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.onSettingsTap && $options.onSettingsTap(...args)),
    b: $data.userInfo.avatar || "/static/avatar-default.png",
    c: $data.isLoggedIn
  }, $data.isLoggedIn ? {} : {}, {
    d: $data.isLoggedIn
  }, $data.isLoggedIn ? {
    e: common_vendor.t($data.userInfo.nickname || "游客"),
    f: common_vendor.t($options.formatPhone($data.userInfo.phone))
  } : {}, {
    g: $data.isLoggedIn
  }, $data.isLoggedIn ? {} : {}, {
    h: common_vendor.o((...args) => $options.onUserInfoTap && $options.onUserInfoTap(...args)),
    i: common_vendor.o((...args) => $options.onOrdersTap && $options.onOrdersTap(...args)),
    j: common_vendor.o((...args) => $options.onFavoritesTap && $options.onFavoritesTap(...args)),
    k: common_vendor.o((...args) => $options.onMyGuidesTap && $options.onMyGuidesTap(...args)),
    l: common_vendor.o((...args) => $options.onAboutTap && $options.onAboutTap(...args)),
    m: $data.isLoggedIn
  }, $data.isLoggedIn ? {
    n: common_vendor.o((...args) => $options.onLogoutTap && $options.onLogoutTap(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-201c0da5"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/profile/index.vue"]]);
wx.createPage(MiniProgramPage);
