// components/preview/preview.js
Page({
  properties: {
    name:{
      type:String,
      value:'我是默认值：哈哈'
    },
    age:{
      type:Number,
      value:'我是默认值： 100'
    }
  },
  /**
   * 页面的初始数据
   */
  data: {
   list:[]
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
   this.getarticleList()
   console.log(this.data.name);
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
  getarticleList() {
    let clubFacilitiesPhotos=[
      "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/d5ed72fd9565481c9e758231d68ad632jpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/9a88fcc2fca748e5ba09e4e0967558f0jpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/1f6e4490c00a4633b933b4d9baa6c171jpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/fababc45406e4a74819a47c523511ff5jpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/914b7a36295e40f49fe744cfe6fdbbdbjpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/459d8f88a1fd47f496b36bae9bdde5b6jpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/601d93f1fa0b4c078211274c80f67f9ajpg",
"http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/c87a6562b6a141c691fe310fb00d6c47jpg",
    ]
    let clubFacilityPhotos=[
      "http://aiermuying.oss-cn-shenzhen.aliyuncs.com/2024/05/23/dedbc9b5776c490d901d3f9e09797829mp4"
    ]
    let list=[]
    clubFacilitiesPhotos.forEach(item=>{
      let data={
        type:'image',
        url:item,
      }
      list.push(data)
    }) 
    clubFacilityPhotos.forEach(item=>{
      let data={
        type:'video',
        url:item,
      }
      list.push(data)
    }) 
    this.setData({
      list:list
    })
    console.log(this.data.list);
  },
  // 父组件接受子组件传递过来的值
// （2）预览事件
  preview(event) {
    console.log(event)
    let maparr = this.data.list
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
})