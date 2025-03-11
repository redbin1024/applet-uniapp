// pages/clientFollowup/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    date:'',
    tabIndexs:0,
    tabList:['全部','今日','本月'],
    tabs: ['全部(10)', '销售A(11)', '销售B(11)', '销售C(11)'],
    itemWidth: 0,
    windowWidth: 0,
    tabIndex: 0,
    sliderLeft: 0,
    sliderOffset: 0,
    sliderOffsets: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 计算
    wx.getSystemInfo({
      success: function(res) {
        // 每个item应占的宽度向上取整，限tab栏不会滑动的情况。
        let windowWidth = res.windowWidth;
        let itemWidth = Math.ceil(windowWidth / that.data.tabs.length);
        // 初始化每个项目的偏移量，存入数组
        let tempArr = [];
        for (let i in that.data.tabs) {
          tempArr.push(itemWidth * i);
        }

        // 32是两个字体（16px）的宽度。tab中字数不同的话需要调整...
        that.setData({
          sliderLeft: (res.windowWidth / that.data.tabs.length - 32) / 2,
          sliderOffsets: tempArr,
          sliderOffset: 0,
          itemWidth: itemWidth,
          windowWidth: windowWidth
        });
      }
    });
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
   // 处理点击tab
   onTabClick(e) {
    let id = e.currentTarget.id;
    // 取新的偏移，完成transition和transform的参数
    let newOffset = this.data.sliderOffsets[id];
    this.setData({
      tabIndex: id,
      sliderOffset: newOffset
    })
  },

  // 处理swiper改变
  swiperChange(e) {
    this.setData({
      sliderOffset: this.data.sliderOffsets[e.detail.current],
      tabIndex: e.detail.current,
    })
  },

  //  处理手动滑动swiper-item.可以进一步对滚动条进行动画优化，但并不推荐。需要的话将注释放开即可
  swiperTran(e){
    console.log("滑动tab中...")
  },

  // 滑动动画完毕后执行的方法(不管滑动是否完成切换)
  animationfinish(e){
    console.log("动画执行完毕触发animationfinish")
  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndexs:index
    })
  },
  bindDateChange(e){
    let value=e.detail.value
    this.setData({
      date:value
    })
  }
})