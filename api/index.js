import { get, post, put, del } from "@/utils/request.js";

// ==================== 工具函数 ====================

/**
 * 提取 ID 值
 * 支持直接传 ID (number/string) 或对象 { id: ... }
 * @param {any} param - ID 或包含 ID 的对象
 * @returns {number|null} 解析后的数字 ID
 */
const extractId = (param) => {
  if (param === null || param === undefined) return null;
  const id = typeof param === "object" ? param.id : param;
  return parseInt(id, 10);
};

/**
 * 标准化请求参数
 * 如果传入的是对象，直接使用；如果是基本类型，包装成 { id: ... } 或其他指定键
 * @param {any} param - 原始参数
 * @param {string} key - 如果是基本类型，包装成的键名 (默认 'id')
 * @returns {Object} 标准化后的参数对象
 */
const normalizeParams = (param, key = 'id') => {
  if (typeof param === "object" && param !== null) {
    return param;
  }
  return { [key]: param };
};

// ==================== 用户相关 ====================

/**
 * 用户登录
 * @param {Object} params - {phone, password}
 * @returns {Promise}
 */
export function login(params) {
  return post('/user/login', params);
}

/**
 * 用户注册
 * @param {Object} params - {phone, password, nickname}
 * @returns {Promise}
 */
export function register(params) {
  return post('/user/register', params);
}

/**
 * 获取用户信息
 * @param {Number} userId - 用户ID
 * @returns {Promise}
 */
export function getUserInfo(userId) {
  return get('/user/info', { userId });
}

/**
 * 更新用户信息
 * @param {Object} user - 用户信息对象
 * @returns {Promise}
 */
export function updateUserInfo(user) {
  return put('/user/info', user);
}

/**
 * 修改登录密码
 * @param {Object} params - {id, oldPassword, newPassword}
 * @returns {Promise}
 */
export function updatePassword(params) {
  return put('/user/password', params);
}

// ==================== 景点相关 ====================

/**
 * 获取景点列表
 * @param {Object} params - 查询参数 { page, size, keyword, ... }
 * @returns {Promise}
 */
export function getAttractionsList(params = {}) {
  return get("/attractions", params);
}

/**
 * 获取热门景点
 * @param {Number} limit - 数量限制
 * @returns {Promise}
 */
export function getHotAttractions(limit = 8) {
  return get("/attractions/hot", { limit });
}

/**
 * 获取推荐景点
 * @param {Number} limit - 数量限制
 * @returns {Promise}
 */
export function getRecommendAttractions(limit = 10) {
  return get("/attractions/recommend", { limit });
}

/**
 * 获取景点详情
 * @param {Number|Object} params - 景点ID 或 { id: ... }
 * @returns {Promise}
 */
export function getAttractionDetail(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid attraction ID"));
  return get(`/attractions/${id}`);
}

/**
 * 获取景点门票类型
 * @param {Number|Object} params - 景点ID 或 { id: ... }
 * @returns {Promise}
 */
export function getAttractionTickets(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid attraction ID"));
  return get(`/attractions/${id}/tickets`);
}

// ==================== 订单相关 ====================

/**
 * 创建订单
 * @param {Object} data - 订单数据
 * @returns {Promise}
 */
export function createOrder(data) {
  return post("/orders", data);
}

/**
 * 获取我的订单
 * @param {Object} params - 查询参数 { status, page, ... }
 * @returns {Promise}
 */
export function getMyOrders(params = {}) {
  return get("/orders/my", params);
}

/**
 * 获取订单详情
 * @param {Number|Object} params - 订单ID 或 { id: ... }
 * @returns {Promise}
 */
export function getOrderDetail(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid order ID"));
  return get(`/orders/${id}`);
}

/**
 * 取消订单
 * @param {Number|Object} params - 订单ID 或 { id: ... }
 * @returns {Promise}
 */
export function cancelOrder(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid order ID"));
  return put(`/orders/${id}/cancel`);
}

/**
 * 更新订单状态 (用于模拟支付或退款)
 * @param {Number|Object} idParam - 订单ID 或 { id: ... }
 * @param {String} status - 目标状态 (如 'toUse', 'refunded')
 * @returns {Promise}
 */
export function updateOrderStatus(idParam, status) {
  const id = extractId(idParam);
  if (!id) return Promise.reject(new Error("Invalid order ID"));
  return put(`/orders/${id}/status`, { status });
}

// ==================== 攻略相关 ====================

