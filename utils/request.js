const api = require('../config/api.js');
function get(url, data = {}, head = 'json') {
  return request(url, data, head, 'GET')
}

function post(url, data = {}, head = 'json') {
  return request(url, data, head, 'POST')
}
function put(url, data = {}, head = 'json') {
  return request(url, data, head, 'PUT')
}
function del(url, data = {}, head = 'json') {
  return request(url, data, head, 'DELETE')
}

function getHeader(head) {
  let data = {
    'content-type': head == 'json' ? 'application/json' : 'application/x-www-form-urlencoded',
    'Clientid': '428a8310cd442757ae699df5d894f051',
    'content-language': 'zh_CN'
  }
  if (wx.getStorageSync('token')) data['Authorization'] = "Bearer " + wx.getStorageSync('token')
  return data
}

function request(url, data = {}, head, method = "GET", headers = {}, options = {}) {
  return new Promise(function (resolve, reject) {
    if (!url || url == undefined) {
      console.error("请求地址异常：", url);
      return
    }
    wx.request({
      url: url,
      data: data,
      method: method,
      header: { ...getHeader(head), ...headers },
      success: function (res) {
        // wx.hideLoading()
        if (res.statusCode == 200) {

          if (res.data.code === 401) {
            if (options.rejectAuthFailure) reject(res);
            // 登录校验失败
            wx.removeStorageSync('token')
            wx.redirectTo({
              url: '/pages/newLogin/login/login',
            })
          } else if (res.data.code !== 0 && res.data.code !== 200) {
            resolve(res)
          } else {
            resolve(res);
          }
        } else if (res.statusCode == 401) {
          //未登录，跳转登录界面
          reject(options.rejectAuthFailure ? res : "登录已过期")
          wx.showModal({
            title: '提示',
            content: '登录已过期，请立即登录，否则无法正常使用',
            success(res) {
              if (res.confirm) {
                wx.reLaunch({
                  url: '/pages/registerlog/registerlog?toPageUrl=401',
                })
              } else if (res.cancel) { }
            }
          })
        } else {
          //请求失败
          // reject("请求失败：" + res)
          reject(res)
        }
      },
      fail: function (err) {
        //console.log("11111111111111111");
        console.log(url);
        //服务器连接异常
        wx.hideToast()
        wx.hideLoading()
        wx.stopPullDownRefresh()
        wx.showModal({
          title: "提示",
          content: "网络异常",
          showCancel: false,
          confirmText: "确定",
          confirmColor: "#3CC51F",
        })
        reject("服务器连接异常，请检查网络再试", err)
      }
    })
  });
}
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}
export default {
  request,
  get,
  post,
  put,
  del,
  debounce
}
