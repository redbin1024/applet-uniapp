// pages/tailAfter/index/index.js
const App = getApp();
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    countList:'',
    workResultList:'',
    myPageList:[],
    pageSize:10,
    pageNum:1,
    types:'',
    navbarHeight:'',
    bgColor:'',
    tabIndex:'',
    tabLists:[],
    assignmentStats:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let rolePermission= wx.getStorageSync('userInfo').rolePermission
    console.log(rolePermission);
    rolePermission.forEach(item=>{
      if (item=='SALES') {//个人
        let list=[
          {
            name:'个人跟进',
            index:2
          },
        ]
         this.setData({
          tabIndex:2,
          tabLists:list
         })
      }else if(item=='SALES_MANAGER'){//团队 
        let list=[
          {
            name:'团队管理',
            index:1
          },
          {
            name:'个人跟进',
            index:2
          },
        ]
        this.setData({
          tabIndex:1,
          tabLists:list
         })
      }
    })
    this.getWorkResult()
    this.myPage()
    this.getpendingCustomerCount()
    this.getAssignmentStats()
    this.setData({
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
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
    let index = e.currentTarget.dataset.index
    this.setData({
	  tabIndex:index,
    })
    this.getAssignmentStats()
  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  leadClient(){//线索客户
    wx.navigateTo({
      url: '/pages/tailAfter/leadClient/leadClient?differentiate='+this.data.tabIndex,
    })
  },
  clientList(){//客户管理
wx.navigateTo({
  url: '/pages/tailAfter/clientList/clientList',
})
  },
  copy(e){//复制
    let data=e.currentTarget.dataset.copy
    wx.setClipboardData({
      data: data,
      success (res) {
        console.log(res);
        wx.getClipboardData({
          success (res) {
            console.log(res);
            if(res.errMsg=='getClipboardData:ok'){
              wx.showToast({
                title: '复制成功',
               icon:"none",
               mask:"true"//是否设置点击蒙版，防止点击穿透
             })
            }
          }
        })
      }
    })
  },
  myPage(){//分页查询会所动态列表
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
		}
		axios.get(api.myPage,data).then(res => {
			if(res.data.code==200){
		  let data=res.data.rows
		  let types =data.length == 10 ? 1 : 2;
		  let dtnow;
		  if (left.data.pageNum == 1) {
			dtnow = []
		  } else {
			dtnow = left.data.postPageList
		  }
				  left.setData({
            myPageList:dtnow.concat(data),
			types:types
          })
          wx.hideLoading()
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  AllThread(){
    wx.navigateTo({
      url: '/pages/tailAfter/leadClient/leadClient?differentiate='+this.data.tabIndex,
    })
  },
  getWorkResult(){//获取个人工作成果
    let left=this
    axios.get(api.getWorkResult).then(res => {
			if(res.data.code==200){
				  left.setData({
            workResultList:res.data.data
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
  getpendingCustomerCount(){//获取待跟进客户数量
    let left=this
    axios.get(api.getpendingCustomerCount).then(res => {
			if(res.data.code==200){
				  left.setData({
            countList:res.data.data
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
  add(){//新增线索
    wx.navigateTo({
      url: '/pages/tailAfter/addThread/addThread',
    })
  },
  getAssignmentStats(){//查询客资分配统计 全部、待分配、已分配
    let left=this
    axios.get(api.getAssignmentStats).then(res => {
			if(res.data.code==200){
        left.setData({
          assignmentStats:res.data.data
        })
          wx.hideLoading()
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