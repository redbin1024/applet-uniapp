const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
import * as echarts from '../components/ec-canvas/echarts';
let chart = null; //echarts实例
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tabIndex: 0,
    tabs:['表格','统计图'],
    tabsIndex:0,
    ss:90,
    customerStatsIncome:[],
    ec3: {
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
    this.echartsComponnets1 = this.selectComponent('#mychart-dom-bars2');
    this.getcustomerStatsIncome()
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
  unfold(){
    this.setData({
      showTag:!this.data.showTag
    })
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
getcustomerStatsIncome(){//客户收入统计
  let left=this
  let data={
  }
    data.queryPeriod=0
      data.month=10
      data.year=2024
  axios.get(api.customerStatsIncome,data).then(res => {
    if(res.data.code==200){
      let data=[
        {
          value:0,
          name:'定金收入',
          itemStyle: {color: '#3F6FFF'}
        },
        {
          value:0,
          name:'合同金收入',
          itemStyle: {color: '#62D6BA'}
        },
        {
          value:0,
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
            fontWeight: 'bold'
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
   // 处理点击tab
   tab(e) {
    let index = e.currentTarget.dataset.index;
    // 取新的偏移，完成transition和transform的参数
    this.setData({
      tabIndex: index,
    })
  },
  tabs(e){
    //员工对比
    let index = e.currentTarget.dataset.index;
    // 取新的偏移，完成transition和transform的参数
    this.setData({
      tabsIndex: index,
    })
  },
})