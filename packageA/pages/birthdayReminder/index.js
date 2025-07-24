const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
var dateTimePicker = require("../../../pages/salesSection/remind/dataTimePiceker.js");
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    time:'',
    deatil: {},
    reminderId: "",
    list: [],
    dateTimeArray: [],
    dateSelectT: "",
    dateTime:'',
    customerId: "",
    capsuleTop: '', 
    capsuleHeight: '', 
	navbarHeight: "",
	switch1Checked:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log(options);
    this.setData({
      reminderId: options.reminderId,
      customerId: options.customerId,
    });

    // startYear,endYear为空或2000,2024数字即可
    //年月日 时分秒 dateTimePicker.dateTimePicker(startYear,endYear,'2024-8-5 12:00:00');
    //回显 时分秒 dateTimePicker.dateTimePicker('12:00:00');
    let obj = dateTimePicker.dateTimePicker();
    this.setData({
      dateTime: obj.dateTime,
      dateTimeArray: obj.dateTimeArray,
    });
    let dateSelectT = dateTimePicker.formatPickerDateTime(
      this.data.dateTimeArray,
      this.data.time
    );
    this.setData({
      dateSelectT,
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
    if (this.data.reminderId) {
      this.getReminder();
    }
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
  bindDateChange(e) {
    let arr = e.detail.value.split("-");
    let arr1 = arr[1] + "-" + arr[2];
    this.setData({
      "deatil.date": arr1,
    });
  },
  // 选择确认
  onConfirmDate(event) {
    this.setData({
      dateTime: event.detail.value,
      time:event.detail.value
    });
    let dateSelectT = dateTimePicker.formatPickerDateTime(
      this.data.dateTimeArray,
      this.data.time
    );
    this.setData({
      "deatil.time": dateSelectT,
    });

  },
  bindTimeChange(e) {
    console.log(e);
    this.setData({
      "deatil.time": e.detail.value,
    });
  },
  getReminder() {
    axios
      .get(api.getReminder, { reminderId: this.data.reminderId })
      .then((res) => {
        if (res.data.code == 200) {
          this.setData({
            deatil: res.data.data,
            time:res.data.data.time
          });
        }
      });
  },
  formSubmit(e) {

    const param = {
      reminderId: this.data.reminderId,
      ...this.data.deatil,
      customerId: this.data.customerId,
      description: e.detail.value.description,
    };
    axios.post(api.createReminder, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "操作成功",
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
});
