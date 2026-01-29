// import * as echarts from '../../../sub-pages/demos/components/ec-canvas/echarts';

// function initChart(canvas, width, height) {
//   const chart = echarts.init(canvas, null, {
//     width: width,
//     height: height
//   });
//   canvas.setChart(chart);

//   var option = {
//     title: {
//       text: '',
//       left: 'center'
//     },
//     tooltip: {
//       trigger: 'item'
//     },
//     legend: {
//       orient: '',
//       x: 'right', // 可设定图例在左、右、居中
//       y: 'center', // 可设定图例在上、下、居中
//       left: 'right'
//     },
//     series: [
//       {
//         name: 'Access From',
//         type: 'pie',
//         radius: '50%',
//         center: ['30%', '50%'], // 调整图位置，[0]左右，[1]上下
//         data: [
//           { value: 1048, name: '组织处理' },
//           { value: 735, name: '扣减薪酬' },
//           { value: 580, name: '禁入限制' },
//           { value: 484, name: '党纪政务处分' },
//           { value: 300, name: '移送国家' },
//           { value: 300, name: '其他' }
//         ],
//         emphasis: {
//           itemStyle: {
//             shadowBlur: 10,
//             shadowOffsetX: 0,
//             shadowColor: 'rgba(0, 0, 0, 0.5)'
//           }
//         },
//         labelLine: {
//           normal: {
//               show: false,
//           }
//       },
//       label: {
//         normal: {
//             show: false,
//         }
//     },
//       }
//     ]
// };
//   chart.setOption(option);
//   return chart;
// }
// function histogram(canvas, width, height) {
//   const chart = echarts.init(canvas, null, {
//     width: width,
//     height: height
//   });
//   canvas.setChart(chart);

//   var option = {
//     xAxis: {
//       type: 'category',
//       data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
//     },
//     yAxis: {
//       type: 'value'
//     },
//     series: [
//       {
//         data: [120, 200, 150, 80, 70, 110, 130],
//         type: 'bar'
//       }
//     ]
// };
//   chart.setOption(option);
//   return chart;
// }
// Page({

//   /**
//    * 页面的初始数据
//    */
//   data: {
//     ec: {
//       onInit: initChart
//     },
//     zz: {
//       onInit: histogram
//     },
//     tabIndex:0,
//     bgColor:'',
//     listTab:[
//       {
//         name:'渠道分析'
//       },
//       {
//         name:'员工管理'
//       }
//     ]
//   },

//   /**
//    * 生命周期函数--监听页面加载
//    */
//   onLoad(options) {

//   },

//   /**
//    * 生命周期函数--监听页面初次渲染完成
//    */
//   onReady() {

//   },

//   /**
//    * 生命周期函数--监听页面显示
//    */
//   onShow() {

//   },

//   /**
//    * 生命周期函数--监听页面隐藏
//    */
//   onHide() {

//   },

//   /**
//    * 生命周期函数--监听页面卸载
//    */
//   onUnload() {

//   },

//   /**
//    * 页面相关事件处理函数--监听用户下拉动作
//    */
//   onPullDownRefresh() {

//   },

//   /**
//    * 页面上拉触底事件的处理函数
//    */
//   onReachBottom() {

//   },

//   /**
//    * 用户点击右上角分享
//    */
//   onShareAppMessage() {

//   },
//   onPageScroll:function(e) {
//     if(e.scrollTop>0){
//       this.setData({
//         bgColor:'#ffffff'
//       })
//     }else if(e.scrollTop<2){
//       this.setData({
//         bgColor:''
//       })
//     }
//   },
//   tab(e){
//     let index=e.currentTarget.dataset.index
//     this.setData({
//       tabIndex:index
//     })
//   }

// })