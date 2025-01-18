const axios = require('../../utils/request.js').default;
const api = require('../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    showIndex:null,//打开弹窗的对应下标
    height:'',//屏幕高度
    loginDetail:'',
    newPassword:'',
    newPassword1:'',
    from:{
      name:'',
      phone:'',
      postDescription:''
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.loginDetail()
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    var that = this;
    // 动态获取屏幕高度
    wx.getSystemInfo({
      success: (result) => {
        that.setData({
          height: result.windowHeight
        });
      },
    })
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
  // 打开弹窗
  openPopup(e){
    var index = e.currentTarget.dataset.index;
    this.setData({
      showIndex:index
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  //关闭弹窗
  closePopup(){
    this.setData({
      showIndex:null
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  quit(){
    //退出
    wx.showModal({
      title: '提示',
      content: '确定要退出当前账号吗?',
      success: function (res) {
        if (res.confirm) {
          // 用户点击确定后的逻辑处理
          wx.removeStorageSync('phone')
    wx.removeStorageSync('token')
    wx.removeStorageSync('tenantId')
    wx.removeStorageSync('userId')
    wx.removeStorageSync('companyName')
    wx.removeStorageSync('roleCode')
    wx.removeStorageSync('refreshIf')
    wx.redirectTo({
      url: '/pages/newLogin/login/login',
    })
        } else if (res.cancel) {
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
  },
  loginDetail(){//登录
    let left=this
    axios.get(api.loginDetail).then(res => {
        if(res.data.code==200 && res.data.data){
            left.setData({
              'from.name':res.data.data.name,
              'from.phone':res.data.data.phone,
              'from.postDescription':res.data.data.postDescription,
              'from.employeeId':res.data.data.employeeId,
              loginDetail:res.data.data
            })
        }else{
          wx.redirectTo({
            url: '/pages/newLogin/login/login',
          })
        }
    })
  },
  confirm(){
    //确定
    let left=this
    if(left.data.newPassword==''){
      wx.showToast({
        title: '请填写新密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(left.data.newPassword1==''){
      wx.showToast({
        title: '请填写确认密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(left.data.newPassword!=left.data.newPassword1){
      wx.showToast({
        title: '两次密码不一致',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let data={
      newPassword:left.data.newPassword,
      employeeId:left.data.loginDetail.employeeId
    }
    axios.post(api.resetPassword,data).then(res => {
        if(res.data.code==200){
          wx.showToast({
            title: '修改成功',
            icon: 'none',
            duration: 2000//持续的时间
          })
          left.setData({
            showIndex:null
          })
          wx.setPageStyle({
            style: {
              overflow: 'auto'
            }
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
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  save(){
    //保存
      let left=this
      let data=this.data.from
      if(data.name==''||data.name==null){
        wx.showToast({
          title: '请填写姓名',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      if(data.phone==''||data.phone==null){
        wx.showToast({
          title: '请填写联系方式',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      if(data.postDescription==''||data.postDescription==null){
        wx.showToast({
          title: '请填写职位',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      axios.post(api.employeeUpdate,left.data.from).then(res => {
          if(res.data.code==200){
            wx.showToast({
              title: '修改成功',
              icon: 'none',
              duration: 2000//持续的时间
            })
            left.loginDetail()
          }else{
            wx.showToast({
              title: res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
      })
  },
  searchInput(e) {
    let name = e.currentTarget.dataset.name
    let value = e.detail.value
    this.setData({
      [`${name}`]: value
    })
  },
})