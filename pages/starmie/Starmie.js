// pages/starmie/Starmie.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    reviewType:'all',
    showFacility:false,
    tag:'',
    reviewTagList:[],
    reviewList:[],
    is_zk:false,
    num:4,
    one_1:'',
    two_1:'',
    levelIndex:1,
    list:[
      // {
      //   name:'专业',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      // {
      //   name:'环境很好',
      //   title:"98人提到",
      //   img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      // },
      
    ],
    currentIndex:0,
    tabList: [
      {
       name:'全部',
       reviewType:'all'
      },
      {
       name:'视频/图片',
       reviewType:'pictures'
      },
      {
        name:'房间',
        reviewType:'room'
       },
       {
        name:'产康',
        reviewType:'recovery'
       },
       {
        name:'套餐',
        reviewType:'package'
       },
     
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   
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
    this.setData({
      one_1:this.data.num,
      two_1:5-this.data.num
    })
    // this.ss()
    this. reviewTagList()//查询商家总体评价标签列表
    this.reviewList()
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/starmie/Starmie',
     module:'review',
     eventTime:newDateTime,
     pageTitle:'宝妈评价'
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
  titleClick(e){
    let index=e.currentTarget.dataset.index
    let reviewType=e.currentTarget.dataset.reviewtype
    this.setData({
      currentIndex:index,
      reviewType:reviewType
    })
    this.reviewList()
  },
  level(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      levelIndex:index
    })
    this.reviewList()
  },
  evaluateDetails(e){//评价详情
    let reviewId=e.currentTarget.dataset.reviewid
    wx.navigateTo({
      url: '/pages/evaluateDetails/evaluateDetails?reviewId='+reviewId,
    })
  },
  logFacility(e){
    let reviewList=this.data.reviewList
    let index=e.currentTarget.dataset.index
    this.setData({
      [`reviewList[${index}].showFacility`]:!reviewList[index].showFacility
    })
  },
  ss(){
    let query = wx.createSelectorQuery();
    query.select('.contentrText4').boundingClientRect(rect=>{
      let clientHeight = rect.height;
      let clientWidth = rect.width;
      let ratio = 750 / clientWidth;
      let height = clientHeight * ratio;
      console.log(height);
    }).exec();
  },
  reviewTagList(){//查询商家总体评价标签列表
    let left=this
		axios.get(api.reviewTagList).then(res => {
				if(res.data.code==200){
				  left.setData({
						reviewTagList:res.data.data,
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
  reviewList(){//查询商家总体评价列表
    let left=this
    let data={
      pageSize:1000,
      pageNum:1,
      orderType:left.data.levelIndex,
      reviewType:left.data.reviewType
    }
    if(left.data.tag){
      data.tag=left.data.tag
    }
		axios.get(api.reviewList,data).then(res => {
				if(res.data.code==200){
          let list=res.data.data
          list.forEach(item => {
            item.showFacility=false
          });
				  left.setData({
						reviewList:list,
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
  tab(e){
    console.log('q111111');
    let tag=e.currentTarget.dataset.item
    this.setData({
      tag:tag
    })
    this.reviewList()
  },
  previewImage: function (e) {  
    var current=e.currentTarget.dataset.src;
    var url=e.currentTarget.dataset.url;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls:url// 需要预览的图片http链接列表
  })
  
  } 
})
