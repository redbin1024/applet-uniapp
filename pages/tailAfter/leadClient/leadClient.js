// pages/tailAfter/leadClient/leadClient.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    followUpStatus:'',
    myPageList:[],
    types:'',
    pageSize:10,
    pageNum:1,
    roundIndex:-1,
    compileShow:false,
    popIndex:'',
    showUp:false,
    tabIndex:0,
    listTab:[
      {
        name:'全部',
        followUpStatus:''
      },
      {
        name:'待跟进',
        followUpStatus:'NOT_FOLLOWED_UP'
      },
      {
        name:'已跟进',
        followUpStatus:'FOLLOWED_UP'
      },
    ],
    differentiate:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      differentiate:options.differentiate//1团队2个人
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
    if(this.data.differentiate==1){
      this.followedUpPage(this.data.followUpStatus)
    }else{
      this.myPage(this.data.followUpStatus)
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
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      if(this.data.differentiate==1){
        this.followedUpPage(this.data.followUpStatus)
      }else{
        this.myPage(this.data.followUpStatus)
      }
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  tab(e){
    let index= e.currentTarget.dataset.index
    let followUpStatus= e.currentTarget.dataset.status
    this.setData({
      tabIndex:index,
      followUpStatus:followUpStatus
    })
    if(this.data.differentiate==1){
      this.followedUpPage(this.data.followUpStatus)
    }else{
      this.myPage(this.data.followUpStatus)
    }
  },
  add(){
    wx.navigateTo({
      url: '/pages/tailAfter/addThread/addThread',
    })
  },
  popUp(){
    this.setData({
      showUp:!this.data.showUp
    })
  },
  stage(){//改阶段
    this.setData({
      showUp:!this.data.showUp
    })
  },
  selPop(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      popIndex:index
    })
  },
  tag(){//打标签
    wx.navigateTo({
      url: '/pages/tailAfter/tag/tag',
    })
  },
  compile(){//批量编辑
    this.setData({
      compileShow:!this.data.compileShow
    })
  },
  cancel(){
    this.setData({
      compileShow:!this.data.compileShow
    })
  },
  round(e){//批量编辑选中
    let index=e.currentTarget.dataset.index
    this.setData({
      roundIndex:index
    })
  },
  copy(e){
    console.log(e);
    let data=e.currentTarget.dataset.copy
    wx.setClipboardData({
      data: data,
      success (res) {
        wx.getClipboardData({
          success (res) {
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
  myPage(followUpStatus){//分页查询个人客资列表
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    if(followUpStatus!=''){
      data.followUpStatus=followUpStatus
    }
		axios.get(api.myPage,data).then(res => {
			if(res.data.code==200){
		  let data=res.data.rows
		  let types =data.length == 10 ? 1 : 2;
		  let dtnow;
		  if (left.data.pageNum == 1) {
			dtnow = []
		  } else {
			dtnow = left.data.myPageList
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
  followedUpPage(followUpStatus){//分页查询客户列表
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    if(followUpStatus!=''){
      data.followUpStatus=followUpStatus
    }
		axios.get(api.followedUpPage,data).then(res => {
			if(res.data.code==200){
		  let data=res.data.rows
		  let types =data.length == 10 ? 1 : 2;
		  let dtnow;
		  if (left.data.pageNum == 1) {
			dtnow = []
		  } else {
			dtnow = left.data.myPageList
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
})