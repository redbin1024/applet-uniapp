const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
let echarts = null; // 异步加载 echarts 实例
let chart = null; //echarts实例
function getEcharts(callback) {
  if (echarts) {
    callback();
  } else {
    require.async('../../ec-canvas-sub/ec-canvas/echarts.js').then(module => {
      echarts = module;
      callback();
    }).catch(err => {
      console.error("加载 echarts 失败:", err);
    });
  }
}
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tableList:[],
    date1:'',
    date2:'',
    bgColor:'#ffffff',
    customerList:[],
    sourceList:[],
    amountLists:[],
    dispatched:[],
    arrived:[],
    completed:[],
    customerStatsInterest:[],
    choicename:'本月',
    choicename2:'本月',
    choicename3:'本月',
    month:'-1',
    year:'',
    tagGroup:[],
    customerStats:[],
    month1:'-1',
    year1:'',
    indexSel:0,
    queryPeriod:0,
    choicename1:'本月',
    cloeList:[],
    cloeList1:[],
    tabList: [],
    dateList:[],
    amountList:[],
    dispatcheds:[],
    arriveds:[],
    completeds:[],
    tabIndex: 0,
    tabs:['表格','统计图'],
    tabsIndex:0,
    ss:90,
    customerStatsIncome:[],
    ec3: {
      lazyLoad: true //开启懒加载
    },
    ec4: {
      lazyLoad: true //开启懒加载
    },
    ec6: {
      lazyLoad: true //开启懒加载
    },
    ec7: {
      lazyLoad: true //开启懒加载
    },
    tagList:[
      {
        name:'预算低',
        num:'1234'
      },
      {
        name:'预算低预算低',
        num:'1234'
      },
      {
        name:'预算低预算',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      },
      {
        name:'预算低预',
        num:'1234'
      }
    ],
    showTag:false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getCustomerSourceList()//线索来源tab
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    this.cacheChartComponents();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff',
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'#ffffff',
      })
    }
  },
  unfold(){
    this.setData({
      showTag:!this.data.showTag
    })
  },
cacheChartComponents() {
  this.echartsComponnets1 = this.selectComponent('#mychart-dom-bars2');
  this.echartsComponnets2 = this.selectComponent('#mychart-dom-bars3');
  this.echartsComponnets3 = this.selectComponent('#mychart-dom-bars4');
  this.echartsComponnets7 = this.selectComponent('#mychart-dom-bars7');
  this.echartsComponnets5 = this.selectComponent('#mychart-dom-bars6');
},
ensureChartComponent(key, selector, retryMethod, retryCount) {
  const component = this[key] || this.selectComponent(selector);
  if (component) {
    this[key] = component;
    return component;
  }
  if (typeof retryMethod === 'function' && retryCount < 3) {
    setTimeout(() => {
      wx.nextTick(() => {
        retryMethod.call(this, retryCount + 1);
      });
    }, 50);
  }
  return null;
},
             //初始化echarts图表
initCharts3(retryCount = 0) { 
  const component = this.ensureChartComponent('echartsComponnets3', '#mychart-dom-bars4', this.initCharts3, retryCount);
  if (!component) {
    return;
  }
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  getEcharts(() => {
    component.init((canvas, width, height,dpr) => {
      // 初始化图表
      chart = echarts.init(canvas, null, {
        width: width,
        height: height,
        devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
      });
      chart.setOption(this.getOptions3())
      return chart;
    });
  });
},
          //初始化echarts图表
initCharts(retryCount = 0) {
  const component = this.ensureChartComponent('echartsComponnets5', '#mychart-dom-bars6', this.initCharts, retryCount);
  if (!component) {
    return;
  }
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  getEcharts(() => {
    component.init((canvas, width, height,dpr) => {
      // 初始化图表
      chart = echarts.init(canvas, null, {
        width: width,
        height: height,
        devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
      });
      chart.setOption(this.getOptions())
      return chart;
    });
  });
},
            //初始化echarts图表
