"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      activeTab: "login",
      phone: "",
      password: "",
      showPassword: false,
      rememberMe: false,
      focusField: "",
      // 注册
      regPhone: "",
      regPassword: "",
      confirmPassword: "",
      nickname: "",
      // 错误提示
      phoneError: "",
      passwordError: "",
      regPhoneError: "",
      nicknameError: "",
      regPasswordError: "",
      confirmPasswordError: "",
      // 状态
      isLoading: false,
      isRegistering: false
    };
  },
  computed: {
    // 登录按钮可用状态（需通过所有校验）
    canLogin() {
      return !this.phoneError && !this.passwordError && this.phone.length === 11 && this.password.length >= 6 && this.password.length <= 20;
    },
    // 注册按钮可用状态（需通过所有校验）
    canRegister() {
      return !this.regPhoneError && !this.nicknameError && !this.regPasswordError && !this.confirmPasswordError && this.regPhone.length === 11 && this.regPassword.length >= 6 && this.regPassword.length <= 20 && this.regPassword === this.confirmPassword && this.nickname.trim().length > 0;
    }
  },
  onLoad() {
    this.loadSavedCredentials();
  },
  methods: {
    // 加载保存的账号密码
    loadSavedCredentials() {
      const savedPhone = common_vendor.index.getStorageSync("savedPhone");
      const savedPassword = common_vendor.index.getStorageSync("savedPassword");
      if (savedPhone && savedPassword) {
        this.phone = savedPhone;
        this.password = savedPassword;
        this.rememberMe = true;
      }
    },
    // 手机号格式校验（匹配后端规则：^1[3-9]\\d{9}$）
    validatePhone() {
      if (!this.phone) {
        this.phoneError = "手机号不能为空";
      } else if (!/^1[3-9]\d{9}$/.test(this.phone)) {
        this.phoneError = "请输入正确的手机号";
      } else {
        this.phoneError = "";
      }
    },
    // 登录密码校验
    validatePassword() {
      if (!this.password) {
        this.passwordError = "密码不能为空";
      } else if (this.password.length < 6 || this.password.length > 20) {
        this.passwordError = "密码长度必须在6-20位之间";
      } else {
        this.passwordError = "";
      }
    },
    // 注册手机号校验
    validateRegPhone() {
      if (!this.regPhone) {
        this.regPhoneError = "手机号不能为空";
      } else if (!/^1[3-9]\d{9}$/.test(this.regPhone)) {
        this.regPhoneError = "请输入正确的手机号";
      } else {
        this.regPhoneError = "";
      }
    },
    // 昵称校验
    validateNickname() {
      if (!this.nickname.trim()) {
        this.nicknameError = "昵称不能为空";
      } else if (this.nickname.length > 20) {
        this.nicknameError = "昵称长度不能超过20位";
      } else {
        this.nicknameError = "";
      }
    },
    // 注册密码校验
    validateRegPassword() {
      if (!this.regPassword) {
        this.regPasswordError = "密码不能为空";
      } else if (this.regPassword.length < 6 || this.regPassword.length > 20) {
        this.regPasswordError = "密码长度必须在6-20位之间";
      } else {
        this.regPasswordError = "";
      }
    },
    // 确认密码校验
    validateConfirmPassword() {
      if (!this.confirmPassword) {
        this.confirmPasswordError = "请确认密码";
      } else if (this.confirmPassword !== this.regPassword) {
        this.confirmPasswordError = "两次输入的密码不一致";
      } else {
        this.confirmPasswordError = "";
      }
    },
    // 登录逻辑
    async onLogin() {
      this.validatePhone();
      this.validatePassword();
      if (!this.canLogin)
        return;
      this.isLoading = true;
      try {
        const res = await api_index.login({
          phone: this.phone,
          password: this.password
        });
        console.log("后端返回原始数据:", res);
        if (!res || !res.token) {
          throw new Error(res.message || "登录失败：未获取到 Token");
        }
        if (this.rememberMe) {
          common_vendor.index.setStorageSync("savedPhone", this.phone);
          common_vendor.index.setStorageSync("savedPassword", this.password);
        } else {
          common_vendor.index.removeStorageSync("savedPhone");
          common_vendor.index.removeStorageSync("savedPassword");
        }
        common_vendor.index.setStorageSync("token", res.token);
        common_vendor.index.setStorageSync("userInfo", res.user);
        common_vendor.index.setStorageSync("userId", res.user.id);
        common_vendor.index.showToast({ title: "登录成功", icon: "success" });
        setTimeout(() => {
          common_vendor.index.switchTab({ url: "/pages/home/index" });
        }, 1500);
      } catch (error) {
        console.error("登录失败:", error);
        common_vendor.index.showToast({
          title: error.message || "登录失败，请检查账号密码",
          icon: "none",
          duration: 3e3
        });
      } finally {
        this.isLoading = false;
      }
    },
    // 注册逻辑
    async onRegister() {
      this.validateRegPhone();
      this.validateNickname();
      this.validateRegPassword();
      this.validateConfirmPassword();
      if (!this.canRegister)
        return;
      this.isRegistering = true;
      try {
        const res = await api_index.register({
          phone: this.regPhone,
          password: this.regPassword,
          nickname: this.nickname.trim()
        });
        console.log("注册返回:", res);
        if (!res || !res.id) {
          throw new Error(res.message || "注册失败");
        }
        common_vendor.index.showToast({ title: "注册成功，请登录", icon: "success" });
        setTimeout(() => {
          this.activeTab = "login";
          this.phone = this.regPhone;
          this.regPhone = "";
          this.regPassword = "";
          this.confirmPassword = "";
          this.nickname = "";
        }, 1500);
      } catch (error) {
        console.error("注册失败:", error);
        common_vendor.index.showToast({
          title: error.message || "注册失败",
          icon: "none",
          duration: 3e3
        });
      } finally {
        this.isRegistering = false;
      }
    },
    // 忘记密码
    onForgotPassword() {
      common_vendor.index.showToast({ title: "忘记密码功能开发中", icon: "none" });
    },
    // 微信登录
    onWechatLogin() {
      common_vendor.index.showToast({ title: "微信登录功能开发中", icon: "none" });
    },
    // QQ登录
    onQQLogin() {
      common_vendor.index.showToast({ title: "QQ登录功能开发中", icon: "none" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.activeTab === "login" ? 1 : "",
    b: common_vendor.o(($event) => $data.activeTab = "login"),
    c: $data.activeTab === "register" ? 1 : "",
    d: common_vendor.o(($event) => $data.activeTab = "register"),
    e: $data.activeTab === "login"
  }, $data.activeTab === "login" ? common_vendor.e({
    f: common_vendor.o(($event) => {
      $data.focusField = "phone";
      $data.phoneError = "";
    }),
    g: common_vendor.o(($event) => {
      $data.focusField = "";
      $options.validatePhone();
    }),
    h: $data.phone,
    i: common_vendor.o(($event) => $data.phone = $event.detail.value),
    j: $data.focusField === "phone" ? 1 : "",
    k: $data.phoneError ? 1 : "",
    l: $data.phoneError
  }, $data.phoneError ? {
    m: common_vendor.t($data.phoneError)
  } : {}, {
    n: $data.showPassword ? "text" : "password",
    o: common_vendor.o(($event) => {
      $data.focusField = "password";
      $data.passwordError = "";
    }),
    p: common_vendor.o(($event) => {
      $data.focusField = "";
      $options.validatePassword();
    }),
    q: $data.password,
    r: common_vendor.o(($event) => $data.password = $event.detail.value),
    s: common_vendor.t($data.showPassword ? "👁️" : "👁️‍🗨️"),
    t: common_vendor.o(($event) => $data.showPassword = !$data.showPassword),
    v: $data.focusField === "password" ? 1 : "",
    w: $data.passwordError ? 1 : "",
    x: $data.passwordError
  }, $data.passwordError ? {
    y: common_vendor.t($data.passwordError)
  } : {}, {
    z: $data.rememberMe
  }, $data.rememberMe ? {} : {}, {
    A: $data.rememberMe ? 1 : "",
    B: common_vendor.o(($event) => $data.rememberMe = !$data.rememberMe),
    C: common_vendor.o((...args) => $options.onForgotPassword && $options.onForgotPassword(...args)),
    D: common_vendor.t($data.isLoading ? "登录中..." : "登录"),
    E: !$options.canLogin ? 1 : "",
    F: !$options.canLogin || $data.isLoading,
    G: common_vendor.o((...args) => $options.onLogin && $options.onLogin(...args))
  }) : common_vendor.e({
    H: common_vendor.o(($event) => {
      $data.focusField = "phone";
      $data.regPhoneError = "";
    }),
    I: common_vendor.o(($event) => {
      $data.focusField = "";
      $options.validateRegPhone();
    }),
    J: $data.regPhone,
    K: common_vendor.o(($event) => $data.regPhone = $event.detail.value),
    L: $data.focusField === "phone" ? 1 : "",
    M: $data.regPhoneError ? 1 : "",
    N: $data.regPhoneError
  }, $data.regPhoneError ? {
    O: common_vendor.t($data.regPhoneError)
  } : {}, {
    P: common_vendor.o(($event) => {
      $data.focusField = "nickname";
      $data.nicknameError = "";
    }),
    Q: common_vendor.o(($event) => {
      $data.focusField = "";
      $options.validateNickname();
    }),
    R: $data.nickname,
    S: common_vendor.o(($event) => $data.nickname = $event.detail.value),
    T: $data.focusField === "nickname" ? 1 : "",
    U: $data.nicknameError ? 1 : "",
    V: $data.nicknameError
  }, $data.nicknameError ? {
    W: common_vendor.t($data.nicknameError)
  } : {}, {
    X: $data.showPassword ? "text" : "password",
    Y: common_vendor.o(($event) => {
      $data.focusField = "password";
      $data.regPasswordError = "";
    }),
    Z: common_vendor.o(($event) => {
      $data.focusField = "";
      $options.validateRegPassword();
    }),
    aa: $data.regPassword,
    ab: common_vendor.o(($event) => $data.regPassword = $event.detail.value),
    ac: $data.focusField === "password" ? 1 : "",
    ad: $data.regPasswordError ? 1 : "",
    ae: $data.regPasswordError
  }, $data.regPasswordError ? {
    af: common_vendor.t($data.regPasswordError)
  } : {}, {
    ag: $data.showPassword ? "text" : "password",
    ah: common_vendor.o(($event) => {
      $data.focusField = "confirmPassword";
      $data.confirmPasswordError = "";
    }),
    ai: common_vendor.o(($event) => {
      $data.focusField = "";
      $options.validateConfirmPassword();
    }),
    aj: $data.confirmPassword,
    ak: common_vendor.o(($event) => $data.confirmPassword = $event.detail.value),
    al: $data.focusField === "confirmPassword" ? 1 : "",
    am: $data.confirmPasswordError ? 1 : "",
    an: $data.confirmPasswordError
  }, $data.confirmPasswordError ? {
    ao: common_vendor.t($data.confirmPasswordError)
  } : {}, {
    ap: common_vendor.t($data.isRegistering ? "注册中..." : "注册"),
    aq: !$options.canRegister ? 1 : "",
    ar: !$options.canRegister || $data.isRegistering,
    as: common_vendor.o((...args) => $options.onRegister && $options.onRegister(...args))
  }), {
    at: $data.activeTab === "login"
  }, $data.activeTab === "login" ? {
    av: common_vendor.o((...args) => $options.onWechatLogin && $options.onWechatLogin(...args)),
    aw: common_vendor.o((...args) => $options.onQQLogin && $options.onQQLogin(...args))
  } : {}, {
    ax: $data.activeTab === "register"
  }, $data.activeTab === "register" ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-03774e31"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/profile/login.vue"]]);
wx.createPage(MiniProgramPage);
