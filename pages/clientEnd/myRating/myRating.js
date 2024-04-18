// pages/clientEnd/myRating/myRating.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    addListData:[],
    listData:[],
    evaluateIndex:-1,
    evaluateTitleIndex:-1,
      list:[
        {
          img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/happy%403x%20%282%29.png',
          img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/happy%403x%20%281%29.png',
          title:'满意',
          check:false
        },
        {
          img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Group%2048098032%403x%20%281%29.png',
          img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Group%2048098032%403x.png',
          title:'一般',
          check:false
        },
        {
          img:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Sad%403x%20%282%29.png',
          img1:'https://aiermuying.oss-cn-shenzhen.aliyuncs.com/Sad%403x%20%281%29.png',
          title:'不满意',
          check:false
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
   this.getList()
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
    let addListData=this.data.addListData
    let index=e.currentTarget.dataset.index
    let indexs=e.currentTarget.dataset.indexs
    let listData=this.data.listData 
    if(index==0){
      this.setData({
        [`listData[${indexs}].list[${1}].check`]:false,
        [`listData[${indexs}].list[${2}].check`]:false
      })
    }
    if(index==1){
      this.setData({
        [`listData[${indexs}].list[${0}].check`]:false,
        [`listData[${indexs}].list[${2}].check`]:false
      })
    }
    if(index==2){
      this.setData({
        [`listData[${indexs}].list[${1}].check`]:false,
        [`listData[${indexs}].list[${0}].check`]:false
      })
    }
    console.log(listData[indexs].list[0].check);
    this.setData({
      [`listData[${indexs}].list[${index}].check`]:!listData[indexs].list[index].check,
    })
    this.setData({
      [`addListData[${indexs}].satisfaction`]:listData[indexs].list[0].check?2:listData[indexs].list[1].check?3:listData[indexs].list[2].check?4:''
    })
  },
  evaluateTitle(e){
    let addListData=this.data.addListData
    let listData=this.data.listData
    let index=e.currentTarget.dataset.index
    let name=e.currentTarget.dataset.name
    let i=e.currentTarget.dataset.i
    this.setData({
      [`listData[${index}].listTitle[${i}].check`]: !listData[index].listTitle[i].check,
    })
    for (let i = 0; i < addListData.length; i++) {
      for (let j = 0; j < addListData[i].tags.length; j++) {
        if (addListData[i].tags[j]==name) {
          addListData[i].tags.splice(j, 1)
        return
        }
      }
    }
    addListData[index].tags.push(name)
  },
  getList(){//列表
    let left=this
    let addListData=left.data.addListData
   axios.get(api.staffList).then(res => {
     if(res.data.code==200){
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
       let data=res.data.data
       data.forEach(item=>{
          item.list=left.data.list
          item.listTitle=left.data.listTitle
          item.content=''
          addListData.push({
            "staffId": item.staffId,
            "content": "",
            "satisfaction": "",
            "tags": []
          })
       })
       console.log(data);
       left.setData({
         listData:data,
         addListData:addListData
       })
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 searchInput(e){
   let addListData=this.data.addListData
  let index=e.currentTarget.dataset.index
  let value=e.detail.value
   this.setData({
     [`addListData[${index}].content`]:value
   })
 },
 add(){
  let addListData=this.data.addListData
  axios.put(api.roomFeedbackSave,addListData).then(res => {
    if(res.data.code==200){
      wx.showToast({
        title: '评价成功',
        icon: 'none',
        duration: 2000//持续的时间
      })
      setTimeout(()=>{
        wx.navigateBack({
          delta: 1
        })
      },2000)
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