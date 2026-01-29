const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
import * as echarts from '../components/ec-canvas/echarts';
let chart = null; //echarts实例
Page({

  /** 
   * 页面的初始数据
   */
  data: {
    indexSel:0,
    queryPeriod:0,
    choicename:'本月',
    choicename2:'本月',
    choicename3:'本月',
    choicename1:'本月',
    month:'-1',
    year:'',
    month1:'-1',
    year1:'',
    source:'美团',//来源
    sourceList:[],
    amountLists:[],
    dateList:[],
    amountList:[],
    timeCycles:'day',
    customerStatsInterest:[],
    packageName:[],
    num:[],
    customerStatsPackage:[],
    tagGroup:[],
    customerStatsIncome:[],
    customerStats:[],
    cloeList:[],
    cloeList1:[],
    choiceIndex:0,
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
    tabIndex:0,
    tabList:['美团','抖音','小红书','转介绍','自然到店','医院','其他'],
    tagList:[1,2,3,4,5,6,7,8],
    unfoldShow:true,
    wzColor:'#ffffff',
    tc:{
      lazyLoad: true //开启懒加载
    },
    ec8: {
      lazyLoad: true //开启懒加载
    },
    ec7: {
      lazyLoad: true //开启懒加载
    },
    ec6: {
      lazyLoad: true //开启懒加载
    },
    ec5: {
      lazyLoad: true //开启懒加载
    },
    ec4: {
      lazyLoad: true //开启懒加载
    },
    ec3: {
      lazyLoad: true //开启懒加载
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
    this.getDateSixMonthsBefore()
    this.echartsComponnet = this.selectComponent('#mychart-dom-bars1');
    this.echartsComponnets = this.selectComponent('#mychart-dom-bars');
    this.echartsComponnets1 = this.selectComponent('#mychart-dom-bars2');
    this.echartsComponnets2 = this.selectComponent('#mychart-dom-bars3');
    this.echartsComponnets3 = this.selectComponent('#mychart-dom-bars4');
    this.echartsComponnets4 = this.selectComponent('#mychart-dom-bars5');
    this.echartsComponnets5 = this.selectComponent('#mychart-dom-bars6');
    this.echartsComponnets6 = this.selectComponent('#mychart-dom-bars7');
    this.echartsComponnets7 = this.selectComponent('#mychart-dom-bars8');
    this.getcustomerStatsLead()//客户线索统计
    this.getcustomerStatsIncome()
    this.getTagGroup()//标签分类
    this.getCustomerStatsPackage()//套餐统计
    this.getCustomerStatsInterest()//意向占比
    this.getStoreDay()//渠道分析
    this.getSourceDar()//渠道对比
    // this.getCustomerSourceList()
    // const dateOptions1 = [
    //   {
    //     month:-1,
    //     name:'本月',
    //   },
    //   {
    //     month:-3,
    //     name:'当天',
    //   },
    // ];
    // const dateOptions = [
    //   {
    //     month:-1,
    //     name:'本月',
    //   },
    // ];
    // for (let i = 5; i >= 0; i--) {
    //   const date = new Date();
    //   date.setMonth((date.getMonth()+1) -6, 1);
    //   const year = date.getFullYear();
    //   const month = (date.getMonth() +i).toString().padStart(2, '0');
    //   let time=`${year}-${month}`
    //   let times={
    //     name:time,
    //     year:year,
    //     month:month
    //   }
    //   dateOptions.push(times);
    //   dateOptions1.push(times)
    // }
    // dateOptions.push( {
    //   month:-2,
    //   name:'历史',
    // },);
    // dateOptions1.push( {
    //   month:-2,
    //   name:'历史',
    // },);
    // this.setData({ cloeList:dateOptions,
    //   cloeList1:dateOptions1,
    //  });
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
    let source=e.currentTarget.dataset.item
    console.log(source);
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
      this.getStoreDay()
      this.getSourceDar()
      this.getCustomerStatsPackage()
      this.getcustomerStatsIncome()
  },
  next(){
    //  wx.navigateTo({
    //    url: '/sub-pages/guest-capital-sub/newGuestCapital/blankPage/blankPage',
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
  IntentionRatio(){//意向占比
    wx.navigateTo({
      url: '/sub-pages/demos/IntentionRatio/IntentionRatio',
    })
  },
        //初始化echarts图表
        initCharts5() {
          //如果是二次赋值，就需要先清空，避免bug
          if(this.chart){
            chart.clear(); 
          }
          this.echartsComponnets6.init((canvas, width, height,dpr) => {
            // 初始化图表
            chart = echarts.init(canvas, null, {
              width: width,
              height: height,
              devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
            });
            chart.setOption(this.getOptions5())
            return chart;
          });
        },
      //初始化echarts图表
      initCharts4() {
        //如果是二次赋值，就需要先清空，避免bug
        if(this.chart){
          chart.clear(); 
        }
        this.echartsComponnets4.init((canvas, width, height,dpr) => {
          // 初始化图表
          chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
          });
          chart.setOption(this.getOptions4())
          return chart;
        });
      },
         //初始化echarts图表
initCharts1() {
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  this.echartsComponnets1.init((canvas, width, height,dpr) => {
    // 初始化图表
    chart = echarts.init(canvas, null, {
      width: width,
      height: height,
      devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
    });
    chart.setOption(this.getOptions1())
    return chart;
  });
},
         //初始化echarts图表
         initCharts2() {
          //如果是二次赋值，就需要先清空，避免bug
          if(this.chart){
            chart.clear(); 
          }
          this.echartsComponnets2.init((canvas, width, height,dpr) => {
            // 初始化图表
            chart = echarts.init(canvas, null, {
              width: width,
              height: height,
              devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
            });
            chart.setOption(this.getOptions2())
            return chart;
          });
        },
         //初始化echarts图表
         initCharts3() {
          //如果是二次赋值，就需要先清空，避免bug
          if(this.chart){
            chart.clear(); 
          }
          this.echartsComponnets3.init((canvas, width, height,dpr) => {
            // 初始化图表
            chart = echarts.init(canvas, null, {
              width: width,
              height: height,
              devicePixelRatio: dpr //清晰度 使canvas的图表更加清晰
            });
            chart.setOption(this.getOptions3())
            return chart;
          });
        },
       //初始化echarts图表
initCharts() {
  //如果是二次赋值，就需要先清空，避免bug
  if(this.chart){
    chart.clear(); 
  }
  this.echartsComponnets5.init((canvas, width, height,dpr) => {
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
  this.echartsComponnets7.init((canvas, width, height,dpr) => {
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
        trigger: 'none',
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
        data: ['客资人数', '到店人数', '成交人数'],
        orient: 'horizontal', // 布局方向，水平
        x: 'right', // 水平安放位置，默认左对齐
        y: 'top', // 垂直安放位置，默认顶部
        // 可以通过 top 改为 bottom 使图例在统计图下方
        left: 60 // 调整图例距离统计图的距离
      },
      xAxis: [
        {
          type: 'category',
          data: this.data.sourceList,
          axisPointer: {
            type: 'shadow'
          },
          axisLabel: {
            align: 'center', // 设置标签文字居中
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
            margin: 10, // 调整标签与轴线之间的距离
        },
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '单位:人',
          axisLabel: {
            formatter: '{value}',
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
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
            color:'#3F6FFF',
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
            color:'#F76A75',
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
            color:'#1CBF87',
            barBorderRadius:[2,2,2,2] ,
          }
        }
      ]
    }
    return option;
  },
  getOptions() {
    let option = {
      tooltip: {
        trigger: 'none',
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
        data: ['客资人数', '到店人数', '成交人数'],
        orient: 'horizontal', // 布局方向，水平
        x: 'right', // 水平安放位置，默认左对齐
        y: 'top', // 垂直安放位置，默认顶部
        // 可以通过 top 改为 bottom 使图例在统计图下方
        left: 60 // 调整图例距离统计图的距离
      },
      xAxis: [
        {
          type: 'category',
          data: this.data.dateList,
          axisPointer: {
            type: 'shadow'
          },
          axisLabel: {
            align: 'center', // 设置标签文字居中
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
            margin: 10, // 调整标签与轴线之间的距离
        },
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '单位:人',
          axisLabel: {
            formatter: '{value}',
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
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
          data:this.data.dispatcheds,
          itemStyle:{
            color:'#3F6FFF',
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
          data:this.data.arriveds,
          itemStyle:{
            color:'#F76A75',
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
          data: this.data.completeds,
          itemStyle:{
            color:'#1CBF87',
            barBorderRadius:[2,2,2,2] ,
          }
        },
      ]
    }
    return option;
  },
  getOptions1(){
    var option = {
      title: {
        text: '',
        left: 'center'
      },
      tooltip: {
        trigger: 'none'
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
          radius: '70%',
          center: ['30%', '50%'], // 调整图位置，[0]左右，[1]上下
          data: this.data.customerStatsIncome,
          emphasis: {
            // itemStyle: {
            //   shadowBlur: 10,
            //   shadowOffsetX: 0,
            //   shadowColor: 'rgba(0, 0, 0, 0.5)'
            // }
          },
          labelLine: {
            normal: {
                show: false,
            }
        },
        label: {
          normal: {
              show: true,
              position: 'inside', // 在饼图内部显示标签
              formatter: function (params) {
                // 当数据为0时不显示任何内容
                if (params.value === 0) {
                    return '';
                } else {
                    // 显示百分比
                    return params.percent + '%';
                }
            }
          }
      },
        }
      ]
  };
    return option;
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
  bindPickerChange: function(e) {//下拉框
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
  }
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
            itemStyle: {color: '#3F6FFF'}
          },
          {
            value:res.data.data.contractAmount,
            name:'合同金收入',
            itemStyle: {color: '#62D6BA'}
          },
          {
            value:res.data.data.otherAmount,
            name:'其他',
            itemStyle: {color: '#F96A75'}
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
        data.forEach(item=>{
          packageName.push(item.packageName)
          num.push(item.num)
        })
          left.setData({
            packageName:packageName,
            num:num
          })
          left.initCharts2()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getOptions2(){
    var option = {
      xAxis: {
        type: 'category',
        data: this.data.packageName,
        axisLabel: {
          align: 'center', // 设置标签文字居中
          interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
          rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
          margin: 10, // 调整标签与轴线之间的距离
      },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          data: this.data.num,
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
  return option
  },

  getOptions3(){//意向度统计
    var option = {
      title: {
        text: '',
        left: 'center'
      },
      tooltip: {
        trigger: 'none'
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
          radius: '70%',
          center: ['30%', '50%'], // 调整图位置，[0]左右，[1]上下
          data: this.data.customerStatsInterest,
          emphasis: {
            // itemStyle: {
            //   shadowBlur: 10,
            //   shadowOffsetX: 0,
            //   shadowColor: 'rgba(0, 0, 0, 0.5)'
            // }
          },
          labelLine: {
            normal: {
                show: false,
            }
        },
        label: {
          normal: {
            show: true,
            position: 'inside', // 在饼图内部显示标签
            formatter: function (params) {
              // 当数据为0时不显示任何内容
              if (params.value === 0) {
                  return '';
              } else {
                  // 显示百分比
                  return params.percent + '%';
              }
          }
          }
      },
        }
      ]
  };
    return option;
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
             itemStyle: {color: '#3F6FFF'}
            },
            {
              value:res.data.data.mediumIntent,
              name:'中意向',
              itemStyle: {color: '#F96A75'}
             },
             {
              value:res.data.data.lowIntent,
              name:'低意向',
              itemStyle: {color: '#F9D967'}
             },
          ]
            left.setData({
              customerStatsInterest:data
            })
            left.initCharts3()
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
  getOptions4(){//渠道分析
   var option={
    xAxis: {
      type: 'category',
      data: this.data.dateList,
      axisPointer: {
        type: 'shadow'
      },
      axisLabel: {
        align: 'center', // 设置标签文字居中
        interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
        rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
        margin: 10, // 调整标签与轴线之间的距离
    },
    },
    yAxis: 
      {
        type: 'value',
        name: '单位:万/元',
        axisLabel: {
          formatter: '{value}',
          interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
          rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
        }
      },
    series: [
      {
        data: this.data.amountList,
        type: 'line'
      }
    ]
   };
   return option
  },
  getOptions5(){//渠道对比
    var option={
     xAxis:
     {
      type: 'category',
      data: this.data.sourceList,
      axisPointer: {
        type: 'shadow'
      },
      axisLabel: {
        align: 'center', // 设置标签文字居中
        interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
        rotate:-15,//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
        margin: 10, // 调整标签与轴线之间的距离
    },
    },
     yAxis: 
       {
         type: 'value',
         name: '单位:万/元',
         axisLabel: {
           formatter: '{value}',
           interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
           rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
         }
       },
     series: [
       {
         data: this.data.amountLists,
         type: 'line'
       }
     ]
    };
    return option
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
      if(left.data.source){
       data.source=left.data.source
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
            left.initCharts4()
            left.initCharts()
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
            left.initCharts5()
            left.initChart()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getCustomerSourceList(){//查询客户来源列表
    let left=this
    axios.get(api.customerSourceList).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              tabList:data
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
    mkList(){//毛客列表
           wx.navigateTo({
             url: '/sub-pages/guest-capital-sub/newGuestCapital/mkList/mkList?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
           })
        },
        effective(){//有效
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/effective/effective?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
      })
        },
        transaction(){//成交
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/newGuestCapital/transaction/transaction?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
    })
        },
    reachtheStore(){
      wx.navigateTo({
        url: '/sub-pages/guest-capital-sub/newGuestCapital/ddList/ddList?newMonth='+this.data.month1+'&year='+this.data.year1+'&source='+this.data.source,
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
   }
})