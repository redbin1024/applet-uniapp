const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
import * as echarts from '../components/ec-canvas/echarts';
let chart = null; //echarts实例
function initChart(canvas, width, height) {
  const chart = echarts.init(canvas, null, {
    width: width,
    height: height
  });
  canvas.setChart(chart);

  var option = {
    title: {
      text: '',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: '',
      x: 'right', // 可设定图例在左、右、居中
      y: 'center', // 可设定图例在上、下、居中
      left: 'right'
    },
    series: [
      {
        name: 'Access From',
        type: 'pie',
        radius: '50%',
        center: ['30%', '50%'], // 调整图位置，[0]左右，[1]上下
        data: [
          { value: 60, name: '套餐收入' },
          { value: 15, name: '定金收入' },
          { value: 15, name: '增值服务' },
          { value: 15, name: '其他收入' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        labelLine: {
          normal: {
              show: false,
          }
      },
      label: {
        normal: {
            show: false,
        }
    },
      }
    ]
};
  chart.setOption(option);
  return chart;
}
function histogram(canvas, width, height) {
  const chart = echarts.init(canvas, null, {
    width: width,
    height: height
  });
  canvas.setChart(chart);

  var option = {
    xAxis: {
      type: 'category',
      data: ['美团', '抖音', '私流', '线下', '其他']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [15, 12, 15, 12, 14],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(
            0, 0, 0, 1, // 渐变方向：从上到下
            [
                {offset: 0, color: '#0050FF'},
                {offset: 0.5, color: '#66DEFE'},
                {offset: 1, color: '#66DEFE'}
            ]
        )
      }
      }
    ]
};
  chart.setOption(option);
  return chart;
}
function combo(canvas, width, height) {
  const chart = echarts.init(canvas, null, {
    width: width,
    height: height
  });
  canvas.setChart(chart);

  var option = {
    xAxis: {
      type: 'category',
      data: ['套餐A', '套餐B', '套餐C', '套餐D', '套餐E']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [15, 12, 15, 12, 14],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(
            0, 0, 0, 1, // 渐变方向：从上到下
            [
                {offset: 0, color: '#0050FF'},
                {offset: 0.5, color: '#66DEFE'},
                {offset: 1, color: '#66DEFE'}
            ]
        )
      }
      }
    ]
};
  chart.setOption(option);
  return chart;
}
function staff(canvas, width, height) {
  const chart = echarts.init(canvas, null, {
    width: width,
    height: height
  });
  canvas.setChart(chart);

  var option = {
    xAxis: {
      type: 'category',
      data: ['小李', '小杨', '小李', '小王', '小郭']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [15, 12, 15, 12, 14],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(
            0, 0, 0, 1, // 渐变方向：从上到下
            [
                {offset: 0, color: '#0050FF'},
                {offset: 0.5, color: '#66DEFE'},
                {offset: 1, color: '#66DEFE'}
            ]
        )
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
    choicename2:'本月',
    month:-1,
    month1:-1,
    titleList:[],
    dispatched:[],
    arrived:[],
    completed:[],
    transactionAmount:[],
    titleLists:[],
    transactionAmounts:[],
    dispatcheds:[],
    arriveds:[],
    completeds:[],
    tabIndex:-1,
    tabList:[
      {
        name:'全部',
        index:-1
      },
      {
        name:'已交定金',
        index:0
      },
      {
        name:'已交合同金',
        index:1
      },
      {
        name:'已入住',
        index:2
      },
      {
        name:'已入住',
        index:2
      },
      {
        name:'已入住',
        index:2
      },
      {
        name:'已入住',
        index:2
      },
      {
        name:'已入住',
        index:2
      },
    ],
    tagList:[1,2,3,4,5,6,7,8],
    unfoldShow:true,
    wzColor:'#ffffff',
    ec: {
      onInit: initChart
    },
    zz: {
      onInit: histogram
    },
    tc:{
      onInit:combo
    },
    yg:{
      onInit:staff
    },
    ec2: {
      lazyLoad: true //开启懒加载
    },
    ec1: {
      lazyLoad: true //开启懒加载
    },
    bgColor:'',
    listTab:[
      {
        name:'渠道分析'
      },
      {
        name:'员工管理'
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.echartsComponnet = this.selectComponent('#mychart-dom-bars1');
    this.echartsComponnets = this.selectComponent('#mychart-dom-bars');
    this.getCustomerSourceStats()
    this.getCustomerSalesStats()
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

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
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:'#ffffff'
      })
    }
  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  next(){
    //  wx.navigateTo({
    //    url: '/pages/newGuestCapital/blankPage/blankPage',
    //  })
  },
  unfold(){//展开
    this.setData({
      unfoldShow:!this.data.unfoldShow
    })
  },
  unfolds(){//收起
    this.setData({
      unfoldShow:!this.data.unfoldShow
    })
  },
  getCustomerSourceStats(){//查询每个渠道的客户信息统计
    let left=this
    let data={
      queryPeriod:0
    }
    // if(left.data.month2==-1){
    //   data.queryPeriod=0
    // }
    // if(left.data.month2==-2){
    //   data.queryPeriod=1
    // }
    // console.log(left.data.month2);
    // if(left.data.month2!=-2&&left.data.month2!=-1){
    //   data.queryPeriod=1
    //   data.month=left.data.month2
    //   data.year=left.data.year2
    // }
    axios.get(api.getCustomerSourceStats,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let titleList=[]
        let dispatched=[]
        let arrived=[]
        let completed=[]
        let transactionAmount=[]
          data.forEach(item=>{
            titleList.push(item.source)
            dispatched.push(item.dispatched)
            arrived.push(item.arrived)
            completed.push(item.completed)
            transactionAmount.push(item.transactionAmount)
          })
          left.setData({
            titleLists:titleList,
            transactionAmounts:transactionAmount,
            dispatcheds:dispatched,
            arriveds:arrived,
            completeds:completed
          })
         left.initCharts()
            wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getCustomerSalesStats(){//查询每个销售员的客户统计
    let left=this
    let data={
      queryPeriod:0
    }
    // if(left.data.month1==-1){
    //   data.queryPeriod=0
    // }
    // if(left.data.month1==-2){
    //   data.queryPeriod=1
    // }
    // if(left.data.month1!=-2&&left.data.month1!=-1){
    //   data.queryPeriod=1
    //   data.month=left.data.month1
    //   data.year=left.data.year1
    // }
    axios.get(api.getCustomerSalesStats,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let titleList=[]
        let dispatched=[]
        let arrived=[]
        let completed=[]
        let transactionAmount=[]
          data.forEach(item=>{
            titleList.push(item.salesperson)
            dispatched.push(item.dispatched)
            arrived.push(item.arrived)
            completed.push(item.completed)
            transactionAmount.push(item.transactionAmount)
          })
          left.setData({
            titleList:titleList,
            transactionAmount:transactionAmount,
            dispatched:dispatched,
            arrived:arrived,
            completed:completed
          })
         left.initChart()
            wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
       //初始化echarts图表
initCharts() {
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  this.echartsComponnets.init((canvas, width, height,dpr) => {
    // 初始化图表
    chart = echarts.init(canvas, null, {
      width: width,
      height: height,
      devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
    });
    chart.setOption(this.getOptions())
    return chart;
  });
},
   //初始化echarts图表
initChart() {
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  this.echartsComponnet.init((canvas, width, height,dpr) => {
    // 初始化图表
    chart = echarts.init(canvas, null, {
      width: width,
      height: height,
      devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
    });
    chart.setOption(this.getOption())
    return chart;
  });
},
  getOption() {
    let option = {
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
          data: this.data.titleList,
          axisPointer: {
            type: 'shadow'
          },
          axisLabel: {
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-15//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
        },
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '单位:人',
          axisLabel: {
            formatter: '{value}'
          }
        },
        {
          type: 'value',
          name: '单位:元',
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
          data:this.data.dispatched,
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
          data:this.data.arrived,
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
          data: this.data.completed,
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
          data:this.data.transactionAmount,
          itemStyle:{
            color:'#3F6FFF'
          }
        }
      ]
    }
    return option;
  },
  getOptions() {
    let option = {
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
          data: this.data.titleLists,
          axisPointer: {
            type: 'shadow'
          },
          axisLabel: {
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-15//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
        },
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '单位:人',
          axisLabel: {
            formatter: '{value}'
          }
        },
        {
          type: 'value',
          name: '单位:元',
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
          data:this.data.dispatcheds,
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
          data:this.data.arriveds,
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
          data: this.data.completeds,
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
          data:this.data.transactionAmounts,
          itemStyle:{
            color:'#3F6FFF'
          }
        }
      ]
    }
    return option;
  }
})