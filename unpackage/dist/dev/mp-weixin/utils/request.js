"use strict";
const common_vendor = require("../common/vendor.js");
let baseURL = "http://localhost:8082/api/public";
const platform = common_vendor.index.getSystemInfoSync().platform;
console.log("当前运行环境:", platform);
if (platform === "android") {
  baseURL = "http://10.0.2.2:8082/api/public";
} else if (platform === "devtools") {
  baseURL = "http://localhost:8082/api/public";
} else if (platform === "ios") {
  baseURL = "http://192.168.1.177:8082/api/public";
} else {
  baseURL = "http://localhost:8082/api/public";
}
const config = {
  // 后端API地址
  baseURL,
  // 请求超时时间（毫秒）
  timeout: 3e4
};
function request(url, params = {}, data = {}, method = "GET") {
  return new Promise((resolve, reject) => {
    const header = {
      "Content-Type": "application/json;charset=UTF-8"
    };
    const token = common_vendor.index.getStorageSync("token");
    if (token) {
      header["Authorization"] = `Bearer ${token}`;
    }
    common_vendor.index.request({
      url: config.baseURL + url,
      data: method === "POST" || method === "PUT" || method === "DELETE" ? data : params,
      method,
      header,
      timeout: config.timeout,
      success: (res) => {
        if (res.statusCode === 200) {
          const response = res.data;
          if (response.code === 200) {
            resolve(response.data);
          } else {
            common_vendor.index.showToast({
              title: response.message || "请求失败",
              icon: "none",
              duration: 2e3
            });
            reject(response.message || "请求失败");
          }
        } else {
          common_vendor.index.showToast({
            title: `请求失败 (${res.statusCode})`,
            icon: "none",
            duration: 2e3
          });
          reject(`请求失败: ${res.statusCode}`);
        }
      },
      fail: (err) => {
        console.error("请求失败:", err);
        common_vendor.index.showToast({
          title: "网络连接失败",
          icon: "none",
          duration: 2e3
        });
        reject(err);
      }
    });
  });
}
function get(url, params = {}) {
  return request(url, params, {}, "GET");
}
function post(url, data = {}) {
  return request(url, {}, data, "POST");
}
function put(url, data = {}) {
  return request(url, {}, data, "PUT");
}
function del(url, data = {}) {
  return request(url, {}, data, "DELETE");
}
exports.del = del;
exports.get = get;
exports.post = post;
exports.put = put;
