// sub-pages/demos/employeeAnalysis/index.js
import * as echarts from '../components/ec-canvas/echarts';
let chart = null; //echarts实例
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tc:{
      lazyLoad: true //开启懒加载
    },
    date1:'',
    date2:'',
    tabList: [
      {
        name:'销售A'
      },
      {
        name:'销售B'
      },
      {
        name:'销售C'
      },
      {
        name:'销售D'
      },
      {
        name:'销售E'
      },
      {
        name:'销售F'
      },
      {
        name:'销售G'
      },
      {
        name:'销售H'
      }
    ],
    tabIndex: 0,
    tabs:['表格','统计图'],
    tabsIndex:0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.echartsComponnets2 = this.selectComponent('#mychart-dom-bars3');
    this.initCharts2()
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
  bindDateChanges: function (e) {
    this.setData({
      date1: e.detail.value,
    });
  },
  bindDateChanges1: function (e) {
    this.setData({
      date2: e.detail.value,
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
    getOptions2(){
      var option = {
        tooltip: {
          trigger: 'item'
        },
        legend: {
          top: '5%',
          left: 'center'
        },
        series: [
          {
            name: 'Access From',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 40,
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: [
              { value: 1048, name: 'Search Engine' },
              { value: 735, name: 'Direct' },
              { value: 580, name: 'Email' },
              { value: 484, name: 'Union Ads' },
              { value: 300, name: 'Video Ads' }
            ]
          }
        ]
    };
    return option
    },
})