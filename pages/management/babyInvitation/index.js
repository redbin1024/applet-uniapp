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
    selected:3,//默认选中首页
    color: "#777777",
    selectedColor: "#3F6FFF",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/management/index/index",
        iconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%289%29.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%286%29.png",
        text: "首页"
      },
      {
        pagePath: "/pages/management/backlog/backlog",
        iconPath: "http://cdn.xiaodingdang1.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x%20%281%29.png ",
        selectedIconPath: "http://cdn.xiaodingdang1.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x.png",
        text: "投诉管理"
      },
      {
        pagePath: "/pages/management/dynamic/dynamic",
        iconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%2810%29.png ",
        selectedIconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%287%29.png",
        text: "动态"
      },
      {
        pagePath: "/pages/management/newDataAnalysis/newDataAnalysis",
        iconPath: "http://cdn.xiaodingdang1.com/2024/05/17/46f41ef093484c1e9547d6cf618ade59png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/05/17/742bf57a4d70465b8a31d565f8ca180bpng",
        text: "数据分析"
      },
      {
        pagePath: "/pages/management/my/my",
        iconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%2811%29.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%288%29.png ",
        text: "我的"
      },

    ],
    companyName:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  this.getuserStatsList()
  this.setData({
    companyName:wx.getStorageSync('companyName')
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
      this.getuserStatsList()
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
  next(){
    wx.navigateBack({
      delta: 1
    })
  },
  nexts(e){
    let userId= e.currentTarget.dataset.userid
    let item= e.currentTarget.dataset.item
    // wx.navigateTo({
    //   url: '/pages/management/dataAnalysisDetails/dataAnalysisDetails?userId='+userId,
    // })
    wx.navigateTo({
      url: '/sub-pages/analysis-sub/newDataAnalysis/newDataAnalysis?userId='+userId+'&item='+JSON.stringify(item),
    })
  },
  getuserStatsList(){//查询微信访问用户列表
    let left=this
    left.setData({
      toLoad:true
    })
    let data={
      pageSize:10,
      pageNum:left.data.pageNum
    }
          axios.get(api.lastList,data).then(res => {
              if(res.data.code==200){
                let dataList=res.data.rows
                let types =dataList.length == 10 ? 1 : 2;
                let dtnow;
                if (left.data.pageNum == 1) {
                dtnow = []
                } else {
                dtnow = left.data.userStatsList
                }
                dataList.forEach(item=>{
                  item.lastLoginTime=item.lastLoginTime&&item.lastLoginTime!=null?item.lastLoginTime.slice(5):''
                })
                    left.setData({
                      userStatsList:dtnow.concat(dataList),
                types:types,
                toLoad:false
                    })
                    console.log(left.data.userStatsList);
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
  autoFitMore(){//最近访问更多
    let title='最近访问'
   wx.navigateTo({
     url: '/pages/management/autoFitMore/autoFitMore?title='+title+'&type=1',
   })
  },
  analysisDetails(e){
    let name=e.currentTarget.dataset.name
    let modules=e.currentTarget.dataset.module
    wx.navigateTo({
      url: '/pages/management/analysisDetails/analysisDetails?name='+name+'&module='+modules,
    })
  },
  phoneCall(e){
    let tel=e.currentTarget.dataset.tel 
    console.log(tel);
    wx.makePhoneCall({
      phoneNumber:tel,
      success: function () {
      console.log("成功拨打电话")
      },
      })
  },
})
