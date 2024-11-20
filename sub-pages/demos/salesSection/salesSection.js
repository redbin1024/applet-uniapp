const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
import * as echarts from "../components/ec-canvas/echarts";
function combo(canvas, width, height) {
  const chart = echarts.init(canvas, null, {
    width: width,
    height: height,
  });
  canvas.setChart(chart);

  var option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          }
        }
      },
      toolbox: {
        feature: {
          dataView: { show: false, readOnly: false },
          magicType: { show: false, type: ['line', 'bar'] },
          restore: { show: false },
          saveAsImage: { show: false }
        }
      },
      legend: {
        data: ['派发人员', '到店人数', '成交人数','成交金额'],
        orient: 'horizontal', // 布局方向，水平
        x: 'left', // 水平安放位置，默认左对齐
        y: 'bottom', // 垂直安放位置，默认顶部
        // 可以通过 top 改为 bottom 使图例在统计图下方
        left: 20 // 调整图例距离统计图的距离
      },
      xAxis: [
        {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisPointer: {
            type: 'shadow'
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '单位:人',
          min: 0,
          max: 250,
          interval: 50,
          axisLabel: {
            formatter: '{value}'
          }
        },
        {
          type: 'value',
          name: '单位:元',
          min: 0,
          max: 25,
          interval: 5,
          axisLabel: {
            formatter: '{value}'
          }
        }
      ],
      series: [
        {
          name: '派发人员',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [
            2.0, 4.9, 7.0, 23.2, 25.6, 76.7, 135.6, 162.2, 32.6, 20.0, 6.4, 3.3
          ],
          itemStyle:{
            color:'#3F6FFF'
          }
        },
        {
          name: '到店人数',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [
            2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3
          ],
          itemStyle:{
            color:'#FF6C11'
          }
        },
        {
          name: '成交人数',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [
            2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3
          ],
          itemStyle:{
            color:'#0BBD71'
          }
        },
        {
          name: '成交金额',
          type: 'line',
          yAxisIndex: 1,
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [2.0, 2.2, 3.3, 4.5, 6.3, 10.2, 20.3, 23.4, 23.0, 16.5, 12.0, 6.2],
          itemStyle:{
            color:'#3F6FFF'
          }
        }
      ]
  };
  chart.setOption(option);
  return chart;
}
function combo1(canvas, width, height) {
  const chart = echarts.init(canvas, null, {
    width: width,
    height: height,
  });
  canvas.setChart(chart);

  var option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          }
        }
      },
      toolbox: {
        feature: {
          dataView: { show: false, readOnly: false },
          magicType: { show: false, type: ['line', 'bar'] },
          restore: { show: false },
          saveAsImage: { show: false }
        }
      },
      legend: {
        data: ['派发人员', '到店人数', '成交人数','成交金额'],
        orient: 'horizontal', // 布局方向，水平
        x: 'left', // 水平安放位置，默认左对齐
        y: 'bottom', // 垂直安放位置，默认顶部
        // 可以通过 top 改为 bottom 使图例在统计图下方
        left: 20 // 调整图例距离统计图的距离
      },
      xAxis: [
        {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisPointer: {
            type: 'shadow'
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '单位:人',
          min: 0,
          max: 250,
          interval: 50,
          axisLabel: {
            formatter: '{value}'
          }
        },
        {
          type: 'value',
          name: '单位:元',
          min: 0,
          max: 25,
          interval: 5,
          axisLabel: {
            formatter: '{value}'
          }
        }
      ],
      series: [
        {
          name: '派发人员',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [
            2.0, 4.9, 7.0, 23.2, 25.6, 76.7, 135.6, 162.2, 32.6, 20.0, 6.4, 3.3
          ],
          itemStyle:{
            color:'#3F6FFF'
          }
        },
        {
          name: '到店人数',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [
            2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3
          ],
          itemStyle:{
            color:'#FF6C11'
          }
        },
        {
          name: '成交人数',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [
            2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3
          ],
          itemStyle:{
            color:'#0BBD71'
          }
        },
        {
          name: '成交金额',
          type: 'line',
          yAxisIndex: 1,
          tooltip: {
            valueFormatter: function (value) {
              return value 
            }
          },
          data: [2.0, 2.2, 3.3, 4.5, 6.3, 10.2, 20.3, 23.4, 23.0, 16.5, 12.0, 6.2],
          itemStyle:{
            color:'#3F6FFF'
          }
        }
      ]
  };
  chart.setOption(option);
  return chart;
}
Page({
  /**
   * 页面的初始数据
   */
  data: {
    newMonth:-1,
    timeTabIndex:1,
    timeTabList:[
      {
        month:-3,
        name:'今日',
      },
      {
        month:-1,
        name:'本月',
      },
      // {
      //   month:-2,
      //   name:'历史',
      // },
    ],
    wzColor:'#ffffff',
    indexSel:0,
    indexSel1:0,
    array:['全部','近一周','近一月','仅一季'],
    ec: {
      onInit: combo,
    },
    ec1: {
      onInit: combo1,
    },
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
      },
      {
        id: 1,
        name: "中意向",
        number: 0,
      },
      {
        id: 2,
        name: "低意向",
        number: 0,
      },
      {
        id: 3,
        name: "全部",
        number: 0,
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
    // this.getPageList();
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
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth((date.getMonth()+1)-6, 1);
      const year = date.getFullYear();
      const month = (date.getMonth() +i).toString().padStart(2, '0');
      let time=`${year}-${month}`
      let times={
        name:time,
        year:year,
        month:month
      }
      dateOptions.push(times);
    }
    dateOptions.push( {
      month:-2,
      name:'历史',
    },);
    this.setData({ cloeList:dateOptions });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getPageList();
    this.getMyStats(true);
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
  },
  cluEconfirm() {
    this.getleadStats();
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
        url: "/pages/salesSection/person/index",
      });
    }
  },
  cluEchoice(e) {
    const queryPeriod = e.currentTarget.dataset.index;
    const choicename = e.currentTarget.dataset.choicename;
    const month = e.currentTarget.dataset.month;
    const year = e.currentTarget.dataset.year
    this.setData({
      queryPeriod: queryPeriod,
      choiceIndex: queryPeriod,
      choicename: choicename,
      month: month,
      year:year
    });
  },
  onJump(e) {
    let id = e.currentTarget.dataset.id;
    // switch (id) {
    //   case 8:
    //   case 9:
    wx.navigateTo({
      url: "/pages/salesSection/message/index",
    });
    // break;
    // }
    // console.log(id);
    // 跳转详情页
    // wx.navigateTo({
    // 	url: '/pages/invitationMake/Alice/Alice?src=' + src,
    // })
  },
  onJumpClue(e) {
    let id = e.currentTarget.dataset.id;
    // 跳转详情页
    wx.navigateTo({
      url: "/pages/salesSection/viewDetail/index?id=" + id,
    });
  },
  onClick(e) {
    //写跟进
    let item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/pages/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve}&customerTagId=${item.customerTagId}`,
    });
  },
  onAddCustom() {
    wx.navigateTo({
      url: "/pages/salesSection/addCustom/index",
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
        url: `/pages/salesSection/remind/index?reminderId=${data.id}&customerId=${data.customerid}`,
      });
    } else {
      wx.navigateTo({
        url: "/pages/salesSection/viewDetail/index?id=" + data.id,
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
             url: '/pages/newGuestCapital/mkList/mkList',
           })
        },
        effective(){//有效
      wx.navigateTo({
        url: '/pages/newGuestCapital/effective/effective',
      })
        },
        transaction(){//成交
    wx.navigateTo({
      url: '/pages/newGuestCapital/transaction/transaction',
    })
        },
    bindPickerChange1: function(e) {
      console.log('picker发送选择改变，携带值为', e.detail.value)
      this.setData({
        indexSel: e.detail.value
      })
    },
    bindPickerChange2: function(e) {
      console.log('picker发送选择改变，携带值为', e.detail.value)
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
      this.getnewLeadStats()
    },
    getnewLeadStats() {
      //客户线索统计
      let left = this;
      let data = {};
      if (left.data.newMonth == -3) {
        data.queryPeriod = 2;
      }
      if (left.data.newMonth == -1) {
        data.queryPeriod = 0;
      }
      if (left.data.newMonth == -2) {
        data.queryPeriod = 1;
      }
      // if (left.data.month != -2 && left.data.month != -1&& left.data.month != -3) {
      //   data.queryPeriod = 1;
      //   data.month = left.data.month;
      //   data.year=left.data.year
      // }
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
        url: '/pages/newGuestCapital/ddList/ddList',
      })
    }
});
