"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const api_kimi = require("../../api/kimi.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      attractionId: null,
      attraction: {},
      images: [],
      tickets: [],
      loading: false,
      aiLoading: false,
      aiError: "",
      aiInterpretation: null,
      aiExpanded: true
    };
  },
  onLoad(options) {
    if (options.id) {
      this.attractionId = options.id;
      this.loadAttractionDetail();
    }
  },
  onShareAppMessage() {
    return {
      title: this.attraction.name,
      path: `/pages/attractions/detail?id=${this.attractionId}`,
      imageUrl: this.attraction.coverImage
    };
  },
  methods: {
    async loadAttractionDetail() {
      this.loading = true;
      try {
        const [detailRes, ticketsRes] = await Promise.all([
          api_index.getAttractionDetail(this.attractionId),
          api_index.getAttractionTickets(this.attractionId)
        ]);
        this.attraction = detailRes || {};
        this.tickets = ticketsRes || [];
        if (this.attraction.images) {
          this.images = this.attraction.images.split(",").filter((img) => img.trim());
        } else if (this.attraction.coverImage) {
          this.images = [this.attraction.coverImage];
        } else {
          this.images = [];
        }
        common_vendor.index.setNavigationBarTitle({
          title: this.attraction.name
        });
      } catch (error) {
        console.error("加载景点详情失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    getTags(tagsStr) {
      if (!tagsStr)
        return [];
      return tagsStr.split(",").map((tag) => tag.trim()).filter((tag) => tag);
    },
    onTicketTap(ticket) {
      common_vendor.index.navigateTo({
        url: `/pages/attractions/ticket?attractionId=${this.attractionId}&ticketId=${ticket.id}`
      });
    },
    onBookingTap() {
      if (this.tickets.length > 0) {
        this.onTicketTap(this.tickets[0]);
      } else {
        common_vendor.index.showToast({
          title: "暂无可售门票",
          icon: "none"
        });
      }
    },
    async onAIInterpret() {
      if (this.aiLoading)
        return;
      this.aiLoading = true;
      this.aiError = "";
      this.aiInterpretation = null;
      try {
        const { name, description, tags, address, openTime } = this.attraction;
        const interpretation = await api_kimi.interpretAttraction({
          name,
          description,
          tags: tags || "",
          address,
          openTime
        });
        this.aiInterpretation = interpretation;
        this.aiExpanded = true;
        common_vendor.index.showToast({
          title: "AI 解读完成",
          icon: "success"
        });
      } catch (error) {
        console.error("AI 解读失败:", error);
        this.aiError = error.message || "AI 解读失败，请稍后再试";
      } finally {
        this.aiLoading = false;
      }
    },
    toggleAISection() {
      this.aiExpanded = !this.aiExpanded;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.images, (image, index, i0) => {
      return {
        a: image,
        b: index
      };
    }),
    b: $data.images.length > 1
  }, $data.images.length > 1 ? {
    c: common_vendor.t($data.images.length)
  } : {}, {
    d: common_vendor.t($data.attraction.name),
    e: common_vendor.t($data.attraction.rating || 0),
    f: common_vendor.t($data.attraction.viewCount || 0),
    g: $options.getTags($data.attraction.tags).length
  }, $options.getTags($data.attraction.tags).length ? {
    h: common_vendor.f($options.getTags($data.attraction.tags), (tag, index, i0) => {
      return {
        a: common_vendor.t(tag),
        b: index
      };
    })
  } : {}, {
    i: common_vendor.t($data.attraction.openTime || "全天开放"),
    j: common_vendor.t($data.attraction.phone || "暂无"),
    k: common_vendor.t($data.attraction.minPrice ? "¥" + $data.attraction.minPrice : "免费"),
    l: common_vendor.t($data.attraction.address || "暂无地址信息"),
    m: common_vendor.t($data.aiLoading ? "AI 思考中..." : "AI 智能解读"),
    n: common_vendor.o((...args) => $options.onAIInterpret && $options.onAIInterpret(...args)),
    o: $data.aiLoading,
    p: $data.aiLoading ? 1 : "",
    q: $data.aiInterpretation || $data.aiError
  }, $data.aiInterpretation || $data.aiError ? common_vendor.e({
    r: common_vendor.t($data.aiExpanded ? "▼" : "▶"),
    s: common_vendor.o((...args) => $options.toggleAISection && $options.toggleAISection(...args)),
    t: $data.aiLoading
  }, $data.aiLoading ? {} : $data.aiError ? {
    w: common_vendor.t($data.aiError),
    x: common_vendor.o((...args) => $options.onAIInterpret && $options.onAIInterpret(...args))
  } : $data.aiInterpretation && $data.aiExpanded ? {
    z: common_vendor.t($data.aiInterpretation),
    A: common_vendor.t($data.aiInterpretation),
    B: common_vendor.t($data.aiInterpretation),
    C: common_vendor.t($data.aiInterpretation)
  } : {}, {
    v: $data.aiError,
    y: $data.aiInterpretation && $data.aiExpanded,
    D: $data.aiExpanded ? 1 : ""
  }) : {}, {
    E: common_vendor.t($data.attraction.description || "暂无介绍"),
    F: $data.attraction.notes
  }, $data.attraction.notes ? {
    G: common_vendor.t($data.attraction.notes)
  } : {}, {
    H: common_vendor.t($data.tickets.length),
    I: common_vendor.f($data.tickets, (ticket, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t(ticket.name),
        b: ticket.description
      }, ticket.description ? {
        c: common_vendor.t(ticket.description)
      } : {}, {
        d: common_vendor.t(ticket.price),
        e: index,
        f: common_vendor.o(($event) => $options.onTicketTap(ticket), index)
      });
    }),
    J: !$data.tickets.length
  }, !$data.tickets.length ? {} : {}, {
    K: common_vendor.t($data.attraction.minPrice ? "¥" + $data.attraction.minPrice : "免费"),
    L: common_vendor.o((...args) => $options.onBookingTap && $options.onBookingTap(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e72cc7cf"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/attractions/detail.vue"]]);
_sfc_main.__runtimeHooks = 2;
wx.createPage(MiniProgramPage);
