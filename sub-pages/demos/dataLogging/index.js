const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
import * as echarts from '../components/ec-canvas/echarts';
let chart = null; //echarts实例
Page({

  /**
   * 页面的初始数据
   */
  data: {
    selectedYearMonth:'',
    sourceList:[],
    amountLists:[],
    dispatched:[],
    arrived:[],
    completed:[],
    ec7: {
      lazyLoad: true //开启懒加载
    },
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getSourceDar()
    this.echartsComponnets7 = this.selectComponent('#mychart-dom-bars7');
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
      //初始化echarts图表
      initCharts2() {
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
          chart.setOption(this.getOptions2())
          return chart;
        });
      },
      getOptions2(){
        var option = {
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data:this.data.sourceList
          },
          yAxis: [
            {
              type: 'value',
              name: '单位:kg/日龄',
              axisLabel: {
                formatter: '{value}',
                interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
                rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
              }
            }
          ],
          series: [
            {
              data: this.data.amountLists,
              type: 'line',
              areaStyle: {},
              itemStyle: {
                color: '#b1c0ec'  // 设置面积图颜色为红色
            }
            }
          ]
      };
        return option;
      },
      getSourceDar(){//每个渠道的客户统计
        let left=this
        let data={
        }
          data.queryPeriod=1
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
})