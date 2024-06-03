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
      'content-type': head=='json'?'application/json':'application/x-www-form-urlencoded',
      'Clientid': '428a8310cd442757ae699df5d894f051',
    }
    if (wx.getStorageSync('token')) data['Authorization'] = "Bearer "+wx.getStorageSync('token')
    return data
  }
  
  function request(url, data = {}, head, method = "GET") {
    return new Promise(function (resolve, reject) {
      if(!url || url == undefined){
        console.error("请求地址异常：",url);
        return
      }
      wx.request({
        url: url,
        data: data,
        method: method,
        header: getHeader(head),
        success: function (res) {
          wx.hideLoading()
          if (res.statusCode == 200) {
            if(res.data.code === 401){
              reject("登录已过期", res)
              wx.showModal({
                title: '提示',
                content: '登录已过期，请立即登录，否则无法正常使用',
                success(res) {
                  if (res.confirm) {
                    wx.reLaunch({
                      url: '/packageA/pages/index/index',
                    })
                  } else if (res.cancel) {}
                }
              })

            }
            if(res.data.errorCode === 20){ // 登录态校验失败
              wx.reLaunch({
                url: '/pages/registerlog/registerlog?fromErrorCode=200',
              })
            }else if(res.data.errorCode !== 0&&res.data.errorCode !== 200){
              // resolve(res)
              // wx.showModal({
              //   title: '提示',
              //   content: res.data.msg || '',
              //   showCancel: false,
              //   confirmText: "确定",
              //   confirmColor: "#57BB69",
              //   success:function(res){
              //     // ;
              //   }
              // })
              
            }else{
              resolve(res);
            }
          } else if (res.statusCode == 401) {
            //未登录，跳转登录界面
            reject("登录已过期", res)
            wx.showModal({
              title: '提示',
              content: '登录已过期，请立即登录，否则无法正常使用',
              success(res) {
                if (res.confirm) {
                  wx.reLaunch({
                    url: '/pages/registerlog/registerlog?toPageUrl=401',
                  })
                } else if (res.cancel) {}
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
  
  module.exports = {
    request,
    get,
    post,
    put,
    del
  }