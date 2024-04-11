// packageA/pages/dynamic/dynamic.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    postPageList:[],
    isHeightMode:false,
    height:'',
    width:'',
    mediaList:[
      {
        url:'http://47.106.72.143:9000/tools/files/1746798009883627522/download',
        type:1,
      },
      {
        url:'../../../images/icon/WeChat_20240111141223.mp4',
        type:2,
      },
      {
        url:'http://47.106.72.143:9000/tools/files/1746797843919212545/download'
      },
      {
        url:'http://47.106.72.143:9000/tools/files/1746797843919212545/download'
      },
         {
        url:'https://lupic.cdn.bcebos.com/20220708/3087013573_14_600_429.jpg'
      },
      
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
    this.postPage()//分页查询会所动态列表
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
  // 预览图片
  previewImage(e) {
    console.log(e);
    let {sources, index} = e.currentTarget.dataset
    sources.filter(i => {
      i.type = i.type == 2 ? 'video' : 'image'
      i.poster = i.poster
    })
    console.log(sources);
    wx.previewMedia({
      sources,
      current: index
    })
  },
  
  // 视频加载完成，改变视频的宽高
  videometa(e) {
    console.log(e);
    var that = this;
    //获取系统信息
    wx.getSystemInfo({
      success (res) {
        //视频的高
        var height = e.detail.height;
        
        //视频的宽
        var width = e.detail.width;

        //算出视频的比例
        var proportion = height / width;

        //res.windowWidth为手机屏幕的宽。
        var windowWidth = res.windowWidth;

        //算出当前宽度下高度的数值
        height = proportion * windowWidth;
        that.setData({
          height,
          width:windowWidth
        });
      }
    })
  },
  
  // 图片加载后判断图片宽高比例
  oneImageLoad(e) {
    const { width , height } = e.detail
    height >= width && this.setData({ isHeightMode: true })
  },
  details(e){//动态详情
    let postId=e.currentTarget.dataset.postid
    wx.navigateTo({
      url: '/pages/dynamicDetails/dynamicDetails?postId='+postId,
    })
  },
  postPage(){//分页查询会所动态列表
		let left=this
		let data={
			pageSize:1,
			pageNum:100
		}
		axios.get(api.postPage,data).then(res => {
				if(res.data.code==200){
				  left.setData({
            postPageList:res.data.rows,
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
})