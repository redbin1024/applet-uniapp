const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    babyInfoList:'',
    detailsList:'',
    fieldList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  this.babyCareDetail(options.id)
  this.babyInfoDetail(options.babyId)
  this.getField()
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
  babyCareDetail(id){
    let left=this
    let data={
      id:id
    }
    axios.get(api.babyCareDetail,data).then(res => {
        if(res.data.code==200){
          let data=res.data.data
          left.setData({
            detailsList:data
          })
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
  },
  babyInfoDetail(babyId){//获取宝宝信息
    let left=this
    let data={
      babyId:babyId
    }
          axios.get(api.babyInfoDetail,data).then(res => {
              if(res.data.code==200){
                let data=res.data.data
                    left.setData({
                      babyInfoList:data
                    })
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
          })
  },
  getField(){//通过表明获取所有列
    let left=this
    let data={
      tableName:'biz_baby_care'
    }
          axios.get(api.getField,data).then(res => {
              if(res.data.code==200){
                let data=res.data.data
                    left.setData({
                      fieldList:data,
                    })
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
          })
  },
})