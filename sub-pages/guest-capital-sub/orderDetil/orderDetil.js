const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    packageIndex:'',
    roomNumber:'',
    packageName:'',
    source:'',
    indexSel2:0,
    indexSel3:0,
    isToStore:'',
    isArrivedAtStoreName:'',
    indexSel4:0,
    arrivedAtStoreNumber:'',
    NumberList:[
      {
        name:'一次到店'
      },
      {
        name:'二次到店'
      },
      {
        name:'三次到店'
      },
      {
        name:'四次到店'
      },
      {
        name:'五次到店'
      },
    ],
    isArrivedList:[
      {
        name:'是',
        check:'true'
      },
      {
        name:'否',
        check:'false'
      },
    ],
    sourceList:[],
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
    item:'',
    suitesId:'',
    typeIf:'',
    updateId:'',
    disabledShow:false,
    unpaidAmount:'',
    entryTime:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getOrderDetail(options.customerId)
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
  bindStartChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      serviceStartDate: e.detail.value,
    });
  },
  inputPrice(e) {
    let number1 = parseFloat(e.detail.value);
    let number2 = parseFloat(this.data.pageList[this.data.packageIndex].packagePrice);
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
  bindEntryTimeChange(e) {
    this.setData({
      entryTime: e.detail.value,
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
      roomNumber:this.data.suitesList[e.detail.value].roomNumber,
      roomId:this.data.suitesList[e.detail.value].roomId
    });
  },
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    let param = {
      ...e.detail.value,
      mealId: this.data.mealId,
      roomId: this.data.roomId,
        followerId:wx.getStorageSync('userId'),
        source:this.data.source,
        isToStore:this.data.isToStore,
        arrivedAtStoreNumber:this.data.arrivedAtStoreNumber,
        id:this.data.updateId,
        entryTime:this.data.entryTime || undefined
    };
    delete param.price;
    // return;
    // if(this.data.typeIf==1){
    //   param.id=this.data.updateId
    // }
    axios.post(api.updateOrder, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "修改成功",
          icon: "success",
          duration: 2000,
        });
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
          });
        }, 500);
        wx.setStorageSync('refreshIf', true)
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
      suiteIndex: e.detail.value,
      packageName:this.data.pageList[e.detail.value].packageName,
      packagePrice:this.data.pageList[e.detail.value].packagePrice,
      suitesId:this.data.pageList[e.detail.value].suiteId,
      mealId:this.data.pageList[e.detail.value].packageId,
      roomNumber:'',
      roomId:''
    });
    this.getSuitesList();
  },
  getSuitesList() {
    let left=this
    let data={
    }
    if(this.data.suitesId){
      data.suitesId=this.data.suitesId
    }
    axios
      .get(api.suitesList, data)
      .then((res) => {
        if (res.data.code == 200) {
          let data = res.data.data;
          if (data.length == 0) {
            this.setData({
              suitesList: [{ roomNumber: "暂无数据", roomId: "-1" }],
            });
          } else {
            let index=data.findIndex(
              (item) => item.roomId == left.data.roomId
            )
            this.setData({
              suitesList: data,
              suiteIndex: data.findIndex(
                (item) => item.roomId == left.data.roomId
              ),
              roomNumber:index!=-1?data[index].roomNumber:""
            });
          }
        }
      });
  },
  getPageList() {
    let left=this
    let data = {
      pageSize: 100,
      pageNum: 1,
    };
    axios.get(api.packageList, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        let index=data.findIndex(
          (item) => item.packageId == left.data.mealId
        )
        console.log(index);
        if(index==-1){
          this.setData({
            pageList: data,
          });
        }else{
          this.setData({
            packageIndex: data.findIndex(
              (item) => item.packageId == left.data.mealId
            ),
            pageList: data,
            packageName:data[index].packageName,
            packagePrice:data[index].packagePrice,
          });
        }
      
      }
    });
  },
  bindPickerChange1(e){
    let value=e.detail.value
    this.setData({
      indexSel2:value,
      source:this.data.sourceList[value].channelName
    })
  },
  bindPickerChange2(e){
    let value=e.detail.value
    this.setData({
      indexSel3:value,
      isToStore:this.data.isArrivedList[value].check,
      isArrivedAtStoreName:this.data.isArrivedList[value].name,
    })
  },
  bindPickerChange3(e){
    let value=e.detail.value
    this.setData({
      indexSel4:value,
      arrivedAtStoreNumber:this.data.NumberList[value].name
    })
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
  getOrderDetail(customerId){
    let left=this
    let data={
      customerId:customerId
    }
    axios.get(api.getOrderDetail,data).then(res => {
      if(res.data.code==200){
        let item=res.data.data
          left.setData({
            name:item.name,
            tel:item.tel,
            wechat:item.wechat,
            source:item.source,
            isToStore:item.isToStore,
            isArrivedAtStoreName:item.isToStore?'是':'否',
            arrivedAtStoreNumber:item.arrivedAtStoreNumber,
            momBirthday:item.momBirthday,
            dueDate:item.dueDate,
            contractSignDate:item.contractSignDate,
            serviceEndDate:item.serviceEndDate,
            serviceStartDate:item.serviceStartDate,
            otherAmount:item.otherAmount,
            paymentAmount:item.paymentAmount,
            actualPaymentType:item.actualPaymentType,
            serviceEndDate:item.serviceEndDate,
            contractNotes:item.contractNotes,
            packageName:item.packageName,
            packagePrice:item.mealPrice,
            suitesId:item.suiteId,
            roomNumber:item.roomNumber,
            updateId:item.id,
            roomId:item.roomId,
            disabledShow:true,
            unpaidAmount:item.unpaidAmount,
            mealId:item.mealId,
            entryTime:item.entryTime ? item.entryTime.substring(0, 10) : (item.createTime ? item.createTime.substring(0, 10) : "")
          })
          left.getSuitesList()
    left.getPageList();
          
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  }
});
