"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      keyword: "",
      activeCategory: "all",
      categories: ["攻略", "游记"],
      guides: [],
      loading: false,
      page: 0,
      pageSize: 10,
      hasMore: true
    };
  },
  computed: {
    leftGuides() {
      return this.guides.filter((_, index) => index % 2 === 0);
    },
    rightGuides() {
      return this.guides.filter((_, index) => index % 2 === 1);
    }
  },
  // 【新增】页面加载时执行一次
  onLoad() {
    this.loadGuides();
  },
  // 【核心修改】每次页面显示时（包括从详情页返回）都执行刷新
  onShow() {
    if (this.guides.length > 0 || this.page > 0) {
      this.refreshList();
    }
  },
  onPullDownRefresh() {
    this.refreshList().then(() => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  onReachBottom() {
    if (this.hasMore && !this.loading) {
      this.loadMore();
    }
  },
  methods: {
    // 【新增】专门用于刷新的方法：重置页码并清空列表
    async refreshList() {
      this.page = 0;
      this.guides = [];
      this.hasMore = true;
      await this.loadGuides();
    },
    // 【修改】加载数据方法，增加 isAppend 参数区分是“追加”还是“覆盖”
    async loadGuides() {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const params = {
          page: this.page,
          size: this.pageSize
        };
        if (this.keyword) {
          params.keyword = this.keyword;
        }
        if (this.activeCategory !== "all") {
          params.category = this.activeCategory;
        }
        const res = await api_index.getGuidesList(params);
        const newList = res.content || [];
        if (this.page === 0) {
          this.guides = newList;
        } else {
          this.guides = [...this.guides, ...newList];
        }
        if (newList.length > 0 && newList[0].favoriteCount === void 0) {
        }
        this.hasMore = !res.last;
      } catch (error) {
        console.error("加载攻略列表失败:", error);
        if (this.page === 0) {
          common_vendor.index.showToast({
            title: "加载失败",
            icon: "none"
          });
        }
      } finally {
        this.loading = false;
      }
    },
    // 【可选】批量刷新收藏数的方法
    async refreshAllFavoriteCounts(list) {
      const promises = list.map(async (guide) => {
        try {
          const res = await api_index.getFavoriteCount(guide.id, "GUIDE");
          let count = null;
          if (res && res.code === 200)
            count = res.data;
          else if (typeof res === "number")
            count = res;
          else if (res && typeof res.data === "number")
            count = res.data;
          if (typeof count === "number") {
            guide.favoriteCount = count;
          }
        } catch (e) {
        }
      });
      await Promise.all(promises);
      this.guides = [...this.guides];
    },
    loadMore() {
      this.page++;
      this.loadGuides();
    },
    onSearchConfirm() {
      this.refreshList();
    },
    onCategoryTap(category) {
      if (this.activeCategory === category)
        return;
      this.activeCategory = category;
      this.refreshList();
    },
    onPublishTap() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showToast({
          title: "请先登录",
          icon: "none"
        });
        setTimeout(() => {
          common_vendor.index.navigateTo({
            url: "/pages/profile/login"
          });
        }, 1500);
        return;
      }
      common_vendor.index.navigateTo({
        url: "/pages/community/post"
      });
    },
    onGuideTap(guide) {
      common_vendor.index.navigateTo({
        url: `/pages/community/detail?id=${guide.id}`
      });
    },
    onImageError(e) {
      if (e.target) {
        e.target.src = "/static/placeholder.png";
      }
    }
  },
  onShow() {
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.onSearchConfirm && $options.onSearchConfirm(...args)),
    b: $data.keyword,
    c: common_vendor.o(($event) => $data.keyword = $event.detail.value),
    d: common_vendor.o((...args) => $options.onPublishTap && $options.onPublishTap(...args)),
    e: common_vendor.f($options.leftGuides, (guide, index, i0) => {
      var _a, _b;
      return {
        a: guide.coverImage || "/static/placeholder.png",
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), index),
        c: common_vendor.t(guide.title),
        d: ((_a = guide.user) == null ? void 0 : _a.avatar) || "/static/avatar-default.png",
        e: common_vendor.t(((_b = guide.user) == null ? void 0 : _b.nickname) || "匿名"),
        f: common_vendor.t(guide.viewCount || 0),
        g: index,
        h: common_vendor.o(($event) => $options.onGuideTap(guide), index)
      };
    }),
    f: common_vendor.f($options.rightGuides, (guide, index, i0) => {
      var _a, _b;
      return {
        a: guide.coverImage || "/static/placeholder.png",
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), index),
        c: common_vendor.t(guide.title),
        d: ((_a = guide.user) == null ? void 0 : _a.avatar) || "/static/avatar-default.png",
        e: common_vendor.t(((_b = guide.user) == null ? void 0 : _b.nickname) || "匿名"),
        f: common_vendor.t(guide.viewCount || 0),
        g: index,
        h: common_vendor.o(($event) => $options.onGuideTap(guide), index)
      };
    }),
    g: $data.loading
  }, $data.loading ? {} : {}, {
    h: !$data.loading && $data.guides.length === 0
  }, !$data.loading && $data.guides.length === 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-35ff9bcb"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/community/index.vue"]]);
wx.createPage(MiniProgramPage);
