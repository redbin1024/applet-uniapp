const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    customerId: "",
    detail: {},
    capsuleTop: '', //胶囊距离屏幕顶部的距离
    capsuleHeight: '', //胶囊高度
    navbarHeight: '' ,//导航栏高度
    isExpant:true,
    recoverList:[],
    followList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId: options.id,
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getDetail({ customerId: this.data.customerId });
    this.setData({
      capsuleTop: App.globalData.capsule.top, 
      capsuleHeight: App.globalData.capsule.height, 
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onClickEx() {
    
    this.setData({
      isExpant: !this.data.isExpant,
    });
    console.log(this.data.isExpant,'====');
    if (this.data.isExpant) {
      this.setData({
        "deatil.followUpLogs": this.data.recoverList,
      });
    } else {
      this.setData({
        "deatil.followUpLogs": this.data.followList,
      });
    }
  },
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    const param ={
      ...e.detail.value,
      isArrivedAtStore:e.detail.value.isArrivedAtStore=="是"?true:false,
      isValid:e.detail.value.isValid=="是"?true:false,
      customerId:this.data.customerId
    }
    console.log(param);
    // return
    axios.post(api.updateDetail, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "编辑成功",
          icon: "success",
          duration: 2000,
        });
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
          });
        }, 500);
       
      } else {
        wx.showToast({
          title: `${res.data.msg}`,
          icon: "none",
          duration: 2000,
        });
      }
    });
  },
  getDetail(data) {
    axios.get(api.customerDetail, data).then((res) => {
      if (res.data.code == 200) {
        this.setData({
          deatil: res.data.data,
          followList: res.data.data.followUpLogs,
          "deatil.followUpLogs": res.data.data.followUpLogs.slice(0, 1),
          recoverList: res.data.data.followUpLogs.slice(0, 1),
        });
      }
    });
  },
});
