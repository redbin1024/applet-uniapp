const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    visibility: false,
    activeTab: 0,
    customerId: 0,
    footerList: [
      {
        title: "打电话",
        src: "http://cdn.xiaodingdang1.com/2024/09/05/42583e54553741759cc4af5b4874c2f5.png",
        id: 1,
      },
      // {
      //   title: "修改提醒",
      //   src: "http://cdn.xiaodingdang1.com/2024/09/05/a3382fec973c4b319d5f259f36da970f.png",
      //   id: 2,
      // },

      {
        title: "查看",
        src: "http://cdn.xiaodingdang1.com/2024/09/05/2c97eb0be3054288925c14f05ffd6bd5.png",
        id: 3,
      },
    ],
    list: [],
    capsuleTop: '', 
    capsuleHeight: '', 
    navbarHeight: "",
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getList();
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
  onTabChange(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      activeTab: id,
    });
    this.getList()
  },
  onSubmit(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      visibility: true,
      customerId: id,
    });
  },
  onPopCancel() {
    this.setData({
      visibility: false,
    });
  },
 
  onPopSubmit() {
    axios
      .get(api.confirmArrivedAtStore, {customerId: this.data.customerId })
      .then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: "操作成功",
            icon: "success",
            duration: 2000,
          });
        } else {
          wx.showToast({
            title: `${res.data.msg}`,
            icon: "none",
            duration: 2000,
          });
        }
      });
    this.onPopCancel();
  },
  onFooterBtn(e) {
    let id = e.currentTarget.dataset.id;
    switch (id) {
      case 2:
        wx.navigateTo({
          url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index",
        });
    }
  },
  onitemDetail(e) {
    let data = e.currentTarget.dataset
   
    if(data.index ==0){
      wx.makePhoneCall({
        phoneNumber: data.tel,
        success: function () {
          console.log("成功拨打电话");
        },
      });
    }else{
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/signing/index?id=${data.id}&person=false&tapId=${this.data.activeTab}&customerId=${data.customerid}`,
    });
  }
  },
  getList() {
    wx.showLoading({
      title: "加载中",
    });
    axios
      .get(api.contractList, { actualPaymentType: this.data.activeTab })
      .then((res) => {
        if (res.data.code == 200) {
          wx.hideLoading();
          this.setData({
            list: res.data.data,
          });
        }
      });
  },
});
