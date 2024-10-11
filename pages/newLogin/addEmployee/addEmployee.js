// pages/newLogin/addEmployee/addEmployee.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    titleName:'',
    bgColor:'',
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    charIndex:-1,
    charList:[],
    from:{
      name:'',
      phone:'',
      name1:'',
      name2:'',
      passWrod:''
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      type:options.type,
      titleName:options.type==1?'修改员工':'新增员工'
    })
   this.getsalesOptions()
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
  bindPickerChange(e) {//职位
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      userId:this.data.chargeList[value].userId,
      'from.name1':this.data.chargeList[value].userId
  })
  },
  bindPickerChanges(e) {//角色
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.name2':value ,
  })
  },
  getsalesOptions(){//查询普通销售员工列表
    let left=this
    axios.get(api.salesOptions).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              chargeList:data,
              charList:data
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
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  add(){//新增
   let from=this.data.from
   if(from.name==''){
    wx.showToast({
      title: '请填写姓名',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.phone==''){
    wx.showToast({
      title: '请填写联系方式',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.name1==''){
    wx.showToast({
      title: '请选择职业名称',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.name2==''){
    wx.showToast({
      title: '请选择角色',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.passWrod==''){
    wx.showToast({
      title: '请填写密码',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   this.getadd()
  },
  getadd(){//新增员工
    let left=this
    // axios.get(api.salesOptions).then(res => {
    //   if(res.data.code==200){
    //     let data=res.data.data
    //         left.setData({
    //           chargeList:data,
    //           charList:data
    //         })
    //       }else{
    //         wx.showToast({
    //           title:  res.data.msg,
    //           icon: 'none',
    //           duration: 2000//持续的时间
    //         })
    //       }
    // })
  },
  checkPhoneNumber(e) {
    const phoneNumber = e.detail.value;
    const regex = /^1[3-9]\d{9}$/; // 中国大陆手机号正则表达式
    if (phoneNumber && !regex.test(phoneNumber)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none',
      });
      this.setData({
        'from.phone':''
      })
      return;
    }
    this.setData({
      'from.phone':phoneNumber
    })
    // 手机号格式正确的处理逻辑
  },
})