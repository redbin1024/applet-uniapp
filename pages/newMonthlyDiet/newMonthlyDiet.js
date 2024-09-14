// pages/monthlyDiet/monthlyDiet.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    banner_list:[],
    questionList:[]
,    category:'早餐',//菜品类别
    infoMerchantsList:'',//查询月子膳食信息
    itemList:[],//查询菜品列表
    productDeliveryPageList:[],//查询膳食套餐列表
    backgroundArr: ['http://47.106.72.143:9000/tools/files/1746798282601467906/download', 'http://47.106.72.143:9000/tools/files/1746739786648940546/download', 'blue'],
    currentIndex:0,
    current: 0,
    //是否自动播放轮播图
    autoplay: false,
   tabList:[
     {
       name:'早餐'
     },
     {
       name:'午餐'
     },
     {
       name:'晚餐'
     },
     {
      name:'点心'
    },
   ],
   SessionFrom:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
    SessionFrom:wx.getStorageSync('tenantId')+','+wx.getStorageSync('userInfo').nickname+','+'月子膳食'
   })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
   this.infoMerchants()//查询月子膳食信息
   this.getItemList()//查询菜品列表
   this.productDeliveryPage()//查询膳食套餐列表
   this.questionList()
   var newDateTime = Date.parse(new Date())
   let data={
    eventType:'PAGE_VIEW',
    pageUrl:'pages/newMonthlyDiet/newMonthlyDiet',
    module:'meal',
    eventTime:newDateTime,
    pageTitle:'月子膳食'
   }
   point.basePoint(data)
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    var newDateTime = Date.parse(new Date())
    let data={
      eventId:wx.getStorageSync('eventId'),
      leaveTime:newDateTime
    }
    point.reportEnd(data)
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  productDeliveryPage(){//查询膳食套餐列表
    let left=this
    let data={
      pageSize:100,
      pageNum:1,
    }
		axios.get(api.productDeliveryPage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						productDeliveryPageList:res.data.data.rows,
					})
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  } ,
  getItemList(){//查询菜品列表
    let left=this
    let data={
      pageSize:4,
      pageNum:1,
      category:left.data.category
    }
		axios.get(api.getItemList,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						itemList:res.data.data,
					})
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  infoMerchants(){//查询月子膳食信息
		let left=this
		axios.get(api.infoMerchants).then(res => {
				if(res.data.code==200){
          let data=res.data.data
          let list=[]
          data.videos.forEach(item=>{
            let data={
              type:'video',
              url:item,
            }
            list.push(data)
          }) 
          data.mealPhotos.forEach(item=>{
            let data={
              type:'image',
              url:item,
            }
            list.push(data)
          }) 
				  left.setData({
            infoMerchantsList:res.data.data,
            banner_list:list
					})
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
    //用户点击tab时调用
    titleClick: function (e) {
        this.setData({
          //拿到当前索引并动态改变
          currentIndex: e.currentTarget.dataset.index,
          category:e.currentTarget.dataset.name
        })
        this.getItemList()
    },
        //监听轮播图的下标
        monitorCurrent: function (e) {
          // console.log(e.detail.current)
          let current = e.detail.current;
          this.setData({
            current: current
          })
        },
        priceBtn(e){//咨询
          let deliveryId=e.currentTarget.dataset.deliveryid
          let productType=e.currentTarget.dataset.producttype
          wx.navigateTo({
            url: '/pages/newMonthlyDietDetails/newMonthlyDietDetails?deliveryId='+deliveryId+'&productType='+productType,
          })
        },
        purchase(e){//购买
          let deliveryId=e.currentTarget.dataset.deliveryid
          let productType=e.currentTarget.dataset.producttype
          wx.navigateTo({
            url: '/pages/irregularityDetails/irregularityDetails?deliveryId='+deliveryId+'&productType='+productType,
          })
        },
        questionList(){//查询问题列表
          let left=this
          let data={
            pageSize:1000,
            pageNum:1,
            category:'meal_package'
          }
                axios.get(api.questionList,data).then(res => {
                    if(res.data.code==200){
                      left.setData({
                        questionList:res.data.data,
                      })
                    }else{
                      wx.showToast({
                        title:  res.data.msg,
                        icon: 'none',
                        duration: 2000//持续的时间
                      })
                    }
                })
        },
        preview(event) {
          console.log(event)
          let maparr = this.data.banner_list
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
})
