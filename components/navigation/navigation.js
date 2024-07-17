// components/navigation/navigation.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    navStatusBarHeight:'',
    bgColor:'',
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
  onPageScroll:function(e) {
    console.log('111111111');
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
})