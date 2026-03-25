"use strict";
const utils_request = require("../utils/request.js");
require("../common/vendor.js");
const extractId = (param) => {
  if (param === null || param === void 0)
    return null;
  const id = typeof param === "object" ? param.id : param;
  return parseInt(id, 10);
};
function login(params) {
  return utils_request.post("/user/login", params);
}
function register(params) {
  return utils_request.post("/user/register", params);
}
function updateUserInfo(user) {
  return utils_request.put("/user/info", user);
}
function updatePassword(params) {
  return utils_request.put("/user/password", params);
}
function getAttractionsList(params = {}) {
  return utils_request.get("/attractions", params);
}
function getHotAttractions(limit = 8) {
  return utils_request.get("/attractions/hot", { limit });
}
function getRecommendAttractions(limit = 10) {
  return utils_request.get("/attractions/recommend", { limit });
}
function getAttractionDetail(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid attraction ID"));
  return utils_request.get(`/attractions/${id}`);
}
function getAttractionTickets(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid attraction ID"));
  return utils_request.get(`/attractions/${id}/tickets`);
}
function createOrder(data) {
  return utils_request.post("/orders", data);
}
function getMyOrders(params = {}) {
  return utils_request.get("/orders/my", params);
}
function getOrderDetail(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid order ID"));
  return utils_request.get(`/orders/${id}`);
}
function cancelOrder(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid order ID"));
  return utils_request.put(`/orders/${id}/cancel`);
}
function updateOrderStatus(idParam, status) {
  const id = extractId(idParam);
  if (!id)
    return Promise.reject(new Error("Invalid order ID"));
  return utils_request.put(`/orders/${id}/status`, { status });
}
function getGuidesList(params = {}) {
  return utils_request.get("/guides", params);
}
function getGuideDetail(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid guide ID"));
  return utils_request.get(`/guides/${id}`);
}
function createGuide(data) {
  return utils_request.post("/guides", data);
}
function likeGuide(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid guide ID"));
  return utils_request.post(`/guides/${id}/like`);
}
function getGuidesByUserId(userId, params = {}) {
  return utils_request.get(`/guides/user/${userId}`, params);
}
function deleteGuide(id) {
  return utils_request.del(`/guides/${id}`);
}
const checkFavorite = (userId, targetId, type = "GUIDE") => {
  if (!userId || !targetId) {
    return Promise.reject(new Error("用户ID或目标ID缺失"));
  }
  const url = `/favorites/check?userId=${Number(userId)}&targetId=${Number(targetId)}&targetType=${type}`;
  return utils_request.get(url);
};
const toggleFavorite = (userId, targetId, type = "GUIDE") => {
  if (!userId || !targetId) {
    return Promise.reject(new Error("用户ID或目标ID缺失"));
  }
  const url = `/favorites/toggle?userId=${Number(userId)}&targetId=${Number(targetId)}&targetType=${type}`;
  return utils_request.post(url, null);
};
const getFavoriteCount = (targetId, type = "GUIDE") => {
  const url = `/favorites/count?targetId=${Number(targetId)}&targetType=${type}`;
  return utils_request.get(url);
};
const getUserFavoriteGuides = (userId) => utils_request.get(`/favorites/guides/list/${userId}`);
function getComments(params) {
  const guideId = extractId(params);
  if (!guideId)
    return Promise.reject(new Error("Invalid guide ID for comments"));
  return utils_request.get("/comments2", { guideId });
}
function createComment(data) {
  return utils_request.post("/comments", data);
}
function likeComment(params) {
  const id = extractId(params);
  if (!id)
    return Promise.reject(new Error("Invalid comment ID"));
  return utils_request.post(`/comments/${id}/like`);
}
function getBanners() {
  return utils_request.get("/banners");
}
exports.cancelOrder = cancelOrder;
exports.checkFavorite = checkFavorite;
exports.createComment = createComment;
exports.createGuide = createGuide;
exports.createOrder = createOrder;
exports.deleteGuide = deleteGuide;
exports.getAttractionDetail = getAttractionDetail;
exports.getAttractionTickets = getAttractionTickets;
exports.getAttractionsList = getAttractionsList;
exports.getBanners = getBanners;
exports.getComments = getComments;
exports.getFavoriteCount = getFavoriteCount;
exports.getGuideDetail = getGuideDetail;
exports.getGuidesByUserId = getGuidesByUserId;
exports.getGuidesList = getGuidesList;
exports.getHotAttractions = getHotAttractions;
exports.getMyOrders = getMyOrders;
exports.getOrderDetail = getOrderDetail;
exports.getRecommendAttractions = getRecommendAttractions;
exports.getUserFavoriteGuides = getUserFavoriteGuides;
exports.likeComment = likeComment;
exports.likeGuide = likeGuide;
exports.login = login;
exports.register = register;
exports.toggleFavorite = toggleFavorite;
exports.updateOrderStatus = updateOrderStatus;
exports.updatePassword = updatePassword;
exports.updateUserInfo = updateUserInfo;