initCharts1(retryCount = 0) {
  const component = this.ensureChartComponent('echartsComponnets1', '#mychart-dom-bars2', this.initCharts1, retryCount);
  if (!component) {
    return;
  }
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  getEcharts(() => {
    component.init((canvas, width, height,dpr) => {
      // 初始化图表
      chart = echarts.init(canvas, null, {
        width: width,
        height: height,
        devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
      });
      chart.setOption(this.getOptions1())
      return chart;
    });
  });
},
            //初始化echarts图表
            initCharts2(retryCount = 0) {
             const component = this.ensureChartComponent('echartsComponnets7', '#mychart-dom-bars7', this.initCharts2, retryCount);
             if (!component) {
               return;
             }
             //如果是二次赋值，就需要先清空，避免bug
             if(this.chart){
               chart.clear(); 
             }
             getEcharts(() => {
               component.init((canvas, width, height,dpr) => {
                 // 初始化图表
                 chart = echarts.init(canvas, null, {
                   width: width,
                   height: height,
                   devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
                 });
                 chart.setOption(this.getOptions2())
                 return chart;
               });
             });
           },
          getOptions2(){
            var option = {
              textStyle: { color: '#64748b' },
				xAxis: [
					{
					  type: 'category',
					  data: this.data.sourceList,
					  axisPointer: {
						type: 'shadow'
					  },
					  axisLabel: {
						color: '#64748b',
						interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
						rotate:-15//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
					},
					  axisLine: {
						lineStyle: { color: '#cbd5e1' }
					  }
					}
				  ],
              yAxis: [
                {
                  type: 'value',
                  name: '单位:万/元',
                  nameTextStyle: { color: '#64748b' },
                  axisLabel: {
                    formatter: '{value}',
                    color: '#64748b',
                    interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
                    rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
                  },
                  axisLine: {
                    lineStyle: { color: '#cbd5e1' }
                  },
                  splitLine: {
                    lineStyle: { color: 'rgba(37,99,235,0.10)' }
                  }
                }
              ],
              series: [
                {
                  data: this.data.amountLists,
                  type: 'line',
                  areaStyle: {
                    color: 'rgba(6,182,212,0.14)'
                  },
                  itemStyle: {
                    color: '#06b6d4'
                }
                }
              ]
          };
            return option;
          },
