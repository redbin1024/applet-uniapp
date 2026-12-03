const { followUpSaveFields, canUseFollowUpAi } = require('../../../../services/customerFollowUpAdvice');
// sub-pages/sales-section-sub/salesSection/addCustom/index.js
const axios = require('../../../../utils/request.js').default;
const { debounce } = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  onFollowSummaryInput(event) { this.setData({ 'followIssueSummary': event.detail.value }); },
  onFirstFollowInput(event) { this.setData({ followUpLog: event.detail.value }); },
  /**
   * 页面的初始数据
   */
  data: {
    tagName:'',
    intentionShow:true,
    numberIndex:'',
    arrivedAtStoreNumber:'',
    numberList:[
      {
        name:'第一次到店',
      },
      {
        name:'第二次到店',
      },
      {
        name:'第三次到店',
      },
      {
        name:'第四次到店',
      },
      {
        name:'第五次到店',
      },
    ],
    isToStore:-1,
    isArrivedIndex:'',
    isArrivedList:[
      {
        name:'是',
        index:1
      },
      {
        name:'否',
        index:0
      }
    ],
    date: "",
    momdate: "",
    sourceList: [],
    intentionList: ["高意向", "中意向", "低意向"],
    intentionIndex: "",
    recoverList: [],
    followList: [],
    isMore: true,
    labelList: [
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
      "价格不透明",
    ],
    custom: ["是", "否", "待定"],
    customIndex: "",
    sourceIndex:'',
    activeLabel: 0,
    isExpant: true,
    tel: "",
    source: "",
    followUpLog: "",
    followIssueSummary: "",
    address: "",
    name: "",
    age: "",
    idCard:"",
    wechat: "",
    capsuleTop: "", //胶囊距离屏幕顶部的距离
    capsuleHeight: "", //胶囊高度
    navbarHeight: "", //导航栏高度
    addTag:false,
    notes:'',
    entryTime: '',
    isPaidLeadList: ["是", "否"],
    isPaidIndex: 1,
    salesList: [],
    salesIndex: ""
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({ followUpAiEnabled: canUseFollowUpAi() });
    this.getTags();
    this.getList();
    this.getSalesList();

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    this.setData({
      entryTime: formattedDate
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() { },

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
  onHide() { },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() { },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() { },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() { },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() { },
  pickerConfirm(e) {
    this.setData({
      pickerHidden: true,
    });
    this.setData({
      chosen: e.detail.value,
    });
  },

  pickerCancel() {
    this.setData({
      pickerHidden: true,
    });
  },

  pickerShow() {
    this.setData({
      pickerHidden: false,
    });
  },
  onClickMore() {
    this.setData({
      isMore: false,
    });
  },

  formSubmit: debounce(function (e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    let dataForm = e.detail.value;
    if (!dataForm.name) {
      wx.showToast({
        title: `请输入客户姓名`,
        icon: "none",
        duration: 2000,
      });
      return
    }
    // if (!dataForm.tel && !dataForm.wechat) {
    //   wx.showToast({
    //     title: `请输入客户姓名或微信号`,
    //     icon: "none",
    //     duration: 2000,
    //   });
    //   return
    // }
    // if (!dataForm.tel) {
    //   wx.showToast({
    //     title: `请输入联系方式`,
    //     icon: "none",
    //     duration: 2000,
    //   });
    //   return
    // }
    if (!this.data.sourceIndex) {
      wx.showToast({
        title: `请选择线索来源`,
        icon: "none",
        duration: 2000,
      });
      return
    }
    if (!this.data.customIndex) {
      wx.showToast({
        title: `请选择是否为有效客户`,
        icon: "none",
        duration: 2000,
      });
      return
    }
    if (!this.data.intentionIndex&&this.data.customIndex!=1) {
      wx.showToast({
        title: `请选择意向度`,
        icon: "none",
        duration: 2000,
      });
      return
    }
    if (this.data.isToStore==-1) {
      wx.showToast({
        title: `请选择到店情况`,
        icon: "none",
        duration: 2000,
      });
      return
    }
    if (this.data.isToStore==1&&!this.data.arrivedAtStoreNumber) {
      wx.showToast({
        title: `请选择到店次数`,
        icon: "none",
        duration: 2000,
      });
      return
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const entryTimeFull = this.data.entryTime ? `${this.data.entryTime} ${timeStr}` : undefined;

    const selectedSale = this.data.salesList[this.data.salesIndex];
    const followerId = (selectedSale && selectedSale.userId) ? selectedSale.userId : undefined;

    const checked = followUpSaveFields(dataForm.followUpLog, this.data.followIssueSummary, true);
    if (!checked.ok) { wx.showToast({ title: checked.message, icon: 'none' }); return; }
    let param = {
      name: dataForm.name,
      birthday: dataForm.birthday,
      tel: dataForm.tel,
      source: this.data.sourceList[this.data.sourceIndex].channelName,
      dueDate: dataForm.dueDate,
      age: dataForm.age,
      idCard: dataForm.idCard,
      wechat: dataForm.wechat,
      notes:dataForm.notes,
      entryTime: entryTimeFull,
      isPaidLead: this.data.isPaidIndex == 0 ? true : false,
      followerId: followerId,
      customerOperateBO: {
        ...checked.body,
        customerTagId: this.data.activeLabel,
        intentLeve: this.data.intentionList[this.data.intentionIndex],
      },
      // intentSuiteId: 0,
      // intentPackageId: 0,
      address: dataForm.address,
      isValid:
        this.data.customIndex == 0
          ? true
          : this.data.customIndex == 1
            ? false
            : "",
            isToStore:this.data.isToStore
    };
    if(this.data.isToStore==1){
      param.arrivedAtStoreNumber=this.data.arrivedAtStoreNumber
    }
    // console.log(param, "ppppp");
    // return;
    axios
      .post(api.createCustomerSale, param)
      .then((res) => {
        if (res.data.code == 200) {
          wx.showToast({ title: "录入成功", icon: "success", duration: 1500 });
          // 通知父页面（salesSection/index）刷新列表，等价于 Vue 的 $emit
          const eventChannel = this.getOpenerEventChannel();
          eventChannel.emit('refresh');
          wx.navigateBack({ delta: 1 });
        } else {
          wx.showToast({
            title: `${res.data.msg}`,
            icon: "none",
            duration: 2000,
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }, 500),

  formReset() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    let defaultSalesIndex = 0;
    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';
    if (isSalesRole && this.data.salesList && this.data.salesList.length > 0) {
      const currentUserId = wx.getStorageSync('userId');
      const myIndex = this.data.salesList.findIndex(item => item.userId === currentUserId);
      if (myIndex !== -1) {
        defaultSalesIndex = myIndex;
      }
    }

    this.setData({
      date: "",
      momdate: "",
      intentionIndex: "",
      customIndex: "",
      activeLabel: 0,
      tel: "",
      source: "",
      followUpLog: "",
      followIssueSummary: "",
      address: "",
      name: "",
      age: "",
      idCard:"",
      wechat: "",
      notes:'',
      entryTime: formattedDate,
      isPaidIndex: 1,
      salesIndex: defaultSalesIndex
    });
  },
  bindPickerPaidChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      isPaidIndex: e.detail.value,
    });
  },
  bindPickerEntryTimeChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      entryTime: e.detail.value,
    });
  },
  bindPickerDateChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      date: e.detail.value,
    });
  },
  bindPickerMomChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      momdate: e.detail.value,
    });
  },
  bindPickerIntentionChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      intentionIndex: e.detail.value,
    });
  },
  bindPickerSourceChange(e){//线索来源
    this.setData({
      sourceIndex: e.detail.value,
    });
  },
  bindPickerCustomChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    if(e.detail.value!=1){
      this.setData({
        intentionShow:false,
      });
    }else{
      this.setData({
        intentionShow:true,
      });
    }
    this.setData({
      customIndex: e.detail.value,
    });
  },
  bindPickerCustomChange2: function (e) {//到店次数
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      arrivedAtStoreNumber: this.data.numberList[e.detail.value].name,
      numberIndex:e.detail.value
    });
  },
  bindPickerCustomChange1: function (e) {//到店情况
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      isToStore: this.data.isArrivedList[e.detail.value].index,
      isArrivedIndex:e.detail.value
    });
  },
  onClickEx(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      isExpant: !id,
    });
    if (id) {
      this.setData({
        labelList: this.data.recoverList,
      });
    } else {
      this.setData({
        labelList: this.data.followList,
      });
    }
  },
  onClickLabel(e) {
    let item = e.currentTarget.dataset.item;
    console.log(item);
    this.setData({
      activeLabel: item.id,
    });
  },
  getTags() {
    axios
      .get(api.tagsList)
      .then((res) => {
        if (res.data.code == 200) {
          this.setData({
            labelList: res.data.data.slice(0, 5),
            followList: res.data.data.slice(0, 5),
            recoverList: res.data.data,
          });
        }
      })
      .catch((error) => { });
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
  addTag(){
    this.setData({
      addTag:!this.data.addTag
    })
  },
  onInput(e){
   let tagName=e.detail.value
   this.setData({
    tagName:tagName
   })
  },
  confirmAddTag(){
    //新增标签
    let left=this
    if(left.data.tagName==''){
      wx.showToast({
        title:  '请填写标签',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let data={
      tagName:left.data.tagName,
    }
    axios.put(api.customerTagSave,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '新增成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.getTags()
        left.setData({
          tagName:'',
          addTag:!left.data.addTag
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
  bindPickerSalesChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      salesIndex: e.detail.value,
    });
  },
  getSalesList() {
    axios.get(api.salesOptions).then(res => {
      if (res.data.code == 200) {
        const list = res.data.data || [];
        const salesList = [{ name: '暂无', userId: '' }, ...list];
        let salesIndex = 0;
        const roleCode = wx.getStorageSync('roleCode');
        const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';
        if (isSalesRole) {
          const currentUserId = wx.getStorageSync('userId');
          const myIndex = salesList.findIndex(item => item.userId === currentUserId);
          if (myIndex !== -1) {
            salesIndex = myIndex;
          }
        }
        this.setData({
          salesList: salesList,
          salesIndex: salesIndex
        });
      } else {
        wx.showToast({
          title: res.data.msg || '获取销售列表失败',
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(err => {
      console.error(err);
    });
  }
});
