<template>
  <view class="home-container">

    <!-- 1. 轮播图区域 -->
    <view class="banner-section">
      <swiper
        v-if="bannerList && bannerList.length > 0"
        class="banner-swiper"
        :indicator-dots="true"
        :autoplay="true"
        :interval="1500"
        :duration="500"
        indicator-color="rgba(255,255,255,0.5)"
        indicator-active-color="#fff"
        circular="true"
        @change="swiperChange"
      >
        <swiper-item 
          v-for="(banner, index) in bannerList" 
          :key="banner.id || index"
          @tap="onBannerTap(banner)"
        >
          <image
            class="banner-image"
            :src="banner.imageUrl"
            mode="aspectFill"
            lazy-load="true"
          ></image>
        </swiper-item>
      </swiper>
      
      <view v-else class="banner-swiper banner-placeholder">
        <text style="color:#ccc; font-size:24rpx;">精彩推荐加载中...</text>
      </view>
    </view>

    <!-- 2. 时间与天气组合区域  -->
    <view class="info-combo-box">
      <!-- 左侧：日期 + 时间 + 星期 + 装饰图 -->
      <view class="time-section">
        
        <!-- 日期行 -->
        <view class="date-row">
          <text class="date-text">{{ currentDate }}</text>
          <image 
            v-if="holidayIcon" 
            :src="holidayIcon" 
            class="holiday-icon-small" 
            mode="aspectFit"
            @error="onImgError"
          />
        </view>

        <!-- 时间行 -->
        <view class="time-display">
          <text class="clock-time">{{ currentTime }}</text>
          <text class="clock-seconds">.{{ currentSeconds }}</text>
        </view>

        <!-- 星期行 -->
        <view class="week-row">
          <text class="week-text">{{ currentWeek }}</text>
        </view>

        <!-- 装饰图 -->
        <!-- <view class="decor-image-box">
          <image 
            src="/static/images/01.jpg" 
            class="decor-img" 
            mode="widthFix"
            @error="onImgError"
          />
        </view> -->
      </view>

      <!-- 右侧：天气卡片 -->
      <view class="weather-section" @tap="onWeatherTap">
        <view class="weather-title">饶平天气</view>
        
        <image 
          class="weather-icon" 
          :src="getWeatherIconUrl(weather.icon)" 
          mode="widthFix"
          @error="onWeatherIconError"
        />
        
        <view class="weather-detail">
          <text class="temp-num">{{ weather.temp }}</text>
          <text class="temp-unit">℃</text>
          <text class="weather-text">{{ weather.text }}</text>
        </view>
        <text class="weather-tip">点击详情</text>
      </view>
    </view>





    <!-- 3. 快捷入口 -->
    <view class="quick-access-section">
      <view class="quick-access-grid">
        <view
          class="quick-access-item"
          v-for="(item, index) in quickAccessList"
          :key="index"
          @tap="onQuickAccessTap(item)"
        >
          <view class="quick-access-icon" :class="item.class">
            <text>{{ item.icon }}</text>
          </view>
          <text class="quick-access-text">{{ item.name }}</text>
        </view>
      </view>
    </view>

    <!-- 4. 热门景点 -->
    <view class="section" v-if="hotAttractions.length > 0">
      <view class="section-header">
        <text class="section-title">热门景点</text>
        <text class="section-more" @tap="onMoreHotTap">查看更多 ›</text>
      </view>
      <scroll-view class="hot-scroll" scroll-x="true" enhanced="true" show-scrollbar="false">
        <view class="hot-list">
          <view
            class="hot-item"
            v-for="(attraction, index) in hotAttractions"
            :key="attraction.id || index"
            @tap="onAttractionTap(attraction)"
          >
            <image 
              class="hot-image" 
              :src="attraction.coverImage || attraction.imageUrl || '/static/placeholder.png'" 
              mode="aspectFill"
              @error="onImageError"
            ></image>
            <view class="hot-info">
              <text class="hot-name">{{ attraction.name }}</text>
              <view class="hot-meta">
                <text class="hot-rating">★ {{ attraction.rating || 0 }}</text>
                <text class="hot-price">{{ attraction.minPrice ? '¥' + attraction.minPrice : '免费' }}</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 5. 为你推荐 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">为你推荐</text>
        <text class="section-more" @tap="onMoreRecommendTap">查看更多 ›</text>
      </view>
      <view class="recommend-list">
        <view
          class="recommend-item"
          v-for="(attraction, index) in recommendAttractions"
          :key="attraction.id || index"
          @tap="onAttractionTap(attraction)"
        >
          <image 
            class="recommend-image" 
            :src="attraction.coverImage || attraction.imageUrl || '/static/placeholder.png'" 
            mode="aspectFill" 
            @error="onImageError"
          ></image>
          <view class="recommend-info">
            <text class="recommend-name">{{ attraction.name }}</text>
            <view class="recommend-tags" v-if="getTags(attraction.tags).length > 0">
              <text
                class="tag-item"
                v-for="(tag, tagIndex) in getTags(attraction.tags).slice(0, 2)"
                :key="tagIndex"
              >
                {{ tag }}
              </text>
            </view>
            <view class="recommend-bottom">
              <view class="rating-info">
                <text class="rating-star">★</text>
                <text class="rating-value">{{ attraction.rating || 0 }}</text>
              </view>
              <text class="recommend-price">{{ attraction.minPrice ? '¥' + attraction.minPrice : '免费' }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getBanners, getHotAttractions, getRecommendAttractions, getAttractionsList } from '@/api/index.js'

