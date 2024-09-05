// pages/salesSection/followUp/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    intentionList: ['高意向', "中意向", "低意向"],
    intentionActive: 0,
    labelList: ['价格不透明', '价格不透明', '价格不透明', '价格不透明', '价格不透明', '价格不透明', '价格不透明', '价格不透明', '价格不透明', '价格不透明'],
    listIndex: 0,
    isExpant: true,
    //步骤条数据
    stepList: [
      {
        title: "主题",
        text:'这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录'
      },
      {
        title: "主题",
        text:'这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录'
      },
      {
        title: "主题",
        text:'这是一条跟进记条跟进记录这是一条跟'
      }
    ],
    signinShow:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // let  = options.id
    // console.log(options);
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
  onClickEx(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      isExpant: !id
    })
  },
  formSubmit(e) {
    console.log('form发生了submit事件，携带数据为：', e.detail.value)
    this.setData({
      signinShow:!this.data.signinShow
    })
  },
  systemScheme(e){//系统方案
    console.log(e);
    let type=e.currentTarget.dataset.type
    if(type==1){
     let listData=this.data.tagList1[this.data.tagIndex].solution
      wx.navigateTo({
        url: '/pages/newTailAfter/systemScheme/systemScheme?listData='+JSON.stringify(listData) ,
      })
    }
    if(type==2){
      let listData=this.data.tagList1[this.data.tagIndex].expertList
      wx.navigateTo({
        url: '/pages/newTailAfter/expertConsultation/expertConsultation?listData='+JSON.stringify(listData),
      })
    }
    if(type==3){
     let listData=this.data.tagList1[this.data.tagIndex].professionalList
      wx.navigateTo({
        url: '/pages/newTailAfter/professionalSpeech/professionalSpeech?listData='+JSON.stringify(listData),
      })
    }
  
  },
})