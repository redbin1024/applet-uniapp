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
    monthLabel: '',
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

  onCheck() {
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/orderAdd/index?typeIf=2",
    });
  },
  getList() {
    const requestId = (this.listRequestId || 0) + 1;
    this.listRequestId = requestId;
    const { activeTab, pageSize, pageNum, keyword, date } = this.data;
    this.setData({ toLoad: true });
    const param = {
      actualPaymentType: activeTab == 0 ? "" : activeTab == 1 ? 0 : 1,
      pageSize,
      pageNum,
    };
    if (keyword) param.keyword = keyword;
    if (date) param.monthDate = date;
    axios
      .get(api.contractPage, param)
      .then((res) => {
        // 快速换月或清除筛选时，只接收最后一次查询的结果。
        if (requestId !== this.listRequestId) return;
        if (res.data.code != 200) {
          this.setData({ toLoad: false });
          return;
        }
        const rows = res.data.rows;
        this.setData({
          list: pageNum === 1 ? rows : this.data.list.concat(rows),
          types: rows.length === pageSize ? 1 : 2,
          toLoad: false,
        });
      })
      .catch(() => {
        if (requestId === this.listRequestId) this.setData({ toLoad: false });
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
  bindPickerChange(e) {
    const date = e.detail.value;
    if (!date || date === this.data.date) return;
    const [year, month] = date.split('-');
    this.setData({
      date,
      monthLabel: `${year}年${Number(month)}月`,
      pageNum: 1,
    });
    this.getList();
  },
  clearDateFilter() {
    this.setData({
      date: '',
      monthLabel: '',
      pageNum: 1,
    });
    this.getList();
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
