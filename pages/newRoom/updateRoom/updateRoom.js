// pages/newLogin/addEmployee/addEmployee.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    charIndex:-1,
    charList:[],
    from:{
      levelId:'',
      roomNumber:'',
      suiteId:'',
      roomId:''
    },
    floorNumber:'',
    label:'',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getlistLevel()//获取楼层列表
    this.getsuiteOptions()////获取房型列表
    this.getroomInfo(options.roomId)
    this.setData({
      'from.roomId':options.roomId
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

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  bindPickerChange(e) {//楼层
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      'from.levelId':this.data.chargeList[value].levelId,
      floorNumber:this.data.chargeList[value].floorNumber,
  })
  },
  bindPickerChanges(e) {//房型
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.suiteId':this.data.charList[value].value,
      label:this.data.charList[value].label,
  })
  },
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  add(){//新增
    let from=this.data.from
    if(from.levelId==''){
     wx.showToast({
       title: '请选择楼层',
       icon: 'none',
       duration: 2000//持续的时间
     })
     return
    }
    if(from.roomNumber==''){
     wx.showToast({
       title: '请填写房间号',
       icon: 'none',
       duration: 2000//持续的时间
     })
     return
    }
    if(from.suiteId==''){
     wx.showToast({
       title: '请选择房型',
       icon: 'none',
       duration: 2000//持续的时间
     })
     return
    }
    
    this.getadd()
  },
  getadd(){//修改房间
    let left=this
    axios.put(api.addRoom,this.data.from).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '修改成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
          });
        },2000)
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getlistLevel(){//获取楼层列表
    let left=this
    axios.get(api.listLevel).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              chargeList:data,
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
  getsuiteOptions(){//获取房型列表
    let left=this
    axios.get(api.suiteOptions).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              charList:data,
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
  cancel(){
    wx.navigateBack({
      delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  },
  getroomInfo(roomId){//查询房间详情
    let left=this
    let data={
      roomId:roomId
    }
    axios.get(api.infoMp,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let chargeList=left.data.chargeList
        let charList=left.data.charList
            left.setData({
              'from.levelId':data.levelId,
              'from.roomNumber':data.roomNumber,
              'from.suiteId':data.suiteId,
              floorNumber:data.levelName,
              label:data.suiteName
            })
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  }
})