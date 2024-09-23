const axios = require("../../../utils/request.js").default;
const api = require("../../../config/api.js");
import * as echarts from "../components/ec-canvas/echarts";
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
          { value: 60, name: '定金收入' },
          { value: 15, name: '合同金收入' },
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
Page({
  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    choicename: "本月",
    cluEpullDownShow: false,
    leadStats: "",
    queryPeriod: 0,
    choiceIndex: -1,
    cloeList: [
      {
        name: "本月",
      },
      {
        name: "历史",
      },
    ],
    ec: {
      onInit: initChart
    },
    tc:{
      onInit:combo
    },
    labelList:[{
      title:'预算低214'
    }]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},
  cluEpullDown() {
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      choicename: "本月",
    });
  },
  cluEchoice(e) {
    const queryPeriod = e.currentTarget.dataset.index;
    const choicename = e.currentTarget.dataset.choicename;
    this.setData({
      queryPeriod: queryPeriod,
      choiceIndex: queryPeriod,
      choicename: choicename,
    });
  },
  getleadStats() {
    //客户线索统计
    let left = this;
    let data = {
      queryPeriod: left.data.queryPeriod,
    };
    axios.get(api.leadStats, data).then((res) => {
      if (res.data.code == 200) {
        left.setData({
          leadStats: res.data.data,
        });
      }
    });
  },
  cluEconfirm() {
    this.getleadStats();
    this.setData({
      cluEpullDownShow: !this.data.cluEpullDownShow,
      choiceIndex: -1,
    });
  },
  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getleadStats();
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
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
});
