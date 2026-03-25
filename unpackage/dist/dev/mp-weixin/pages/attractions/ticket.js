"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      attractionId: null,
      ticketId: null,
      attraction: {},
      tickets: [],
      selectedTicketId: null,
      selectedTicket: {},
      quantity: 1,
      loading: false
    };
  },
  computed: {
    /**
     * 计算总价
     */
    totalPrice() {
      if (!this.selectedTicket || !this.selectedTicket.price)
        return "0.00";
      return (this.selectedTicket.price * this.quantity).toFixed(2);
    }
  },
  onLoad(options) {
    if (options.attractionId) {
      this.attractionId = options.attractionId;
    }
    if (options.ticketId) {
      this.ticketId = options.ticketId;
    }
    this.loadTicketData();
  },
  methods: {
    /**
     * 加载门票数据
     */
    async loadTicketData() {
      this.loading = true;
      try {
        const [attractionRes, ticketsRes] = await Promise.all([
          api_index.getAttractionDetail(this.attractionId),
          api_index.getAttractionTickets(this.attractionId)
        ]);
        this.attraction = attractionRes || {};
        this.tickets = ticketsRes || [];
        if (this.ticketId) {
          const ticket = this.tickets.find((t) => t.id == this.ticketId);
          if (ticket) {
            this.selectedTicketId = ticket.id;
            this.selectedTicket = ticket;
          }
        } else if (this.tickets.length > 0) {
          this.selectedTicketId = this.tickets[0].id;
          this.selectedTicket = this.tickets[0];
        }
        common_vendor.index.setNavigationBarTitle({
          title: "门票选择"
        });
      } catch (error) {
        console.error("加载门票数据失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    /**
     * 选择门票
     */
    onTicketSelect(ticket) {
      if (ticket.stock <= 0) {
        common_vendor.index.showToast({
          title: "该门票已售罄",
          icon: "none"
        });
        return;
      }
      this.selectedTicketId = ticket.id;
      this.selectedTicket = ticket;
      this.quantity = 1;
    },
    /**
     * 减少数量
     */
    onQtyMinus() {
      if (this.quantity > 1) {
        this.quantity--;
      }
    },
    /**
     * 增加数量
     */
    onQtyPlus() {
      if (this.quantity >= this.selectedTicket.stock) {
        common_vendor.index.showToast({
          title: "超过库存上限",
          icon: "none"
        });
        return;
      }
      this.quantity++;
    },
    /**
     * 返回
     */
    onBack() {
      common_vendor.index.navigateBack();
    },
    /**
     * 下一步
     */
    onNext() {
      if (!this.selectedTicketId) {
        common_vendor.index.showToast({
          title: "请选择门票类型",
          icon: "none"
        });
        return;
      }
      const orderData = {
        attractionId: this.attraction.id,
        attractionName: this.attraction.name,
        ticketId: this.selectedTicket.id,
        ticketName: this.selectedTicket.name,
        ticketPrice: this.selectedTicket.price,
        quantity: this.quantity,
        totalPrice: this.totalPrice
      };
      common_vendor.index.setStorageSync("orderData", orderData);
      common_vendor.index.navigateTo({
        url: "/pages/attractions/order"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.attraction.coverImage,
    b: common_vendor.t($data.attraction.name),
    c: common_vendor.t($data.attraction.description || ""),
    d: common_vendor.f($data.tickets, (ticket, index, i0) => {
      return {
        a: common_vendor.t(ticket.name),
        b: common_vendor.t(ticket.description || ""),
        c: common_vendor.t(ticket.price),
        d: common_vendor.t(ticket.stock),
        e: index,
        f: $data.selectedTicketId === ticket.id ? 1 : "",
        g: common_vendor.o(($event) => $options.onTicketSelect(ticket), index)
      };
    }),
    e: common_vendor.o((...args) => $options.onQtyMinus && $options.onQtyMinus(...args)),
    f: $data.quantity,
    g: common_vendor.o(($event) => $data.quantity = $event.detail.value),
    h: common_vendor.o((...args) => $options.onQtyPlus && $options.onQtyPlus(...args)),
    i: common_vendor.t($options.totalPrice),
    j: common_vendor.o((...args) => $options.onBack && $options.onBack(...args)),
    k: common_vendor.o((...args) => $options.onNext && $options.onNext(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-b8dfa0a9"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/attractions/ticket.vue"]]);
wx.createPage(MiniProgramPage);
