"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      orderId: null,
      order: {},
      loading: false,
      // 状态提示文案映射
      statusTipMap: {
        "used": "您已游玩，感谢光临！",
        "completed": "订单已完成，期待您的再次光临！",
        "refunded": "订单已退款，款项将原路返回。",
        "cancelled": "订单已取消。"
      }
    };
  },
  onLoad(options) {
    if (options.id) {
      this.orderId = options.id;
      this.loadOrderDetail();
    }
  },
  methods: {
    /**
     * 加载订单详情
     */
    async loadOrderDetail() {
      this.loading = true;
      try {
        const order = await api_index.getOrderDetail(this.orderId);
        this.order = order || {};
        common_vendor.index.setNavigationBarTitle({
          title: "订单详情"
        });
      } catch (error) {
        console.error("加载订单详情失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    /**
     * 获取状态图标
     */
    getStatusIcon(status) {
      const iconMap = {
        "unpaid": "⏰",
        "toUse": "🎫",
        "used": "✅",
        "completed": "✨",
        "refunded": "💰",
        "cancelled": "🚫"
      };
      return iconMap[status] || "📋";
    },
    /**
     * 获取状态文本
     */
    getStatusText(status) {
      const statusMap = {
        "unpaid": "待支付",
        "toUse": "待使用",
        "used": "已使用",
        "completed": "已完成",
        "refunded": "已退款",
        "cancelled": "已取消"
      };
      return statusMap[status] || status;
    },
    /**
     * 图片加载失败处理
     */
    handleImageError() {
    },
    /**
     * 取消订单
     */
    async onCancelTap() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要取消订单吗？",
        success: async (res) => {
          var _a, _b;
          if (res.confirm) {
            try {
              await api_index.cancelOrder(this.orderId);
              common_vendor.index.showToast({
                title: "订单已取消",
                icon: "success",
                duration: 1500
              });
              setTimeout(() => {
                this.loadOrderDetail();
              }, 1500);
            } catch (error) {
              console.error("取消订单失败:", error);
              common_vendor.index.showToast({
                title: ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "取消失败",
                icon: "none"
              });
            }
          }
        }
      });
    },
    /**
     * 【修改】立即支付
     * 调用后端接口，将状态从 unpaid 改为 toUse
     */
    async onPayTap() {
      common_vendor.index.showModal({
        title: "确认支付",
        content: `确认支付 ¥${this.order.totalAmount} 吗？`,
        success: async (res) => {
          var _a, _b;
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "支付中..." });
            try {
              await api_index.updateOrderStatus(this.orderId, "toUse");
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({
                title: "支付成功",
                icon: "success"
              });
              setTimeout(() => {
                this.loadOrderDetail();
              }, 1e3);
            } catch (error) {
              common_vendor.index.hideLoading();
              console.error("支付失败:", error);
              common_vendor.index.showToast({
                title: ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "支付失败",
                icon: "none"
              });
            }
          }
        }
      });
    },
    /**
     * 【新增】申请退款
     * 调用后端接口，将状态从 toUse 改为 refunded
     */
    async onRefundTap() {
      common_vendor.index.showModal({
        title: "确认退款",
        content: "确定要申请退款吗？退款后订单不可恢复。",
        confirmColor: "#ff5722",
        // 红色确认按钮
        success: async (res) => {
          var _a, _b;
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "退款处理中..." });
            try {
              await api_index.updateOrderStatus(this.orderId, "refunded");
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({
                title: "退款成功",
                icon: "success"
              });
              setTimeout(() => {
                this.loadOrderDetail();
              }, 1e3);
            } catch (error) {
              common_vendor.index.hideLoading();
              console.error("退款失败:", error);
              common_vendor.index.showToast({
                title: ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "退款失败",
                icon: "none"
              });
            }
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($options.getStatusIcon($data.order.status)),
    b: common_vendor.t($options.getStatusText($data.order.status)),
    c: common_vendor.n("status-" + $data.order.status),
    d: common_vendor.t($data.order.orderNo),
    e: common_vendor.t($data.order.createTime),
    f: common_vendor.t($data.order.visitDate),
    g: $data.order.attractionCoverImage || "/static/placeholder.png",
    h: common_vendor.o((...args) => $options.handleImageError && $options.handleImageError(...args)),
    i: common_vendor.t($data.order.attractionName || "未知景点"),
    j: common_vendor.t($data.order.attractionDescription || "精彩景点，等你来探索"),
    k: common_vendor.t($data.order.attractionAddress || ""),
    l: common_vendor.t($data.order.ticketTypeName || "未知"),
    m: common_vendor.t($data.order.quantity),
    n: common_vendor.t($data.order.ticketTypePrice || ($data.order.totalAmount / $data.order.quantity).toFixed(2)),
    o: common_vendor.t($data.order.totalAmount),
    p: common_vendor.t($data.order.visitorName),
    q: common_vendor.t($data.order.visitorPhone),
    r: $data.order.status === "unpaid"
  }, $data.order.status === "unpaid" ? {
    s: common_vendor.o((...args) => $options.onCancelTap && $options.onCancelTap(...args)),
    t: common_vendor.o((...args) => $options.onPayTap && $options.onPayTap(...args))
  } : {}, {
    v: $data.order.status === "toUse"
  }, $data.order.status === "toUse" ? {
    w: common_vendor.o((...args) => $options.onRefundTap && $options.onRefundTap(...args))
  } : {}, {
    x: ["used", "completed", "refunded", "cancelled"].includes($data.order.status)
  }, ["used", "completed", "refunded", "cancelled"].includes($data.order.status) ? {
    y: common_vendor.t($data.statusTipMap[$data.order.status] || "订单已结束")
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-765edb6f"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/profile/orderDetail.vue"]]);
wx.createPage(MiniProgramPage);
