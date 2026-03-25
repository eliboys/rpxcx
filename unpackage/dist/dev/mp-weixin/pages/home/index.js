"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      // --- 基础数据 ---
      localBanners: [
        { imageUrl: "/static/images/01.jpg", id: 1 },
        { imageUrl: "/static/images/02.jpg", id: 2 },
        { imageUrl: "/static/images/03.jpg", id: 3 },
        { imageUrl: "/static/images/04.jpg", id: 4 },
        { imageUrl: "/static/images/05.jpg", id: 5 }
      ],
      bannerList: [],
      hotAttractions: [],
      recommendAttractions: [],
      quickAccessList: [
        { id: 1, name: "自然景观", icon: "🌿", class: "nature" },
        { id: 2, name: "人文景观", icon: "🏯", class: "culture" },
        { id: 3, name: "综合景观", icon: "🌐", class: "comprehensive" },
        { id: 4, name: "红色基地", icon: "🔴", class: "red-base" },
        { id: 5, name: "游记", icon: "✍️", class: "travel-note" }
      ],
      // --- 时间数据 ---
      currentDate: "",
      // 新增：日期 (2026/3/17)
      currentTime: "",
      // 时间 (00:00)
      currentSeconds: "",
      // 秒 (.00)
      currentWeek: "",
      // 星期
      timer: null,
      holidayIcon: "/static/holiday-icon.png",
      // --- 天气数据 ---
      weather: {
        city: "饶平县",
        temp: "--",
        text: "加载中...",
        icon: "999"
      },
      heweatherKey: "8a252b9b63e84646bad66426ab8d4035",
      locationId: "101280503"
      // 修正为饶平县正确ID
    };
  },
  onLoad() {
    this.loadHomeData();
    this.initTime();
    this.getWeather();
  },
  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },
  onPullDownRefresh() {
    Promise.all([
      this.loadHomeData(),
      this.getWeather()
    ]).then(() => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  methods: {
    // --- 时间更新逻辑 (包含日期) ---
    initTime() {
      const updateTime = () => {
        const now = /* @__PURE__ */ new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        this.currentDate = `${year}/${month}/${day}`;
        const h = String(now.getHours()).padStart(2, "0");
        const m = String(now.getMinutes()).padStart(2, "0");
        this.currentTime = `${h}:${m}`;
        const s = String(now.getSeconds()).padStart(2, "0");
        this.currentSeconds = s;
        const weeks = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
        this.currentWeek = weeks[now.getDay()];
      };
      updateTime();
      this.timer = setInterval(updateTime, 1e3);
    },
    // --- 天气获取逻辑 ---
    async getWeather() {
      try {
        const res = await common_vendor.index.request({
          url: "https://devapi.heweather.net/v7/weather/now",
          data: {
            location: this.locationId,
            key: this.heweatherKey
          },
          timeout: 5e3
        });
        let responseObj = null;
        if (Array.isArray(res) && res.length === 2) {
          responseObj = res[1];
        } else {
          responseObj = res;
        }
        if (responseObj && responseObj.statusCode === 200 && responseObj.data) {
          const apiData = responseObj.data;
          if (apiData.code === "200") {
            const now = apiData.now;
            if (now) {
              this.weather = {
                ...this.weather,
                temp: now.temp || "--",
                text: now.text || "未知",
                icon: now.icon || "999"
              };
            } else {
              this.weather.text = "数据格式错误";
            }
          } else {
            this.weather.text = apiData.reason || "城市错误";
          }
        } else {
          this.weather.text = "网络异常";
        }
      } catch (error) {
        console.error("天气请求异常:", error);
        this.weather.text = "JS错误";
      }
    },
    getWeatherIconUrl(iconCode) {
      if (!iconCode)
        return "/static/weather/images/icons/999.png";
      return `/static/weather/images/icons/${iconCode}.svg`;
    },
    onWeatherIconError(e) {
      const iconCode = this.weather.icon || "999";
      e.target.src = `https://assets.heweather.net/icon0812/100x100/${iconCode}.png`;
    },
    onImgError() {
    },
    onWeatherTap() {
      common_vendor.index.showToast({
        title: `${this.weather.city}: ${this.weather.temp}℃ ${this.weather.text}`,
        icon: "none",
        duration: 2e3
      });
    },
    async loadHomeData() {
      try {
        const [bannerRes, hotRes, recommendRes] = await Promise.all([
          api_index.getBanners().catch((err) => {
            console.warn("轮播图加载失败", err);
            return null;
          }),
          api_index.getHotAttractions().catch(() => []),
          api_index.getRecommendAttractions().catch(() => [])
        ]);
        if (bannerRes && bannerRes.code === 200 && bannerRes.data && bannerRes.data.length > 0) {
          this.bannerList = bannerRes.data;
        } else if (Array.isArray(bannerRes) && bannerRes.length > 0) {
          this.bannerList = bannerRes;
        } else {
          this.bannerList = this.localBanners;
        }
        this.hotAttractions = hotRes || [];
        this.recommendAttractions = recommendRes || [];
        if (this.hotAttractions.length === 0 || this.recommendAttractions.length === 0) {
          try {
            const attractionsListRes = await api_index.getAttractionsList("", "", 1, 0, 10);
            const attractionsList = attractionsListRes || [];
            if (this.hotAttractions.length === 0 && attractionsList.length > 0) {
              this.hotAttractions = attractionsList.slice(0, 8);
            }
            if (this.recommendAttractions.length === 0 && attractionsList.length > 0) {
              this.recommendAttractions = attractionsList.slice(0, 10);
            }
          } catch (error) {
            console.error("获取景点列表兜底失败:", error);
          }
        }
      } catch (error) {
        console.error("加载首页数据严重失败:", error);
        this.bannerList = this.localBanners;
      }
    },
    swiperChange(e) {
    },
    getTags(tagsStr) {
      if (!tagsStr)
        return [];
      return tagsStr.split(",").map((tag) => tag.trim()).filter((tag) => tag);
    },
    onBannerTap(banner) {
      let targetUrl = "";
      if (banner.linkUrl) {
        targetUrl = banner.linkUrl.startsWith("/") ? banner.linkUrl : banner.linkUrl;
      } else if (banner.attractionId || banner.id) {
        targetUrl = `/pages/attractions/detail?id=${banner.attractionId || banner.id}`;
      }
      if (targetUrl) {
        common_vendor.index.navigateTo({ url: targetUrl });
      } else {
        common_vendor.index.showToast({ title: "暂无链接信息", icon: "none" });
      }
    },
    onQuickAccessTap(item) {
      if (item.id === 5) {
        common_vendor.index.switchTab({ url: `/pages/community/index` });
      } else {
        common_vendor.index.navigateTo({ url: `/pages/attractions/list?category=${item.name}` });
      }
    },
    onAttractionTap(attraction) {
      common_vendor.index.navigateTo({ url: `/pages/attractions/detail?id=${attraction.id}` });
    },
    onMoreHotTap() {
      common_vendor.index.navigateTo({ url: "/pages/attractions/list?sortBy=booking_desc" });
    },
    onMoreRecommendTap() {
      common_vendor.index.navigateTo({ url: "/pages/attractions/list" });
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
    a: $data.bannerList && $data.bannerList.length > 0
  }, $data.bannerList && $data.bannerList.length > 0 ? {
    b: common_vendor.f($data.bannerList, (banner, index, i0) => {
      return {
        a: banner.imageUrl,
        b: banner.id || index,
        c: common_vendor.o(($event) => $options.onBannerTap(banner), banner.id || index)
      };
    }),
    c: common_vendor.o((...args) => $options.swiperChange && $options.swiperChange(...args))
  } : {}, {
    d: common_vendor.t($data.currentDate),
    e: $data.holidayIcon
  }, $data.holidayIcon ? {
    f: $data.holidayIcon,
    g: common_vendor.o((...args) => $options.onImgError && $options.onImgError(...args))
  } : {}, {
    h: common_vendor.t($data.currentTime),
    i: common_vendor.t($data.currentSeconds),
    j: common_vendor.t($data.currentWeek),
    k: $options.getWeatherIconUrl($data.weather.icon),
    l: common_vendor.o((...args) => $options.onWeatherIconError && $options.onWeatherIconError(...args)),
    m: common_vendor.t($data.weather.temp),
    n: common_vendor.t($data.weather.text),
    o: common_vendor.o((...args) => $options.onWeatherTap && $options.onWeatherTap(...args)),
    p: common_vendor.f($data.quickAccessList, (item, index, i0) => {
      return {
        a: common_vendor.t(item.icon),
        b: common_vendor.n(item.class),
        c: common_vendor.t(item.name),
        d: index,
        e: common_vendor.o(($event) => $options.onQuickAccessTap(item), index)
      };
    }),
    q: $data.hotAttractions.length > 0
  }, $data.hotAttractions.length > 0 ? {
    r: common_vendor.o((...args) => $options.onMoreHotTap && $options.onMoreHotTap(...args)),
    s: common_vendor.f($data.hotAttractions, (attraction, index, i0) => {
      return {
        a: attraction.coverImage || attraction.imageUrl || "/static/placeholder.png",
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), attraction.id || index),
        c: common_vendor.t(attraction.name),
        d: common_vendor.t(attraction.rating || 0),
        e: common_vendor.t(attraction.minPrice ? "¥" + attraction.minPrice : "免费"),
        f: attraction.id || index,
        g: common_vendor.o(($event) => $options.onAttractionTap(attraction), attraction.id || index)
      };
    })
  } : {}, {
    t: common_vendor.o((...args) => $options.onMoreRecommendTap && $options.onMoreRecommendTap(...args)),
    v: common_vendor.f($data.recommendAttractions, (attraction, index, i0) => {
      return common_vendor.e({
        a: attraction.coverImage || attraction.imageUrl || "/static/placeholder.png",
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), attraction.id || index),
        c: common_vendor.t(attraction.name),
        d: $options.getTags(attraction.tags).length > 0
      }, $options.getTags(attraction.tags).length > 0 ? {
        e: common_vendor.f($options.getTags(attraction.tags).slice(0, 2), (tag, tagIndex, i1) => {
          return {
            a: common_vendor.t(tag),
            b: tagIndex
          };
        })
      } : {}, {
        f: common_vendor.t(attraction.rating || 0),
        g: common_vendor.t(attraction.minPrice ? "¥" + attraction.minPrice : "免费"),
        h: attraction.id || index,
        i: common_vendor.o(($event) => $options.onAttractionTap(attraction), attraction.id || index)
      });
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-4978fed5"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/home/index.vue"]]);
wx.createPage(MiniProgramPage);
