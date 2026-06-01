// pages/management/dataAnalysis/dataAnalysis.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    navStatusBarHeight:'',
    pageNum:1,
    types:'',
    longestList:[],//访问时间最长
    maxList:[],//浏览次数最多
    navTitle:'',
    module:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      navTitle:options.name,
      module:options.module
    })
  this.longestList()//访问时间最长
  this.maxList()//浏览次数最多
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
  longestList(){//访问时间最长
    let left=this
    let data={
      pageSize:5,
      pageNum:left.data.pageNum,
      orderBy:'viewTime',
      module:left.data.module
    }
          axios.get(api.mList,data).then(res => {
              if(res.data.code==200){
                let data=res.data.rows
                // data.forEach(item=>{
                //   item.lastLoginTime=item.lastLoginTime.slice(5)
                // })
                    left.setData({
                      longestList:data,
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
  maxList(){//浏览次数最多
    let left=this
    let data={
      pageSize:5,
      pageNum:left.data.pageNum,
      orderBy:'viewNum',
      module:left.data.module
    }
          axios.get(api.mList,data).then(res => {
              if(res.data.code==200){
                let data=res.data.rows
                    left.setData({
                      maxList:data,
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
  autoFitMore(e){//最近访问更多
    let title=e.currentTarget.dataset.title
    let type=e.currentTarget.dataset.type
   wx.navigateTo({
     url: '/pages/management/autoFitMore/autoFitMore?title='+title+'&type='+type+'&module='+this.data.module,
   })
  },
  analysisDetails(){
    wx.navigateTo({
      url: '/pages/management/analysisDetails/analysisDetails',
    })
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
  nexts(){
    wx.navigateBack({
      delta: 1
    });
  }
})
