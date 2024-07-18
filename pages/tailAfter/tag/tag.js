// pages/tailAfter/tag/tag.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
     tagList:[
       {
         name:'全选',
         check:false
       },
       {
        name:'高意向',
        check:false
      },
      {
        name:'中意向',
        check:false
      },
      {
        name:'低意向',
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
  selTag(e){
    let index=e.currentTarget.dataset.index
      let tagList= this.data.tagList
    if(index==0){
      tagList.forEach(item=>{
        item.check=!item.check
      })
      this.setData({
        tagList:tagList
      })
    }else{
      this.setData({
        [`tagList[${index}].check`]:!this.data.tagList[index].check,
      })
    }
  }
})