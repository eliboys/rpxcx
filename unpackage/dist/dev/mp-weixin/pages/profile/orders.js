"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      activeTab: "all",
      orders: [],
      loading: false,
      page: 0,
      pageSize: 10,
      hasMore: true
    };
  },
  onLoad() {
    this.loadOrders();
  },
  onPullDownRefresh() {
    this.page = 0;
    this.orders = [];
    this.hasMore = true;
    this.loadOrders().then(() => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  onReachBottom() {
    if (this.hasMore && !this.loading) {
      this.loadMore();
    }
  },
  methods: {
    /**
     * 加载订单列表
     */
    async loadOrders() {
      this.loading = true;
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        if (!userInfo || !userInfo.id) {
          common_vendor.index.showToast({
            title: "请先登录",
            icon: "none"
          });
          return;
        }
        const params = {
          userId: userInfo.id,
          page: this.page,
          size: this.pageSize
        };
        if (this.activeTab !== "all") {
          params.status = this.activeTab;
        }
        const res = await api_index.getMyOrders(params);
        if (this.page === 0) {
          this.orders = res.content || [];
        } else {
          this.orders = [...this.orders, ...res.content || []];
        }
        this.hasMore = !res.last;
      } catch (error) {
        console.error("加载订单失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    /**
     * 加载更多
     */
    loadMore() {
      this.page++;
      this.loadOrders();
    },
    /**
     * 切换标签
     */
    onTabTap(tab) {
      if (this.activeTab === tab)
        return;
      this.activeTab = tab;
      this.page = 0;
      this.orders = [];
      this.hasMore = true;
      this.loadOrders();
    },
    /**
     * 点击订单
     */
    onOrderTap(order) {
      common_vendor.index.navigateTo({
        url: `/pages/profile/orderDetail?id=${order.id}`
      });
    },
    /**
     * 获取状态文本
     */
    getStatusText(status) {
      const statusMap = {
        "unpaid": "未支付",
        "toUse": "待使用",
        "used": "已使用",
        "completed": "已完成",
        "refunded": "已退款",
        "cancelled": "已取消"
      };
      return statusMap[status] || status;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.activeTab === "all" ? 1 : "",
    b: common_vendor.o(($event) => $options.onTabTap("all")),
    c: $data.activeTab === "unpaid" ? 1 : "",
    d: common_vendor.o(($event) => $options.onTabTap("unpaid")),
    e: $data.activeTab === "toUse" ? 1 : "",
    f: common_vendor.o(($event) => $options.onTabTap("toUse")),
    g: $data.activeTab === "used" ? 1 : "",
    h: common_vendor.o(($event) => $options.onTabTap("used")),
    i: $data.activeTab === "completed" ? 1 : "",
    j: common_vendor.o(($event) => $options.onTabTap("completed")),
    k: common_vendor.f($data.orders, (order, index, i0) => {
      return {
        a: common_vendor.t(order.orderNo),
        b: common_vendor.t($options.getStatusText(order.status)),
        c: common_vendor.n("status-" + order.status),
        d: common_vendor.t(order.attractionName || "未知景点"),
        e: common_vendor.t(order.ticketTypeName || "未知门票"),
        f: common_vendor.t(order.quantity),
        g: common_vendor.t(order.visitDate),
        h: common_vendor.t(order.totalAmount),
        i: index,
        j: common_vendor.o(($event) => $options.onOrderTap(order), index)
      };
    }),
    l: $data.loading
  }, $data.loading ? {} : {}, {
    m: !$data.loading && $data.orders.length === 0
  }, !$data.loading && $data.orders.length === 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-89399a62"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/profile/orders.vue"]]);
wx.createPage(MiniProgramPage);
