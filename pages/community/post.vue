<template>
  <view class="post-container">
    <!-- 表单区域 -->
    <view class="form-section">
      <view class="section-title">
        <text>发布新攻略</text>
      </view>

      <!-- 标题 -->
      <view class="form-item">
        <text class="label">标题</text>
        <input
          class="input"
          type="text"
          v-model="form.title"
          placeholder="请输入攻略标题"
          maxlength="100"
        />
      </view>

      <!-- 选择景点 -->
      <view class="form-item">
        <text class="label">关联景点</text>
        <view class="picker-view" @tap="onAttractionTap">
          <text class="picker-text" :class="{ 'placeholder': !selectedAttraction }">
            {{ selectedAttraction ? selectedAttraction.name : '请选择景点' }}
          </text>
          <text class="picker-arrow">></text>
        </view>
      </view>

      <!-- 封面图 -->
      <view class="form-item">
        <text class="label">封面图</text>
        <view class="upload-view" @tap="onCoverTap">
          <image
            v-if="form.coverImage"
            class="cover-preview"
            :src="form.coverImage"
            mode="aspectFill"
          ></image>
          <view v-else class="upload-placeholder">
            <text class="upload-icon">📷</text>
            <text class="upload-tip">点击上传封面</text>
          </view>
        </view>
      </view>

      <!-- 内容 -->
      <view class="form-item content-item">
        <view class="label-wrapper">
          <text class="label">攻略内容</text>
          <view class="ai-btn" @tap="onAIPanelTap" :class="{ 'ai-disabled': aiLoading }">
            <text class="ai-btn-text">🤖 AI 助写</text>
          </view>
        </view>
        <textarea
          class="textarea"
          v-model="form.content"
          placeholder="分享您的旅游经验..."
          maxlength="5000"
          :auto-height="true"
          :disabled="aiLoading"
        ></textarea>
        <text class="char-count">{{ form.content.length }}/5000</text>
      </view>
    </view>

    <!-- AI 助写选项面板 -->
    <view class="ai-panel" v-if="showAIPanel" @tap="onAIPanelClose">
      <view class="ai-panel-content" @tap.stop>
        <view class="ai-panel-header">
          <text class="ai-panel-title">AI 助写</text>
          <text class="ai-panel-close" @tap="onAIPanelClose">×</text>
        </view>
        <view class="ai-panel-body">
          <view class="ai-option" @tap="onAIOptionTap('generate')">
            <view class="ai-option-icon">✨</view>
            <view class="ai-option-info">
              <text class="ai-option-title">生成完整攻略</text>
              <text class="ai-option-desc">根据标题和景点信息生成完整攻略</text>
            </view>
          </view>
          <view class="ai-option" @tap="onAIOptionTap('optimize')" v-if="form.content.length > 0">
            <view class="ai-option-icon">✍️</view>
            <view class="ai-option-info">
              <text class="ai-option-title">优化现有内容</text>
              <text class="ai-option-desc">优化已有内容的表达和结构</text>
            </view>
          </view>
          <view class="ai-option" @tap="onAIOptionTap('expand')" v-if="form.content.length > 0">
            <view class="ai-option-icon">📝</view>
            <view class="ai-option-info">
              <text class="ai-option-title">扩展内容</text>
              <text class="ai-option-desc">基于现有内容进行扩展补充</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 景点选择器弹窗 -->
    <view class="attraction-picker-modal" v-if="showAttractionPicker" @tap="closeAttractionPicker">
      <view class="picker-content" @tap.stop>
        <view class="picker-header">
          <text class="picker-title">选择景点</text>
          <text class="picker-close" @tap="closeAttractionPicker">✕</text>
        </view>
        
        <!-- 搜索框 -->
        <view class="search-box">
          <input 
            class="search-input" 
            v-model="searchKeyword" 
            placeholder="搜索景点名称" 
            @confirm="loadAttractions"
            confirm-type="search"
          />
          <text class="search-icon" @tap="loadAttractions">🔍</text>
        </view>

        <!-- 列表 -->
        <scroll-view class="picker-list" scroll-y="true">
          <view v-if="attractionLoading" class="loading-state">
            <text>加载中...</text>
          </view>
          <view v-else-if="attractionList.length === 0" class="empty-state">
            <text>暂无相关景点</text>
          </view>
          <view 
            v-else 
            class="attraction-item" 
            v-for="(item, index) in attractionList" 
            :key="item.id"
            @tap="onSelectAttraction(item)"
          >
            <image v-if="item.coverImage" class="item-thumb" :src="item.coverImage" mode="aspectFill"></image>
            <view v-else class="item-thumb-empty">景</view>
            <view class="item-info">
              <text class="item-name">{{ item.name }}</text>
              <text class="item-address">{{ item.address || '未知地址' }}</text>
            </view>
            <text class="item-check" v-if="selectedAttraction && selectedAttraction.id === item.id">✓</text>
          </view>
          
          <!-- 加载更多提示 (简单实现) -->
          <view v-if="attractionList.length > 0 && !attractionLoading" class="load-more-tip">
            <text>没有更多了</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- AI 加载提示 -->
    <view class="ai-loading-overlay" v-if="aiLoading">
      <view class="ai-loading-content">
        <view class="ai-loading-spinner"></view>
        <text class="ai-loading-text">AI 正在生成...</text>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-bar">
      <button class="btn btn-secondary" @tap="onCancelTap" :disabled="loading || aiLoading">取消</button>
      <button class="btn btn-primary" @tap="onSubmitTap" :disabled="loading || aiLoading">
        {{ loading ? '发布中...' : '发布' }}
      </button>
    </view>
  </view>
