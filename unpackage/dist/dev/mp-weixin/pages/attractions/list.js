"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      keyword: "",
      activeFilter: "all",
      sortBy: "default",
      attractions: [],
      loading: false,
      page: 0,
      pageSize: 10,
      hasMore: true
    };
  },
  onLoad(options) {
    if (options.category) {
      this.activeFilter = options.category;
    }
    if (options.keyword) {
      this.keyword = options.keyword;
    }
    if (options.sortBy) {
      this.sortBy = options.sortBy;
    }
    this.loadAttractions();
  },
  onPullDownRefresh() {
    this.page = 0;
    this.attractions = [];
    this.hasMore = true;
    this.loadAttractions().then(() => {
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
     * 加载景点列表
     */
    async loadAttractions() {
      this.loading = true;
      try {
        const params = {
          page: this.page,
          size: this.pageSize
        };
        if (this.keyword) {
          params.keyword = this.keyword;
        }
        if (this.activeFilter !== "all") {
          params.category = this.activeFilter;
        }
        if (this.sortBy !== "default") {
          params.sortBy = this.sortBy;
        }
        const res = await api_index.getAttractionsList(params);
        if (this.page === 0) {
          this.attractions = res.content || [];
        } else {
          this.attractions = [...this.attractions, ...res.content || []];
        }
        this.hasMore = !res.last;
      } catch (error) {
        console.error("加载景点列表失败:", error);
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
      this.loadAttractions();
    },
    /**
     * 搜索
     */
    onSearchConfirm() {
      this.page = 0;
      this.attractions = [];
      this.hasMore = true;
      this.loadAttractions();
    },
    /**
     * 筛选
     */
    onFilterTap(filter) {
      if (this.activeFilter === filter)
        return;
      this.activeFilter = filter;
      this.page = 0;
      this.attractions = [];
      this.hasMore = true;
      this.loadAttractions();
    },
    /**
     * 排序
     */
    onSortTap(sort) {
      if (this.sortBy === sort)
        return;
      this.sortBy = sort;
      this.page = 0;
      this.attractions = [];
      this.hasMore = true;
      this.loadAttractions();
    },
    /**
     * 点击景点
     */
    onAttractionTap(attraction) {
      common_vendor.index.navigateTo({
        url: `/pages/attractions/detail?id=${attraction.id}`
      });
    },
    /**
     * 解析标签
     */
    getTags(tagsStr) {
      if (!tagsStr)
        return [];
      return tagsStr.split(",").map((tag) => tag.trim()).filter((tag) => tag);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.onSearchConfirm && $options.onSearchConfirm(...args)),
    b: $data.keyword,
    c: common_vendor.o(($event) => $data.keyword = $event.detail.value),
    d: $data.activeFilter === "all" ? 1 : "",
    e: common_vendor.o(($event) => $options.onFilterTap("all")),
    f: $data.activeFilter === "自然景观" ? 1 : "",
    g: common_vendor.o(($event) => $options.onFilterTap("自然景观")),
    h: $data.activeFilter === "人文景观" ? 1 : "",
    i: common_vendor.o(($event) => $options.onFilterTap("人文景观")),
    j: $data.activeFilter === "综合景观" ? 1 : "",
    k: common_vendor.o(($event) => $options.onFilterTap("综合景观")),
    l: $data.activeFilter === "红色基地" ? 1 : "",
    m: common_vendor.o(($event) => $options.onFilterTap("红色基地")),
    n: $data.sortBy === "default" ? 1 : "",
    o: common_vendor.o(($event) => $options.onSortTap("default")),
    p: $data.sortBy === "price_asc" ? 1 : "",
    q: common_vendor.o(($event) => $options.onSortTap("price_asc")),
    r: $data.sortBy === "price_desc" ? 1 : "",
    s: common_vendor.o(($event) => $options.onSortTap("price_desc")),
    t: $data.sortBy === "rating" ? 1 : "",
    v: common_vendor.o(($event) => $options.onSortTap("rating")),
    w: $data.sortBy === "booking_desc" ? 1 : "",
    x: common_vendor.o(($event) => $options.onSortTap("booking_desc")),
    y: common_vendor.f($data.attractions, (attraction, index, i0) => {
      return {
        a: attraction.coverImage,
        b: common_vendor.t(attraction.name),
        c: common_vendor.f($options.getTags(attraction.tags), (tag, tagIndex, i1) => {
          return {
            a: common_vendor.t(tag),
            b: tagIndex
          };
        }),
        d: common_vendor.t(attraction.description || "暂无描述"),
        e: common_vendor.t(attraction.rating || 0),
        f: common_vendor.t(attraction.minPrice ? "¥" + attraction.minPrice : "免费"),
        g: index,
        h: common_vendor.o(($event) => $options.onAttractionTap(attraction), index)
      };
    }),
    z: $data.loading
  }, $data.loading ? {} : {}, {
    A: !$data.loading && $data.attractions.length === 0
  }, !$data.loading && $data.attractions.length === 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-d79507ac"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/attractions/list.vue"]]);
wx.createPage(MiniProgramPage);
