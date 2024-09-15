
const api = require("../../../config/api.js");

const App = getApp();
// pages/invitationMake/share/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    share: {
      title: '',
      value: '',
      src: "http://cdn.xiaodingdang1.com/2024/09/15/09ffea5af9bd417ba0f81771feed14d0.png"
    },

    capsuleTop: '',
    capsuleHeight: '',
    navbarHeight: "",
    list: [{
      title: '微信好友',
      src: 'http://cdn.xiaodingdang1.com/2024/09/15/259257bc9c3c49f1a8c568f85c83c782.png'
    },
    {
      title: '朋友圈',
      src: 'http://cdn.xiaodingdang1.com/2024/09/15/68651e8904f54175af89126cbf71610e.png'
    }]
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
      capsuleTop: App.globalData.capsule.top,
      capsuleHeight: App.globalData.capsule.height,
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight,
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
  onInput(e) {
    this.setData({
      'share.title': e.detail.value
    })
  },
  bindText(e) {
    this.setData({
      'share.value': e.detail.value
    })
  },
  onClick(e) {
    let id = e.currentTarget.dataset.index;
  },
  // 上传图片
  chooseImg: function (e) {
    var that = this;
    wx.chooseImage({
      // count: 1, // 默认9
      sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: function (res) {
        var tempFilePaths = res.tempFilePaths;
        let picNum = tempFilePaths.length
        wx.showLoading({
          title: '图片上传中',
        })
        wx.uploadFile({
          filePath: tempFilePaths[0],
          name: 'file',
          url: api.uploadOSS,
          formData: {

          },
          header: {
            "Content-Type": "multipart/form-data",
            "Authorization": "Bearer " + wx.getStorageSync('token'),
            "Accept-Encoding": 'gzip',
            'Clientid': '428a8310cd442757ae699df5d894f051',
          },
          success: function (rests) {
            let data = JSON.parse(rests.data)
            if (data.code == 200) {
              wx.hideLoading()
              that.setData({
                'share.src': data.data.url
              })
            } else {
              wx.showToast({
                title: data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }

          }
        })
      }
    });
  },
})