// sub-pages/demos/IntentionRatio/IntentionRatio.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    intentionalityList:[
      {
        name:'高意向',
      },
      {
        name:'中意向',
      },
      {
        name:'低意向',
      },
      {
        name:'高意向',
      },
      {
        name:'中意向',
      },
      {
        name:'低意向',
      },
      {
        name:'高意向',
      },
      {
        name:'中意向',
      },
      {
        name:'低意向',
      }
    ],
    tabIndex:0,
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    tagGroup:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList(options.tagGroup)
    let tagGroup=JSON.parse(options.tagGroup)
    tagGroup.forEach(item=>{
      item.check=false
      if(item.tagGroup==options.tagGroup){
        item.check=true
      }
    })
    this.setData({
      tagGroup:tagGroup
    })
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
      this.getList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  getList(id){
    wx.showLoading({
      title: '加载中',
      })
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
      customerTagId:id
    }
//     if(left.data.timeCycle){
// data.timeCycle=left.data.timeCycle
//     }
    // if(left.data.userId){
    //  data.userId=left.data.userId
    //  }
    //  if(left.data.intentLeve!='全部'){
    //   data.intentLeve=left.data.intentLeve

    //  }
    axios.get(api.contractPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
         data.forEach(item => {
           item.check=false
         });
            left.setData({
              myPageList:dtnow.concat(data),
        types:types
            })
            wx.hideLoading()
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