// pages/newTailAfter/addClient/addClient.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    date:'请选择预产期',
    houseType:'请选择意向房型',
    array:['一室一厅','两室一厅'],
    setMeal:'请选择意向套餐',
    arrays:['套餐a','套餐b'],
    moreShow:false,
    from:{
      name:'',
      tel:'',
      age:'',
      tags:'请选择',
      source:'',
      dueDate:'请选择',
      customerOperateBO:{
        customerTagId:'',
        followUpLog:'',
        customerTagId:'',
        intentLeve:''
      }
    }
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
        'from.dueDate': e.detail.value
      })
  },
  bindPickerChange: function(e) {//意向房型 意向套餐
    let type=e.currentTarget.dataset.type
    if(type==1){
      this.setData({
        houseType: this.data.array[e.detail.value]
      })
    }else{
      this.setData({
        setMeal: this.data.arrays[e.detail.value]
      })
    }
   
  },
  more(){
    this.setData({
      moreShow:!this.data.moreShow
    })
  },
  tag(){//客户标签
    wx.navigateTo({
      url: '/pages/newTailAfter/tag/tag',
    })
  },
  add(){
    let left=this
    let data=left.data.from
    if(data.name==''){
      wx.showToast({
        title:  '请填写客户姓名',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(data.tel==''){
      wx.showToast({
        title:  '请填写电话',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(!/^1[3456789]\d{9}$/.test(data.tel)){
      wx.showToast({
        title:  '请填写正确的手机号',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    else if(data.wechat==''){
      wx.showToast({
        title:  '请填写微信',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(data.age==''){
      wx.showToast({
        title:  '请填写年龄',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(data.gender=='请选择'){
      wx.showToast({
        title:  '请选择性别',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(data.tags=='请选择'){
      wx.showToast({
        title:  '请选择客户标签',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(data.source==''){
      wx.showToast({
        title:  '请填写线索来源',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }else if(data.dueDate=='请选择'){
      wx.showToast({
        title:  '请选择预产期',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    left.setData({
      addShow:false
    })
    axios.post(api.createCustomer,data).then(res => {
			if(res.data.code==200){
				wx.showToast({
          title:  "新增成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta:1
          })
        },2000)
				}else{
          left.setData({
            addShow:true
          })
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  bindPickerChange: function(e) {//性别
    this.setData({
      'from.gender': e.detail.value==0?'男':'女'
    })
  },
  bindTags: function(e) {//客户标签
    console.log(e);
    this.setData({
      'from.tags': e.detail.value==0?'高意向':e.detail.value==1?'中意向':'低意向'
    })
  },
  bindDateChange: function(e) {//预产期
    this.setData({
      'from.dueDate': e.detail.value
    })
  },
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  }
})