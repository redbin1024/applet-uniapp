// pages/roomDetails/roomDetails.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
 // banner 轮播图 
 banner_list: [
  { type: 1, video: "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/04/24/e8c8ae4071884810b8ac0ef33fcfe86fmp4", img: "../../images/icon/Video_fill@2x.png" },
  { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" },
  { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" },
  { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" },
  { type: 0, url: "../../images/icon/Rectangle 34624276@2x.png" }
],
indicatorDots: true,
autoplay: false, // 自动播放
interval: 5000, //轮播时间
duration: 300, // 滑动速度越大越慢
circular: true, //是否循环
beforeColor: "lightgray", //指示点颜色
afterColor: "red", //当前选中的指示点颜色
// 轮播数据 + 效果 E
controls: false,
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

//预览图片
previewImage: function(e) {
  console.log(e.target.dataset.src)
  var current = e.target.dataset.src;

  wx.previewImage({
    current: current, // 当前显示图片的http链接  
    urls: this.data.banner_list
    // urls: this.data.imgUrls // 需要预览的图片http链接列表  
  })
},
// 播放
videoPlay: function() {
  console.log("开始播放")
  var videoplay = wx.createVideoContext("video");
  videoplay.play()
  this.setData({
    controls: true,
  })
},
next(){
  wx.navigateBack({
    delta: 1
  });
},
})