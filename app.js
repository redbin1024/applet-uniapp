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
		// 获取系统信息
		wx.getSystemInfo({
			success: res => {
				this.globalData.system = res
			}
		})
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
			let phone = wx.getStorageSync('phone')
			if (phone == '001' || phone == '002' || phone == '003') {
				view.onShareAppMessage = function () {
					return {
						title: '宝妈小叮当管理版',
						path: `pages/loginEntrance/loginEntrance?share=1`
					};
				}
				return;
			} else {
				view.onShareAppMessage = function () {
					return {
						title: '宝妈小叮当管理版',
						path: `pages/newGuestCapital/index/index`
					};
				}
				return;
			}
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
