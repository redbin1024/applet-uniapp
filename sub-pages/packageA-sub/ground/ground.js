// pages/ground/ground.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    list: [
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/8b7e91d14ac1481db509e149ebd29d93.png",
      },
      {
        type: "video",
        src: "http://cdn.xiaodingdang1.com/2024/07/06/4d2067394a994c9a81bab59f065f868f.mp4",
      },
    
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/cbd21237753048f8a6baef1a8ce705a5.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/0f927a4ab1b2499cbf65d35f244d6776.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/94b179128f004a5bba7b30130d44aaf0.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/3630b7f7f5624defaf2da64b054bad71.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/e554eb790f5445f38ee85991ad234c74.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/b1e8a943c7b54515b5896e168d8bafab.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/f5ee1b4b56f74334b215b5e1dbb922a8.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/2429095062904acd9287460fcb852937.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/91a5a0beccfd45cca03131e470240915.png",
      },
      {
        type: "img",
        src: "http://cdn.xiaodingdang1.com/2024/07/31/d21b6bbac40048399e6a6c93a30629d0.png",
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
  onShareAppMessage: function (res) {
    // if (res.from === 'button') {
    //   console.log("来自页面内转发按钮");
    //   console.log(res.target);
    // } else {
    //   console.log("来自右上角转发菜单");
    // }
    return {
      title: '产品手册',
      path: 'packageA/pages/ground/ground',
      // 可以添加其他自定义内容，‌如imageUrl等
    };
  }
  
});
