const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
let echarts = null; // 异步加载 echarts 实例
let chart = null; //echarts实例
function getEcharts(callback) {
  if (echarts) {
    callback();
  } else {
    require.async('../../../ec-canvas-sub/ec-canvas/echarts.js').then(module => {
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
    babyXXList:[],
    babyAnalysisList:'',
    selectedYearMonth:'',
    sourceList:[],
    amountLists:[],
    sourceList1:[],
    amountLists1:[],
    sourceList2:[],
    amountLists2:[],
    sourceList3:[],
    amountLists3:[],
    ec7: {
      lazyLoad: true //开启懒加载
    },
    ec8: {
      lazyLoad: true //开启懒加载
    },
    ec9: {
      lazyLoad: true //开启懒加载
    },
    ec6: {
      lazyLoad: true //开启懒加载
    },
    babyList:[],
    time:'',
    babyId:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const date = new Date();
    let currentYear=date.getFullYear()
    let currentMonth=date.getMonth() + 1
    let time=currentYear+'-'+currentMonth
    this.setData({
      time:time
    })
    this.getDetailByCustomerId(options.customerId)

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
  onDateChange(e){
this.setData({
  time:e.detail.value
})
this.getBabyAnalysis(this.data.babyId)
  },
  cacheChartComponents() {
    this.echartsComponnets7 = this.selectComponent('#mychart-dom-bars7');
    this.echartsComponnets8 = this.selectComponent('#mychart-dom-bars8');
    this.echartsComponnets9 = this.selectComponent('#mychart-dom-bars9');
    this.echartsComponnets6 = this.selectComponent('#mychart-dom-bars6');
  },
  getChartComponent(key, selector) {
    if (!this[key]) {
      this[key] = this.selectComponent(selector);
    }
    return this[key];
  },
  //初始化echarts图表
  initCharts2() {
    const component = this.getChartComponent('echartsComponnets7', '#mychart-dom-bars7');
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
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data:this.data.sourceList
      },
      yAxis: [
        {
          type: 'value',
          name: '(md/dl)',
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
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              offset: 0,
              color: '#D2ECFF' // 红色开始
          }, {
              offset: 1,
              color: '#ffffff' // 绿色结束
          }])
          },
          itemStyle: {
            color: "#3F6FFF",
        }
        }
      ]
  };
    return option;
  },
  //初始化echarts图表
  initCharts3() {
    const component = this.getChartComponent('echartsComponnets8', '#mychart-dom-bars8');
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
  getOptions3(){
    var option = {
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data:this.data.sourceList1
      },
      yAxis: [
        {
          type: 'value',
          name: 'kg',
          axisLabel: {
            formatter: '{value}',
            interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
            rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
          }
        }
      ],
      series: [
        {
          data: this.data.amountLists1,
          type: 'line',
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
              offset: 0,
              color: '#D2ECFF' // 红色开始
          }, {
              offset: 1,
              color: '#ffffff' // 绿色结束
          }])
          },
          itemStyle: {
            color: "#3F6FFF",
        }
        }
      ]
  };
    return option;
  },
      //初始化echarts图表
      initCharts4() {
        const component = this.getChartComponent('echartsComponnets9', '#mychart-dom-bars9');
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
            chart.setOption(this.getOptions4())
            return chart;
          });
        });
      },
      getOptions4(){
        var option = {
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data:this.data.sourceList2
          },
          yAxis: [
            {
              type: 'value',
              name: 'cm',
              axisLabel: {
                formatter: '{value}',
                interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
                rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
              }
            }
          ],
          series: [
            {
              data: this.data.amountLists2,
              type: 'line',
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: '#D2ECFF' // 红色开始
              }, {
                  offset: 1,
                  color: '#ffffff' // 绿色结束
              }])
              },
              itemStyle: {
                color: "#3F6FFF",
            }
            }
          ]
      };
        return option;
      },
        //初始化echarts图表
        initCharts5() {
          const component = this.getChartComponent('echartsComponnets6', '#mychart-dom-bars6');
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
              chart.setOption(this.getOptions5())
              return chart;
            });
          });
        },
        getOptions5(){
          var option = {
            xAxis: {
              type: 'category',
              boundaryGap: false,
              data:this.data.sourceList3
            },
            yAxis: [
              {
                type: 'value',
                name: '°C',
                axisLabel: {
                  formatter: '{value}',
                  interval:0,//这个参数：0代表下面的所有文本都显示，1就是隔一个显示。。。
                  rotate:-30//数字可以根据自己需要的来写，负数是指往右倾斜，正数就是往左倾斜
                }
              }
            ],
            series: [
              {
                data: this.data.amountLists3,
                type: 'line',
                areaStyle: {
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                    offset: 0,
                    color: '#D2ECFF' // 红色开始
                }, {
                    offset: 1,
                    color: '#ffffff' // 绿色结束
                }])
                },
                itemStyle: {
                  color: "#3F6FFF",
              }
              }
            ]
        };
          return option;
        },
      getDetailByCustomerId(customerId){//获取宝宝信息
        let left=this
        let data={
          customerId:customerId
        }
        axios.get(api.getDetailByCustomerId,data).then(res => {
          if(res.data.code==200){
              left.getBabyAnalysis(res.data.data[0].babyId)
              left.babyInfoDetail(res.data.data[0].babyId)
              left.setData({
                babyId:res.data.data[0].babyId,
                babyXXList:res.data.data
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
      getBabyAnalysis(babyId){//获取宝宝数据分析
        let left=this
        let data={
          babyId:babyId,
          time:left.data.time
        }
        axios.get(api.getBabyAnalysis,data).then(res => {
          if(res.data.code==200){
            let sourceList=[]
            let amountLists=[]
            let sourceList1=[]
            let amountLists1=[]
            let sourceList2=[]
            let amountLists2=[]
            let sourceList3=[]
            let amountLists3=[]
            res.data.data.forEach(item=>{
              let createTime=item.createTime.substring(0,10)
              sourceList.push(createTime)
              amountLists.push(item.jaundiceValue)
              sourceList1.push(createTime)
              amountLists1.push(item.weight)
              sourceList2.push(createTime)
              amountLists2.push(item.height)
              sourceList3.push(createTime)
              amountLists3.push(item.temperature)
            })
                left.setData({
                  sourceList:sourceList,
                  amountLists:amountLists,
                  sourceList1:sourceList1,
                  amountLists1:amountLists1,
                  sourceList2:sourceList2,
                  amountLists2:amountLists2,
                  sourceList3:sourceList3,
                  amountLists3:amountLists3,
              babyAnalysisList:res.data.data
                })
                left.initCharts2()
                left.initCharts3()
                left.initCharts4()
                left.initCharts5()
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
        })
      },
      babyInfoDetail(babyId){//获取宝宝信息
        let left=this
        let data={
          babyId:babyId,
        }
        axios.get(api.babyInfoDetail,data).then(res => {
          if(res.data.code==200){
             left.setData({
              babyList:res.data.data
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
      bindPickerChange(e){//宝宝姓名
        let value=e.detail.value
        this.getBabyAnalysis(this.data.babyXXList[value].babyId)
        this.babyInfoDetail(this.data.babyXXList[value].babyId)
      },
})
