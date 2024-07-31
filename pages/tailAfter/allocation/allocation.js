// pages/tailAfter/allocation/allocation.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    addShow:true,
    customerId:'',
    pageNum:1,
    types:'',
    userPageList:[],
    followerId:'',
    circleIndex:-1,
    customerIds:[],
    tagbatch:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if(options.tagbatch==1){
      this.setData({
        customerId:options.customerId,
        tagbatch:options.tagbatch
      })
    }else{
      this.setData({
        customerIds:JSON.parse(options.customerIds),
        tagbatch:options.tagbatch
      })
    }

this.userPage()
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
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      this.userPage()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  userPage(){//分页查询销售员列表
    let left=this
    let data={
      pageSize:10,
      pageNum:left.data.pageNum
    }
          axios.get(api.userPage,data).then(res => {
              if(res.data.code==200){
                let data=res.data.rows
                let types =data.length == 10 ? 1 : 2;
                let dtnow;
                if (left.data.pageNum == 1) {
                dtnow = []
                } else {
                dtnow = left.data.userPageList
                }
                    left.setData({
                      userPageList:dtnow.concat(data),
                      types:types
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
  circle(e){
  let index=e.currentTarget.dataset.index
  let userId=e.currentTarget.dataset.userid
  this.setData({
    [`userPageList[${index}].check`]:!this.data.userPageList[index].check,
    followerId:userId,
    circleIndex:index
  })
  },
  cofig(){
    let left=this
    if(this.data.circleIndex==-1){
      wx.showToast({
        title:  "请选择需要分配的人",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let tagbatch=this.data.tagbatch
    let data={
      followerId:this.data.followerId
    }
    if(tagbatch==1){
        data.customerId=this.data.customerId
    }
    if(tagbatch==2){
      data.customerIds=this.data.customerIds
  }
  left.setData({
    addShow:false
  })
  let url=tagbatch==1?api.assignLead:api.batchAssignLead
    axios.post(url,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  "分配成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1
          })
        },2000)
      }else{
        left.setData({
          addShow:true
        })
        wx.showToast({
          title:  res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
  }
})