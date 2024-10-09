// sub-pages/demos/IntentionRatio/IntentionRatio.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
import * as echarts from '../components/ec-canvas/echarts';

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
Page({

  /**
   * 页面的初始数据
   */
  data: {
    ec: {
      onInit: initChart
    },
    intentionalityList:[
      {
        name:'定金收入',
        sum:8
      },
      {
        name:'合同金收入',
        sum:6
      },
      {
        name:'增值服务',
        sum:4
      }
    ],
    tabIndex:0,
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList()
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
  onShareAppMessage() {

  },
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  getList(){
    wx.showLoading({
      title: '加载中',
      })
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
//     if(left.data.timeCycle){
// data.timeCycle=left.data.timeCycle
//     }
    // if(left.data.userId){
    //  data.userId=left.data.userId
    //  }
    //  if(left.data.intentLeve!='全部'){
    //   data.intentLeve=left.data.intentLeve

    //  }
    axios.get(api.contractList,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
         data.forEach(item => {
           item.check=false
         });
            left.setData({
              myPageList:dtnow.concat(data),
        types:types
            })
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
})