// pages/clientEnd/myRating/myRating.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    listData:[],
    evaluateIndex:-1,
    evaluateTitleIndex:-1,
      list:[
        {
          img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/happy%403x%20%282%29.png',
          img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/happy%403x%20%281%29.png',
          title:'满意'
        },
        {
          img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Group%2048098032%403x%20%281%29.png',
          img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Group%2048098032%403x.png',
          title:'一般'
        },
        {
          img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Sad%403x%20%282%29.png',
          img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Sad%403x%20%281%29.png',
          title:'不满意'
        },
      ],
      listTitle:[
        {
          name:'细心',
          check:false
        },
        {
          name:'有责任感',
          check:false
        },
        {
          name:'做事靠谱',
          check:false
        },
        {
          name:'可信赖',
          check:false
        },
        {
          name:'耐心细致',
          check:false
        },
        {
          name:'热情友好',
          check:false
        },
        {
          name:'专业护理',
          check:false
        },
        {
          name:'情感支持',
          check:false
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
this.roomFeedbackHistory()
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
  evaluate(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      evaluateIndex:index
    })
  },
  evaluateTitle(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      [`listTitle[${index}].check`]: !this.data.listTitle[index].check
    })
  },
  roomFeedbackHistory(){
    let left=this
    axios.get(api.roomFeedbackHistory).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        let data=res.data.data.rows
        data.forEach(item=>{
          item.indexTab=item.satisfaction==2?0:item.satisfaction==3?1:item.satisfaction==3?2:''
        })
        left.setData({
          listData:data
        })
      }else{
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
   }
})