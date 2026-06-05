let echarts = null;
const pendingChartInitializers = [];

function runChartInitializer(initializer) {
  if (echarts) {
    return initializer();
  }
  pendingChartInitializers.push(initializer);
  return null;
}

require.async('../../ec-canvas-sub/ec-canvas/echarts.js').then(module => {
  echarts = module;
  while (pendingChartInitializers.length) {
    const initializer = pendingChartInitializers.shift();
    initializer();
  }
}).catch(err => {
  console.error("加载 echarts 失败:", err);
});

function initChart(canvas, width, height) {
  return runChartInitializer(() => {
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
  });
}
function histogram(canvas, width, height) {
  return runChartInitializer(() => {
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
                { offset: 0, color: '#0050FF' },
                { offset: 0.5, color: '#66DEFE' },
                { offset: 1, color: '#66DEFE' }
              ]
            )
          }
        }
      ]
    };
    chart.setOption(option);
    return chart;
  });
}
function combo(canvas, width, height) {
  return runChartInitializer(() => {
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
                { offset: 0, color: '#0050FF' },
                { offset: 0.5, color: '#66DEFE' },
                { offset: 1, color: '#66DEFE' }
              ]
            )
          }
        }
      ]
    };
    chart.setOption(option);
    return chart;
  });
}
function staff(canvas, width, height) {
  return runChartInitializer(() => {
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
                { offset: 0, color: '#0050FF' },
                { offset: 0.5, color: '#66DEFE' },
                { offset: 1, color: '#66DEFE' }
              ]
            )
          }
        }
      ]
    };
    chart.setOption(option);
    return chart;
  });
}
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tabList: [1, 2, 3, 4, 5, 6, 7, 8],
    unfoldShow: true,
    wzColor: '#ffffff',
    ec: {
      onInit: initChart
    },
    zz: {
      onInit: histogram
    },
    tc: {
      onInit: combo
    },
    yg: {
      onInit: staff
    },
    tabIndex: 0,
    bgColor: '',
    listTab: [
      {
        name: '渠道分析'
      },
      {
        name: '员工管理'
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
  onPageScroll: function (e) {
    if (e.scrollTop > 0) {
      this.setData({
        bgColor: '#ffffff',
        wzColor: 'black'
      })
    } else if (e.scrollTop < 2) {
      this.setData({
        bgColor: '',
        wzColor: '#ffffff'
      })
    }
  },
  tab(e) {
    let index = e.currentTarget.dataset.index
    this.setData({
      tabIndex: index
    })
  },
  next() {
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/blankPage/blankPage',
    })
  },
  unfold() {//展开
    this.setData({
      unfoldShow: !this.data.unfoldShow
    })
  },
  unfolds() {//收起
    this.setData({
      unfoldShow: !this.data.unfoldShow
    })
  }
})
