// pages/newLogin/addEmployee/addEmployee.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentDetail:'',
    employeeDetail:'',
    bgColor:'',
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    charIndex:-1,
    charList:[],
    from:{
      name:'',
      phone:'',
      postId:'',
      roleId:'',
    },
    postName:'',
    roleName:'',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.getroleList()
   this.getcurrentDetail()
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
      'from.postId':this.data.chargeList[value].value,
      postName:this.data.chargeList[value].label,
  })
  },
  bindPickerChanges(e) {//角色
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.roleId':this.data.charList[value].id,
      roleName:this.data.charList[value].name,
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
   if(from.postId==''){
    wx.showToast({
      title: '请选择楼层',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.phone==''){
    wx.showToast({
      title: '请填写房间号',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.roleId==''){
    wx.showToast({
      title: '请选择房型',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
    this.getadd()
  },
  getadd(){//新增员工
    let left=this
    axios.post(api.employeeCreate,this.data.from).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '新增成功',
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
  getroleList(){//查询员工角色列表
    let left=this
    axios.get(api.roleList).then(res => {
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
  getcurrentDetail(){//获取当前商户详情
    let left=this
    axios.get(api.currentDetail).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              currentDetail:data,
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
  }
})