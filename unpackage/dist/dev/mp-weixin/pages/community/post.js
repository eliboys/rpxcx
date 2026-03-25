"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const api_kimi = require("../../api/kimi.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      form: {
        title: "",
        attractionId: null,
        coverImage: "",
        content: ""
      },
      selectedAttraction: null,
      // 景点选择相关
      showAttractionPicker: false,
      attractionList: [],
      searchKeyword: "",
      attractionLoading: false,
      // 其他状态
      loading: false,
      aiLoading: false,
      showAIPanel: false
    };
  },
  onLoad() {
  },
  methods: {
    /**
     * 打开景点选择器
     */
    onAttractionTap() {
      this.showAttractionPicker = true;
      this.searchKeyword = "";
      this.loadAttractions();
    },
    /**
     * 关闭景点选择器
     */
    closeAttractionPicker() {
      this.showAttractionPicker = false;
    },
    /**
     * 加载景点列表
     */
    async loadAttractions() {
      this.attractionLoading = true;
      try {
        const rawKeyword = this.searchKeyword ? this.searchKeyword.trim() : "";
        const params = {
          page: 0,
          // 确保是数字 0 (Spring Data JPA 标准)
          size: 20
          // 确保是数字
        };
        if (rawKeyword.length > 0) {
          params.keyword = rawKeyword;
        }
        console.log("🚀 [小程序] 发起请求，最终参数:", JSON.stringify(params));
        const res = await api_index.getAttractionsList(params);
        console.log("📡 [小程序] 接口原始返回:", res);
        let list = [];
        if (res) {
          if (Array.isArray(res.content)) {
            list = res.content;
          } else if (res.code === 200 && res.data) {
            const data = res.data;
            if (Array.isArray(data.content)) {
              list = data.content;
            } else if (Array.isArray(data.list)) {
              list = data.list;
            }
          } else if (Array.isArray(res)) {
            list = res;
          }
        }
        console.log("✅ [小程序] 解析后列表长度:", list.length);
        this.attractionList = list;
        if (list.length === 0) {
          if (rawKeyword.length > 0) {
            common_vendor.index.showToast({ title: "未找到相关景点", icon: "none" });
          } else {
            console.warn("⚠️ [警告] 未传关键词但列表为空。请检查后端：1. 数据库是否有 status=1 的数据 2. page=0 是否被正确识别");
          }
        }
      } catch (error) {
        console.error("❌ [小程序] 加载失败:", error);
        common_vendor.index.showToast({ title: "网络请求失败", icon: "none" });
        this.attractionList = [];
      } finally {
        this.attractionLoading = false;
      }
    },
    /**
     * 选中景点
     */
    onSelectAttraction(item) {
      this.selectedAttraction = item;
      this.form.attractionId = item.id;
      if (!this.form.title) {
        this.form.title = item.name + "游玩攻略";
      }
      this.closeAttractionPicker();
      common_vendor.index.showToast({ title: "已选择 " + item.name, icon: "success", duration: 1500 });
    },
    /**
     * 上传封面
     */
    onCoverTap() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          common_vendor.index.showLoading({ title: "上传中..." });
          setTimeout(() => {
            common_vendor.index.hideLoading();
            this.form.coverImage = tempFilePath;
            common_vendor.index.showToast({ title: "上传成功", icon: "success" });
          }, 1e3);
        }
      });
    },
    /**
     * 显示 AI 助写面板
     */
    onAIPanelTap() {
      if (this.aiLoading || this.loading)
        return;
      this.showAIPanel = true;
    },
    /**
     * 关闭 AI 助写面板
     */
    onAIPanelClose() {
      this.showAIPanel = false;
    },
    /**
     * 处理 AI 助写选项
     */
    async onAIOptionTap(option) {
      this.showAIPanel = false;
      if (!this.form.title || this.form.title.length < 3) {
        common_vendor.index.showToast({ title: "请先输入标题（至少3个字）", icon: "none" });
        return;
      }
      this.aiLoading = true;
      try {
        const inputData = {
          attractionName: this.selectedAttraction ? this.selectedAttraction.name : "",
          days: "1",
          style: "自由行",
          keywords: option === "optimize" ? "优化内容" : option === "expand" ? "扩展内容" : "生成攻略"
        };
        if (this.form.content && this.form.content.length > 0) {
          inputData.keywords += "\n现有内容：" + this.form.content;
        }
        const result = await api_kimi.generateGuide(inputData);
        if (result && typeof result === "string") {
          this.form.content = result;
          common_vendor.index.showToast({ title: "AI 生成成功", icon: "success", duration: 1500 });
        } else {
          common_vendor.index.showToast({ title: "AI 生成失败，请重试", icon: "none" });
        }
      } catch (error) {
        console.error("AI 生成失败:", error);
        common_vendor.index.showToast({ title: "AI 服务暂时不可用", icon: "none", duration: 2e3 });
      } finally {
        this.aiLoading = false;
      }
    },
    /**
     * 取消
     */
    onCancelTap() {
      if (this.loading || this.aiLoading)
        return;
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要放弃编辑吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.navigateBack();
          }
        }
      });
    },
    /**
     * 提交发布
     */
    async onSubmitTap() {
      if (this.loading || this.aiLoading)
        return;
      const userInfoStr = common_vendor.index.getStorageSync("userInfo");
      console.log("📦 本地存储原始数据:", userInfoStr);
      if (!this.form.title) {
        common_vendor.index.showToast({ title: "请输入标题", icon: "none" });
        return;
      }
      if (this.form.title.length < 5) {
        common_vendor.index.showToast({ title: "标题至少5个字", icon: "none" });
        return;
      }
      if (!this.form.content) {
        common_vendor.index.showToast({ title: "请输入攻略内容", icon: "none" });
        return;
      }
      if (this.form.content.length < 20) {
        common_vendor.index.showToast({ title: "内容至少20个字", icon: "none" });
        return;
      }
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (!userInfo || !userInfo.id) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        setTimeout(() => {
          common_vendor.index.navigateTo({ url: "/pages/profile/login" });
        }, 1500);
        return;
      }
      this.loading = true;
      try {
        const guideData = {
          userId: userInfo.id,
          title: this.form.title,
          content: this.form.content,
          // 注意：后端可能需要 HTML 格式，如果这里是纯文本，后端需处理或前端转 HTML
          attractionId: this.form.attractionId || null,
          coverImage: this.form.coverImage || null
        };
        await api_index.createGuide(guideData);
        common_vendor.index.showToast({ title: "发布成功", icon: "success", duration: 1500 });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      } catch (error) {
        console.error("发布攻略失败:", error);
        common_vendor.index.showToast({ title: error.message || "发布失败，请重试", icon: "none" });
      } finally {
        this.loading = false;
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.form.title,
    b: common_vendor.o(($event) => $data.form.title = $event.detail.value),
    c: common_vendor.t($data.selectedAttraction ? $data.selectedAttraction.name : "请选择景点"),
    d: !$data.selectedAttraction ? 1 : "",
    e: common_vendor.o((...args) => $options.onAttractionTap && $options.onAttractionTap(...args)),
    f: $data.form.coverImage
  }, $data.form.coverImage ? {
    g: $data.form.coverImage
  } : {}, {
    h: common_vendor.o((...args) => $options.onCoverTap && $options.onCoverTap(...args)),
    i: common_vendor.o((...args) => $options.onAIPanelTap && $options.onAIPanelTap(...args)),
    j: $data.aiLoading ? 1 : "",
    k: $data.aiLoading,
    l: $data.form.content,
    m: common_vendor.o(($event) => $data.form.content = $event.detail.value),
    n: common_vendor.t($data.form.content.length),
    o: $data.showAIPanel
  }, $data.showAIPanel ? common_vendor.e({
    p: common_vendor.o((...args) => $options.onAIPanelClose && $options.onAIPanelClose(...args)),
    q: common_vendor.o(($event) => $options.onAIOptionTap("generate")),
    r: $data.form.content.length > 0
  }, $data.form.content.length > 0 ? {
    s: common_vendor.o(($event) => $options.onAIOptionTap("optimize"))
  } : {}, {
    t: $data.form.content.length > 0
  }, $data.form.content.length > 0 ? {
    v: common_vendor.o(($event) => $options.onAIOptionTap("expand"))
  } : {}, {
    w: common_vendor.o(() => {
    }),
    x: common_vendor.o((...args) => $options.onAIPanelClose && $options.onAIPanelClose(...args))
  }) : {}, {
    y: $data.showAttractionPicker
  }, $data.showAttractionPicker ? common_vendor.e({
    z: common_vendor.o((...args) => $options.closeAttractionPicker && $options.closeAttractionPicker(...args)),
    A: common_vendor.o((...args) => $options.loadAttractions && $options.loadAttractions(...args)),
    B: $data.searchKeyword,
    C: common_vendor.o(($event) => $data.searchKeyword = $event.detail.value),
    D: common_vendor.o((...args) => $options.loadAttractions && $options.loadAttractions(...args)),
    E: $data.attractionLoading
  }, $data.attractionLoading ? {} : $data.attractionList.length === 0 ? {} : {
    G: common_vendor.f($data.attractionList, (item, index, i0) => {
      return common_vendor.e({
        a: item.coverImage
      }, item.coverImage ? {
        b: item.coverImage
      } : {}, {
        c: common_vendor.t(item.name),
        d: common_vendor.t(item.address || "未知地址"),
        e: $data.selectedAttraction && $data.selectedAttraction.id === item.id
      }, $data.selectedAttraction && $data.selectedAttraction.id === item.id ? {} : {}, {
        f: item.id,
        g: common_vendor.o(($event) => $options.onSelectAttraction(item), item.id)
      });
    })
  }, {
    F: $data.attractionList.length === 0,
    H: $data.attractionList.length > 0 && !$data.attractionLoading
  }, $data.attractionList.length > 0 && !$data.attractionLoading ? {} : {}, {
    I: common_vendor.o(() => {
    }),
    J: common_vendor.o((...args) => $options.closeAttractionPicker && $options.closeAttractionPicker(...args))
  }) : {}, {
    K: $data.aiLoading
  }, $data.aiLoading ? {} : {}, {
    L: common_vendor.o((...args) => $options.onCancelTap && $options.onCancelTap(...args)),
    M: $data.loading || $data.aiLoading,
    N: common_vendor.t($data.loading ? "发布中..." : "发布"),
    O: common_vendor.o((...args) => $options.onSubmitTap && $options.onSubmitTap(...args)),
    P: $data.loading || $data.aiLoading
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-32fbe851"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/community/post.vue"]]);
wx.createPage(MiniProgramPage);
