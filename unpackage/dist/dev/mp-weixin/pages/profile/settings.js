"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      // 资料表单
      form: {
        nickname: "",
        phone: "",
        gender: 0,
        avatar: "",
        // 以下字段用于修复后端非空约束报错，从缓存加载
        status: 1,
        birthday: ""
      },
      genderOptions: ["未知", "男", "女"],
      // 头像相关
      localAvatars: [
        "/static/avatar/1.png",
        "/static/avatar/2.png",
        "/static/avatar/3.png",
        "/static/avatar/4.png",
        "/static/avatar/5.png",
        "/static/avatar/6.png",
        "/static/avatar/7.png",
        "/static/avatar/default.png"
      ],
      tempAvatar: "",
      showAvatarModal: false,
      // 密码相关 (新增)
      showPasswordModal: false,
      isChangingPwd: false,
      passwordForm: {
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      }
    };
  },
  onLoad() {
    this.loadUserInfo();
  },
  methods: {
    /**
     * 加载用户信息
     */
    async loadUserInfo() {
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        if (userInfo) {
          this.form.nickname = userInfo.nickname || "";
          this.form.phone = userInfo.phone || "";
          this.form.gender = userInfo.gender || 0;
          this.form.avatar = userInfo.avatar || "";
          this.form.status = userInfo.status || 1;
          this.form.birthday = userInfo.birthday || "";
          console.log("用户信息加载完成", this.form);
        }
      } catch (error) {
        console.error("加载用户信息失败:", error);
      }
    },
    getGenderText(gender) {
      const textMap = { 0: "未知", 1: "男", 2: "女" };
      return textMap[gender] || "未知";
    },
    onGenderChange(e) {
      this.form.gender = Number(e.detail.value);
    },
    // --- 头像逻辑 ---
    openAvatarSelectModal() {
      this.tempAvatar = this.form.avatar;
      this.showAvatarModal = true;
    },
    closeAvatarSelectModal() {
      this.showAvatarModal = false;
    },
    selectLocalAvatar(avatarUrl) {
      this.tempAvatar = avatarUrl;
    },
    confirmAvatarChange() {
      if (!this.tempAvatar) {
        common_vendor.index.showToast({ title: "请选择头像", icon: "none" });
        return;
      }
      this.form.avatar = this.tempAvatar;
      this.closeAvatarSelectModal();
      common_vendor.index.showToast({ title: "头像已更换", icon: "success", duration: 1500 });
    },
    // --- 修改密码逻辑 (新增) ---
    openPasswordModal() {
      this.passwordForm = {
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      };
      this.showPasswordModal = true;
    },
    closePasswordModal() {
      this.showPasswordModal = false;
    },
    async onConfirmChangePassword() {
      const { oldPassword, newPassword, confirmPassword } = this.passwordForm;
      if (!oldPassword) {
        common_vendor.index.showToast({ title: "请输入原密码", icon: "none" });
        return;
      }
      if (!newPassword) {
        common_vendor.index.showToast({ title: "请输入新密码", icon: "none" });
        return;
      }
      if (newPassword.length < 6 || newPassword.length > 20) {
        common_vendor.index.showToast({ title: "密码长度需6-20位", icon: "none" });
        return;
      }
      if (newPassword !== confirmPassword) {
        common_vendor.index.showToast({ title: "两次新密码不一致", icon: "none" });
        return;
      }
      if (oldPassword === newPassword) {
        common_vendor.index.showToast({ title: "新密码不能与原密码相同", icon: "none" });
        return;
      }
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (!userInfo || !userInfo.id) {
        common_vendor.index.showToast({ title: "登录状态失效，请重新登录", icon: "none" });
        setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/login/login" }), 1500);
        return;
      }
      this.isChangingPwd = true;
      try {
        await api_index.updatePassword({
          id: userInfo.id,
          oldPassword,
          newPassword
        });
        this.closePasswordModal();
        common_vendor.index.showToast({
          title: "密码修改成功，请重新登录",
          icon: "success",
          duration: 2e3
        });
        setTimeout(() => {
          common_vendor.index.removeStorageSync("token");
          common_vendor.index.removeStorageSync("userInfo");
          common_vendor.index.reLaunch({ url: "/pages/login/login" });
        }, 2e3);
      } catch (error) {
        console.error("修改密码失败:", error);
        common_vendor.index.showToast({
          title: error.message || "原密码错误或修改失败",
          icon: "none",
          duration: 3e3
        });
      } finally {
        this.isChangingPwd = false;
      }
    },
    // --- 保存资料逻辑 (最终修复版) ---
    async onSaveTap() {
      if (!this.form.nickname || this.form.nickname.trim() === "") {
        common_vendor.index.showToast({ title: "请输入昵称", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        if (!userInfo || !userInfo.id) {
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({ title: "登录失效", icon: "none" });
          setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/login/login" }), 1500);
          return;
        }
        const updateData = {
          ...userInfo,
          nickname: this.form.nickname.trim(),
          gender: this.form.gender,
          avatar: this.form.avatar || userInfo.avatar
        };
        if (this.form.phone) {
          updateData.phone = this.form.phone;
        }
        console.log("提交数据:", updateData);
        await api_index.updateUserInfo(updateData);
        common_vendor.index.setStorageSync("userInfo", updateData);
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "保存成功",
          icon: "success",
          duration: 1500
        });
        setTimeout(() => {
          const pages = getCurrentPages();
          if (pages.length > 1) {
            common_vendor.index.navigateBack({ delta: 1 });
          } else {
            common_vendor.index.redirectTo({
              url: "/pages/profile/index",
              fail: () => {
                common_vendor.index.reLaunch({ url: "/pages/index/index" });
              }
            });
          }
        }, 1200);
      } catch (error) {
        common_vendor.index.hideLoading();
        console.error("保存失败:", error);
        const msg = error && error.message ? error.message : "保存失败，请重试";
        common_vendor.index.showToast({
          title: msg,
          icon: "none",
          duration: 3e3
        });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.form.nickname,
    b: common_vendor.o(($event) => $data.form.nickname = $event.detail.value),
    c: $data.form.phone,
    d: common_vendor.o(($event) => $data.form.phone = $event.detail.value),
    e: common_vendor.t($options.getGenderText($data.form.gender)),
    f: $data.genderOptions,
    g: common_vendor.o((...args) => $options.onGenderChange && $options.onGenderChange(...args)),
    h: $data.form.avatar || "/static/avatar/default.png",
    i: common_vendor.o((...args) => $options.openAvatarSelectModal && $options.openAvatarSelectModal(...args)),
    j: common_vendor.o((...args) => $options.openPasswordModal && $options.openPasswordModal(...args)),
    k: common_vendor.o((...args) => $options.onSaveTap && $options.onSaveTap(...args)),
    l: $data.showAvatarModal
  }, $data.showAvatarModal ? {
    m: common_vendor.f($data.localAvatars, (item, index, i0) => {
      return common_vendor.e({
        a: item,
        b: $data.tempAvatar === item
      }, $data.tempAvatar === item ? {} : {}, {
        c: index,
        d: common_vendor.o(($event) => $options.selectLocalAvatar(item), index)
      });
    }),
    n: common_vendor.o((...args) => $options.closeAvatarSelectModal && $options.closeAvatarSelectModal(...args)),
    o: common_vendor.o((...args) => $options.confirmAvatarChange && $options.confirmAvatarChange(...args)),
    p: common_vendor.o(() => {
    }),
    q: common_vendor.o((...args) => $options.closeAvatarSelectModal && $options.closeAvatarSelectModal(...args))
  } : {}, {
    r: $data.showPasswordModal
  }, $data.showPasswordModal ? {
    s: $data.passwordForm.oldPassword,
    t: common_vendor.o(($event) => $data.passwordForm.oldPassword = $event.detail.value),
    v: $data.passwordForm.newPassword,
    w: common_vendor.o(($event) => $data.passwordForm.newPassword = $event.detail.value),
    x: $data.passwordForm.confirmPassword,
    y: common_vendor.o(($event) => $data.passwordForm.confirmPassword = $event.detail.value),
    z: common_vendor.o((...args) => $options.closePasswordModal && $options.closePasswordModal(...args)),
    A: common_vendor.t($data.isChangingPwd ? "修改中..." : "确定修改"),
    B: $data.isChangingPwd,
    C: common_vendor.o((...args) => $options.onConfirmChangePassword && $options.onConfirmChangePassword(...args)),
    D: common_vendor.o(() => {
    }),
    E: common_vendor.o((...args) => $options.closePasswordModal && $options.closePasswordModal(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-eeefe5cd"], ["__file", "D:/Desktop/饶旅潮风/RP-XCX/pages/profile/settings.vue"]]);
wx.createPage(MiniProgramPage);
