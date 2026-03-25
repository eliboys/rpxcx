"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/home/index.js";
  "./pages/attractions/list.js";
  "./pages/attractions/detail.js";
  "./pages/attractions/ticket.js";
  "./pages/attractions/order.js";
  "./pages/bookings/index.js";
  "./pages/community/index.js";
  "./pages/community/post.js";
  "./pages/community/detail.js";
  "./pages/profile/index.js";
  "./pages/profile/login.js";
  "./pages/profile/orders.js";
  "./pages/profile/orderDetail.js";
  "./pages/profile/favorites.js";
  "./pages/community/myGuides.js";
  "./pages/profile/settings.js";
  "./pages/ai/index.js";
}
const _sfc_main = {
  onLaunch: function() {
    console.log("App Launch");
    this.checkLoginStatus();
  },
  onShow: function() {
    console.log("App Show");
  },
  onHide: function() {
    console.log("App Hide");
  },
  methods: {
    /**
     * 检查登录状态
     */
    checkLoginStatus() {
      const token = common_vendor.index.getStorageSync("token");
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (token && userInfo) {
        console.log("用户已登录:", userInfo.nickname);
      }
    }
  }
};
const App = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "D:/Desktop/饶旅潮风/RP-XCX/App.vue"]]);
function createApp() {
  const app = common_vendor.createSSRApp(App);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
