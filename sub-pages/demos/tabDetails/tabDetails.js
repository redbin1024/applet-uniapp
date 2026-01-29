// sub-pages/demos/IntentionRatio/IntentionRatio.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    signinShow:false,
    toLoad:false,
    intentionalityList:[],
    tabIndex:0,
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    tagGroup:[],
    customerTagId:'',
    tagGroupShow:true,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList(options.customerTagId)
    let tagGroup=JSON.parse(options.tagGroup)
    this.setData({
      tagGroup:tagGroup,
      customerTagId:options.customerTagId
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
    let customerTagId=e.currentTarget.dataset.id
    this.setData({
      customerTagId:customerTagId
    })
    this.getList(customerTagId)
  },
  getList(id){
    // wx.showLoading({
    //   title: '加载中',
    //   })
    let left=this
    left.setData({
      toLoad:true
    })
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
    axios.get(api.allPage,data).then(res => {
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
        types:types,
        toLoad:false
            })
            // wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  popUpShow(e){//查看客户备注
    const customerId = e.currentTarget.dataset.customerid
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/clientDetails/clientDetails?customerId='+customerId,
    })
  },
  solution(){
    //解决方案
    this.setData({
      signinShow:!this.data.signinShow
    })
  },
  systemScheme(e) {
    //系统方案
    let type = e.currentTarget.dataset.type;
    if (type == 1) {
      let listData = this.data.labelList[this.data.listIndex].solution;
      wx.navigateTo({
        url:
          "/pages/newTailAfter/systemScheme/systemScheme?listData=" +
          JSON.stringify(listData),
      });
    }
    if (type == 2) {
      let listData = this.data.labelList[this.data.listIndex].expertList;
      console.log(listData, "list2");
      if (listData.length >= 1) {
        wx.navigateTo({
          url:
            "/pages/newTailAfter/expertConsultation/expertConsultation?listData=" +
            JSON.stringify(listData),
        });
      } else {
        wx.showToast({
          title: `暂无数据`,
          icon: "none",
          duration: 2000,
        });
      }
    }
    if (type == 3) {
      let listData = this.data.labelList[this.data.listIndex].professionalList;
      console.log(listData, "list3");
      if (listData.length >= 1) {
        wx.navigateTo({
          url:
            "/pages/newTailAfter/professionalSpeech/professionalSpeech?listData=" +
            JSON.stringify(listData),
        });
      } else {
        wx.showToast({
          title: `暂无数据`,
          icon: "none",
          duration: 2000,
        });
      }
    }
  },
  unfold1(){
    this.setData({
      tagGroupShow:!this.data.tagGroupShow
    })
  },
  unfold(){
    this.setData({
      tagGroupShow:!this.data.tagGroupShow
    })
  },
})