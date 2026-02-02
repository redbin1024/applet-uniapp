const api = require('../config/api.js');
const axios = require('./request.js').default;
var appConfig = require("../utils/appConfig.js").currentConfig;
const baseUrl = appConfig.baseUrl;

async function checkSession() {
  return new Promise((resolve, reject) => {
    wx.checkSession({
      success() {
        return resolve(true)
      },
      fail() {
        return resolve(false)
      }
    })
  })
}

/**
 * 检测是否绑定手机号
 */
async function checkBindPhone() {
  const hasBindPhone = wx.getStorageSync('hasBindPhone')
  if (!hasBindPhone) {
    wx.navigateTo({
      url: '/packageA/pages/login/login?identification=1',
    })
  }
}

// 最近使用的小程序切换
async function getTenants() {
  const response = axios.get(`${baseUrl}mp/user/tenants`);
  return response;
}

async function bindPhone(phone) {
  new Promise((resolve, reject) => {
    if (!phone) {
      return reject('手机号码不能为空')
    }
    const uid = wx.getStorageSync('uid')
    const data = {
      tel: phone,
      userId: uid
    }
    axios.post(api.userUpdateInfo, data).then(res => {
      if (res.data.code === 200) {
        wx.setStorageSync('hasBindPhone', true);
        resolve(res.data);
      } else {
        reject(res.data.msg);
      }
    }).catch(err => {
      reject(err)
    })
  });
}

// 检测登录状态，返回 true / false
async function checkHasLogined() {
  const token = wx.getStorageSync('token');
  if (!token) {
    return false
  }
  const loggined = await checkSession()
  if (!loggined) {
    // wx.removeStorageSync('token')
    return false
  }
  const tenantId = wx.getStorageSync("tenantId");
  const checkTokenRes = await axios.get(`${baseUrl}auth/checkToken?tenantId=${tenantId}`);
  if (checkTokenRes.data.code == 200 && !checkTokenRes.data.data) {
    // wx.removeStorageSync('token')
    return false
  }
  return true
}

async function wxaCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        return resolve(res.code)
      },
      fail() {
        wx.showToast({
          title: '获取code失败',
          icon: 'none'
        })
        return resolve('获取code失败')
      }
    })
  })
}

async function login(page) {
  const _this = this
  wx.login({
    success: function (res) {
      const componentAppid = wx.getStorageSync('componentAppid')
      if (componentAppid) {
        WXAPI.wxappServiceLogin({
          componentAppid,
          appid: wx.getStorageSync('appid'),
          code: res.code
        }).then(function (res) {
          if (res.code == 10000) {
            // 去注册
            return;
          }
          if (res.code != 0) {
            // 登录错误
            wx.showModal({
              confirmText: $t.common.confirm,
              cancelText: $t.common.cancel,
              title: $t.common.loginFail,
              content: res.msg,
              showCancel: false
            })
            return;
          }
          wx.setStorageSync('token', res.data.token)
          wx.setStorageSync('uid', res.data.uid)
          _this.bindSeller()
          if (page) {
            page.onShow()
          }
        })
      } else {
        // WXAPI.login_wx(res.code).then(function (res) {
        //   if (res.code == 10000) {
        //     // 去注册
        //     return;
        //   }
        //   if (res.code != 0) {
        //     // 登录错误
        //     wx.showModal({
        //       confirmText: $t.common.confirm,
        //       cancelText: $t.common.cancel,
        //       title: $t.common.loginFail,
        //       content: res.msg,
        //       showCancel: false
        //     })
        //     return;
        //   }
        //   wx.setStorageSync('token', res.data.token)
        //   wx.setStorageSync('uid', res.data.uid)
        //   _this.bindSeller()
        //   if (page) {
        //     page.onShow()
        //   }
        // })
      }
    }
  })
}

async function authorize() {
  // return new Promise((resolve, reject) => {
  //   wx.login({
  //     success: function (res) {
  //       const code = res.code
  //       let referrer = '' // 来源
  //       let referrer_storge = wx.getStorageSync('referrer');
  //       if (referrer_storge) {
  //         referrer = referrer_storge;
  //       }
  //       // 下面开始调用登录接口
  //       const tenantId = wx.getStorageSync("tenantId");
  //       if (!tenantId) {
  //         console.log("检测到商户编号为空", tenantId)
  //         //跳转到公共页
  //         wx.navigateTo({
  //           url: '/pages/public/public',
  //         })
  //         //TODO 先默认我们的商户编号
  //         // tenantId = '194338';
  //       }
  //       const data = {
  //         code: code,
  //         appid: wx.getAccountInfoSync().miniProgram.appId,
  //         clientId: '428a8310cd442757ae699df5d894f051',
  //         grantType: 'xcx',
  //         tenantId: tenantId
  //       };
  //       axios.post(api.login_wx, data).then(res => {
  //         const data = res.data.data
  //         if (res.data.code == 200 || res.data.code == 202) {
  //           // wx.setStorageSync('token', data.access_token)
  //           wx.setStorageSync('uid', data.userInfo.userId)
  //           wx.setStorageSync('tenants', data.tenants)
  //           resolve(data)
  //         } else {
  //           wx.showToast({
  //             title: res.data.msg,
  //             icon: 'none'
  //           })
  //           reject(res.data.msg)
  //         }
  //       });
  //     },
  //     fail: err => {
  //       reject(err)
  //     }
  //   })
  // })
}

async function loginOut() {
  axios.post(`${baseUrl}auth/logout`).then(response => {
    if (response.code === 200) {
      // wx.removeStorageSync('token');
      wx.removeStorageSync('uid');
      wx.removeStorageSync('tenants');
    }
  });
}

async function checkAndAuthorize(scope) {
  return new Promise((resolve, reject) => {
    wx.getSetting({
      success(res) {
        if (!res.authSetting[scope]) {
          wx.authorize({
            scope: scope,
            success() {
              resolve() // 无返回参数
            },
            fail(e) {
              console.error(e)
              // if (e.errMsg.indexof('auth deny') != -1) {
              //   wx.showToast({
              //     title: e.errMsg,
              //     icon: 'none'
              //   })
              // }
              wx.showModal({
                content: $t.common.authorizeRequired,
                showCancel: false,
                confirmText: $t.common.authorize,
                confirmColor: '#e64340',
                success(res) {
                  wx.openSetting();
                },
                fail(e) {
                  console.error(e)
                  reject(e)
                },
              })
            }
          })
        } else {
          resolve() // 无返回参数
        }
      },
      fail(e) {
        console.error(e)
        reject(e)
      }
    })
  })
}

module.exports = {
  checkHasLogined: checkHasLogined,
  wxaCode: wxaCode,
  login: login,
  loginOut: loginOut,
  checkAndAuthorize: checkAndAuthorize,
  authorize: authorize,
  bindPhone: bindPhone,
  checkBindPhone: checkBindPhone,
  getTenants: getTenants
}
