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
    charList:[],
    wzColor:"#ffffff",
    from:{
      merchantName:'',
      contactName:'',
      contactPhone:'',
      address:'请选择城市',
    },

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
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
    axios.post(api.apply,left.data.from).then(res => {
        if(res.data.code==200){
          wx.showToast({
            title:'提交成功',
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
  bindRegionChange: function (e) {
    let value=e.detail.value
    let address=value[0]+value[1]+value[2]
    this.setData({
      'from.address': address
    })
  },
  add(){
    let from=this.data.from
    if(from.merchantName==''){
      wx.showToast({
        title:'请填写商家名称',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.contactName==''){
      wx.showToast({
        title:'请填写联系人姓名',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.contactPhone==''){
      wx.showToast({
        title:'请填写联系电话',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(from.address=='请选择城市'){
      wx.showToast({
        title:'请选择城市',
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
        'from.contactPhone':''
      })
      return;
    }
    this.setData({
      'from.contactPhone':phoneNumber
    })
    // 手机号格式正确的处理逻辑
  },
  cancel(){//取消

  },
  bindPickerChange(e) {//职位
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      userId:this.data.chargeList[value].userId
  })
  },
  bindPickerChanges(e) {//角色
    let value=e.detail.value
    this.setData({
      charIndex:value ,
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
})