// app.js
const api = require('./config/api.js');
const axios = require('./utils/request.js').default;
const config = require('./utils/appConfig');
const AUTH = require('./utils/auth.js');

App({
	globalData: {
		hasLogin: false,
		hasBindPhone: false,
		tenantId: "194338",
		userInfo: null,
		userId: '',
		system: '',
		capsule: '',
	},
	onShow: function () {
		// let token=wx.getStorageSync('token')
		// if(token){
		// 	axios.get(api.loginDetail).then(res => {
		// 		if (res.data.code == 200) {
		// 			let data=res.data.data
    //       if(data.roleCode=='BOSS'||data.roleCode=='SALES_MANAGER'){//主管
    //           wx.redirectTo({
    //             url: '/pages/newGuestCapital/index/index',
		// 					})
		// 					wx.showToast({
		// 						title: '测试退回1',
		// 						icon: 'none',
		// 						duration: 2000//持续的时间
		// 					})
    //       }else if(data.roleCode=='SALES'){//销售
    //         wx.redirectTo({
    //           url: '/pages/salesSection/inlet/index',
		// 				})
		// 				wx.showToast({
		// 					title: '测试退回2',
		// 					icon: 'none',
		// 					duration: 2000//持续的时间
		// 				})
    //       }
		// 		} else {
		// 			wx.showToast({
		// 				title: res.data.msg,
		// 				icon: 'none',
		// 				duration: 2000//持续的时间
		// 			})
		// 		}
		// 	})
		// }else{
		// 	wx.redirectTo({
		// 		url: '/pages/internalRhyme/internalRhyme',
		// 	})
		// }
		// // this.getUserInfo()
		// let options = wx.getEnterOptionsSync()
		// if (options && options.query && options.query.scene) {
		// 	const scene = decodeURIComponent(options.query.scene) // 处理扫小程序码进入的逻辑
		// 	let params = this.parseQuery(scene);
		// 	wx.setStorageSync('tenantId', params.tenantId);
		// } else if (options && options.query && options.query.tenantId) { //分享
		// 	wx.setStorageSync('tenantId', options.query.tenantId);
		// }
		// AUTH.checkHasLogined().then(isLogined => {
		// 	if (!isLogined) {
		// 		AUTH.authorize().then((res) => {
		// 			const hasBindPhone = res.userInfo.hasBindPhone;
		// 			const userInfo = res.userInfo;
		// 			wx.setStorageSync('userInfo', userInfo);
		// 			wx.setStorageSync('hasBindPhone', hasBindPhone);
		// 			this.clubName();
		// 			this.callback(res)
		// 			// AUTH.checkBindPhone().then(() => { });
		// 		});


		// 	} else {
		// 		this.callback();
		// 		this.clubName();
		// 		// AUTH.checkBindPhone().then(() => { });
		// 	}
		// });
	},
	onLaunch() {
		//获取参数
		let options = wx.getEnterOptionsSync()
		const scene = options.scene;
		console.log("场景值", options.scene);
		if (scene === 1047 || scene === 1048) { //小程序码扫码或者识别进入的场景值
			let query = decodeURIComponent(options.query.scene);
			console.log("小程序码扫码进入的场景值", query);
			let params = this.parseQuery(query);
		}
		if (scene === 1089) { //微信聊天主界面下拉，「最近使用」栏（基础库2.2.4-2.29.0版本包含「我的小程序」栏，2.29.1版本起仅为「最近使用」栏
			console.log("微信聊天主界面下拉，「最近使用」栏", options);
		}
		if (scene === 1036) { //小程序中的卡片消息
			console.log("小程序中的卡片消息", options);
		}
		if (scene === 1007) { //单人聊天会话中的小程序消息卡片
			console.log("单人聊天会话中的小程序消息卡片", options);
		}
		if (scene === 1008) { //群聊会话中的小程序消息卡片
			console.log("群聊会话中的小程序消息卡片", options);
		}
		if (scene === 1011) { //扫描二维码
			console.log("扫描二维码", options);
		}
		if (scene === 1001) {//发现页小程序「最近使用」列表（基础库2.2.4-2.29.0版本包含「我的小程序」列表，2.29.1版本起仅为「最近使用」列表）
			console.log("发现页小程序「最近使用」列表", options);
		}
		if (scene === 1005) { //微信首页顶部搜索框的搜索结果页
			console.log("微信首页顶部搜索框的搜索结果页", options);
		}
		if (scene === 1006) { //发现栏小程序主入口搜索框的搜索结果页
			console.log("发现栏小程序主入口搜索框的搜索结果页", options);
		}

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
		this.overShare()
		// 在 app.js 中全局获取一次系统和胶囊信息
		// 获取系统信息
		wx.getSystemInfo({
			success: res => {
				this.globalData.system = res
			}
		})

		// 获取胶囊信息
		// this.globalData.capsule = wx.getMenuButtonBoundingClientRect()
		// 		 let token=wx.getStorageSync('token')
		//     if(token){
		// 	wx.redirectTo({
		// 		url: '/pages/newGuestCapital/index/index',
		// 	})
    // }else{
		// 	// wx.redirectTo({
		// 	// 	url: '/pages/internalRhyme/internalRhyme',
		// 	// })
		// 	wx.redirectTo({
		// 		url: '/pages/newLogin/login/login',
		// 	})
		// }
	},
	getUserInfo: function (loginType, cb) {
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
								appid: wx.getAccountInfoSync().miniProgram.appId,
								clientId: '428a8310cd442757ae699df5d894f051',
								grantType: 'xcx',
								tenantId: that.globalData.tenantId
							},
							success: (response) => {
								console.log("登录信息", that.globalData.tenantId)
								if (response.data.code == 202) {
									that.clubName()
									that.clubInfo()
									// wx.setStorageSync('token', response.data.data.access_token)
									wx.setStorageSync('user', response.data.data)
									// wx.navigateTo({
									// 	url: '/packageA/pages/login/login?identification=1',
									// })
								}
								if (response.data.code == 200) {
									that.clubName()
									that.clubInfo()
									// wx.setStorageSync('token', response.data.data.access_token)
									wx.setStorageSync('user', response.data.data)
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
	clubName: function () {
		axios.get(api.clubName).then(res => {
			if (res.data.code == 200) {
				wx.setStorageSync('clubName', res.data.data)
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	clubInfo: function () {
		axios.get(api.clubInfo).then(res => {
			if (res.data.code == 200) {
				wx.setStorageSync('clubInfo', res.data.data)
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	overShare: function () {
		//监听路由切换
		wx.onAppRoute(function (res) {
			//get加载的页面
			let pages = getCurrentPages(),
				//获取当前页面的对象
				view = pages[pages.length - 1],
				data;
				let phone=wx.getStorageSync('phone')
				if(phone=='001'||phone=='002'||phone=='003'){
					view.onShareAppMessage = function () {
						return {
							title: '宝妈小叮当管理版',
							path:`pages/loginEntrance/loginEntrance?share=1`
						};
					}
					return;
				}else{
					view.onShareAppMessage = function () {
						return {
							title: '宝妈小叮当管理版',
							path:`pages/newGuestCapital/index/index`
						};
					}
					return;
				}
			// if (view) {
			// 	data = view.data;
			// 	if(view.route === 'packageA/pages/ground/ground'){
			// 		view.onShareAppMessage = function () {
			// 			return {
			// 				title: wx.getStorageSync('clubName'),
			// 				path: `packageA/pages/ground/ground?tenantId=${tenantId}`
			// 			};
			// 		}
			// 		return;
			// 	}
			// 	//这里可以过滤不需要复用的内容
			// 	if (!data.isOverShare) {
			// 		data.isOverShare = true;
			// 		const tenantId = wx.getStorageSync('tenantId');
			// 		view.onShareAppMessage = function () {
			// 			//你的分享配置
			// 			return {
			// 				title: wx.getStorageSync('clubName'),
			// 				// path:view.route+'?tenantId='+tenantId
			// 				path: `packageA/pages/index/index?tenantId=${tenantId}`
			// 				// path: `packageA/pages/index/index?tenantId=000000`
			// 			};
			// 		}
			// 	}
			// }
		})
	},
	//小程序码参数解析
	parseQuery: function (query) {
		let params = {};
		let pairs = query.split('&');
		for (let i = 0; i < pairs.length; i++) {
			let pair = pairs[i].split('-');
			params[pair[0]] = pair[1];
		}
		return params;
	},
})
