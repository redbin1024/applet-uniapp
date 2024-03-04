// pages/evaluate/evaluate.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    flag:[0, 0, 0],
    stardata: [1, 2, 3, 4, 5],
    tabList:[
      {
        name:'安全保障',
        check:true
      },
      {
        name:'专业团队',
        check:false
      },
      {
        name:'个性化',
        check:false
      },
      {
        name:'温馨环境',
        check:false
      },
      {
        name:'高效恢复',
        check:false
      },
    ]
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
  // 五星评价事件
 
  changeColor: function (e) {
    var index = e.currentTarget.dataset.index;
    var num = e.currentTarget.dataset.no;
    var a = 'flag[' + index + ']';
    var b = 'startext[' + index + ']';
    var that = this;
    if(num == 1) {
        that.setData({
            [a]: 1,
            [b]: '非常不满意'
        });
    } else if (num == 2){
        that.setData({
            [a]: 2,
            [b]: '不满意'
        });
    } else if (num == 3) {
        that.setData({
            [a]: 3,
            [b]: '一般'
        });
    } else if (num == 4) {
        that.setData({

            [a]: 4,
            [b]: '满意'
        });
    } else if (num == 5) {
        that.setData({
            [a]: 5,
            [b]: '非常满意'
        });
   }
},
tab(e){
  var index = e.currentTarget.dataset.index;
  this.setData({
    [`tabList[${index}].check`]: !this.data.tabList[index].check
  })
},
add(){
  wx.navigateTo({
    url: '/pages/evaluates/evaluates',
  })
}
})