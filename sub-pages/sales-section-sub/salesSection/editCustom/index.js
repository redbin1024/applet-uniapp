const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    intentionList: ["高意向", "中意向", "低意向"],
    intentLeveIndex:'',
    intentLeve:'',
    arrivedAtStoreNumber:'',
    isArrivedIndex1:'',
    numberList:[
      {
        name:'第一次到店'
      },
      {
        name:'第二次到店'
      },
      {
        name:'第三次到店'
      },
      {
        name:'第四次到店'
      },
      {
        name:'第五次到店'
      }
    ],
    source:'',
    sourceIndex:'',
    sourceList: [],
    customerId: "",
    detail: {},
    customIndex: "",
    isArrivedIndex: "",
    capsuleTop: "", //胶囊距离屏幕顶部的距离
    capsuleHeight: "", //胶囊高度
    navbarHeight: "", //导航栏高度
    isExpant: true,
    recoverList: [],
    followList: [],
    custom: ["是", "否", "待定"],
    isArrivedList: ["是", "否"],
    date: "",
    entryTime: "",
    isPaidLeadList: ["是", "否"],
    isPaidIndex: 1,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId: options.id,
    });
    this.getList()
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
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
          2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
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
  bindPickerCustomChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    if(e.detail.value==1){
      this.setData({
        intentLeve: ''
      });
    }
    this.setData({
      customIndex: e.detail.value,
    });
  },
  bindPickerIntentLeve: function (e) {
    this.setData({
      intentLeveIndex: e.detail.value,
      intentLeve:this.data.intentionList[e.detail.value]
    });
  },
  bindPickerArriveChange: function (e) {
    this.setData({
      isArrivedIndex: e.detail.value,
    });
  },
  bindPickerArriveChange1: function (e) {//到店次数
    this.setData({
      arrivedAtStoreNumber: this.data.numberList[e.detail.value].name,
      isArrivedIndex1:e.detail.value
    });
  },
  bindPickerDateChange: function (e) {
    console.log(e);
    this.setData({
      "deatil.dueDate": e.detail.value,
    });
  },
  bindPickerMonChange:function(e){
    this.setData({
      "deatil.birthday": e.detail.value,
    });
  },
  bindPickerEntryTimeChange: function (e) {
    this.setData({
      entryTime: e.detail.value,
    });
  },
  bindPickerPaidChange: function (e) {
    this.setData({
      isPaidIndex: e.detail.value,
    });
  },
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    const timeVal = this.data.deatil.entryTime || this.data.deatil.createTime;
    let originTimeStr = "00:00:00";
    if (timeVal && timeVal.length >= 19) {
      originTimeStr = timeVal.substring(11, 19);
    } else {
      const now = new Date();
      originTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    }
    const entryTimeFull = this.data.entryTime ? `${this.data.entryTime} ${originTimeStr}` : undefined;

    const param = {
      ...e.detail.value,
      isToStore: e.detail.value.isToStore == "是" ? true : false,
      isValid:
        this.data.customIndex == 0
          ? true
          : this.data.customIndex == 1
          ? false
          : "",
          isToStore: this.data.isArrivedIndex == 0 ? true : false,
      customerId: this.data.customerId,
      source:this.data.source?this.data.source:this.data.deatil.source ,
      arrivedAtStoreNumber:this.data.arrivedAtStoreNumber,
      intentLeve:this.data.intentLeve,
      entryTime: entryTimeFull,
      isPaidLead: this.data.isPaidIndex == 0 ? true : false
    };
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
    let left=this
    axios.get(api.customerDetail, data).then((res) => {
      if (res.data.code == 200) {
        const timeVal = res.data.data.entryTime || res.data.data.createTime;
        let entryTimeDate = "";
        if (timeVal) {
          entryTimeDate = timeVal.substring(0, 10);
        }
        const isPaid = res.data.data.isPaidLead;
        this.setData({
          deatil: res.data.data,
          entryTime: entryTimeDate,
          isPaidIndex: isPaid === true ? 0 : 1,
          followList: res.data.data.followUpLogs,
          customIndex:
            res.data.data.isValid == null
              ? 2
              : res.data.data.isValid == false
              ? 1
              : 0,
          isArrivedIndex: res.data.data.isToStore == false ? 1 : 0,
          "deatil.followUpLogs": res.data.data.followUpLogs.slice(0, 1),
          recoverList: res.data.data.followUpLogs.slice(0, 1),
          arrivedAtStoreNumber:res.data.data.arrivedAtStoreNumber,
          intentLeve:res.data.data.intentLeve
        });
      }
    });
  },
  bindPickerSourceChange(e){//线索来源
    this.setData({
      sourceIndex: e.detail.value,
      'deatil.source':this.data.sourceList[e.detail.value].channelName,
      source:this.data.sourceList[e.detail.value].channelName
    });
  },
  getList(){//渠道列表
    let left=this
    let data={
      pageSize:100,
      pageNum:1,
    }
    axios.get(api.channelPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
            left.setData({
              sourceList:data,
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
});
