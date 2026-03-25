"use strict";
const common_vendor = require("../common/vendor.js");
const STORAGE_PREFIX = "kimi_ai_context_";
const MAX_HISTORY_SIZE = 20;
class AIContextManager {
  constructor() {
    this.currentSession = "default";
  }
  /**
   * 获取对话历史
   * @param {String} sessionId - 会话 ID（可选，默认使用当前会话）
   * @returns {Array} 对话历史 [{role, content, time}]
   */
  getContext(sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const storageKey = STORAGE_PREFIX + sessionKey;
    try {
      const contextData = common_vendor.index.getStorageSync(storageKey);
      if (!contextData) {
        return [];
      }
      return JSON.parse(contextData);
    } catch (error) {
      console.error("[AI Context] 获取上下文失败:", error);
      return [];
    }
  }
  /**
   * 添加消息到对话历史
   * @param {String} role - 消息角色 'user' | 'assistant'
   * @param {String} content - 消息内容
   * @param {String} sessionId - 会话 ID（可选）
   */
  addMessage(role, content, sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const storageKey = STORAGE_PREFIX + sessionKey;
    try {
      const history = this.getContext(sessionKey);
      const newMessage = {
        role,
        content,
        time: (/* @__PURE__ */ new Date()).toISOString()
      };
      history.push(newMessage);
      if (history.length > MAX_HISTORY_SIZE) {
        history.splice(0, history.length - MAX_HISTORY_SIZE);
      }
      common_vendor.index.setStorageSync(storageKey, JSON.stringify(history));
      console.log(`[AI Context] 消息已添加，当前历史数: ${history.length}`);
      return history;
    } catch (error) {
      console.error("[AI Context] 添加消息失败:", error);
      return this.getContext(sessionKey);
    }
  }
  /**
   * 清空对话历史
   * @param {String} sessionId - 会话 ID（可选）
   */
  clearContext(sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const storageKey = STORAGE_PREFIX + sessionKey;
    try {
      common_vendor.index.removeStorageSync(storageKey);
      console.log(`[AI Context] 会话 "${sessionKey}" 已清空`);
    } catch (error) {
      console.error("[AI Context] 清空上下文失败:", error);
    }
  }
  /**
   * 获取用于 API 调用的消息数组（转换格式）
   * @param {String} sessionId - 会话 ID（可选）
   * @returns {Array} API 格式的消息数组 [{role, content}]
   */
  getAPIMessages(sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const history = this.getContext(sessionKey);
    return history.map((msg) => ({
      role: msg.role,
      content: msg.content
    }));
  }
  /**
   * 设置当前会话 ID
   * @param {String} sessionId - 会话 ID
   */
  setSession(sessionId) {
    this.currentSession = sessionId;
    console.log(`[AI Context] 切换到会话: ${sessionId}`);
  }
  /**
   * 获取所有会话 ID
   * @returns {Array} 会话 ID 列表
   */
  getAllSessions() {
    try {
      const allKeys = common_vendor.index.getStorageInfoSync().keys;
      const sessionKeys = allKeys.filter((key) => key.startsWith(STORAGE_PREFIX)).map((key) => key.replace(STORAGE_PREFIX, ""));
      return sessionKeys;
    } catch (error) {
      console.error("[AI Context] 获取所有会话失败:", error);
      return [];
    }
  }
  /**
   * 批量添加消息（用于初始化）
   * @param {Array} messages - 消息数组 [{role, content}]
   * @param {String} sessionId - 会话 ID（可选）
   */
  batchAddMessages(messages, sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const storageKey = STORAGE_PREFIX + sessionKey;
    try {
      let history = this.getContext(sessionKey);
      messages.forEach((msg) => {
        history.push({
          role: msg.role,
          content: msg.content,
          time: (/* @__PURE__ */ new Date()).toISOString()
        });
      });
      if (history.length > MAX_HISTORY_SIZE) {
        history.splice(0, history.length - MAX_HISTORY_SIZE);
      }
      common_vendor.index.setStorageSync(storageKey, JSON.stringify(history));
      console.log(`[AI Context] 批量添加 ${messages.length} 条消息`);
      return history;
    } catch (error) {
      console.error("[AI Context] 批量添加消息失败:", error);
      return this.getContext(sessionKey);
    }
  }
  /**
   * 导出对话历史（用于备份或分享）
   * @param {String} sessionId - 会话 ID（可选）
   * @returns {String} JSON 格式的对话历史
   */
  exportContext(sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const history = this.getContext(sessionKey);
    try {
      return JSON.stringify(history, null, 2);
    } catch (error) {
      console.error("[AI Context] 导出上下文失败:", error);
      return "";
    }
  }
  /**
   * 统计对话信息
   * @param {String} sessionId - 会话 ID（可选）
   * @returns {Object} 统计信息
   */
  getContextStats(sessionId = null) {
    const sessionKey = sessionId || this.currentSession;
    const history = this.getContext(sessionKey);
    const userMessages = history.filter((msg) => msg.role === "user").length;
    const assistantMessages = history.filter((msg) => msg.role === "assistant").length;
    const totalChars = history.reduce((sum, msg) => sum + msg.content.length, 0);
    return {
      totalMessages: history.length,
      userMessages,
      assistantMessages,
      totalCharacters: totalChars,
      sessionId: sessionKey
    };
  }
}
const aiContextManager = new AIContextManager();
function addUserMessage(content, sessionId = null) {
  return aiContextManager.addMessage("user", content, sessionId);
}
function addAssistantMessage(content, sessionId = null) {
  return aiContextManager.addMessage("assistant", content, sessionId);
}
function getAPIMessages(sessionId = null) {
  return aiContextManager.getAPIMessages(sessionId);
}
function clearAIContext(sessionId = null) {
  return aiContextManager.clearContext(sessionId);
}
exports.addAssistantMessage = addAssistantMessage;
exports.addUserMessage = addUserMessage;
exports.clearAIContext = clearAIContext;
exports.getAPIMessages = getAPIMessages;
