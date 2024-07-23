const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const config = require('../../../utils/appConfig');
const app = getApp();
const AUTH = require('../../../utils/auth.js')
const defaultAvatarUrl =
	'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'
Page({

	/**
	 * 页面的初始数据
	 */
	data: {
		latitude:'',
		longitude:'',
		cityIndex: 0,
		cityList: ['北京', '上海', '广州', '深圳', '成都'],
		featuredList: [],
		clubName: '',
		clubHomeList: '',//查询会所主页信息
		hotList: [],//热门话题列表
		communityRecordList: [],//查询宝妈社区动态列表
		postPageList: [],//分页查询会所动态列表
		packagePageList: [],//查询优惠套餐列表
		staffPageList: [],//查询护理团队列表
		mealList: [],//查询月子餐列表 主页月子餐
		homeBrand: '',//查询会所品牌介绍
		scollList: [0, 1],
		imgList: [{
			img: 'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
		},
		{
			img: 'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
		},
		{
			img: 'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
		},
		{
			img: 'http://47.106.72.143:9000/tools/files/1750417822270951425/download'
		}
		],
		swHeight: 297,
		progressWidth: 50,
		avatarUrl: defaultAvatarUrl,
		indicatorDots: true,
		autoplay: true,
		interval: 4000,
		duration: 1000,
		//轮播图的数组
		backgroundArr: [],
		//轮播图当前的下标
		current: 0,
		bannrUrl: [{
			image: '../../../images/icon/u38.png',
		},
		{
			image: '../../../images/icon/u39.png',
		},
		],
		navigationTab: [{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		},
		{
			name: '月子套房',
			img: '../../../images/icon/c.png'
		}
		],
		userInfo: {},
	},
	getlogin() {
		let that = this
		wx.login({
			success(res) {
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
							tenantId: config.clientConfig.tenantId
						},
						success: (response) => {
							if (response.data.code == 202) {
								wx.setStorageSync('token', response.data.data.access_token)
								wx.setStorageSync('user', response.data.data)
								that.clubHome()//查询会所主页信息
								that.hotList()// 热门话题列表
								that.communityRecord()//查询宝妈社区动态列表
								that.postPage()//分页查询会所动态列表
								that.packagePage()//查询优惠套餐列表
								that.staffPage()//查询护理团队列表
								that.mealList()//查询月子餐列表 主页月子餐
								that.homeBrand()//查询会所品牌介绍
								that.featuredList()//精选朋友圈动态列表

								// wx.navigateTo({
								// 	url: '/packageA/pages/login/login?identification=1',
								// })
							}
							if (response.data.code == 200) {
								wx.setStorageSync('token', response.data.data.access_token)
								wx.setStorageSync('user', response.data.data)
								that.clubHome()//查询会所主页信息
								that.hotList()// 热门话题列表
								that.communityRecord()//查询宝妈社区动态列表
								that.postPage()//分页查询会所动态列表
								that.packagePage()//查询优惠套餐列表
								that.staffPage()//查询护理团队列表
								that.mealList()//查询月子餐列表 主页月子餐
								that.homeBrand()//查询会所品牌介绍
								that.featuredList()
								let rolePermission = response.data.data.userInfo.rolePermission
								// if(rolePermission.indexOf('STAFF')!=-1){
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
	},
	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: function (query) {
		// wx.showToast({
		// 	title:  query.tenantId,
		// 	icon: 'none',
		// 	duration: 5000//持续的时间
		// })
		// const scene = decodeURIComponent(query.scene)
		// console.log("index_scene参数", scene)
		// app.globalData.tenantId = query.tenantId

		app.callback = res => {
			this.clubHome()//查询会所主页信息
			this.hotList()// 热门话题列表
			this.communityRecord()//查询宝妈社区动态列表
			this.postPage()//分页查询会所动态列表
			this.packagePage()//查询优惠套餐列表
			this.staffPage()//查询护理团队列表
			this.mealList()//查询月子餐列表 主页月子餐
			this.homeBrand()//查询会所品牌介绍
			this.featuredList()//精选朋友圈动态列表
		}
		this.setData({
			cityList: wx.getStorageSync('tenants')
		})
	},
	/**
	 * 生命周期函数--监听页面初次渲染完成
	 */
	onReady: function () {

	},

	/**
	 * 生命周期函数--监听页面显示
	 */
	onShow: function () {
		this.setData({
			clubName: wx.getStorageSync('clubName')
		})
		// this.getlogin()
	},

	/**
	 * 生命周期函数--监听页面隐藏
	 */
	onHide: function () {

	},

	/**
	 * 生命周期函数--监听页面卸载
	 */
	onUnload: function () {

	},

	/**
	 * 页面相关事件处理函数--监听用户下拉动作
	 */
	onPullDownRefresh: function () {

	},

	/**
	 * 页面上拉触底事件的处理函数
	 */
	onReachBottom: function () {

	},

	/**
	 * 用户点击右上角分享
	 */
	onShareAppMessage: function () {

	},
	homeBrand() {//查询会所品牌介绍
		let left = this
		axios.get(api.homeBrand).then(res => {
			if (res.data.code == 200) {
				left.setData({
					homeBrand: res.data.data,
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	mealList() {//查询月子餐列表 主页月子餐
		let left = this
		let data = {
			pageSize: 100,
			pageNum: 1
		}
		axios.get(api.mealList, data).then(res => {
			if (res.data.code == 200) {
				left.setData({
					mealList: res.data.rows,
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	staffPage() {//查询护理团队列表
		let left = this
		let data = {
			pageSize: 100,
			pageNum: 1,
			auditStatus: 1,
			isShow: 1
		}
		axios.get(api.staffPage, data).then(res => {
			if (res.data.code == 200) {
				left.setData({
					staffPageList: res.data.rows,
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	packagePage() {//查询优惠套餐列表
		let left = this
		let data = {
			pageSize: 2,
			pageNum: 1,
			auditStatus: 1,
			onlineStatus: 1,
			onHomepage: 1
		}
		axios.get(api.packagePage, data).then(res => {
			if (res.data.code == 200) {
				let data = res.data.rows
				data.forEach((item) => {
					let packagePrice1 = item.packagePrice.slice(0, 1)
					let packagePrice2 = item.packagePrice.slice(2, 10)
					item.packagePrices = packagePrice1 + '*' + packagePrice2
				})
				left.setData({
					packagePageList: data,
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	postPage() {//分页查询会所动态列表
		let left = this
		let data = {
			pageSize: 1,
			pageNum: 1
		}
		axios.get(api.postPage, data).then(res => {
			if (res.data.code == 200) {
				let data = res.data.rows
				data.forEach(item => {
					if (item.content.length > 115) {
						item.packUpShow = false
						item.moreBtns = true
						item.moreBtn = true
					} else {
						item.packUpShow = false
						item.moreBtns = false
						item.moreBtn = false
					}
				})
				left.setData({
					postPageList: data[0],
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	communityRecord() {//查询宝妈社区动态列表
		let left = this
		axios.get(api.userPost).then(res => {
			if (res.data.code == 200) {
				left.setData({
					communityRecordList: res.data.rows ? res.data.rows[0] : [],
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	hotList() {// 热门话题列表
		let left = this
		let data = {
			limit: 3
		}
		axios.get(api.hotList, data).then(res => {
			if (res.data.code == 200) {
				left.setData({
					hotList: res.data.data,
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	geocodes(address) {// 获取地理/逆地理编码
		let left = this
		let data = {
			address:address
		}
		axios.get(api.geocodes, data).then(res => {
			if (res.data.code == 200) {
				let location=res.data.data.location.split(',')
				left.setData({
					latitude: location[1],
				  longitude: location[0],
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	clubHome() {//查询会所主页信息
		let left = this
		axios.get(api.clubInfo).then(res => {
			if (res.data.code == 200) {
				let data = res.data.data
				let list = []
				if (data) {
					data.videos.forEach(item => {
						let data = {
							type: 'video',
							url: item,
						}
						list.push(data)
					})
				}
				if (data) {
					data.clubActivityAreaPhotos.forEach(item => {
						let data = {
							type: 'image',
							url: item,
						}
						list.push(data)
					})
				}
				this.setData({
					list: list
				})
				left.setData({
					clubHomeList: res.data.data,
					backgroundArr: list
				})
				let address=res.data.data.locationCity?res.data.data.locationCity:''+res.data.data.locationAddress?res.data.data.locationAddress:''
				left.geocodes(address)
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	preview(event) {
		let maparr = this.data.backgroundArr
		let index = event.currentTarget.dataset.index
		// 既有视频又有图片用这个
		wx.previewMedia({
			sources: maparr,
			// 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
			// 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
			current: index
			// 当前显示的资源序号
		})
	},
	//监听轮播图的下标
	monitorCurrent: function (e) {
		let current = e.detail.current;
		this.setData({
			current: current
		})
	},
	sumBindTap(e){
		let type=e.currentTarget.dataset.type
	  const hasBindPhone = wx.getStorageSync('hasBindPhone')
  if (!hasBindPhone) {
    wx.navigateTo({
      url: '/packageA/pages/login/login?identification=1',
		})
		return
  }
								if(type==1){//月子套房
									wx.navigateTo({
										url: '/pages/newRoomList/newRoomList?currentIndex=1',
									})
									wx.requestSubscribeMessage({
										tmplIds: ['IOn9fTPeoURr_o8AfB70jHQcbWr8SAn3MI1v_thi-dY'],
										success(res) {
							
										},
										fail(res) {
											console.log(res)
										}
									});
								}else if (type==2) {//月子膳食
									wx.navigateTo({
										url: '/pages/newMonthlyDiet/newMonthlyDiet',
									})
								}else if(type==3){///护理团队
									wx.navigateTo({
										url: '/pages/nurseryTeam/nurseryTeam',
									})
								}else if (type==4) {//产后康复
									wx.navigateTo({
										url: '/pages/newPostpartum/newPostpartum',
									})
								}else if(type==5){//会所设施
									wx.navigateTo({
										url: '/pages/newClubhouseFacilities/newClubhouseFacilities',
									})
								}else if (type==6) {//移动月嫂
									wx.navigateTo({
										url: '/pages/newMobileMatronList/newMobileMatronList',
									})
								}else if (type==7) {//宝妈社区更多
									wx.navigateTo({
										url: '/packageA/pages/motherSpeak/motherSpeak',
									})
								}else if(type==8){//热门话题
									wx.navigateTo({
										url: '/pages/topic/topic',
									})
								}else if(type==9){//商家动态
									wx.switchTab({
										url: '/packageA/pages/dynamic/dynamic',
									})
								}else if(type==10){//优惠套餐更多
									wx.navigateTo({
										url: '/pages/newRoomList/newRoomList?currentIndex=2',
									})
								}else if (type==11) {//优惠套餐详情
									let packageId = e.currentTarget.dataset.packageid
									wx.navigateTo({
										url: '/pages/newPackageDetails/newPackageDetails?packageId=' + packageId,
									})
								}else if (type==12) {//护理团队详情
									let staffId = e.currentTarget.dataset.staffid
									wx.navigateTo({
										url: '/pages/nurseryTeamDetails/nurseryTeamDetails?staffId=' + staffId,
									})
								}else if(type==13){//月子膳食
									wx.navigateTo({
										url: '/pages/newMonthlyDiet/newMonthlyDiet',
									})
								}else if(type==14){//品牌介绍
									wx.navigateTo({
										url: '/pages/introduction/introduction',
									})
								}else if(type==15){
									wx.navigateTo({
										url: '/packageA/pages/motherSpeak/motherSpeak',
									})
								}else if(type==16){
									let topicId = e.currentTarget.dataset.topicid
									wx.navigateTo({
										url: '/pages/topicDetails/topicDetails?topicId=' + topicId,
									})
								}else if(type==17){//签到
									wx.navigateTo({
										url: '/pages/signIn/signIn',
									})
								}else if(type==18){
									let clubActivities = e.currentTarget.dataset.clubactivities
									wx.navigateTo({
										url: '/pages/activityDetails/activityDetails?clubActivities=' + JSON.stringify(clubActivities),
									})
								}
				
		
	},
	maternitySuite(e) { //月子套房
		
		// wx.navigateTo({
		// 	url: '/pages/maternitySuite/maternitySuite',
		// })
		// wx.navigateTo({
		// 	url: '/pages/roomList/roomList?currentIndex=1',
		// })
		wx.navigateTo({
			url: '/pages/newRoomList/newRoomList?currentIndex=1',
		})
		wx.requestSubscribeMessage({
			tmplIds: ['IOn9fTPeoURr_o8AfB70jHQcbWr8SAn3MI1v_thi-dY'],
			success(res) {

			},
			fail(res) {
				console.log(res)
			}
		});
	},
	monthlyDiet() { //月子膳食
		// wx.navigateTo({
		// 	url: '/pages/monthlyDiet/monthlyDiet',
		// })
		wx.navigateTo({
			url: '/pages/newMonthlyDiet/newMonthlyDiet',
		})


	},
	nurseryTeam() { ///护理团队
		wx.navigateTo({
			url: '/pages/nurseryTeam/nurseryTeam',
		})
	},
	comboDetails(e) { //优惠套餐详情
		let packageId = e.currentTarget.dataset.packageid
		// wx.navigateTo({
		// 	url: '/pages/overflowSuiteDetails/overflowSuiteDetails?packageId='+packageId,
		// })
		wx.navigateTo({
			url: '/pages/newPackageDetails/newPackageDetails?packageId=' + packageId,
		})

	},
	postbirthRecovery() { //产后康复
		// wx.navigateTo({
		// 	url: '/pages/postbirthRecovery/postbirthRecovery',
		// })
		wx.navigateTo({
			url: '/pages/newPostpartum/newPostpartum',
		})

	},
	clubFacility() { //会所设施
		// wx.navigateTo({
		// 	url: '/pages/clubFacility/clubFacility',
		// })
		wx.navigateTo({
			url: '/pages/newClubhouseFacilities/newClubhouseFacilities',
		})

	},
	Starmie() { //宝妈评价
		wx.navigateTo({
			url: '/pages/starmie/Starmie',
		})
	},
	distribution() { //配送服务
		// wx.navigateTo({
		// 	url: '/pages/distribution/distribution',
		// })
		wx.navigateTo({
			url: '/pages/newMobileMatronList/newMobileMatronList',
		})

	},
	sign() { //签到
		wx.navigateTo({
			url: '/pages/signIn/signIn',
		})
	},

	switchTab(e) {
		console.log(e);
		let that = this
		let current = e.detail.current
		that.setData({
			current: current
		})
	},
	introduction() { //品牌介绍
		wx.navigateTo({
			url: '/pages/introduction/introduction',
		})
	},
	topic() {//热门话题
		wx.navigateTo({
			url: '/pages/topic/topic',
		})
	},
	motherSpeak() {//宝妈动态
		// wx.switchTab({
		// 	url: '/packageA/pages/motherSpeak/motherSpeak',
		// })
		wx.navigateTo({
			url: '/packageA/pages/motherSpeak/motherSpeak',
		})
	},
	discountPackage() {//优惠套餐
		// wx.navigateTo({
		// 	url: '/pages/discountPackage/discountPackage',
		// })
		// wx.navigateTo({
		// 	url: '/pages/roomList/roomList?currentIndex=2',
		// })
		wx.navigateTo({
			url: '/pages/newRoomList/newRoomList?currentIndex=2',
		})

	},
	nurseryTeam() {//护理团队
		wx.navigateTo({
			url: '/pages/nurseryTeam/nurseryTeam',
		})
	},
	nurseryTeamDetails(e) {//护理团队详情
		let staffId = e.currentTarget.dataset.staffid
		wx.navigateTo({
			url: '/pages/nurseryTeamDetails/nurseryTeamDetails?staffId=' + staffId,
		})
	},
	// monthlyDiet(){//月子膳食
	// 	wx.navigateTo({
	// 		url: '/pages/monthlyDiet/monthlyDiet',
	// 	})
	// },
	dynamic() {//商家动态
		wx.switchTab({
			url: '/packageA/pages/dynamic/dynamic',
		})
	},
	dynamicDetails(e) {//商家动态详情
		let postId = e.currentTarget.dataset.postid
		// wx.navigateTo({
		// 	url: '/pages/dynamicDetails/dynamicDetails?postId='+postId,
		// })
		wx.switchTab({
			url: '/packageA/pages/newMotherSpeak/newMotherSpeak',
		})

	},
	fullText() {
		wx.switchTab({
			url: '/packageA/pages/newMotherSpeak/newMotherSpeak',
		})
	},
	pregnancyAssistant() {//孕期助手
		wx.navigateTo({
			url: '/pages/pregnancyAssistant/pregnancyAssistant',
		})
	},
	hotTopic(e) {
		let topicId = e.currentTarget.dataset.topicid
		wx.navigateTo({
			url: '/pages/topicDetails/topicDetails?topicId=' + topicId,
		})
	},
	// monthlyDiet(){
	// 	wx.navigateTo({
	//     url: '/pages/monthlyDiet/monthlyDiet',
	//   })
	// },
	previewImage: function (e) {
		console.log(e);
		var current = e.currentTarget.dataset.src;
		var url = e.currentTarget.dataset.url;
		wx.previewImage({
			current: current, // 当前显示图片的http链接
			urls: url// 需要预览的图片http链接列表
		})

	},
	/**
	 * 用户头像
	 * @param {Object} e
	 */
	onChooseAvatar(e) {
		const {
			avatarUrl
		} = e.detail
		this.setData({
			avatarUrl,
		})
	},

	log(e) {
		console.log('打印', e);  //e为子组件传递回来的参数
	},
	previewUrl(event) {
		let src = event.currentTarget.dataset.src
		let maparr = []
		maparr.push({
			type: 'video',
			url: src
		})
		let index = event.currentTarget.dataset.index
		// 既有视频又有图片用这个
		console.log(maparr);
		wx.previewMedia({
			sources: maparr,
			// 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
			// 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
			current: index
			// 当前显示的资源序号
		})
	},
	previewss(event) {
		let src = event.currentTarget.dataset.src
		let maparr = []
		maparr.push({
			type: 'video',
			url: src
		})
		let index = event.currentTarget.dataset.index
		// 既有视频又有图片用这个
		console.log(maparr);
		wx.previewMedia({
			sources: maparr,
			// 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
			// 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
			current: index
			// 当前显示的资源序号
		})
	},
	featuredList() {
		let left = this
		axios.get(api.featuredList).then(res => {
			if (res.data.code == 200) {
				let data = res.data.data
				left.setData({
					featuredList: data,
				})
			} else {
				wx.showToast({
					title: res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
		})
	},
	momDetails(e) {
		// let userId = e.currentTarget.dataset.userid
		// wx.navigateTo({
		// 	url: '/packageA/pages/momCommunity/momCommunity?userId=' + userId,
		// })
		// let postId = e.currentTarget.dataset.postid
		// wx.navigateTo({
		// 	url: '/pages/newMomDetails/newMomDetails?postId=' + postId,
		// })
		wx.navigateTo({
			url: '/packageA/pages/motherSpeak/motherSpeak',
		})
	}
	,
	async loadData() {
		this.clubHome()//查询会所主页信息
		this.hotList()// 热门话题列表
		this.communityRecord()//查询宝妈社区动态列表
		this.postPage()//分页查询会所动态列表
		this.packagePage()//查询优惠套餐列表
		this.staffPage()//查询护理团队列表
		this.mealList()//查询月子餐列表 主页月子餐
		this.homeBrand()//查询会所品牌介绍
		this.featuredList()//精选朋友圈动态列表
	},
	bindPickerChange: function (e) {
		let tenantId = this.data.cityList[e.detail.value].tenantId;
		const currentTenant = wx.getStorageSync('tenantId');
		if (currentTenant === tenantId) {
			return;
		}
		// this.setData({
		// 	cityIndex: e.detail.value
		// })
		wx.showLoading({
			title: '正在切换商户...',
		})
		AUTH.loginOut();
		wx.setStorageSync('tenantId', tenantId);
		AUTH.authorize().then(res => {
			this.loadData()
			const tenants = wx.getStorageSync('tenants');
			this.setData({
				cityList: tenants,
			})
			wx.hideLoading();

			wx.showModal({
				title: '提示',
				content: '商户切换成功，请手动点击右上角重新载入小程序以获取最新的商户数据',
				success(res) {
					if (res.confirm) {

					} else if (res.cancel) { }
				}
			})
		}).catch(e => {
			console.error(e)
		});
	},
	packUp(e) {//收起全文
		this.setData({
			'postPageList.packUpShow': !this.data.postPageList.packUpShow,
			'postPageList.moreBtns': !this.data.postPageList.moreBtns
		})
	},
	activityDetails(e) {
		let clubActivities = e.currentTarget.dataset.clubactivities
		wx.navigateTo({
			url: '/pages/activityDetails/activityDetails?clubActivities=' + JSON.stringify(clubActivities),
		})
	},
	controltap(){
		let left=this
		  wx.getLocation({
			  //定位类型 wgs84, gcj02
			  type: 'gcj02',
			  success: function(res) {
				wx.openLocation({
				  //当前经纬度
				  latitude: Number(left.data.latitude),
				  longitude: Number(left.data.longitude),
				  //缩放级别默认28
				  scale: 28,
				  //位置名
				  name: left.data.clubHomeList.locationCity,
				  //详细地址
				  address: left.data.clubHomeList.locationAddress,
				  //成功打印信息
				  success: function(res) {
					console.log(res)
				  },
				  //失败打印信息
				  fail: function(err) {
					console.log(err)
				  },
				  //完成打印信息
				  complete: function(info){
					console.log(info)
				  },
				})
		 
			  },
			  fail: function(err) {
				console.log(err)
			  },
			  complete: function(info) {
				console.log(info)
			  },
			})
		  },
})
