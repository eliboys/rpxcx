"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  methods: {
    onAttractionsTap() {
      common_vendor.index.navigateTo({ url: "/pages/attractions/list?sortBy=booking_desc" });
    },
    onMyOrdersTap() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        setTimeout(() => common_vendor.index.navigateTo({ url: "/pages/profile/login" }), 1500);
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/profile/orders" });
    },
    onSearchTap() {
      common_vendor.index.navigateTo({ url: "/pages/attractions/list" });
    }
  },
  onShow() {
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.onAttractionsTap && $options.onAttractionsTap(...args)),
    b: common_vendor.o((...args) => $options.onMyOrdersTap && $options.onMyOrdersTap(...args)),
    c: common_vendor.o((...args) => $options.onSearchTap && $options.onSearchTap(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-47b5154a"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/bookings/index.vue"]]);
wx.createPage(MiniProgramPage);