export default {
  data() {
    return {
      // --- 基础数据 ---
      localBanners: [
        { imageUrl: '/static/images/01.jpg', id: 1 },
        { imageUrl: '/static/images/02.jpg', id: 2 },
        { imageUrl: '/static/images/03.jpg', id: 3 },
        { imageUrl: '/static/images/04.jpg', id: 4 },
        { imageUrl: '/static/images/05.jpg', id: 5 }
      ],
      bannerList: [],
      hotAttractions: [],
      recommendAttractions: [],
      quickAccessList: [
        { id: 1, name: '自然景观', icon: '🌿', class: 'nature' },
        { id: 2, name: '人文景观', icon: '🏯', class: 'culture' },
        { id: 3, name: '综合景观', icon: '🌐', class: 'comprehensive' },
        { id: 4, name: '红色基地', icon: '🔴', class: 'red-base' },
        { id: 5, name: '游记', icon: '✍️', class: 'travel-note' }
      ],

      // --- 时间数据 ---
      currentDate: '',   // 新增：日期 (2026/3/17)
      currentTime: '',   // 时间 (00:00)
      currentSeconds: '',// 秒 (.00)
      currentWeek: '',   // 星期
      timer: null,
      holidayIcon: '/static/holiday-icon.png', 

      // --- 天气数据 ---
      weather: {
        city: '饶平县',
        temp: '--',
        text: '加载中...',
        icon: '999'
      },
      heweatherKey: '8a252b9b63e84646bad66426ab8d4035',
      locationId: '101280503' // 修正为饶平县正确ID
    }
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
      uni.stopPullDownRefresh();
    });
  },
  methods: {
    // --- 时间更新逻辑 (包含日期) ---
    initTime() {
      const updateTime = () => {
        const now = new Date();
        
        // 1. 格式化日期 YYYY/M/D (例如 2026/3/17)
        const year = now.getFullYear();
        const month = now.getMonth() + 1; // getMonth 从 0 开始
        const day = now.getDate();
        this.currentDate = `${year}/${month}/${day}`;
        
        // 2. 格式化时间 HH:mm
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        this.currentTime = `${h}:${m}`;
        
        // 3. 格式化秒 SS
        const s = String(now.getSeconds()).padStart(2, '0');
        this.currentSeconds = s;
        
        // 4. 格式化星期
        const weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        this.currentWeek = weeks[now.getDay()];
      };

      updateTime(); // 立即执行
      this.timer = setInterval(updateTime, 1000);
    },

    // --- 天气获取逻辑 ---
    async getWeather() {
      try {
        const res = await uni.request({
          url: 'https://devapi.heweather.net/v7/weather/now',
          data: {
            location: this.locationId, 
            key: this.heweatherKey
          },
          timeout: 5000
        });
    
        let responseObj = null;
        if (Array.isArray(res) && res.length === 2) {
          responseObj = res[1];
        } else {
          responseObj = res;
        }
    
        if (responseObj && responseObj.statusCode === 200 && responseObj.data) {
          const apiData = responseObj.data;
          if (apiData.code === '200') {
            const now = apiData.now;
            if (now) {
              this.weather = {
                ...this.weather,
                temp: now.temp || '--',
                text: now.text || '未知',
                icon: now.icon || '999'
              };
            } else {
              this.weather.text = '数据格式错误';
            }
          } else {
            this.weather.text = apiData.reason || '城市错误';
          }
        } else {
          this.weather.text = '网络异常';
        }
      } catch (error) {
        console.error('天气请求异常:', error);
        this.weather.text = 'JS错误';
      }
    },

    getWeatherIconUrl(iconCode) {
      if (!iconCode) return '/static/weather/images/icons/999.png';
      return `/static/weather/images/icons/${iconCode}.svg`; 
    },
    
    onWeatherIconError(e) {
      const iconCode = this.weather.icon || '999';
      e.target.src = `https://assets.heweather.net/icon0812/100x100/${iconCode}.png`;
    },

    onImgError() {},

    onWeatherTap() {
      uni.showToast({
        title: `${this.weather.city}: ${this.weather.temp}℃ ${this.weather.text}`,
        icon: 'none',
        duration: 2000
      });
    },

    async loadHomeData() {
      try {
        const [bannerRes, hotRes, recommendRes] = await Promise.all([
          getBanners().catch(err => { console.warn('轮播图加载失败', err); return null; }),
          getHotAttractions().catch(() => []),
          getRecommendAttractions().catch(() => [])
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
            const attractionsListRes = await getAttractionsList('', '', 1, 0, 10);
            const attractionsList = attractionsListRes || [];
            if (this.hotAttractions.length === 0 && attractionsList.length > 0) {
              this.hotAttractions = attractionsList.slice(0, 8);
            }
            if (this.recommendAttractions.length === 0 && attractionsList.length > 0) {
              this.recommendAttractions = attractionsList.slice(0, 10);
            }
          } catch (error) {
            console.error('获取景点列表兜底失败:', error);
          }
        }
      } catch (error) {
        console.error('加载首页数据严重失败:', error);
        this.bannerList = this.localBanners;
      }
    },

    swiperChange(e) {},

    getTags(tagsStr) {
      if (!tagsStr) return [];
      return tagsStr.split(',').map(tag => tag.trim()).filter(tag => tag);
    },

    onBannerTap(banner) {
      let targetUrl = '';
      if (banner.linkUrl) {
        targetUrl = banner.linkUrl.startsWith('/') ? banner.linkUrl : banner.linkUrl;
      } else if (banner.attractionId || banner.id) {
        targetUrl = `/pages/attractions/detail?id=${banner.attractionId || banner.id}`;
      }

      if (targetUrl) {
        uni.navigateTo({ url: targetUrl });
      } else {
        uni.showToast({ title: '暂无链接信息', icon: 'none' });
      }
    },

    onQuickAccessTap(item) {
      if (item.id === 5) {
        uni.switchTab({ url: `/pages/community/index` });
      } else {
        uni.navigateTo({ url: `/pages/attractions/list?category=${item.name}` });
      }
    },

    onAttractionTap(attraction) {
      uni.navigateTo({ url: `/pages/attractions/detail?id=${attraction.id}` });
    },

    onMoreHotTap() {
      uni.navigateTo({ url: '/pages/attractions/list?sortBy=booking_desc' });
    },

    onMoreRecommendTap() {
      uni.navigateTo({ url: '/pages/attractions/list' });
    },

    onImageError(e) {
      if (e.target) {
        e.target.src = '/static/placeholder.png';
      }
    }
  },
 onShow() {
 }
}
</script>

