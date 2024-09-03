// pages/babyInvitation/babyInvitation.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    list: [
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/586a27925ffa4a43a20ec1bc6b6dbc9e.png",
        title: "爱丽丝",
        tips: "听说疯帽喜欢爱丽丝",
        src:'https://qingtie.xiaodingdang1.com/%E7%88%B1%E4%B8%BD%E4%B8%9D/alice.html',
        id: 1,
      },
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/08a31dea5fd24b38a8e0f2df0d3bb59c.png",
        title: "传统",
        tips: "陪着你一起飞到梦想的地方",
        src:'https://qingtie.xiaodingdang1.com/传统/tradition.html',
        id: 2,
      },
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/6e1ba12468694c0ca6bbef3372d1bab6.png",
        title: "法式",
        tips: "听是小猫咪在跳舞欸",
        src:'https://qingtie.xiaodingdang1.com/法式/french.html',
        id: 3,
      },
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/528a30be99b44cc5b47f58a33984b4a2.png",
        title: "丘比特",
        tips: "提起裙摆，踮起脚尖转圈圈", 
        src:'https://qingtie.xiaodingdang1.com/丘比特/cupid.html',
        id: 4,
      },
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/7627927847c04980a526e9b1f4b23f3d.png",
        title: "秋天",
        tips: "风是从哪儿来手上的狗尾巴草摇的更剧烈", 
        src:'https://qingtie.xiaodingdang1.com/秋天/autumn.html',
        id: 5,
      },
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/729beb75bfb94daeb1833de299cae82a.png",
        title: "星球",
        tips: "我想环游整片星空", 
        src:'https://qingtie.xiaodingdang1.com/星球/star.html',
        id: 6,
      },
      {
        image: "http://cdn.xiaodingdang1.com/2024/08/28/ed1eb09aa82643b0b8eaebac5cbb9e9e.png",
        title: "长颈鹿",
        tips: "好像吃了很多彩色蘑菇", 
        src:'https://qingtie.xiaodingdang1.com/长颈鹿/giraffe.html',
        id: 7,
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onJump(e){
    let src = e.currentTarget.dataset.src
    // 跳转详情页
    wx.navigateTo({
			url: '/pages/invitationMake/Alice/Alice?src=' + src,
		})
  }
});
