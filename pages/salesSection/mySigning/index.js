

// pages/salesSection/mySigning/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    visibility:false,
    activeTab:0,
    footerList:[{
      title:'打电话',
      src:'http://cdn.xiaodingdang1.com/2024/09/05/42583e54553741759cc4af5b4874c2f5.png',
      id:1,
    },{
title:'修改提醒',
src:'http://cdn.xiaodingdang1.com/2024/09/05/a3382fec973c4b319d5f259f36da970f.png',
id:2},

{
  title:'查看',
  src:'http://cdn.xiaodingdang1.com/2024/09/05/2c97eb0be3054288925c14f05ffd6bd5.png',
  id:3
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
  onTabChange(e){
    let id = e.currentTarget.dataset.id;
    this.setData({
      activeTab:id
    })
  },
  onSubmit(e){
    let id = e.currentTarget.dataset.id;
    console.log(id);
    this.setData({
      visibility:true
    })
  },
  onPopCancel(){
    this.setData({
      visibility:false
    })
  },
  onPopSubmit(){
    this.onPopCancel()
  },
  onFooterBtn(e){
    let id = e.currentTarget.dataset.id;
    switch(id){
      case 2:
        wx.navigateTo({
          url: '/pages/salesSection/viewDetail/index',
        })
    }
   
  },
  onitemDetail(e){
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/salesSection/signing/index?id='${id}&person=false`,
    })
  }
})