<style lang="scss" scoped>
/* --- 全局容器 --- */
.home-container {
  min-height: 100vh;
  background-color: #F9F7F2; /* 柔和暖灰背景 */
  padding-bottom: 30rpx;
  box-sizing: border-box;
}

/* --- 1. 轮播图区域 - 沉浸式悬浮设计 --- */
.banner-section {
  margin: 24rpx 30rpx 0; /* 顶部留白，底部紧贴下一个元素或留小隙 */
  position: relative;
  z-index: 1;
}

.banner-swiper {
  height: 380rpx; /* 稍微调高，更有冲击力 */
  border-radius: 28rpx; /* 大圆角 */
  overflow: hidden;
  background-color: #eee;
  /* 关键：悬浮阴影，带一点暖色调 */
  box-shadow: 0 12rpx 30rpx rgba(255, 160, 0, 0.15); 
  transform: translateZ(0); /* 开启硬件加速 */
}

.banner-placeholder {
  height: 380rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
  box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.05);
}

.banner-image {
  width: 100%;
  height: 100%;
  /* 防止图片拉伸变形 */
  object-fit: cover; 
}


/* --- 2. 时间与天气组合区域 (保持原有优秀设计，微调细节) --- */
.info-combo-box {
  display: flex;
  justify-content: space-between;
  margin: 24rpx 30rpx; /* 上下间距统一 */
  background: linear-gradient(135deg, #FFF9E6 0%, #FFE0B2 100%);
  border-radius: 24rpx; /* 减小圆角，更紧凑 */
  padding: 24rpx; /* 减小内边距 */
  box-shadow: 0 6rpx 18rpx rgba(255, 160, 0, 0.12); /* 调整阴影，适应新高度 */
  overflow: hidden;
  position: relative;
  
  /* 可选：添加一个装饰性光晕 */
  &::before {
    content: '';
    position: absolute;
    top: -40rpx; /* 调整光晕位置 */
    right: -40rpx;
    width: 160rpx; /* 调整光晕大小 */
    height: 160rpx;
    background: radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }
}

.time-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center; /* 垂直居中 */
  border-right: 1rpx solid rgba(0, 0, 0, 0.08); 
  padding-right: 16rpx; /* 减小右边距 */
  
  .date-row {
    display: flex;
    align-items: center;
    margin-bottom: 4rpx; /* 减小间距 */
    .date-text {
      font-size: 24rpx; /* 减小字号 */
      color: #666;
      font-weight: 600;
      letter-spacing: 1rpx;
    }
    .holiday-icon-small {
      width: 30rpx; /* 减小图标 */
      height: 30rpx;
      margin-left: 12rpx; /* 调整间距 */
    }
  }
  
  .time-display {
    display: flex;
    align-items: baseline;
    margin-bottom: 4rpx; /* 减小间距 */
    .clock-time {
      font-size: 40rpx; /* 减小字号 */
      font-weight: 800;
      color: #333;
      text-shadow: 0 2rpx 4rpx rgba(255,255,255,0.5);
      font-family: 'DIN Alternate', sans-serif;
      line-height: 1;
    }
    .clock-seconds {
      font-size: 20rpx; /* 减小字号 */
      color: #666;
      margin-left: 4rpx;
      font-family: 'DIN Alternate', sans-serif;
      opacity: 0.8;
    }
  }
  
  .week-row {
    .week-text {
      font-size: 22rpx; /* 减小字号 */
      background-color: rgba(255, 255, 255, 0.7);
      color: #555;
      padding: 4rpx 12rpx; /* 减小内边距 */
      border-radius: 10rpx; /* 调整圆角 */
      display: inline-block;
      font-weight: 500;
      backdrop-filter: blur(4rpx);
      box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
    }
  }
}

