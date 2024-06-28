// pages/maternitySuite/maternitySuite.js
const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
const point = require('../../utils/basePoint.js');
Page({

  /** 
   * 页面的初始数据
   */
  data: {
    suitePageList:[],
    selectList:['一房一厅','单间','两房一厅','三房一厅'],
    showPopupWindow:true,
    currentIndex: 0,
    tabList:[
      {
        name:'全部',
        img:''
      },
      {
        name:'套房类型',
        img:'http://47.106.72.143:9000/tools/files/1746799380825444354/download'
      },
      {
        name:'房间类型',
        img:'http://47.106.72.143:9000/tools/files/1746799380825444354/download'
      },
      {
        name:'房间面积',
        img:'http://47.106.72.143:9000/tools/files/1746799380825444354/download'
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    wx.getSystemInfo({
      success: res => {
        //转为rpx
        let ch = (750 / res.screenWidth) * res.windowHeight - 80;
        this.setData({
          ch
        })
      },
    })
    var newDateTime = Date.parse(new Date())
    let data={
     eventType:'PAGE_VIEW',
     pageUrl:'pages/maternitySuite/maternitySuite',
     module:'room',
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
   this.suitePage()//查询月子套房列表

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
  //用户点击tab时调用
  titleClick: function (e) {
    console.log(e.currentTarget.dataset.index);
      this.setData({
        //拿到当前索引并动态改变
        currentIndex: e.currentTarget.dataset.index,
      })
  },
  backdrop(){
    this.setData({
      showPopupWindow:!this.data.showPopupWindow
    })
  },
  bindPickerChange(){},
  suiteDetails(e){//套房详情
    let suiteId=e.currentTarget.dataset.suiteid
    wx.navigateTo({
      url: '/pages/suiteDetails/suiteDetails?suiteId='+suiteId,
    })
  },
  suitePage(){//查询月子餐列表 主页月子餐
		let left=this
		let data={
			pageSize:100,
      pageNum:1,
      onlineStatus:1
		}
		axios.get(api.suitePage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
						suitePageList:res.data.data.rows,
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
})