</template>

<script>
import { createGuide, generateGuide, getAttractionsList } from '@/api/index.js'

export default {
  data() {
    return {
      form: {
        title: '',
        attractionId: null,
        coverImage: '',
        content: ''
      },
      selectedAttraction: null,
      
      // 景点选择相关
      showAttractionPicker: false,
      attractionList: [],
      searchKeyword: '',
      attractionLoading: false,
      
      // 其他状态
      loading: false,
      aiLoading: false,
      showAIPanel: false
    }
  },
  onLoad() {
    // 页面加载时可预加载部分热门景点，或者等用户点击再加载
  },
  methods: {
    /**
     * 打开景点选择器
     */
    onAttractionTap() {
      this.showAttractionPicker = true;
      this.searchKeyword = ''; // 重置搜索
      this.loadAttractions(); // 加载列表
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
            const rawKeyword = this.searchKeyword ? this.searchKeyword.trim() : '';
            
            // 【关键修改 1】构建参数对象
            const params = {
              page: 0,      // 确保是数字 0 (Spring Data JPA 标准)
              size: 20,     // 确保是数字
            };
    
            // 【关键修改 2】只有当关键词确实存在时，才加入 params
            // 避免传递 keyword: "" 或 keyword: undefined 给后端，防止后端逻辑误判
            if (rawKeyword.length > 0) {
              params.keyword = rawKeyword;
            }
            
            console.log('🚀 [小程序] 发起请求，最终参数:', JSON.stringify(params));
            
            const res = await getAttractionsList(params);
            
            console.log('📡 [小程序] 接口原始返回:', res);
    
            let list = [];
    
            // 统一解析逻辑 (保持你原有的健壮性)
            if (res) {
              // 情况 A: 直接返回 Page 对象 (content)
              if (Array.isArray(res.content)) {
                list = res.content;
              } 
              // 情况 B: 包裹在 code/data 结构中
              else if (res.code === 200 && res.data) {
                 const data = res.data;
                 if (Array.isArray(data.content)) {
                   list = data.content;
                 } else if (Array.isArray(data.list)) {
                   list = data.list;
                 }
              }
              // 情况 C: 直接返回数组
              else if (Array.isArray(res)) {
                list = res;
              }
            }
    
            console.log('✅ [小程序] 解析后列表长度:', list.length);
            
            this.attractionList = list;
    
            // 提示逻辑
            if (list.length === 0) {
               if (rawKeyword.length > 0) {
                 uni.showToast({ title: '未找到相关景点', icon: 'none' });
               } else {
                 // 空关键词也没数据？可能是后端问题或真的没数据
                 console.warn('⚠️ [警告] 未传关键词但列表为空。请检查后端：1. 数据库是否有 status=1 的数据 2. page=0 是否被正确识别');
                 // 尝试给用户一个温和的提示，或者自动重试 page=1 (如果后端是从 1 开始)
                 // 这里我们可以做一个容错：如果 page=0 没数据，尝试请求 page=1
                 /* 
                 setTimeout(async () => {
                    console.log('🔄 尝试自动重试 page=1...');
                    const resRetry = await getAttractionsList({ page: 1, size: 20 });
                    // ... 解析重试结果 ...
                 }, 500);
                 */
               }
            }
    
          } catch (error) {
            console.error('❌ [小程序] 加载失败:', error);
            uni.showToast({ title: '网络请求失败', icon: 'none' });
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
      // 如果表单中没有标题，自动填入景点名作为标题参考
      if (!this.form.title) {
        this.form.title = item.name + '游玩攻略';
      }
      this.closeAttractionPicker();
      uni.showToast({ title: '已选择 ' + item.name, icon: 'success', duration: 1500 });
    },

    /**
     * 上传封面
     */
    onCoverTap() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          // 这里需要调用上传接口，假设有一个 uploadFile 方法
          // 为了演示，暂时直接赋值本地路径，实际项目中请替换为上传逻辑
          // this.form.coverImage = tempFilePath; 
          
          uni.showLoading({ title: '上传中...' });
          
          // 模拟上传过程 (请替换为真实的 uni.uploadFile)
          setTimeout(() => {
            uni.hideLoading();
            this.form.coverImage = tempFilePath; // 实际应为后端返回的 URL
            uni.showToast({ title: '上传成功', icon: 'success' });
          }, 1000);
          
          /* 
          // 真实上传示例:
          uni.uploadFile({
            url: 'http://localhost:8082/api/public/upload', // 你的上传接口
            filePath: tempFilePath,
            name: 'file',
            success: (uploadRes) => {
              const data = JSON.parse(uploadRes.data);
              if (data.code === 200) {
                this.form.coverImage = data.data.url;
                uni.showToast({ title: '上传成功', icon: 'success' });
              } else {
                uni.showToast({ title: data.message || '上传失败', icon: 'none' });
              }
            },
            fail: () => {
              uni.showToast({ title: '上传失败', icon: 'none' });
            },
            complete: () => {
              uni.hideLoading();
            }
          });
          */
        }
      })
    },

    /**
     * 显示 AI 助写面板
     */
    onAIPanelTap() {
      if (this.aiLoading || this.loading) return;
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
      this.showAIPanel = false
      
      if (!this.form.title || this.form.title.length < 3) {
        uni.showToast({ title: '请先输入标题（至少3个字）', icon: 'none' });
        return;
      }

      this.aiLoading = true;

      try {
        const inputData = {
          attractionName: this.selectedAttraction ? this.selectedAttraction.name : '',
          days: '1',
          style: '自由行',
          keywords: option === 'optimize' ? '优化内容' : (option === 'expand' ? '扩展内容' : '生成攻略')
        }

        if (this.form.content && this.form.content.length > 0) {
          inputData.keywords += '\n现有内容：' + this.form.content;
        }

        const result = await generateGuide(inputData);

        if (result && typeof result === 'string') {
          this.form.content = result;
          uni.showToast({ title: 'AI 生成成功', icon: 'success', duration: 1500 });
        } else {
          uni.showToast({ title: 'AI 生成失败，请重试', icon: 'none' });
        }
      } catch (error) {
        console.error('AI 生成失败:', error);
        uni.showToast({ title: 'AI 服务暂时不可用', icon: 'none', duration: 2000 });
      } finally {
        this.aiLoading = false;
      }
    },

    /**
     * 取消
     */
    onCancelTap() {
      if (this.loading || this.aiLoading) return;
      uni.showModal({
        title: '提示',
        content: '确定要放弃编辑吗？',
        success: (res) => {
          if (res.confirm) {
            uni.navigateBack();
          }
        }
      });
    },

    /**
     * 提交发布
     */
    async onSubmitTap() {
      if (this.loading || this.aiLoading) return;
// 【修改点 1】获取用户信息并严格检查
  const userInfoStr = uni.getStorageSync('userInfo');
  console.log('📦 本地存储原始数据:', userInfoStr); // 打印看看存的是什么
      // 验证表单
      if (!this.form.title) {
        uni.showToast({ title: '请输入标题', icon: 'none' });
        return;
      }
      if (this.form.title.length < 5) {
        uni.showToast({ title: '标题至少5个字', icon: 'none' });
        return;
      }
      if (!this.form.content) {
        uni.showToast({ title: '请输入攻略内容', icon: 'none' });
        return;
      }
      if (this.form.content.length < 20) {
        uni.showToast({ title: '内容至少20个字', icon: 'none' });
        return;
      }

      const userInfo = uni.getStorageSync('userInfo');
      if (!userInfo || !userInfo.id) {
        uni.showToast({ title: '请先登录', icon: 'none' });
        setTimeout(() => {
          uni.navigateTo({ url: '/pages/profile/login' });
        }, 1500);
        return;
      }

      this.loading = true;

      try {
        const guideData = {
          userId: userInfo.id,
          title: this.form.title,
          content: this.form.content, // 注意：后端可能需要 HTML 格式，如果这里是纯文本，后端需处理或前端转 HTML
          attractionId: this.form.attractionId || null,
          coverImage: this.form.coverImage || null
        };

        await createGuide(guideData);

        uni.showToast({ title: '发布成功', icon: 'success', duration: 1500 });
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
      } catch (error) {
        console.error('发布攻略失败:', error);
        uni.showToast({ title: error.message || '发布失败，请重试', icon: 'none' });
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style scoped>
.post-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
}

/* 表单 */
.form-section {
  background-color: #ffffff;
  padding: 30rpx;
  margin: 20rpx;
  border-radius: 16rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  padding-bottom: 15rpx;
  border-bottom: 2rpx solid #00bcd4;
}

.form-item {
  margin-bottom: 30rpx;
}

.label {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 15rpx;
  display: block;
}

.label-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.ai-btn {
  padding: 10rpx 20rpx;
  background-color: #00bcd4;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ai-btn.ai-disabled { opacity: 0.5; }
.ai-btn-text { font-size: 24rpx; color: #ffffff; }

.input, .picker-view {
  width: 100%;
  height: 80rpx; 
  padding: 24rpx 30rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 1rpx solid #e0e0e0;
  font-size: 28rpx;
  box-sizing: border-box;
}

.picker-text.placeholder { color: #999999; }
.picker-view { display: flex; justify-content: space-between; align-items: center; }
.picker-arrow { color: #999999; }

.textarea {
  width: 100%;
  padding: 24rpx 30rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 1rpx solid #e0e0e0;
  font-size: 28rpx;
  min-height: 300rpx;
  box-sizing: border-box;
}

.char-count {
  text-align: right;
  font-size: 24rpx;
  color: #999999;
  margin-top: 8rpx;
  display: block;
}

.upload-view {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 2rpx dashed #e0e0e0;
  min-height: 200rpx;
}

.cover-preview {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}
.upload-icon { font-size: 40rpx; color: #00bcd4; }
.upload-tip { font-size: 24rpx; color: #00bcd4; }

/* 景点选择器弹窗 */
.attraction-picker-modal {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.picker-content {
  width: 100%;
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

.picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}
.picker-title { font-size: 32rpx; font-weight: bold; }
.picker-close { font-size: 40rpx; color: #999; padding: 10rpx; }

.search-box {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  background-color: #f9f9f9;
}
.search-input {
  flex: 1;
  background: #fff;
  padding: 15rpx 20rpx;
  border-radius: 30rpx;
  border: 1rpx solid #eee;
  font-size: 28rpx;
}
.search-icon {
  margin-left: 20rpx;
  font-size: 32rpx;
  color: #00bcd4;
}

.picker-list {
  flex: 1;
  overflow-y: auto;
  max-height: 50vh;
}

.attraction-item {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}
.attraction-item:active { background-color: #f9f9f9; }

.item-thumb, .item-thumb-empty {
  width: 80rpx;
  height: 80rpx;
  border-radius: 12rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
}
.item-thumb-empty {
  background-color: #e0e0e0;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
}

.item-info { flex: 1; min-width: 0; }
.item-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 6rpx;
}
.item-address {
  font-size: 24rpx;
  color: #999;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-check {
  font-size: 36rpx;
  color: #00bcd4;
  margin-left: 10rpx;
}

.loading-state, .empty-state, .load-more-tip {
  padding: 40rpx;
  text-align: center;
  color: #999;
  font-size: 28rpx;
}

/* AI 面板样式 (保持原有) */
.ai-panel {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: flex-end;
}
.ai-panel-content {
  width: 100%;
  background-color: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  animation: slideUp 0.3s ease-out;
}
.ai-panel-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 30rpx; border-bottom: 1rpx solid #e0e0e0;
}
.ai-panel-title { font-size: 32rpx; font-weight: bold; }
.ai-panel-close { font-size: 48rpx; color: #999999; line-height: 1; }
.ai-panel-body { padding: 30rpx; }
.ai-option {
  display: flex; align-items: center; padding: 30rpx;
  background-color: #f5f5f5; border-radius: 16rpx;
  margin-bottom: 20rpx;
}
.ai-option:active { background-color: #e0e0e0; }
.ai-option-icon { font-size: 48rpx; margin-right: 24rpx; }
.ai-option-info { flex: 1; }
.ai-option-title { font-size: 30rpx; font-weight: bold; color: #333; display: block; margin-bottom: 8rpx; }
.ai-option-desc { font-size: 24rpx; color: #999999; display: block; }

/* AI Loading */
.ai-loading-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  z-index: 1001;
  display: flex; align-items: center; justify-content: center;
}
.ai-loading-content {
  background-color: #ffffff; border-radius: 16rpx;
  padding: 60rpx 80rpx;
  display: flex; flex-direction: column; align-items: center;
}
.ai-loading-spinner {
  width: 60rpx; height: 60rpx;
  border: 4rpx solid #f3f3f3; border-top: 4rpx solid #00bcd4;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20rpx;
}
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.ai-loading-text { font-size: 28rpx; color: #333333; }

/* 底部按钮 */
.bottom-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  background-color: #ffffff;
  padding: 20rpx 30rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.1);
  display: flex; gap: 20rpx;
}
.btn {
  flex: 1; padding: 28rpx 0; height: 90rpx; line-height: 90rpx;
  border-radius: 12rpx; font-size: 32rpx; border: none;
}
.btn:disabled { opacity: 0.5; }
.btn-secondary { background-color: transparent; color: #00bcd4; border: 2rpx solid #00bcd4; }
.btn-primary { background-color: #00bcd4; color: #ffffff; }
</style>