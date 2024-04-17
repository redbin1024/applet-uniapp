// app.js
const api = require('./config/api.js');
const axios = require('./utils/request.js');
App({
	onLaunch() {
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
								appid: 'wx69ea94f1b7b242c8',
								clientId: '428a8310cd442757ae699df5d894f051',
								grantType: 'xcx',
								tenantId: '000000'
							},
							success: (response) => {
								console.log("登录信息", response)
								if(response.data.code==202){
									that.clubName()
									that.clubInfo()
									wx.setStorageSync('token',response.data.data.access_token)
									wx.setStorageSync('user',response.data.data)
								}
								if(response.data.code==200){
									that.clubName()
									that.clubInfo()
									wx.setStorageSync('token',response.data.data.access_token)
									wx.setStorageSync('user',response.data.data)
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
	}
})