/**
 * 获取攻略列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export function getGuidesList(params = {}) {
  return get("/guides", params);
}

/**
 * 获取攻略详情
 * @param {Number|Object} params - 攻略ID 或 { id: ... }
 * @returns {Promise}
 */
export function getGuideDetail(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid guide ID"));
  return get(`/guides/${id}`);
}

/**
 * 发布攻略
 * @param {Object} data - 攻略数据
 * @returns {Promise}
 */
export function createGuide(data) {
  return post("/guides", data);
}

/**
 * 点赞攻略
 * @param {Number|Object} params - 攻略ID 或 { id: ... }
 * @returns {Promise}
 */
export function likeGuide(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid guide ID"));
  return post(`/guides/${id}/like`);
}
/**
 * 获取指定用户的攻略列表
 * 接口：GET /api/public/guides/user/{userId}?page=0&size=10...
 * @param {Number|String} userId - 用户ID (拼接到URL路径)
 * @param {Object} params - 分页查询参数 (page, size, sort等)
 */
export function getGuidesByUserId(userId, params = {}) {
  return get(`/guides/user/${userId}`, params);
}

/**
 * 删除攻略
 * 接口：DELETE /api/public/guides/{id}
 * @param {Number|String} id - 攻略ID (拼接到URL路径)
 */
export function deleteGuide(id) {
  return del(`/guides/${id}`);
}


// ==================== 收藏相关 ====================

/**
 * 检查收藏状态
 * 强制将参数拼接到 URL 查询字符串中
 */
export const checkFavorite = (userId, targetId, type = 'GUIDE') => {
  // 确保参数存在且转为数字，防止 undefined
  if (!userId || !targetId) {
    return Promise.reject(new Error("用户ID或目标ID缺失"));
  }
  
  // 手动拼接查询参数
  const url = `/favorites/check?userId=${Number(userId)}&targetId=${Number(targetId)}&targetType=${type}`;
  return get(url); 
};

/**
 * 切换收藏状态
 * 强制将参数拼接到 URL 查询字符串中，避免 @RequestParam 找不到参数
 */
export const toggleFavorite = (userId, targetId, type = 'GUIDE') => {
  if (!userId || !targetId) {
    return Promise.reject(new Error("用户ID或目标ID缺失"));
  }

  // 【关键修改】手动拼接 URL 参数，确保 Spring Boot @RequestParam 能收到
  const url = `/favorites/toggle?userId=${Number(userId)}&targetId=${Number(targetId)}&targetType=${type}`;
  
  // body 传 null 或空对象，因为参数都在 URL 里了
  return post(url, null); 
};

/**
 * 获取某条攻略的收藏总数
 * @param {Number} targetId - 目标ID (攻略ID)
 * @param {String} type - 类型 (默认 'GUIDE')
 */
export const getFavoriteCount = (targetId, type = 'GUIDE') => {
  // 拼接 URL 参数
  const url = `/favorites/count?targetId=${Number(targetId)}&targetType=${type}`;
  return get(url);
};

/**
 * 获取用户收藏的攻略列表
 * 对应后端：GET /favorites/guides/list/{userId}
 * @param {Number} userId - 用户ID
 */
export const getUserFavoriteGuides = (userId) => 
  get(`/favorites/guides/list/${userId}`);



// ==================== 评论相关 ====================

/**
 * 获取攻略评论
 * @param {Number|Object} params - 攻略ID 或 { guideId: ... }
 * @returns {Promise}
 */
export function getComments(params) {
  const guideId = extractId(params);
  if (!guideId) return Promise.reject(new Error("Invalid guide ID for comments"));
  return get("/comments2", { guideId });
}

/**
 * 发表评论
 * @param {Object} data - 评论数据 { guideId, userId, content }
 * @returns {Promise}
 */
export function createComment(data) {
  return post("/comments", data);
}

/**
 * 点赞评论
 * @param {Number|Object} params - 评论ID 或 { id: ... }
 * @returns {Promise}
 */
export function likeComment(params) {
  const id = extractId(params);
  if (!id) return Promise.reject(new Error("Invalid comment ID"));
  return post(`/comments/${id}/like`);
}

// ==================== Banner相关 ====================

/**
 * 获取轮播图列表
 * @returns {Promise}
 */
export function getBanners() {
  return get("/banners");
}

// ==================== Kimi AI 相关 ====================

export {
  chatWithKimi,
  interpretAttraction,
  generateGuide,
  planItinerary,
  customChat,
  KIMI_CONFIG,
} from "./kimi.js";