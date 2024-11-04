const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    source:'',
    indexSel2:0,
    isArrivedList:[
      {

      }
    ],
    sourceList:[
      {
        name:'抖音'
      },
      {
        name:'美团'
      },
      {
        name:'小红书'
      }
    ],
    capsuleTop: "",
    capsuleHeight: "",
    navbarHeight: "",
    serviceStartDate: "",
    serviceEndDate: "",
    momBirthday: "",
    dueDate:"",
    pageList: [],
    suiteIndex: "",
    mealId: "",
    suitesList: [],
    roomId: "",
    paymentAmount: "",
    contractSignDate: "",
    item:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      item:JSON.parse(options.item)
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      capsuleTop: App.globalData.capsule.top,
      capsuleHeight: App.globalData.capsule.height,
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
          2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
    this.getPageList();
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
  bindStartChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      serviceStartDate: e.detail.value,
    });
  },
  inputPrice(e) {
    let number1 = parseFloat(e.detail.value);
    let number2 = parseFloat(this.data.pageList[this.data.mealId].packagePrice);
    if (number1 < number2) {
      this.setData({
        paymentAmount: e.detail.value,
      });
    } else {
      wx.showToast({
        title: `实收金额不能比套餐价格高`,
        icon: "none",
        duration: 2000,
      });
      this.setData({
        paymentAmount: "",
      });
    }
  },
  bindEndChange(e) {
    this.setData({
      serviceEndDate: e.detail.value,
    });
  },
  bindPickerMomChange(e) {
    this.setData({
      momBirthday: e.detail.value,
    });
  },
  bindPickerMomChange1(e){
    this.setData({
      dueDate: e.detail.value,
    });
  },
  bindSingChange(e) {
    this.setData({
      contractSignDate: e.detail.value,
    });
  },
  bindSuiteChange(e) {
    this.setData({
      suiteIndex: e.detail.value,
    });
  },
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    let param = {
      ...e.detail.value,
      mealId: this.data.mealId
        ? this.data.pageList[this.data.mealId].packageId
        : "",
      roomId: this.data.suiteIndex
        ? this.data.suitesList[this.data.suiteIndex].roomId
        : "",
        followerId:wx.getStorageSync('userId')
    };
    delete param.price;
    // return;
    axios.post(api.orderEntry, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "录入成功",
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
  bindPickerChange(e) {
    this.setData({
      mealId: e.detail.value,
      suiteIndex: "",
    });
    console.log(e, "eeee");
    this.getSuitesList();
  },
  getSuitesList() {
    axios
      .get(api.suitesList, {
        suitesId: this.data.pageList[this.data.mealId].suiteId,
      })
      .then((res) => {
        if (res.data.code == 200) {
          let data = res.data.data;
          if (data.length == 0) {
            this.setData({
              suitesList: [{ roomNumber: "暂无数据", roomId: "-1" }],
            });
          } else {
            this.setData({
              suitesList: data,
              suiteIndex: data.findIndex(
                (item) => item.roomId == this.data.roomId
              ),
            });
          }
        }
      });
  },
  getPageList() {
    let data = {
      pageSize: 100,
      pageNum: 1,
    };
    axios.get(api.packageList, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        this.setData({
          pageList: data,
        });
      }
    });
  },
  bindPickerChange1(e){
    let value=e.detail.value
    this.setData({
      indexSel2:value,
      source:this.data.sourceList[value].name
    })
  }
});
