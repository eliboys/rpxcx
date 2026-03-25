"use strict";
const common_vendor = require("../../common/vendor.js");
require("../../utils/request.js");
const api_kimi = require("../../api/kimi.js");
const utils_aiContext = require("../../utils/ai-context.js");
const _sfc_main = {
  data() {
    return {
      messages: [
        {
          role: "ai",
          content: "您好！我是“饶旅潮风”小饶，您的旅游助手，有什么可以帮您的吗？",
          time: /* @__PURE__ */ new Date()
        }
      ],
      inputText: "",
      scrollIntoView: "",
      quickTags: [
        "饶平热门景点推荐",
        "饶平特产有哪些",
        "景点特色介绍",
        "门票价格查询",
        "游玩路线规划",
        "最佳旅游时间",
        "交通出行方式",
        "当地美食推荐",
        "住宿建议",
        "注意事项提醒"
      ],
      itineraryTags: [
        "饶平3日游",
        "饶平黄冈1日游"
      ],
      tagIcons: ["🏞️", "🍜", "🗺️", "💡", "🕒", "🚗", "🍽️", "🏨", "⚠️"],
      isLoading: false,
      isInputFocused: false,
      showQuickMenu: false
    };
  },
  onLoad() {
    this.loadChatHistory();
  },
  methods: {
    async onSendTap() {
      if (!this.inputText.trim() || this.isLoading)
        return;
      const userMessage = this.inputText.trim();
      const userMsg = {
        role: "user",
        content: userMessage,
        time: /* @__PURE__ */ new Date()
      };
      this.messages.push(userMsg);
      utils_aiContext.addUserMessage(userMessage);
      this.inputText = "";
      this.scrollToBottom();
      this.showQuickMenu = false;
      const loadingIndex = this.messages.length;
      this.messages.push({
        role: "ai",
        time: /* @__PURE__ */ new Date(),
        loading: true
      });
      this.isLoading = true;
      this.scrollToBottom();
      try {
        const history = utils_aiContext.getAPIMessages();
        const apiHistory = history.length > 0 ? history.slice(0, -1) : [];
        const aiResponse = await api_kimi.chatWithKimi(userMessage, apiHistory);
        this.messages.splice(loadingIndex, 1);
        this.messages.push({
          role: "ai",
          content: aiResponse,
          time: /* @__PURE__ */ new Date()
        });
        utils_aiContext.addAssistantMessage(aiResponse);
        this.scrollToBottom();
        this.saveChatHistory();
      } catch (error) {
        console.error("[AI] 调用失败:", error);
        this.messages.splice(loadingIndex, 1);
        let errorMessage = "抱歉，我遇到了一些问题，请稍后再试。";
        if (error.message) {
          errorMessage = `抱歉，${error.message}`;
        }
        this.messages.push({
          role: "ai",
          content: errorMessage,
          time: /* @__PURE__ */ new Date()
        });
        this.scrollToBottom();
      } finally {
        this.isLoading = false;
      }
    },
    onClearContext() {
      common_vendor.index.showModal({
        title: "确认清空",
        content: "确定要清空所有对话记录吗？",
        success: (res) => {
          if (res.confirm) {
            utils_aiContext.clearAIContext();
            this.messages = [
              {
                role: "ai",
                content: "您好！我是“饶旅潮风”小饶，您的旅游助手，有什么可以帮您的吗？",
                time: /* @__PURE__ */ new Date()
              }
            ];
            common_vendor.index.removeStorageSync("chat_history");
            common_vendor.index.showToast({
              title: "已清空对话",
              icon: "success"
            });
          }
        }
      });
    },
    onQuickTagTap(tag) {
      if (this.isLoading) {
        common_vendor.index.showToast({
          title: "请等待当前消息发送完成",
          icon: "none"
        });
        return;
      }
      if (tag.includes("日游")) {
        this.onItineraryTap(tag);
      } else {
        this.inputText = tag;
        this.onSendTap();
      }
    },
    async onItineraryTap(itinerary) {
      if (this.isLoading)
        return;
      const match = itinerary.match(/(.+?)(\d+)日游/);
      if (match) {
        const destination = match[1];
        const days = match[2];
        common_vendor.index.showLoading({
          title: "AI 正在规划行程...",
          mask: true
        });
        this.messages.push({
          role: "user",
          content: itinerary,
          time: /* @__PURE__ */ new Date()
        });
        this.scrollToBottom();
        try {
          const itineraryPlan = await api_kimi.planItinerary({
            destination,
            days,
            budget: "不限",
            travelers: "1",
            preferences: "自由行"
          });
          common_vendor.index.hideLoading();
          this.messages.push({
            role: "ai",
            content: itineraryPlan,
            time: /* @__PURE__ */ new Date()
          });
          utils_aiContext.addAssistantMessage(itineraryPlan);
          this.scrollToBottom();
          this.saveChatHistory();
          common_vendor.index.showToast({
            title: "行程规划成功",
            icon: "success"
          });
        } catch (error) {
          common_vendor.index.hideLoading();
          console.error("行程规划失败:", error);
          this.messages.push({
            role: "ai",
            content: "抱歉，行程规划失败，请稍后再试。",
            time: /* @__PURE__ */ new Date()
          });
          this.scrollToBottom();
        }
      }
    },
    onBack() {
      common_vendor.index.navigateBack();
    },
    onRefresh() {
      setTimeout(() => {
        common_vendor.index.stopPullDownRefresh();
      }, 1e3);
    },
    onSaveItinerary(message) {
      common_vendor.index.showToast({
        title: "行程已保存",
        icon: "success"
      });
    },
    onShareItinerary(message) {
      common_vendor.index.showActionSheet({
        itemList: ["分享给好友", "分享到朋友圈"],
        success: (res) => {
          common_vendor.index.showToast({
            title: "分享功能开发中",
            icon: "none"
          });
        }
      });
    },
    getTagIcon(tag) {
      if (tag.includes("日游"))
        return "🗺️";
      if (tag.includes("美食"))
        return "🍜";
      if (tag.includes("景点"))
        return "🏞️";
      if (tag.includes("门票"))
        return "💰";
      if (tag.includes("交通"))
        return "🚗";
      if (tag.includes("住宿"))
        return "🏨";
      return "💡";
    },
    formatTime(time) {
      if (!time)
        return "";
      const date = new Date(time);
      const now = /* @__PURE__ */ new Date();
      const diff = now - date;
      if (diff < 24 * 60 * 60 * 1e3 && date.getDate() === now.getDate()) {
        return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
      }
      if (diff < 48 * 60 * 60 * 1e3 && date.getDate() === now.getDate() - 1) {
        return `昨天 ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
      }
      return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    },
    scrollToBottom() {
      this.$nextTick(() => {
        this.scrollIntoView = "msg-" + (this.messages.length - 1);
      });
    },
    saveChatHistory() {
      try {
        const messagesToSave = this.messages.slice(-50).map((msg) => ({
          ...msg,
          loading: false
          // 不保存loading状态
        }));
        common_vendor.index.setStorageSync("chat_history", JSON.stringify(messagesToSave));
      } catch (error) {
        console.error("[AI] 保存对话历史失败:", error);
      }
    },
    loadChatHistory() {
      try {
        const historyData = common_vendor.index.getStorageSync("chat_history");
        if (historyData) {
          const historyMessages = JSON.parse(historyData);
          const validMessages = historyMessages.filter((msg) => !msg.loading);
          if (validMessages.length > 0) {
            this.messages = validMessages;
            setTimeout(() => {
              this.scrollToBottom();
            }, 300);
          }
        }
      } catch (error) {
        console.error("[AI] 加载对话历史失败:", error);
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.isLoading ? "思考中..." : "在线"),
    b: !$data.isLoading ? 1 : "",
    c: common_vendor.o((...args) => $options.onClearContext && $options.onClearContext(...args)),
    d: $data.messages.length === 1
  }, $data.messages.length === 1 ? {} : {}, {
    e: common_vendor.f($data.messages, (message, index, i0) => {
      return common_vendor.e({
        a: message.role === "ai"
      }, message.role === "ai" ? {} : {}, {
        b: message.loading
      }, message.loading ? {} : common_vendor.e({
        c: common_vendor.t(message.content),
        d: message.content && message.content.includes("日游")
      }, message.content && message.content.includes("日游") ? {
        e: common_vendor.o(($event) => $options.onSaveItinerary(message), index),
        f: common_vendor.o(($event) => $options.onShareItinerary(message), index)
      } : {}), {
        g: message.loading ? 1 : "",
        h: message.role === "user"
      }, message.role === "user" ? {} : {}, {
        i: common_vendor.n("message-" + message.role),
        j: index,
        k: "msg-" + index
      });
    }),
    f: $data.scrollIntoView,
    g: common_vendor.o((...args) => $options.onRefresh && $options.onRefresh(...args)),
    h: !$data.isLoading
  }, !$data.isLoading ? {
    i: common_vendor.o(($event) => $data.showQuickMenu = !$data.showQuickMenu)
  } : {}, {
    j: $data.showQuickMenu
  }, $data.showQuickMenu ? {
    k: common_vendor.o(($event) => $data.showQuickMenu = false),
    l: common_vendor.f($data.quickTags, (tag, index, i0) => {
      return {
        a: common_vendor.t($data.tagIcons[index % $data.tagIcons.length]),
        b: common_vendor.t(tag),
        c: index,
        d: common_vendor.o(($event) => $options.onQuickTagTap(tag), index)
      };
    })
  } : {}, {
    m: $data.isLoading ? "AI思考中，请稍候..." : "输入您的问题...",
    n: common_vendor.o((...args) => $options.onSendTap && $options.onSendTap(...args)),
    o: $data.isLoading,
    p: common_vendor.o(($event) => $data.isInputFocused = true),
    q: common_vendor.o(($event) => $data.isInputFocused = false),
    r: $data.inputText,
    s: common_vendor.o(($event) => $data.inputText = $event.detail.value),
    t: common_vendor.t($data.isLoading ? "⋯" : "➤"),
    v: common_vendor.o((...args) => $options.onSendTap && $options.onSendTap(...args)),
    w: $data.isLoading || !$data.inputText.trim(),
    x: $data.inputText.trim() ? 1 : "",
    y: common_vendor.f([...$data.quickTags, ...$data.itineraryTags], (tag, index, i0) => {
      return {
        a: common_vendor.t($options.getTagIcon(tag)),
        b: common_vendor.t(tag),
        c: tag.includes("日游") ? 1 : "",
        d: index,
        e: common_vendor.o(($event) => $options.onQuickTagTap(tag), index)
      };
    }),
    z: $data.isInputFocused ? 1 : ""
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-0c8adc5a"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/ai/index.vue"]]);
wx.createPage(MiniProgramPage);
