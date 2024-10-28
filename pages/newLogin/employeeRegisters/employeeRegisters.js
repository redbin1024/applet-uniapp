// pages/internalRhyme/internalRhyme.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    charIndex:-1,
    charList:[ {
      name:'销售',
      type:'SALES'
    },
    {
      name:'护理',
      type:'NURSE'
    },
    {
      name:'产康',
      type:'POSTPARTUM'
    },
    {
      name:'厨师',
      type:'CHEF'
    },
    {
      name:'月嫂',
      type:'MATERNITY_NANNY'
    },],
    wzColor:"#ffffff",
    from:{
      name:'',
      phone:'',
      confirmPassword:'',
      password:'',
      tenantId:'',
      phone:'',
      roleCode:''
      // roleId:'',
      // postId:''
    },

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
// this.getroleList(options.tenantId)
// this.getpostList(options.tenantId)
this.setData({
  'from.tenantId':options.tenantId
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
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:'#ffffff'
      })
    }
  },
  apply(){//申请入驻
    let left=this
    axios.post(api.employeRegister,left.data.from).then(res => {
        if(res.data.code==200){
          wx.showToast({
            title:'提交成功',
            icon: 'none',
            duration: 2000//持续的时间
          })
          setTimeout(()=>{
            wx.navigateBack({
              delta: 2  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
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
  add(){
    let from=this.data.from
    // if(from.postId==''){
    //   wx.showToast({
    //     title:'请选择职位',
    //     icon: 'none',
    //     duration: 2000//持续的时间
    //   })
    //   return
    // }
    if(from.roleCode==''){
      wx.showToast({
        title:'请选择角色',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.name==''){
      wx.showToast({
        title:'请填写姓名',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.phone==''){
      wx.showToast({
        title:'请填写联系方式',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.password==''){
      wx.showToast({
        title:'请填写密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.confirmPassword==''){
      wx.showToast({
        title:'请填写确认密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.confirmPassword!=from.password){
      wx.showToast({
        title:'两个密码不一致',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.apply()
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
  cancel(){//取消
    let data={
      name:'',
      phone:'',
      confirmPassword:'',
      tenantId:'',
      phone:'',
      // roleId:'',
      // postId:''
    }
    this.setData({
      'from':data
    })
      wx.navigateBack({
        delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
      });
  },
  bindPickerChange(e) {//职位
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      'from.postId':this.data.chargeList[value].value
  })
  },
  bindPickerChanges(e) {//角色
    console.log(e);
    console.log(this.data.charList);
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.roleCode':this.data.charList[value].type
  })
  },
  getroleList(tenantId){//查询员工角色列表
    let data={
      tenantId:tenantId
    }
    let left=this
    axios.get(api.roleList,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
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
  getpostList(tenantId){//通过tenantId获取商户职位列表
    let left=this
    let data={
      tenantId:tenantId
    }
    axios.get(api.postList,data).then(res => {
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
})