getcustomerStatsIncome(){//客户收入统计
  let left=this
    let data={
    }
    if(left.data.month1==-1){
      data.queryPeriod=0
    }
    if(left.data.month1==-2){
      data.queryPeriod=1
    }
    if(left.data.month1==-3){
      data.queryPeriod=2
    }
    if(left.data.month1!=-2&&left.data.month1!=-1&&left.data.month1!=-3){
      data.queryPeriod=1
      if(left.data.month1==1){
        data.month=12
        data.year=left.data.year1-1
      }else{
        data.month=left.data.month1-1
        data.year=left.data.year1
      }
    }
      if(left.data.source){
       data.source=left.data.source
      }
    axios.get(api.customerStatsIncome,data).then(res => {
      if(res.data.code==200){
        let data=[
          {
            value:res.data.data.depositAmount,
            name:'定金收入',
            itemStyle: {color: '#06b6d4'}
          },
          {
            value:res.data.data.contractAmount,
            name:'合同金收入',
            itemStyle: {color: '#3b82f6'}
          },
          {
            value:res.data.data.otherAmount,
            name:'其他',
            itemStyle: {color: '#8b5cf6'}
          },
        ]
          left.setData({
            customerStatsIncome:data
          })
          left.initCharts1()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
},
getOptions3(){
  var option = {
    tooltip: {
      trigger: 'none'
    },
    legend: {
     show:false
    },
    series: [
      {
        name: 'Access From',
        type: 'pie',
        radius: ['60%', '95%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#1e293b'
          }
        },
        labelLine: {
          show: false
        },
        data: this.data.customerStatsInterest
      }
    ],
};
  return option;
},
getOptions1(){
  var option = {
    tooltip: {
      trigger: 'none'
    },
    legend: {
     show:false
    },
    series: [
      {
        name: 'Access From',
        type: 'pie',
        radius: ['60%', '95%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold',
            color: '#1e293b'
          }
        },
        labelLine: {
          show: false
        },
        data: this.data.customerStatsIncome
      }
    ],
  //   graphic: {
  //     type: 'text',
  //     left: 'center',
  //     top: 'center',
  //     style: {
  //         text: '中心内容',
  //         textAlign: 'center',
  //         fill: '#000',
  //         fontSize: 20
  //     }
  // }
};
  return option;
},
getOptions() {
  let option = {
    textStyle: { color: '#64748b' },
    tooltip: {
      trigger: 'none',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#94a3b8'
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
      data: ['客资人数', '到店人数', '成交人数'],
      orient: 'horizontal', // 布局方向，水平
      x: 'right', // 水平安放位置，默认左对齐
      y: 'top', // 垂直安放位置，默认顶部
      // 可以通过 top 改为 bottom 使图例在统计图下方
      left: 60, // 调整图例距离统计图的距离
      textStyle: { color: '#64748b' }
    },
    xAxis: [
      {
        type: 'category',
        data: this.data.sourceList,
        axisPointer: {
          type: 'shadow'
        },
        axisLabel: {
          color: '#64748b',
          interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
          rotate:-15//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
      },
        axisLine: {
          lineStyle: { color: '#cbd5e1' }
        }
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: '单位:人',
        nameTextStyle: { color: '#64748b' },
        axisLabel: {
          formatter: '{value}',
          color: '#64748b',
          interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
          rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
        },
        axisLine: {
          lineStyle: { color: '#cbd5e1' }
        },
        splitLine: {
          lineStyle: { color: 'rgba(37,99,235,0.10)' }
        }
      }
    ],
    series: [
      {
        name: '客资人数',
        type: 'bar',
        tooltip: {
          valueFormatter: function (value) {
            return value 
          }
        },
        data:this.data.dispatched,
        itemStyle:{
          color:'#3b82f6',
          barBorderRadius:[2,2,2,2] ,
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
        data:this.data.arrived,
        itemStyle:{
          color:'#06b6d4',
          barBorderRadius:[2,2,2,2] ,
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
        data: this.data.completed,
        itemStyle:{
          color:'#8b5cf6',
          barBorderRadius:[2,2,2,2] ,
        }
      },
    ]
  }
  return option;
},
   // 处理点击tab
  tab(e){
    let index=e.currentTarget.dataset.index
    let source=e.currentTarget.dataset.item
    this.setData({
      tabIndex:index,
      source:source,
      indexSel:0,
      queryPeriod:0,
      choicename:'本月',
      month:'-1',
      year:'',
    })
      this.getcustomerStatsLead()
      this.getCustomerStatsInterest()
      // this.getStoreDay()
      this.getSourceDar()
      this.getCustomerStatsPackage()
      this.getcustomerStatsIncome()
  },
  tabs(e){
    //员工对比
    let index = e.currentTarget.dataset.index;
    // 取新的偏移，完成transition和transform的参数
    this.setData({
      tabsIndex: index,
    })
    if(index==1){
      wx.nextTick(() => {
        this.cacheChartComponents();
        this.getSourceDar()
        this.getStoreDay()
      });
    }
  },
  getStoreDay(){//每日客户统计
    let left=this
    let data={
    }
    if(left.data.month==-1){
      data.queryPeriod=0
    }
    if(left.data.month==-2){
      data.queryPeriod=1
    }
    if(left.data.month!=-2&&left.data.month!=-1){
      data.queryPeriod=1
      if(left.data.month==1){
        data.month=12
        data.year=left.data.year-1
      }else{
        data.month=left.data.month-1
        data.year=left.data.year
      }
    }
      if(left.data.followerId){
       data.followerId=left.data.followerId
      }
    axios.get(api.storeDay,data).then(res => {
      if(res.data.code==200){
        let dateList=[]
        let amountList=[]
        let dispatcheds=[]
        let arriveds=[]
        let completeds=[]
        res.data.data.forEach(item=>{
          dateList.push(item.date)
          amountList.push(item.transactionAmount/10000)
          dispatcheds.push(item.dispatched)
          arriveds.push(item.arrived)
          completeds.push(item.completed)
        })
            left.setData({
              dateList:dateList,
              amountList:amountList,
              dispatcheds:dispatcheds,
              arriveds:arriveds,
              completeds:completeds
            })
            if(left.data.tabsIndex==1){
              left.initCharts()
            }
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getCustomerSourceList(){//查询客户来源列表tab
    let left=this
    axios.get(api.customerSourceList).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              tabList:data,
              source:data[0]
            })
            console.log(data[0]);
            left.getDateSixMonthsBefore()
            left.getcustomerStatsIncome()
            left.getcustomerStatsLead()//线索数据
            left.getTagGroup()//标签分类
            left.getCustomerStatsInterest()//意向占比
            left.getSourceDar()
            left.getCustomerStatsPackage()
            left.getCustomerSalesTable()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getcustomerStatsLead(){//客户线索统计
    let left=this
    let data={
    }
    if(left.data.month1==-1){
      data.queryPeriod=0
    }
    if(left.data.month1==-2){
      data.queryPeriod=1
    }
    if(left.data.month1==-3){
      data.queryPeriod=2
    }
    if(left.data.month1!=-2&&left.data.month1!=-1&&left.data.month1!=-3){
      data.queryPeriod=1
      if(left.data.month1==1){
        data.month=12
        data.year=left.data.year1-1
      }else{
        data.month=left.data.month1-1
        data.year=left.data.year1
      }
    }
      if(left.data.source){
       data.source=left.data.source
      }
    axios.get(api.customerStatsLead,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
          left.setData({
            customerStats:data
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
  getDateSixMonthsBefore() {
    // 初始化日期选项，推移六个月的日期
    const dateOptions1 = [
      {
        month:-1,
        name:'本月',
      },
      {
        month:-3,
        name:'当天',
      },
    ];
    const dateOptions = [
      {
        month:-1,
        name:'本月',
      },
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
       dateOptions1.push(times)
       mon = mon - 1;
   }
   dateOptions.push( {
     month:-2,
     name:'历史',
   },);
   dateOptions1.push( {
     month:-2,
     name:'历史',
   },);
   this.setData({ cloeList:dateOptions ,
     cloeList1:dateOptions1 });
 },
 bindPickerChange1: function(e) {//下拉框
  let type=e.currentTarget.dataset.type//1线索搜索 2意向占比 3渠道分析 4渠道对比
  let value=e.detail.value
  let cloeList=this.data.cloeList1
  let queryPeriod=value
  const choicename =cloeList[value].name
const month = cloeList[value].month
const year = cloeList[value].year
this.setData({
  indexSel: e.detail.value,
  queryPeriod:queryPeriod,
  choicename1:choicename,
  month1:month,
  year1:year
})
//线索数据下拉查询
  this.getcustomerStatsLead()
  this.getcustomerStatsIncome()
},
getTagGroup(){//标签分类统计
  let left=this
  let data={
    queryPeriod:1
  }
  axios.get(api.tagGroup,data).then(res => {
    if(res.data.code==200){
        left.setData({
          tagGroup:res.data.data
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
bindPickerChange: function(e) {//下拉框
  this.setData({
    date1:'',
    date2:'',
  })
  let type=e.currentTarget.dataset.type//1线索搜索 2意向占比 3渠道分析 4渠道对比
  let value=e.detail.value
  let cloeList=this.data.cloeList
  let queryPeriod=value
  const choicename =cloeList[value].name
const month = cloeList[value].month
const year = cloeList[value].year
this.setData({
  indexSel: e.detail.value,
  queryPeriod:queryPeriod,
  // choicename:choicename,
  month:month,
  year:year
})
if(type==2){//2意向占比下拉查询
this.setData({
  choicename:choicename,
})
  this.getCustomerStatsInterest()
}else if(type==3){//渠道分析下拉查询
  this.setData({
    choicename2:choicename,
  })
this.getStoreDay()
}else if(type==4){//4渠道对比下拉查询 
  this.setData({
    choicename3:choicename,
  })
  this.getSourceDar()
  this.getCustomerSalesTable()
  // this.getStoreDay()
}
},
getCustomerStatsInterest(){//意向度统计
  let left=this
  let data={
  }
  if(left.data.month==-1){
    data.queryPeriod=0
  }
  if(left.data.month==-2){
    data.queryPeriod=1
  }
  if(left.data.month!=-2&&left.data.month!=-1){
    data.queryPeriod=1
    if(left.data.month==1){
      data.month=12
      data.year=left.data.year-1
    }else{
      data.month=left.data.month-1
      data.year=left.data.year
    }
  }
    if(left.data.source){
     data.source=left.data.source
    }
  axios.get(api.customerStatsInterest,data).then(res => {
    if(res.data.code==200){
      if (res.data.data) {
        let data=[
          {
           value:res.data.data.highIntent,
           name:'高意向',
           itemStyle: {color: '#3b82f6'}
          },
          {
            value:res.data.data.mediumIntent,
            name:'中意向',
            itemStyle: {color: '#8b5cf6'}
           },
           {
            value:res.data.data.lowIntent,
            name:'低意向',
            itemStyle: {color: '#06b6d4'}
           },
        ]
          left.setData({
            customerStatsInterest:data
          })
          // left.initCharts3()
      }
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
  })
},
getSourceDar(){//每个渠道的客户统计
  let left=this
  let data={
  }
  if(left.data.date1&&left.data.date2){
    data.queryPeriod=5
    data.startDate=left.data.date1
    data.endDate=left.data.date2
  }else{
  if(left.data.month==-1){
    data.queryPeriod=0
  }
  if(left.data.month==-2){
    data.queryPeriod=1
  }
  if(left.data.month!=-2&&left.data.month!=-1&&left.data.month!=-3){
    data.queryPeriod=1
    if(left.data.month==1){
      data.month=12
      data.year=left.data.year-1
    }else{
      data.month=left.data.month-1
      data.year=left.data.year
    }
  }
}
    if(left.data.source){
     data.source=left.data.source
    }
  axios.get(api.sourceDar,data).then(res => {
    if(res.data.code==200){
      let sourceList=[]
      let amountLists=[]
      let dispatched=[]
      let arrived=[]
      let completed=[]
      res.data.data.forEach(item=>{
        sourceList.push(item.source)
        amountLists.push(item.transactionAmount/10000)
        dispatched.push(item.dispatched)
        arrived.push(item.arrived)
        completed.push(item.completed)
      })
          left.setData({
            sourceList:sourceList,
            amountLists:amountLists,
            dispatched:dispatched,
            arrived:arrived,
            completed:completed
          })
          if(left.data.tabsIndex==1){
            left.initCharts2()
            left.initCharts()
          }
        }else{
          wx.showToast({
            title:  res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
  })
},
getCustomerStatsPackage(){//套餐收入统计
  let left=this
  let data={
  }
  if(left.data.source){
    data.source=left.data.source
  }
  axios.get(api.customerStatsPackage,data).then(res => {
    if(res.data.code==200){
      let data=res.data.data
      let packageName=[]
      let num=[]
      let customerList=[]
      data.forEach(item=>{
        packageName.push(item.packageName)
        num.push(item.num)
        customerList.push({
          packageName:item.packageName,
          num:item.num
        })
      })
        left.setData({
          packageName:packageName,
          num:num,
          customerList:customerList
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
bindDateChanges(e){
  let date=e.detail.value
  this.setData({
    date1:date
  })
},
bindDateChanges1(e){
 let date=e.detail.value
 this.setData({
   date2:date
 })
},
getCustomerSalesTable(){
 //查询每个销售员的客户统计-表格
 let left=this
 let data={
 }
 if(left.data.date1&&left.data.date2){
  data.queryPeriod=5
  data.startDate=left.data.date1
  data.endDate=left.data.date2
}else{
if(left.data.month==-1){
  data.queryPeriod=0
}
if(left.data.month==-2){
  data.queryPeriod=1
}
if(left.data.month!=-2&&left.data.month!=-1&&left.data.month!=-3){
  data.queryPeriod=1
  if(left.data.month==1){
    data.month=12
    data.year=left.data.year-1
  }else{
    data.month=left.data.month-1
    data.year=left.data.year
  }
}
}
  if(left.data.source){
   data.source=left.data.source
  }
 axios.get(api.getCustomerSourceTable,data).then(res => {
   if(res.data.code==200){
     let data=res.data.data
        left.setData({
          tableList:data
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
sel(){
 this.getCustomerSalesTable()
 this.getSourceDar()
},
mkList(){//毛客列表
         wx.navigateTo({
           url: '/sub-pages/guest-capital-sub/mkList/mkList?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
         })
      },
      effective(){//有效
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/effective/effective?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
    })
      },
      transaction(){//成交
  wx.navigateTo({
    url: '/sub-pages/guest-capital-sub/transaction/transaction?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
  })
      },
  reachtheStore(){
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/ddList/ddList?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
    })
  },
  tag(e){
    //标签分类
    let name=e.currentTarget.dataset.name
    let num=e.currentTarget.dataset.num
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/classifyTag/index?name='+name+'&num='+num+'&id='+id,
    })
  }
})
