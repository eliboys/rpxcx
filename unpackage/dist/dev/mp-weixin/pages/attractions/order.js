"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      orderData: {},
      visitorName: "",
      visitorPhone: "",
      visitDate: "",
      loading: false
    };
  },
  onLoad() {
    const orderData = common_vendor.index.getStorageSync("orderData");
    if (orderData) {
      this.orderData = orderData;
    }
    const userInfo = common_vendor.index.getStorageSync("userInfo");
    if (userInfo && userInfo.phone) {
      this.visitorPhone = userInfo.phone;
    }
    const tomorrow = /* @__PURE__ */ new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.visitDate = this.formatDate(tomorrow);
  },
  methods: {
    /**
     * 格式化日期
     */
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    /**
     * 日期选择
     */
    onDateChange(e) {
      this.visitDate = e.detail.value;
    },
    /**
     * 返回
     */
    onBack() {
      common_vendor.index.navigateBack();
    },
    /**
     * 提交订单
     */
    async onSubmit() {
      if (!this.visitorName) {
        common_vendor.index.showToast({
          title: "请输入游客姓名",
          icon: "none"
        });
        return;
      }
      if (!this.visitorPhone) {
        common_vendor.index.showToast({
          title: "请输入手机号",
          icon: "none"
        });
        return;
      }
      if (!this.visitDate) {
        common_vendor.index.showToast({
          title: "请选择游玩日期",
          icon: "none"
        });
        return;
      }
      if (!/^1[3-9]\d{9}$/.test(this.visitorPhone)) {
        common_vendor.index.showToast({
          title: "手机号格式不正确",
          icon: "none"
        });
        return;
      }
      if (!this.visitorName || !this.visitorPhone || !this.visitDate) {
        common_vendor.index.showToast({
          title: "请填写完整联系人信息",
          icon: "none"
        });
        return;
      }
      if (!this.orderData || !this.orderData.attractionId || !this.orderData.ticketId || !this.orderData.quantity) {
        common_vendor.index.showToast({
          title: "订单信息不完整",
          icon: "none"
        });
        return;
      }
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (!userInfo || !userInfo.id) {
        common_vendor.index.showToast({
          title: "请先登录",
          icon: "none"
        });
        return;
      }
      this.loading = true;
      try {
        const orderParams = {
          userId: userInfo.id,
          attractionId: this.orderData.attractionId,
          ticketTypeId: this.orderData.ticketId,
          quantity: this.orderData.quantity,
          visitDate: this.visitDate,
          visitorName: this.visitorName,
          visitorPhone: this.visitorPhone
        };
        console.log("提交订单参数:", orderParams);
        const order = await api_index.createOrder(orderParams);
        common_vendor.index.showToast({
          title: "订单提交成功",
          icon: "success",
          duration: 1500
        });
        setTimeout(() => {
          common_vendor.index.navigateTo({
            url: `/pages/profile/orderDetail?id=${order.id}`
          });
          common_vendor.index.removeStorageSync("orderData");
        }, 1500);
      } catch (error) {
        console.error("提交订单失败:", error);
        common_vendor.index.showToast({
          title: "提交失败，请重试",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.t($data.orderData.attractionName),
    b: common_vendor.t($data.orderData.ticketName),
    c: common_vendor.t($data.orderData.ticketPrice),
    d: common_vendor.t($data.orderData.quantity),
    e: common_vendor.t($data.orderData.totalPrice),
    f: $data.visitorName,
    g: common_vendor.o(($event) => $data.visitorName = $event.detail.value),
    h: $data.visitorPhone,
    i: common_vendor.o(($event) => $data.visitorPhone = $event.detail.value),
    j: common_vendor.t($data.visitDate || "请选择日期"),
    k: $data.visitDate,
    l: common_vendor.o((...args) => $options.onDateChange && $options.onDateChange(...args)),
    m: common_vendor.o((...args) => $options.onBack && $options.onBack(...args)),
    n: common_vendor.o((...args) => $options.onSubmit && $options.onSubmit(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-781da657"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/attractions/order.vue"]]);
wx.createPage(MiniProgramPage);