.weather-section {
  min-width: 120rpx; /* 减小最小宽度 */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-left: 16rpx; /* 减小左边距 */
  
  .weather-title {
    font-size: 22rpx; /* 减小字号 */
    color: #666;
    margin-bottom: 4rpx; /* 减小间距 */
    font-weight: 500;
  }
  
  .weather-icon {
    width: 60rpx; /* 关键：减小图标尺寸 */
    height: 60rpx;
    margin: 6rpx 0; /* 调整间距 */
    filter: drop-shadow(0 4rpx 6rpx rgba(0,0,0,0.1));
  }
  
  .weather-detail {
    display: flex;
    align-items: baseline;
    margin-bottom: 2rpx; /* 减小间距 */
    .temp-num {
      font-size: 32rpx; /* 减小字号 */
      font-weight: 800;
      color: #FF6D00;
      text-shadow: 0 2rpx 4rpx rgba(255,255,255,0.6);
    }
    .temp-unit {
      font-size: 20rpx; /* 减小字号 */
      color: #FF6D00;
      margin-left: 4rpx;
      font-weight: 600;
    }
    .weather-text {
      font-size: 22rpx; /* 减小字号 */
      color: #666;
      margin-left: 6rpx; /* 调整间距 */
      font-weight: 500;
    }
  }
  
  .weather-tip {
    font-size: 18rpx; /* 减小字号 */
    color: #999;
    margin-top: 2rpx; /* 调整间距 */
    opacity: 0.8;
  }
}

/* --- 3. 快捷入口 - 糖果微质感 --- */
.quick-access-section {
  background: #FFFFFF;
  margin: 0 30rpx 24rpx;
  padding: 32rpx 20rpx;
  border-radius: 28rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.04);
}

.quick-access-grid {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap; /* 防止溢出 */
}

.quick-access-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12rpx 0;
  width: 20%; /* 确保5个正好排开 */
  
  &:active {
    transform: scale(0.95);
    transition: transform 0.1s;
  }
}

.quick-access-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 28rpx; /* 更圆润 */
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  margin-bottom: 16rpx;
  color: #fff;
  /* 关键：增加内阴影和高光，制造立体感 */
  box-shadow: inset 0 2rpx 4rpx rgba(255,255,255,0.4), 0 8rpx 16rpx rgba(0,0,0,0.1);
  position: relative;
  overflow: hidden;
  
  /* 光泽效果 */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 50%;
    background: linear-gradient(to bottom, rgba(255,255,255,0.3) 0%, transparent 100%);
    border-radius: 28rpx 28rpx 0 0;
  }
}

