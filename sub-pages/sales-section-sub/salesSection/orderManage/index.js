const axios = require('../../../../utils/request.js').default;

const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    keyword:'',
    toLoad:false, 
    date:'',
    pageSize: 10,
    pageNum: 1,
    types:'',
    visibility: false,
    activeTab: 0,
    capsuleTop: "",
    capsuleHeight: "",
    amount: "",
    navbarHeight: "",
    list: ["1", "2", "3"],
    id:'',
    tapId: "",
    footerList: [
      {
        title: "交合同金",
        src: "http://cdn.xiaodingdang1.com/2024/09/23/56f288737d054373a5d41a765f2eaa57.png",
        id: 0,
      },
      {
        title: "确认入住",
        src: "http://cdn.xiaodingdang1.com/2024/09/23/664fe02de3bd4a6c8e1ff49eeba899f2.png",
        id: 4,
      },
      // {
      //   title:'查看',
      //   src:'http://cdn.xiaodingdang1.com/2024/09/23/27f637252800472c9195a60e709a3564.png',
      //   id:3
      // }
    ],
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
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
          2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
  },
  onCloseInput() {
    this.setData({
      amount: "",
    });
  },
  bindinput(e) {
    this.setData({
      amount: e.detail.value,
    });
  },
  onitemDetail(e) {
    let data = e.currentTarget.dataset.item;
    let tapid = data.isArrivedAtStore?3:data.actualPaymentType 
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/signing/index?id=${data.id}&person=false&tapId=3&customerId=${data.customerId}`,
    });
  },
  onSubmit(e) {
    let data = e.currentTarget.dataset;
    this.setData({
      visibility: true,
      customerId: data.customerid,
      tapId: data.index,
      id:data.id,
      amount:''
    });
  },
  onPopCancel() {
    this.setData({
      visibility: false,
    });
  },
  onFooterBtn(e) {
    // let id = e.currentTarget.dataset.id;
    // switch (id) {
    //   case 2:
        // wx.navigateTo({
        //   url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index",
        // });
    // }
  },
  onCheck() {
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/orderAdd/index?typeIf=2",
    });
  },
  getList() {
    // wx.showLoading({
    //   title: "加载中",
    // });
    let left=this
    left.setData({
      toLoad:true
    })
    const param = {
      actualPaymentType:
        this.data.activeTab == 0 ? "" : this.data.activeTab == 1 ? 0 : 1,
        pageSize:left.data.pageSize,
        pageNum:left.data.pageNum,
    };
    if(left.data.keyword){
      param.keyword=left.data.keyword
    }
    if(left.data.date){
    let time=left.data.date.split('-')
    // if(time[1]==1){
    //   console.log(time[0]);
    //   param.monthDate=time[0]-1+'-'+12
    // }else{
    //   let year=time[0]
    //   let month=time[1]-1
    //   param.monthDate=year+'-'+month
    // }
    param.monthDate=left.data.date
    }
    axios
      .get(api.contractPage, param)
      .then((res) => {
        if (res.data.code == 200) {
          // wx.hideLoading();
          let data=res.data.rows
          let types =data.length == 10 ? 1 : 2;
          let dtnow;
          if (left.data.pageNum == 1) {
          dtnow = []
          } else {
          dtnow = left.data.list
          }
              left.setData({
                list:dtnow.concat(data),
                 types:types,
                 toLoad:false
              })
        }
      });
  },
  onPopSubmit() {
    if (this.data.tapId == 1) {
      axios
        .get(api.confirmArrivedAtStore, { customerId: this.data.customerId })
        .then((res) => {
          if (res.data.code == 200) {
            wx.showToast({
              title:"操作成功",
              icon:"success",
              duration:2000,
            });
          } else {
            wx.showToast({
              title: res.data.msg,
              icon: "none",
              duration:2000,
            });
          }
        });
    } else {
      // 收取合同金
      let param = {
        customerContractId: this.data.id,
        amount: this.data.amount,
      };
      axios.post(api.collectContractPayment, param).then((res) => {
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
    }
    this.onPopCancel();
    this.getList();
  },
  onTabChange(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      activeTab: id,
      pageNum:1
    });
    this.getList();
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
  onReachBottom() {
    if(this.data.types==1){
      this.setData({
        pageNum: this.data.pageNum + 1,
      })
      this.getList()
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  amend(e){
    //修改
    let item=e.currentTarget.dataset.item
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/orderAdd/index?item='+JSON.stringify(item)+'&typeIf=1',
    })
  },
  bindPickerChange(e){
    //时间查询
    let date=e.detail.value
    this.setData({
      date:date,
      pageNum:1
    })
    this.getList()
  },
  onClick(){
    this.setData({
      date:''
    })
    this.getList()
  },
  onInput(e){
    let value=e.detail.value
    this.setData({
      keyword:value,
      pageNum:1
    })
    this.getList()
  }
});
