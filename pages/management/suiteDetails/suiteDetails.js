import  wxCharts from '../../../wxcharts.js'//引入
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageNum:1,
    pageSize:10,
    types:'',
    roomData:[],    
    sum:14,
    conunt:28,
    listData:'',
    roomId:''
  },

 /**
   * 生命周期函数--监听页面加载
   */ 
  onLoad(options) {
    this.getList(options.roomId)
    this.feedPostRoomPage(options.roomId)
    this.setData({
      roomId:options.roomId
    })
  },
  getCharts(){
    new wxCharts({
      animation: true,
      canvasId: 'ringCanvas',
      type: 'ring',
      extra: {
          ringWidth: 25,
          pie: {
              offsetAngle: -45
          }
      },
      title: {
          name: this.data.listData.moveIntoDays+'/'+this.data.listData.totalDaysBooked+'天',
          color: '#7cb5ec',
          fontSize: 15
      },
      series: [{
          name: '成交量1',
          data: this.data.listData.moveIntoDays,
          stroke: false,
          color: '#0BBD71',
      }, {
          name: '成交量2',
           data:this.data.listData.totalDaysBooked,
           stroke: false,
           color: '#EBEBEB',
      }],
      disablePieStroke: true,
      width: 170,
      height: 170,
      dataLabel: false,
      legend: false,
      padding: 0
  });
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
      this.feedPostRoomPage(this.data.roomId)
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  getList(roomId){//详情
    let left=this
    let data={
      roomId:roomId
    }
   axios.get(api.roomInfo,data).then(res => {
     if(res.data.code==200){
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
       left.setData({
         listData:res.data.data
       })
       left.getCharts()
     }else{
       wx.showToast({
         title: res.data.msg,
         icon: 'none',
         duration: 2000//持续的时间
       })
     }
 })
 },
 feedPostRoomPage(roomId){//套房动态
  let left=this
  let data={
    pageSize:left.data.pageSize,
    pageNum:left.data.pageNum,
    roomId:roomId
  }
 axios.get(api.feedPostRoomPage,data).then(res => {
   if(res.data.code==200){
     wx.showToast({
       title: res.data.msg,
       icon: 'none',
       duration: 2000//持续的时间
     })
     let data=res.data.rows
     let types =data.length == 10 ? 1 : 2;
     let dtnow;
     if (left.data.pageNum == 1) {
     dtnow = []
     } else {
     dtnow = left.data.roomData
     }
          data.forEach(item=>{
            if(item.content.length>115){
              item.packUpShow=false
              item.moreBtns=true
              item.moreBtn=true
            }else{
              item.packUpShow=false
            item.moreBtns=false
            item.moreBtn=false
            }
          })
     left.setData({
       roomData:dtnow.concat(data),
       types:types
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
 preview(event) {
  let src = event.currentTarget.dataset.src
  let maparr=[]
  maparr.push({
    type:'video',
    url:src
  })
  let index = event.currentTarget.dataset.index
  // 既有视频又有图片用这个
  console.log(maparr);
  wx.previewMedia({
    sources: maparr, 
    // 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
    // 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
    current: index
    // 当前显示的资源序号
  })
},
previewImage: function (e) {  
  console.log(e);
  var current=e.currentTarget.dataset.src;
  var url=e.currentTarget.dataset.url;
  wx.previewImage({
    current: current, // 当前显示图片的http链接
    urls:url// 需要预览的图片http链接列表
})

},
packUp(e){//收起全文
  let index=e.currentTarget.dataset.index
  this.setData({
    [`roomData[${index}].packUpShow`]:!this.data.roomData[index].packUpShow,
    [`roomData[${index}].moreBtns`]:!this.data.roomData[index].moreBtns
  })
}
})
