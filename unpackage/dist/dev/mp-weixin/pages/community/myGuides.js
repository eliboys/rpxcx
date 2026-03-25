"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: false,
      refreshing: false,
      // 控制下拉刷新动画
      page: 1,
      pageSize: 8,
      // 减小每页数量
      hasMore: true,
      userId: null,
      loadMoreStatus: "more",
      // 'more', 'loading', 'noMore'
      scrollTop: 0
    };
  },
  onLoad() {
    this.initUser();
  },
  onShow() {
    if (this.userId) {
      console.log("🔄 页面显示，强制刷新列表...");
      this.refreshList();
    }
  },
  methods: {
    initUser() {
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      let user = userInfo;
      if (typeof userInfo === "string") {
        try {
          user = JSON.parse(userInfo);
        } catch (e) {
          user = null;
        }
      }
      if (!user || !user.id) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        setTimeout(() => common_vendor.index.navigateTo({ url: "/pages/profile/login" }), 1500);
        return;
      }
      this.userId = user.id;
      this.loadList(false);
    },
    onRefresh() {
      this.refreshing = true;
      this.loadList(true);
    },
    loadMore() {
      if (!this.loading && this.hasMore) {
        this.loadList(false);
      }
    },
    refreshList() {
      this.refreshing = true;
      this.loadList(true);
    },
    async loadList(isRefresh = false) {
      if (this.loading)
        return;
      if (!this.hasMore && !isRefresh) {
        if (isRefresh)
          this.finishRefresh();
        return;
      }
      this.loading = true;
      if (isRefresh) {
        this.page = 1;
      } else {
        this.loadMoreStatus = "loading";
      }
      try {
        const res = await api_index.getGuidesByUserId(this.userId, {
          page: this.page - 1,
          size: this.pageSize,
          sort: "createTime,desc"
        });
        console.log("API 返回原始数据:", res);
        let dataList = [];
        if (res.data && res.data.content) {
          dataList = res.data.content;
        } else if (res.content) {
          dataList = res.content;
        } else if (res.records) {
          dataList = res.records;
        } else if (Array.isArray(res)) {
          dataList = res;
        }
        console.log("解析到的数据条数:", dataList.length);
        if (dataList.length < this.pageSize) {
          this.hasMore = false;
          this.loadMoreStatus = "noMore";
        } else {
          this.hasMore = true;
          this.loadMoreStatus = "more";
        }
        if (isRefresh) {
          this.list = dataList;
        } else {
          this.list = [...this.list, ...dataList];
        }
        this.page++;
      } catch (error) {
        console.error("加载失败", error);
        common_vendor.index.showToast({ title: error.message || "加载失败", icon: "none" });
        this.loadMoreStatus = "more";
      } finally {
        this.loading = false;
        if (isRefresh) {
          this.finishRefresh();
        }
      }
    },
    finishRefresh() {
      this.refreshing = false;
      common_vendor.index.stopPullDownRefresh();
    },
    confirmDelete(id, index) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "删除后无法恢复，确定要删除这篇游记吗？",
        success: (res) => {
          if (res.confirm) {
            this.handleDelete(id, index);
          }
        }
      });
    },
    async handleDelete(id, index) {
      common_vendor.index.showLoading({ title: "删除中..." });
      try {
        await api_index.deleteGuide(id);
        common_vendor.index.showToast({ title: "删除成功", icon: "success" });
        this.list.splice(index, 1);
        if (this.list.length === 0) {
          this.hasMore = false;
          this.loadMoreStatus = "noMore";
        }
      } catch (error) {
        console.error(error);
        common_vendor.index.showToast({ title: error.message || "删除失败", icon: "none" });
      } finally {
        common_vendor.index.hideLoading();
      }
    },
    goToDetail(id) {
      common_vendor.index.navigateTo({ url: `/pages/community/guide-detail?id=${id}` });
    },
    goToPublish() {
      common_vendor.index.navigateTo({ url: "/pages/community/post" });
    },
    goToEdit(id) {
      common_vendor.index.navigateTo({ url: `/pages/community/post?id=${id}` });
    },
    getStatusClass(status) {
      const map = {
        "pending": "status-pending",
        "待审核": "status-pending",
        "approved": "status-approved",
        "已通过": "status-approved",
        "rejected": "status-rejected",
        "已拒绝": "status-rejected"
      };
      return map[status] || "status-pending";
    },
    getStatusText(status) {
      const map = {
        "pending": "待审核",
        "待审核": "待审核",
        "approved": "已通过",
        "已通过": "已通过",
        "rejected": "未通过",
        "已拒绝": "未通过"
      };
      return map[status] || "未知状态";
    },
    stripHtml(html) {
      if (!html)
        return "暂无内容";
      const text = html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
      return text.length > 30 ? text.substring(0, 30) + "..." : text;
    },
    formatDate(dateStr) {
      if (!dateStr)
        return "";
      const date = new Date(dateStr);
      if (isNaN(date.getTime()))
        return dateStr;
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}.${m}.${d}`;
    },
    formatNumber(num) {
      if (!num && num !== 0)
        return "0";
      if (num > 9999)
        return (num / 1e4).toFixed(1) + "w";
      if (num > 999)
        return (num / 1e3).toFixed(1) + "k";
      return num.toString();
    }
  }
};
if (!Array) {
  const _component_uni_load_more = common_vendor.resolveComponent("uni-load-more");
  _component_uni_load_more();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.list.length),
    b: common_vendor.o((...args) => $options.goToPublish && $options.goToPublish(...args)),
    c: common_vendor.p({
      status: $data.loadMoreStatus
    }),
    d: $data.list.length === 0 && !$data.loading && !$data.refreshing
  }, $data.list.length === 0 && !$data.loading && !$data.refreshing ? {
    e: common_vendor.o((...args) => $options.goToPublish && $options.goToPublish(...args))
  } : {
    f: common_vendor.f($data.list, (item, index, i0) => {
      return common_vendor.e({
        a: item.coverImage || "/static/default-cover.png",
        b: common_vendor.t($options.getStatusText(item.auditStatus)),
        c: common_vendor.n($options.getStatusClass(item.auditStatus)),
        d: common_vendor.t(item.title || "无标题"),
        e: common_vendor.t($options.stripHtml(item.content) || "暂无内容"),
        f: common_vendor.t($options.formatNumber(item.viewCount)),
        g: common_vendor.t($options.formatNumber(item.likeCount)),
        h: common_vendor.t($options.formatDate(item.createTime)),
        i: common_vendor.o(($event) => $options.confirmDelete(item.id, index), item.id),
        j: item.auditStatus === "已拒绝" || item.auditStatus === "rejected"
      }, item.auditStatus === "已拒绝" || item.auditStatus === "rejected" ? {
        k: common_vendor.o(($event) => $options.goToEdit(item.id), item.id)
      } : {}, {
        l: common_vendor.o(() => {
        }, item.id),
        m: (item.auditStatus === "已拒绝" || item.auditStatus === "rejected") && item.auditRemark
      }, (item.auditStatus === "已拒绝" || item.auditStatus === "rejected") && item.auditRemark ? {
        n: common_vendor.t(item.auditRemark)
      } : {}, {
        o: item.id,
        p: common_vendor.o(($event) => $options.goToDetail(item.id), item.id)
      });
    })
  }, {
    g: $data.list.length > 0 && $data.loadMoreStatus === "noMore"
  }, $data.list.length > 0 && $data.loadMoreStatus === "noMore" ? {} : {}, {
    h: $data.refreshing,
    i: common_vendor.o((...args) => $options.onRefresh && $options.onRefresh(...args)),
    j: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args)),
    k: $data.scrollTop
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c8595524"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/community/myGuides.vue"]]);
wx.createPage(MiniProgramPage);
