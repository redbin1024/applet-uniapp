// app.js
const api = require('./config/api.js');
const axios = require('./utils/request.js');
const config = require('./utils/appConfig');
App({
	onLoad(){
		this.getUserInfo(0, (userInfo, isLogin) => {
		});
	},
	onLaunch() {
		const updateManager = wx.getUpdateManager() 
		updateManager.onCheckForUpdate(function (res) {
		  // 请求完新版本信息的回调
		})
		
		updateManager.onUpdateReady(function () {
		  wx.showModal({
			title: '更新提示',
			content: '新版本已经准备好，是否重启应用？',
			success: function (res) {
			  if (res.confirm) {
				// 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
				updateManager.applyUpdate()
			  }
			}
		  })
		})
		// 展示本地存储能力
		const logs = wx.getStorageSync('logs') || []
		logs.unshift(Date.now())
		wx.setStorageSync('logs', logs)

		// 登录
		// wx.login({
		//   success: res => {
		//     // 发送 res.code 到后台换取 openId, sessionKey, unionId
		//   }
		// })
		this.getUserInfo(0, (userInfo, isLogin) => {

		});
		this.overShare()
	},
	globalData: {
		userInfo: null
	},
	getUserInfo: function(loginType, cb) {
		var that = this
		if (this.globalData.userInfo) {
			typeof cb == "function" && cb(this.globalData.userInfo, true);
		} else {
			//1.调用登录接口
			
			wx.login({
				success(res) {
					console.log("code===", res.code);
					if (res.code) {
						//发起网络请求
						wx.request({
							url: api.login_wx,
							method: 'POST',
							data: {
								code: res.code,
								appid:wx.getAccountInfoSync().miniProgram.appId,
								clientId: '428a8310cd442757ae699df5d894f051',
								grantType: 'xcx',
								tenantId:config.clientConfig.tenantId
							},
							success: (response) => {
								console.log("登录信息", config.clientConfig.tenantId)
								if(response.data.code==202){
									that.clubName()
									that.clubInfo()
									wx.setStorageSync('token',response.data.data.access_token)
									wx.setStorageSync('user',response.data.data)
									// wx.navigateTo({
									// 	url: '/packageA/pages/login/login?identification=1',
									// })
								}
								if(response.data.code==200){
									that.clubName()
									that.clubInfo()
									wx.setStorageSync('token',response.data.data.access_token)
									wx.setStorageSync('user',response.data.data)
							// 		let rolePermission=response.data.data.userInfo.rolePermission
							// 			if(rolePermission.indexOf('STAFF')!=-1){
							// 	wx.navigateTo({
							// 		url: '/pages/serverSide/dynamic/dynamic',
							// 	})
							// }else if(rolePermission.indexOf('BOSS')!=-1){
							// 	wx.navigateTo({
							// 		url: '/pages/management/index/index',
							// 	})
							// }else if(rolePermission.indexOf('CUSTOMER')!=-1){
							// 	wx.navigateTo({
							// 		url: '/pages/clientEnd/dynamic/dynamic',
							// 	})
							// }else{
							// 	wx.switchTab({
							// 		url: '/packageA/pages/index/index',
							// 	})
							// }
								}
			
 
							}
						})
					} else {
						console.log('登录失败！' + res.errMsg)
					}
				}
			})

		}

	},
	clubName:function() {
		axios.get(api.clubName).then(res => {
			if(res.data.code==200){
				wx.setStorageSync('clubName',res.data.data)
			}else{
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
	})
	},
	clubInfo:function() {
		axios.get(api.clubInfo).then(res => {
			if(res.data.code==200){
				wx.setStorageSync('clubInfo',res.data.data)
			}else{
				wx.showToast({
					title:  res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
	})
	},
	overShare: function() {
    //监听路由切换
    wx.onAppRoute(function(res) {
      //get加载的页面
			let pages = getCurrentPages(),
        //获取当前页面的对象
        view = pages[pages.length - 1],
        data;
      if (view) {
        data = view.data;
         //这里可以过滤不需要复用的内容
        if (!data.isOverShare) {
          data.isOverShare = true;
          view.onShareAppMessage = function() {
            //你的分享配置
            return {
              title: wx.getStorageSync('clubName'),
              path: '/packageA/pages/index/index?id=11111'
            };
          }
        }
      }
    })
  },
	
})
