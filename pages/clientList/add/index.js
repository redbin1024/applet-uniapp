// pages/clientList/add/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tagGroupShow:true,
    tagList:[1,2,3,4,5,6,7],
    tagIndex:-1,
    date1:'',
    date:'',
    sourceList:[{
      name:'美团',
    }],
    source:'',
    isArrivedList:[
      {
        name:'是',
        check:'true'
      },
      {
        name:'否',
        check:'false'
      },
    ],
    index1:'',
    isArrivedAtStoreName:'',
    intentionalityList:[
      {
        name:'高意向'
      },
      {
        name:'中意向'
      },
      {
        name:'低意向'
      }
    ],
    index2:'',
    intentionality:'',
    NumberList:[
      {
        name:'一次到店'
      },
      {
        name:'二次到店'
      },
      {
        name:'三次到店'
      },
      {
        name:'四次到店'
      },
      {
        name:'五次到店'
      },
    ],
    index3:'',
    arrivedAtStoreNumber:''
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
  bindDateChange: function(e) {//预产期
    this.setData({
      date: e.detail.value
    })
  },
  bindPickerChange(e){
    //线索来源
    let value=e.detail.value
    this.setData({
      index:value,
      source:this.data.sourceList[value].name
    })
  },
  bindPickerChange1(e){
    //是否有效
    let value=e.detail.value
    this.setData({
      index1:value,
      isArrivedAtStoreName:this.data.isArrivedList[value].name
    })
  },
  bindPickerChange2(e){
     //意向度
     let value=e.detail.value
     this.setData({
       index2:value,
       intentionality:this.data.isArrivedList[value].name
     })
  },
  bindPickerChange3(e){
    //到点情况
    let value=e.detail.value
    this.setData({
      index3:value,
      arrivedAtStoreNumber:this.data.NumberList[value].name
    })
 },
 bindDateChange1: function(e) {//宝妈生日
  this.setData({
    date1: e.detail.value
  })
},
tag(e){
  //标签选择
  let index=e.currentTarget.dataset.index
  this.setData({
    tagIndex:index
  })
},
unfold(){
  this.setData({
    tagGroupShow:!this.data.tagGroupShow
  })
},
})