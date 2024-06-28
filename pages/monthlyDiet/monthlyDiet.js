// pages/monthlyDiet/monthlyDiet.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    previewMealPhotos:[],
    mealPhotos:[],    
    category:'早餐',//菜品类别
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
      name:'茶点'
    },
   ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/maternitySuite/maternitySuite',
     module:'meal',
     eventTime:newDateTime
    }
    point.basePoint(data)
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
    app.callback = (res) => {
      this.infoMerchants()//查询月子膳食信息
      this.getItemList()//查询菜品列表
      this.productDeliveryPage()//查询膳食套餐列表
    }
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
			
          let mealPhotos=[]
          let previewMealPhotos=[]
          res.data.data.videos.forEach(item=>{
            mealPhotos.push({
              type:0,
              url:item
            })
          })
          res.data.data.mealPhotos.forEach(item=>{
            mealPhotos.push({
              type:1,
              url:item
            })
          })
          res.data.data.videos.forEach(item=>{
            previewMealPhotos.push(item)
          })
          res.data.data.mealPhotos.forEach(item=>{
            previewMealPhotos.push(item)
          })
          left.setData({
            infoMerchantsList:res.data.data,
            mealPhotos:mealPhotos,
            previewMealPhotos:previewMealPhotos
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
            url: '/pages/irregularityDetails/irregularityDetails?deliveryId='+deliveryId+'&productType='+productType,
          })
        },
        purchase(e){//购买
          let deliveryId=e.currentTarget.dataset.deliveryid
          let productType=e.currentTarget.dataset.producttype
          wx.navigateTo({
            url: '/pages/irregularityDetails/irregularityDetails?deliveryId='+deliveryId+'&productType='+productType,
          })
        },
        previewImage: function (e) {  
          var current=e.currentTarget.dataset.src;
          var type=e.currentTarget.dataset.type;
          var differentiate=e.currentTarget.dataset.differentiate
          if(differentiate==1){
            let url=[]
            if(type==2){
              url.push(current)
            }
            wx.previewImage({
                current: current, // 当前显示图片的http链接
                urls:type==1?this.data.previewMealPhotos:url// 需要预览的图片http链接列表
            })
          }else if(differentiate==2){

          }
        
        } 
})
