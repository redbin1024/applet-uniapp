const axios = require("../../../../utils/request.js").default;
const api = require("../../../../config/api.js");
let scrolling = false
Page({
  /**
   * 页面的初始数据
   */
  data: {
    keyword:'',
    toLoad:false,
    newMonth:-1,
    timeTabIndex:1, 
    timeTabList: [
      {
        month:-3,
        name:'今日',
      },
      {
        month:-1,
        name:'本月',
      },
      {
        month: 5,
        name: '自定义',
      },
    ],
    startDate: '',
    endDate: '',
    wzColor:'#ffffff',
    indexSel:0,
    indexSel1:0,
    array:['全部','近一周','近一月','仅一季'],
    month:-1,
    year:'',
    choicename: "历史",
    cluEpullDownShow: false,
    bgColor: "",
    queryPeriod: 0,
    leadStats: "",
    mooonList: [
      { title: "本月", value: "month" },
      { title: "历史", value: undefined },
    ],
    cloeList: [],
    moonIndex: 0,
    intentionList: [
      {
        title: "高意向",
        number: 0,
        id: 1,
      },
      {
        title: "中意向",
        number: 0,
        id: 2,
      },
      {
        title: "低意向",
        number: 0,
        id: 3,
      },
    ],
    problemList: [
      {
        title: "预算低",
        number: 123,
        id: 4,
      },
      {
        title: "距离远",
        number: 123,
        id: 5,
      },
      {
        title: "亲友意见不一致",
        number: 123,
        id: 6,
      },
      {
        title: "建立联系就不回",
        number: 123,
        id: 7,
      },
    ],
    tipsList: [],
    // sortIcon:
    //   "http://cdn.xiaodingdang1.com/2024/09/03/d6015f8d760644129eb2ef90270e0177.png", //升序
    //   sortIcon:true,
    types: "",
    clueList: [],
    remindList: ["全部", "已开启", "未开启"],
    remindIndex: 0,
    tabList: [
      {
        id: 0,
        name: "高意向",
        number: 0,
        activeColor: '#3F6FFF'
      },
      {
        id: 1,
        name: "中意向",
        number: 0,
        activeColor: '#FF6C11'
      },
      {
        id: 2,
        name: "低意向",
        number: 0,
        activeColor: '#0BBD71'
      },
      {
        id: 3,
        name: "全部",
        number: 0,
        activeColor: '#aaaaaa'
      },
    ],
    intentLeve: 0,
    pageSize: 10,
    pageNum: 1,
    orderByType: 1, // 1=时间降序；2=时间升序；
    choiceIndex: -3,
  },

  // "usingComponents": {
  //   "list": "pages/components/list"
  // }
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getDateSixMonthsBefore()
    // this.getPageList();
     
    // for (let i = 5; i >= 0; i--) {
    //   const date = new Date();
    //   date.setMonth((date.getMonth()+1)-6, 1);
    //   const year = date.getFullYear();
    //   const month = (date.getMonth() +i).toString().padStart(2, '0');
    //   let time=`${year}-${month}`
    //   let times={
    //     name:time,
    //     year:year,
    //     month:month
    //   }
    //   dateOptions.push(times);
    // }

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
      pageNum:1,
      types:'',
      clueList:[]
    })
    this.getPageList();
    this.getMyStats(false);
    this.getNotification();
    // this.getleadStats();
    this.getnewLeadStats()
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
  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.types == 1) {
      this.setData({
        pageNum: this.data.pageNum + 1,
      });
      this.getPageList();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onPageScroll:function(e) {
    if (scrolling) return; // 如果正在执行，则返回，不再执行
    scrolling = true; // 设置正在执行标志
    // 执行你需要的操作
    // 100ms后重置执行标志，允许下一次执行
    setTimeout(() => {
      scrolling = false;
          if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:''
      })
    }
    }, 300);
  },
  cluEconfirm() {
    // this.getleadStats();
    this.getnewLeadStats()
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      choiceIndex: -3,
      timeTabIndex:-1
    });
  },
  getleadStats() {
    //客户线索统计
    let left = this;
    console.log(this.data.month);
    let data = {};
    if (left.data.month == -3) {
      data.queryPeriod = 2;
    }
    if (left.data.month == -1) {
      data.queryPeriod = 0;
    }
    if (left.data.month == -2) {
      data.queryPeriod = 1;
    }
    if (left.data.month != -2 && left.data.month != -1&& left.data.month != -3) {
      data.queryPeriod = 1;
      data.month = left.data.month;
      data.year=left.data.year
    }
    axios.get(api.leadStats, data).then((res) => {
      if (res.data.code == 200) {
        left.setData({
          leadStats: res.data.data,
        });
        wx.hideLoading();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  bindMoonChange(e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      moonIndex: e.detail.value,
    });

    this.getMyStats(false);
    this.getPageList();
  },
  onLab(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      intentLeve: id,
      pageNum:1
    });
    this.getPageList();
  },

  onJumpPerson(e) {
    let id = e.currentTarget.dataset.id;
    if (id == 1) {
      wx.redirectTo({
        url: "/sub-pages/sales-section-sub/salesSection/person/index",
      });
    }
  },
  cluEchoice(e) {
    const queryPeriod = e.currentTarget.dataset.index;
    const choicename = e.currentTarget.dataset.choicename;
    const month = e.currentTarget.dataset.month;
    const year = e.currentTarget.dataset.year
    console.log(month);
    this.setData({
      queryPeriod: queryPeriod,
      choiceIndex: queryPeriod,
      choicename: choicename,
      newMonth: month,
      year:year
    });
  },
  onJump(e) {
    let id = e.currentTarget.dataset.id;
    // switch (id) {
    //   case 8:
    //   case 9:
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/message/index",
    });
    // break;
    // }

  },
  onJumpClue(e) {
    let id = e.currentTarget.dataset.id;
    // 跳转详情页
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=" + id,
    });
  },
  onClick(e) {
    //写跟进
    let item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve}&customerTagId=${item.customerTagId}`,
    });
  },
  onAddCustom() {
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/addCustom/index",
    });
  },
  bindPickerChange: function (e) {
    console.log("picker发送选择改变，携带值为", e.detail.value);
    this.setData({
      remindIndex: e.detail.value,
    });

    this.getMyStats(false);
    this.getPageList(); 
  },
  onJumpChexk(e) {
    let data = e.currentTarget.dataset;
    let index = data.index;
    if (index == 1) {
      wx.requestSubscribeMessage({
				tmplIds: ['WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
				success(res) {
				},
				fail(res) {
					console.log(res)
				}
			});
      wx.navigateTo({
        url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${data.id}&customerId=${data.customerid}`,
      });
    } else {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=" + data.id,
      });
    }
  },
  phoneCall(e) {
    let tel = e.currentTarget.dataset.tel;
    wx.makePhoneCall({
      phoneNumber: tel,
      success: function () {
        console.log("成功拨打电话");
      },
    });
  },
  getPageList() {
    let _this = this;
    _this.setData({
      toLoad:true
    })
    let leve =
      _this.data.tabList[this.data.intentLeve].name !== "全部"
        ? _this.data.tabList[this.data.intentLeve].name
        : "";
    let type = "";

    switch (this.data.remindIndex) {
      case "0":
        type = "";
        break;
      case "1":
        type = true;
        break;
      case "2":
        type = false;
        break;
    }
    let data = {
      pageSize: _this.data.pageSize,
      pageNum: _this.data.pageNum,
      reminderStatus: type,
      // orderByType: _this.data.orderByType,
      intentLeve: leve,
    };
    if (_this.data.keyword) {
      data.keyword=_this.data.keyword
    }
    if(this.data.moonIndex==0){
      data.timeCycle=this.data.mooonList[this.data.moonIndex].value
    }
    axios.get(api.myPage, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.rows;
        let types = data.length == 10 ? 1 : 2;
        let dtnow;
        if (_this.data.pageNum == 1) {
          dtnow = [];
        } else {
          dtnow = _this.data.clueList;
        }

        _this.setData({
          clueList: dtnow.concat(data),
          types: types,
          toLoad:false
        });
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  cluEpullDown() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      // choicename: "本月",
    });
  },
  getMyStats(isLab) {
    let dataLab;
    if (!isLab) {
      let type = "";
      switch (this.data.remindIndex) {
        case "0":
          type = "";
          break;
        case "1":
          type = true;
          break;
        case "2":
          type = false;
          break;
      }
      dataLab = {
        reminderStatus: type,
      };
      if(this.data.moonIndex==0){
        dataLab.timeCycle=this.data.mooonList[this.data.moonIndex].value
      }
    } else {
      dataLab = {};
    }

    axios.get(api.myStats, dataLab).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        if (isLab) {
          this.setData({
            "intentionList[0].number": data.highIntent,
            "intentionList[1].number": data.mediumIntent,
            "intentionList[2].number": data.lowIntent,
          });
        }
        this.setData({
          "tabList[0].number": data.highIntent,
          "tabList[1].number": data.mediumIntent,
          "tabList[2].number": data.lowIntent,
          "tabList[3].number":
            data.highIntent + data.mediumIntent + data.lowIntent,
        });
      }
    });
  },
  getNotification() {
    axios.get(api.notification, { type: "DELAYED" }).then((res) => {
      if (res.data.code == 200) {
        let data = res.data;
        this.setData({
          tipsList: data.data,
        });
        // console.log(data.data);
      }
    });
  },
      mkList(){//毛客列表
           wx.navigateTo({
             url: '/sub-pages/guest-capital-sub/mkList/mkList?newMonth='+this.data.newMonth+'&year='+this.data.year,
           })
        },
        effective(){//有效
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/effective/effective?newMonth='+this.data.newMonth+'&year='+this.data.year,
      })
        },
        transaction(){//成交
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/transaction/transaction?newMonth='+this.data.newMonth+'&year='+this.data.year,
    })
        },
    bindPickerChange1: function(e) {
      this.setData({
        indexSel: e.detail.value
      })
    },
    bindPickerChange2: function(e) {
      this.setData({
        indexSel1: e.detail.value
      })
    },
    timeTab(e){
      let index=e.currentTarget.dataset.index
      let month=e.currentTarget.dataset.month
      this.setData({
        timeTabIndex:index,
        newMonth:month,
        choicename:'历史'
      })
      if (month == 5) {
        if (!this.data.startDate || !this.data.endDate) {
          const now = new Date();
          const y = now.getFullYear();
          const m = String(now.getMonth() + 1).padStart(2, '0');
          const d = String(now.getDate()).padStart(2, '0');
          const today = `${y}-${m}-${d}`;
          this.setData({ startDate: today, endDate: today });
        }
      }
      this.getnewLeadStats()
    },
    bindStartDateChange(e) {
      this.setData({ startDate: e.detail.value });
      this.getnewLeadStats();
    },
    bindEndDateChange(e) {
      this.setData({ endDate: e.detail.value });
      this.getnewLeadStats();
    },
    getnewLeadStats() {
      //客户线索统计
      let left = this;
      let data = {};
      if (left.data.timeTabIndex == 2) {
        data.queryPeriod = 5;
        data.startDate = left.data.startDate ? left.data.startDate + ' 00:00:00' : undefined;
        data.endDate = left.data.endDate ? left.data.endDate + ' 23:59:59' : undefined;
      } else {
        if (left.data.newMonth == -3) {
          data.queryPeriod = 2;
        }
        if (left.data.newMonth == -1) {
          data.queryPeriod = 0;
        }
        if (left.data.newMonth == -2) {
          data.queryPeriod = 1;
        }
        if (left.data.newMonth != -2 && left.data.newMonth != -1&& left.data.newMonth != -3) {
          data.queryPeriod = 1;
          if(left.data.newMonth==1){
            data.month = 12;
            data.year=left.data.year-1
          }else{
            data.month = left.data.newMonth-1;
            data.year=left.data.year
          }
        }
      }
      axios.get(api.leadStats, data).then((res) => {
        if (res.data.code == 200) {
          left.setData({
            leadStats: res.data.data,
          });
          wx.hideLoading();
        } else {
          wx.showToast({
            title: res.data.msg,
            icon: "none",
            duration: 2000, //持续的时间
          });
        }
      });
    },
    reachtheStore(){
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/ddList/ddList?newMonth='+this.data.newMonth+'&year='+this.data.year,
      })
    },
    sendBack(e){
      let left=this
      let customerId=e.currentTarget.dataset.id
      //退回公海
      wx.showModal({
        title: '提示',
        content: '是否确定退回公海?',
        success: function (res) {
          if (res.confirm) {
            // 用户点击确定后的逻辑处理
            left.getRefundSeas(customerId)
          } else if (res.cancel) {
            // 用户点击取消后的逻辑处理
          }
        },
        fail: function (err) {
          console.error('弹窗失败', err);
          // 弹窗失败的错误处理
        }
      });
      
    },
    getRefundSeas(customerId){
      let left=this
      let data={
        customerId:customerId
      }
      axios.get(api.refundSeas, data).then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: '退回成功',
            icon: "none",
            duration: 2000, //持续的时间
          });
          left.getPageList();
          left.getMyStats(false);
          left.setData({
            pageNum:1
          });
        } else {
          wx.showToast({
            title: res.data.msg,
            icon: "none",
            duration: 2000, //持续的时间
          });
        }
      });
    },
  getDateSixMonthsBefore() {
     // 初始化日期选项，推移六个月的日期
     const dateOptions = [
      // {
      //   month:-1,
      //   name:'本月',
      // },
      // {
      //   month:-3,
      //   name:'当天',
      // },
    ];
        //创建现在的时间
			var data = new Date();
			//获取年
			var year = data.getFullYear();
			//获取月
			var mon = data.getMonth() + 1;
      for (var i = 0; i < 6; i++) {
        if (mon <= 0) {
          year = year - 1;
          mon = mon + 12;
        }
        if (mon < 10) {
          mon = "0" + mon;
        }
        let time= year + "-" + mon;
        let times={
          name:time,
          year:year,
          month:mon
        }
        dateOptions.push(times);
        mon = mon - 1;
      }
      dateOptions.push( {
        month:-2,
        name:'历史',
      },);
      this.setData({ cloeList:dateOptions });
  },
  onInput(e){
    let value=e.detail.value
    this.setData({
      keyword:value
    })
    this.getMyStats(false);
    this.getPageList();
  }
});
