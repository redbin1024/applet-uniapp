// pages/management/dataAnalysis/dataAnalysis.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    toLoad:false,
    bgColor:'',
    navStatusBarHeight:'',
    pageNum:1,
    types:'',
    userStatsList:[],
    ifType:'',
    title:'',
    module:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let title=options.title
    let type=options.type
    let modules=options.module
    this.setData({
      title:title,
      ifType:type,
      module:modules
    })
      this.userStatsList()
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
// 获取手机系统信息
wx.getSystemInfo({
  success: res => {
    // 手机系统状态栏高度
    wx.setStorageSync('statusBarHeight', res.statusBarHeight)
    const platform = res.platform
    const menu =  wx.getMenuButtonBoundingClientRect()
    //menu为胶囊，判断是否能读到胶囊位置，读不到则用具体一般数值表示
    if (menu) {
      this.setData({
        menu:menu,
        navBarHeight:menu.height+(menu.top-res.statusBarHeight) *2,
        navStatusBarHeight:res.statusBarHeight+ menu.height+(menu.top-res.statusBarHeight) *2 
      })
      // wx.setStorageSync('menu', menu)
      // // 导航栏高度
      // wx.setStorageSync('navBarHeight', menu.height+(menu.top-res.statusBarHeight) *2 )
      // // 状态栏加导航栏
      // wx.setStorageSync('navStatusBarHeight', res.statusBarHeight+ menu.height+(menu.top-res.statusBarHeight) *2 )
    }else{
      this.setData({
        menu:null,
        navBarHeight:platform === 'android' ? 48 : 44,
        navStatusBarHeight:res.statusBarHeight+ (platform === 'android' ? 48 : 44)
      })
      // wx.setStorageSync('menu', null)
      // // 导航栏高度
      // wx.setStorageSync('navBarHeight', platform === 'android' ? 48 : 44)
      //  // 状态栏加导航栏
      //  wx.setStorageSync('navStatusBarHeight', res.statusBarHeight+ (platform === 'android' ? 48 : 44) )
    }
    console.log(this.data.menu);
    console.log(this.data.navBarHeight);
    console.log(this.data.navStatusBarHeight);

  }, fail(err) {
    console.log(err);
  }
})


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
      this.userStatsList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  nav(e) {
    const data = e.currentTarget.dataset
    const url = data.path
    if (url){
      wx.redirectTo({
        url:url,
      })
    }
  },
  next(e){
    let userId= e.currentTarget.dataset.userid
    let item= e.currentTarget.dataset.item
    // wx.navigateTo({
    //   url: '/pages/management/dataAnalysisDetails/dataAnalysisDetails?userId='+userId,
    // })
    wx.navigateTo({
      url: '/sub-pages/analysis-sub/newDataAnalysis/newDataAnalysis?userId='+userId+'&item='+JSON.stringify(item),
    })
  },
  nexts(){
// 返回上一页的函数
  wx.navigateBack({
    delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
  });
  },
  userStatsList(){//查询微信访问用户列表
    let left=this
    left.setData({
      toLoad:true
    })
    let data={
      pageSize:10,
      pageNum:left.data.pageNum
    }
    if(left.data.ifType!=1){
      data.orderBy=left.data.ifType==2?'viewTime':'viewNum'
      data.module=left.data.module
    }
          axios.get(left.data.ifType==1?api.lastList:api.mList,data).then(res => {
              if(res.data.code==200){
                let data=res.data.rows
                let types =data.length == 10 ? 1 : 2;
                let dtnow;
                if (left.data.pageNum == 1) {
                dtnow = []
                } else {
                dtnow = left.data.userStatsList
                }
                    left.setData({
                      userStatsList:dtnow.concat(data),
                types:types,
                toLoad:false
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#fff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  phoneCall(e){
    let tel=e.currentTarget.dataset.tel 
    wx.makePhoneCall({
      phoneNumber:tel,
      success: function () {
      console.log("成功拨打电话")
      },
      })
  },
})
