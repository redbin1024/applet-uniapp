// pages/tailAfter/leadClient/leadClient.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    roundIndex:-1,
    compileShow:false,
    popIndex:'',
    showUp:false,
    tabIndex:0,
    listTab:[
      {
        name:'全部'
      },
      {
        name:'待跟进'
      },
      {
        name:'已跟进'
      },
      {
        name:'已跟进'
      },
      {
        name:'已跟进'
      },
      {
        name:'已跟进'
      }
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
  tab(e){
    let index= e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  add(){
    wx.navigateTo({
      url: '/pages/tailAfter/addThread/addThread',
    })
  },
  popUp(){
    this.setData({
      showUp:!this.data.showUp
    })
  },
  stage(){//改阶段
    this.setData({
      showUp:!this.data.showUp
    })
  },
  selPop(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      popIndex:index
    })
  },
  tag(){//打标签
    wx.navigateTo({
      url: '/pages/tailAfter/tag/tag',
    })
  },
  compile(){//批量编辑
    this.setData({
      compileShow:!this.data.compileShow
    })
  },
  cancel(){
    this.setData({
      compileShow:!this.data.compileShow
    })
  },
  round(e){//批量编辑选中
    let index=e.currentTarget.dataset.index
    this.setData({
      roundIndex:index
    })
  },
  copy(e){
    console.log(e);
    let data=e.currentTarget.dataset.copy
    wx.setClipboardData({
      data: data,
      success (res) {
        wx.getClipboardData({
          success (res) {
            if(res.errMsg=='getClipboardData:ok'){
              wx.showToast({
                title: '复制成功',
               icon:"none",
               mask:"true"//是否设置点击蒙版，防止点击穿透
             })
            }
          }
        })
      }
    })
  }
})