/* 图标渐变色优化 - 更鲜艳一点 */
.quick-access-icon.nature { background: linear-gradient(135deg, #66BB6A, #43A047); }
.quick-access-icon.culture { background: linear-gradient(135deg, #FFA726, #FB8C00); }
.quick-access-icon.comprehensive { background: linear-gradient(135deg, #42A5F5, #1E88E5); }
.quick-access-icon.red-base { background: linear-gradient(135deg, #EF5350, #E53935); }
.quick-access-icon.travel-note { background: linear-gradient(135deg, #AB47BC, #8E24AA); }

.quick-access-text {
  font-size: 24rpx;
  color: #555;
  font-weight: 500;
  text-align: center;
}

/* --- 4. 通用区块标题 --- */
.section {
  background: transparent; 
  margin: 0 30rpx 24rpx;
  padding: 0; /* 内边距移到内部 */
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 0 4rpx;
  
  .section-title {
    font-size: 34rpx;
    font-weight: 800;
    color: #222;
    position: relative;
    padding-left: 12rpx;
    
    /* 标题左侧装饰条 */
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 8rpx;
      height: 28rpx;
      background: #FF9800;
      border-radius: 4rpx;
    }
  }
  
  .section-more {
    font-size: 26rpx;
    color: #999;
    font-weight: 500;
    display: flex;
    align-items: center;
    
    &::after {
      content: '›';
      margin-left: 4rpx;
      font-size: 32rpx;
      line-height: 1;
    }
  }
}

/* --- 5. 热门景点 (横向滚动) - 杂志风卡片 --- */
.hot-scroll {
  margin: 0 -10rpx; /* 抵消 padding */
  padding: 0 10rpx;
}

.hot-list {
  display: flex;
  gap: 20rpx;
  padding-bottom: 10rpx; /* 给阴影留空间 */
}

.hot-item {
  flex-shrink: 0;
  width: 280rpx; /* 稍微宽一点 */
  background: #FFFFFF;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.06);
  transition: transform 0.2s;
  
  &:active {
    transform: scale(0.98);
  }
}

.hot-image {
  width: 100%;
  height: 200rpx;
  border-radius: 24rpx 24rpx 0 0;
  background-color: #f0f0f0;
}

.hot-info {
  padding: 16rpx;
}

.hot-name {
  font-size: 30rpx;
  color: #333;
  font-weight: 700;
  display: block;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hot-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .hot-rating {
    font-size: 24rpx;
    color: #FF9800;
    font-weight: 600;
    
    // &::before {
    //   content: '★';
    //   margin-right: 4rpx;
    // }
  }
  
  .hot-price {
    font-size: 28rpx;
    color: #FFFFFF;
    background: linear-gradient(90deg, #FF9800, #FF7043);
    padding: 4rpx 12rpx;
    border-radius: 12rpx;
    font-weight: 700;
    box-shadow: 0 4rpx 8rpx rgba(255, 112, 67, 0.3);
  }
}

/* --- 6. 为你推荐 (纵向列表) - 纯净卡片 --- */
.recommend-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.recommend-item {
  display: flex;
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 20rpx;
  gap: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.05);
  transition: transform 0.2s;
  
  &:active {
    transform: scale(0.99);
  }
}

.recommend-image {
  width: 240rpx;
  height: 180rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
  background-color: #f0f0f0;
  object-fit: cover;
}

.recommend-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 4rpx 0;
}

.recommend-name {
  font-size: 32rpx;
  color: #333;
  font-weight: 700;
  margin-bottom: 12rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 限制2行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recommend-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.tag-item {
  padding: 6rpx 14rpx;
  /* 修改为暖蓝色调，更柔和 */
  background: #E3F2FD; 
  color: #1976D2;
  font-size: 22rpx;
  border-radius: 8rpx;
  font-weight: 500;
}

.recommend-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4rpx;
}

.rating-info {
  display: flex;
  align-items: center;
  gap: 6rpx;
  
  .rating-star {
    color: #FF9800;
    font-size: 26rpx;
  }
  .rating-value {
    font-size: 26rpx;
    color: #FF9800;
    font-weight: 600;
  }
}

.recommend-price {
  font-size: 32rpx;
  color: #FF5722;
  font-weight: 800;
  
  // &::before {
  //   content: '¥';
  //   font-size: 24rpx;
  //   margin-right: 4rpx;
  // }
}
</style>