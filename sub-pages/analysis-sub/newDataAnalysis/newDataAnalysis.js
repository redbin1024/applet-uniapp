// pages/management/customer/customer.js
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
    ZHFWDTDynamics:[],
    fwplsj:[],
    fwplcs:[],
    trajectoryTop:'',
    item:'',
    collectList:[],//收藏
    likeList:[],//点赞
    commentList:[],//评论
    userId:'',
    navList: ['收藏', '点赞', '评论'],
    nav_type: 0,
    wzColor:'',
    bgColor:'',
    list:[
      {
        date:'2024-02-11',
        coment:[
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          },
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          }
        ]
      },
      {
        date:'2024-02-11',
        coment:[
          {
            name:'浏览了《产康姐姐太细心》的动态',
            title:'14:21 浏览3分钟'
          },
        ]
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.setData({
     userId:options.userId,
     item:JSON.parse(options.item)
   })
   this.collect()//收藏
   this.trajectoryTop()
  //  this.forward()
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
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        wzColor:''
      })
    }
  },
  cacheChartComponents() {
    this.echartsComponnets1 = this.selectComponent('#mychart-dom-bars2');
    this.echartsComponnets2 = this.selectComponent('#mychart-dom-bars1');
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
  changeType: function (e) {
    let {
      index
    } = e.currentTarget.dataset;
    if (this.data.nav_type=== index || index === undefined) {
      return false;
    } else {
      this.setData({
        nav_type: index
      })
      if(index==0){
        this.collect()//收藏
      }
      if(index==1){
        this.like()//点赞
      }
      if(index==2){
        this.comment()//评论
      }
    }

 
  },
  collect(){//收藏
    let left=this
    let data={
      userId:left.data.userId
    }
   axios.get(api.collect,data).then(res => {
     if(res.data.code==200){
       left.setData({
        dataList:res.data.data
       })
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 like(){//点赞
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.like,data).then(res => {
   if(res.data.code==200){
     left.setData({
      dataList:res.data.data
     })
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
},
comment(){//评论
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.comment,data).then(res => {
   if(res.data.code==200){
     left.setData({
      dataList:res.data.data
     })
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
},
forward(){//评论
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.forward,data).then(res => {
   if(res.data.code==200){
     left.setData({
      forwardList:res.data.data
     })
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
},
trajectoryTop(){//客户轨迹分析-头部信息
  let left=this
  let data={
    userId:left.data.userId
  }
 axios.get(api.trajectoryTop,data).then(res => {
   if(res.data.code==200){
    // let data=[]
    // let FWPLCS=res.data.data.FWPLCS
    // for (let j = 0; j < FWPLCS.length; j++) {
    //   data.push(
    //     {
    //       value:FWPLCS[j].number,
    //       name:FWPLCS[j].title+FWPLCS[j].number+'次',
    //       itemStyle: {color:j=0?'#3FC5FF':j=1?'#953FFF':j=2?'#FA8710':j=3?'#1DBE86':j=4?'#F56A75':''}
    //     },
    //   )
    // }
    // let data1=[]
    // let FWPLSJ=res.data.data.FWPLSJ
    // for (let i = 0; i < FWPLSJ.length; i++) {
    //   data1.push(
    //     {
    //       value:FWPLSJ[i].duration,
    //       name:FWPLSJ[i].title+FWPLSJ[i].durationStrMinute,
    //       itemStyle: {color:i=0?'#3FC5FF':i=1?'#953FFF':i=2?'#FA8710':i=3?'#1DBE86':i=4?'#F56A75':''}
    //     },
    //   )
    // }
      let data=[
        {
          value:res.data.data.FWPLCS[0].number,
          name:res.data.data.FWPLCS[0].title+res.data.data.FWPLCS[0].number+'次',
          itemStyle: {color: '#3FC5FF'}
        },
        {
          value:res.data.data.FWPLCS[1].number,
          name:res.data.data.FWPLCS[1].title+res.data.data.FWPLCS[1].number+'次',
          itemStyle: {color: '#953FFF'}
        },
        {
          value:res.data.data.FWPLCS[2].number,
          name:res.data.data.FWPLCS[2].title+res.data.data.FWPLCS[2].number+'次',
          itemStyle: {color: '#FA8710'}
        },
        {
          value:res.data.data.FWPLCS[3].number,
          name:res.data.data.FWPLCS[3].title+res.data.data.FWPLCS[3].number+'次',
          itemStyle: {color: '#1DBE86'}
        },
        {
          value:res.data.data.FWPLCS[4].number,
          name:res.data.data.FWPLCS[4].title+res.data.data.FWPLCS[4].number+'次',
          itemStyle: {color: '#F56A75'}
        },
        {
          value:res.data.data.FWPLCS[5].number,
          name:res.data.data.FWPLCS[5].title+res.data.data.FWPLCS[5].number+'次',
          itemStyle: {color: '#D93FFF'}
        },
      ]
  
    let data1=[
      {
        value:res.data.data.FWPLSJ[0].duration,
        name:res.data.data.FWPLSJ[0].title+res.data.data.FWPLSJ[0].duration+'分钟',
        itemStyle: {color: '#3FC5FF'}
      },
      {
        value:res.data.data.FWPLSJ[1].duration,
        name:res.data.data.FWPLSJ[1].title+res.data.data.FWPLSJ[1].duration+'分钟',
        itemStyle: {color: '#953FFF'}
      },
      {
        value:res.data.data.FWPLSJ[2].duration,
        name:res.data.data.FWPLSJ[2].title+res.data.data.FWPLSJ[2].duration+'分钟',
        itemStyle: {color: '#FA8710'}
      },
      {
        value:res.data.data.FWPLSJ[3].duration,
        name:res.data.data.FWPLSJ[3].title+res.data.data.FWPLSJ[3].duration+'分钟',
        itemStyle: {color: '#1DBE86'}
      },
      {
        value:res.data.data.FWPLSJ[4].duration,
        name:res.data.data.FWPLSJ[4].title+res.data.data.FWPLSJ[4].duration+'分钟',
        itemStyle: {color: '#F56A75'}
      },
      {
        value:res.data.data.FWPLSJ[5].duration,
        name:res.data.data.FWPLSJ[5].title+res.data.data.FWPLSJ[5].duration+'分钟',
        itemStyle: {color: '#D93FFF'}
      },
    ]
    let ZHFWDTDynamics=res.data.data.ZHFWDTDynamics
    if(res.data.data.ZHFWDTDynamics.length>0){
      ZHFWDTDynamics.forEach(item=>{
        let lastTime=item.lastTime.slice(0, 10);  
        item.lastTime=lastTime
      })
	}
	console.log(data1);
     left.setData({
      trajectoryTop:res.data.data,
      fwplcs:data,
      fwplsj:data1,
      ZHFWDTDynamics:ZHFWDTDynamics
     })
     left.initCharts1()
     left.initCharts2()
   }else{
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
   }
})
},

         //初始化echarts图表
         initCharts2(retryCount = 0) {
          const component = this.ensureChartComponent('echartsComponnets2', '#mychart-dom-bars1', this.initCharts2, retryCount);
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
                radius: '85%',
                center: ['30%', '50%'], // 调整图位置，[0]左右，[1]上下
                data: this.data.fwplcs,
                
                emphasis: {
               
                },
                labelLine: {
                  normal: {
                      show: false,
                  }
              },
              label: {
                normal: {
                    show: true,
                    color: '#fff', // 设置文本颜色为红色
                    position: 'inside', // 在饼图内部显示标签
                    formatter: function (params) {
						console.log(params);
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
        getOptions2(){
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
                radius: '85%',
                center: ['30%', '50%'], // 调整图位置，[0]左右，[1]上下
                data: this.data.fwplsj,
                itemStyle: {
                  borderWidth: 0, // 设置边框宽度为0
                  borderColor: 'transparent', // 设置边框颜色为透明
              },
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
                    color: '#fff', // 设置文本颜色为红色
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
        phoneCall(e){
          let tel=e.currentTarget.dataset.tel 
          console.log(tel);
          wx.makePhoneCall({
            phoneNumber:tel,
            success: function () {
            console.log("成功拨打电话")
            },
            })
        },
       next(e){
         let postType=e.currentTarget.dataset.type
         let postId=e.currentTarget.dataset.id
         if(postType==1){
           //动态
           wx.navigateToMiniProgram({
            appId: 'wx1df89e340decbc7a',  //appid
            path: '/pageA/pageB/dynamics/dynamicsdetail?postId='+postId,//path
            extraData: {  //参数
            },
            envVersion: 'trial', //开发版develop 开发版 trial   体验版 release 正式版 
            success(res) {
              console.log('成功')
              // 打开成功
            }
          })
         }else if(postType==2){
           //社区
           wx.navigateToMiniProgram({
            appId: 'wx1df89e340decbc7a',  //appid
            path: '/pageA/pageB/community/topicdetail/commentdetail?postId='+postId,//path
            extraData: {  //参数
            },
            envVersion: 'trial', //开发版develop 开发版 trial   体验版 release 正式版 
            success(res) {
              console.log('成功')
              // 打开成功
            }
          })
         }else if(postType==3){
          //社区
          wx.navigateToMiniProgram({
           appId: 'wx1df89e340decbc7a',  //appid
           path: '/pageA/pageB/community/sending?postId='+postId+'&userId='+this.data.userId,//path
           extraData: {  //参数
           },
           envVersion: 'trial', //开发版develop 开发版 trial   体验版 release 正式版 
           success(res) {
             console.log('成功')
             // 打开成功
           }
         })
        }
        else if(postType==4){
          //社区
          wx.navigateToMiniProgram({
           appId: 'wx1df89e340decbc7a',  //appid
           path: '/pageA/pageB/community/staffdetail?postId='+postId+'&userId='+this.data.userId,//path
           extraData: {  //参数
           },
           envVersion: 'trial', //开发版develop 开发版 trial   体验版 release 正式版 
           success(res) {
             console.log('成功')
             // 打开成功
           }
         })
        }
       
       },
       examine(e){
         //访问详情
         let trajectoryTop=this.data.trajectoryTop.FWXQ
         wx.navigateTo({
           url: '/pages/visitDetails/index?list='+JSON.stringify(trajectoryTop),
         })
       }
})
