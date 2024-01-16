// pages/starmie/Starmie.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    is_zk:false,
    num:4,
    one_1:'',
    two_1:'',
    levelIndex:0,
    list:[
      {
        name:'专业',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },

      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
      {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      }, {
        name:'环境很好',
        title:"98人提到",
        img:'http://47.106.72.143:9000/tools/files/1746775448416710658/download'
      },
    ],
    currentIndex:0,
    tabList: [
      {
       name:'全部'
      },
      {
       name:'视频/图片(142)'
      },
     
    ],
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
      one_1:this.data.num,
      two_1:5-this.data.num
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
  titleClick(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      currentIndex:index
    })
  },
  level(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      levelIndex:index
    })
  },
  evaluateDetails(){//评价详情
    wx.navigateTo({
      url: '/pages/evaluateDetails/evaluateDetails',
    })
  },
  look:function(){
    var that = this 
    that.setData({
      is_zk: !that.data.is_zk
    })
  },
})