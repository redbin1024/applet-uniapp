// packageA/pages/dynamic/dynamic.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const config = require('../../../utils/appConfig');
const AUTH = require('../../../utils/auth.js')
Page({

  /**
   * 页面的初始数据
   */
  data: {
    notLogShow:false,
    listData:'',
    showIndex:'',
    btnIf:false,
    shadowIf:false,
    inputMessage:'',//评论的value
    showInput:false,
	types:'',
    pageSize:10,
    pageNum:1,
    bottomHeight:0 ,//定义comment容器与page容器下边界之间的距离
    content:'',
    replyShow:false,
    postId:'',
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
    this.postPage()//分页查询会所动态列表
    this.homeBrand()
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
    const hasBindPhone = wx.getStorageSync('hasBindPhone')
		if (!hasBindPhone) {
			this.setData({
				notLogShow:!this.data.notLogShow
			})
		}else{
			this.setData({
				notLogShow:!hasBindPhone
			})
		}
	// AUTH.checkBindPhone().then(() => { });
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
		this.postPage()
	  }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  // 预览图片
  previewImage: function (e) {  
    console.log(e);
    var current=e.currentTarget.dataset.src;
    var url=e.currentTarget.dataset.url;
    wx.previewImage({
      current: current, // 当前显示图片的http链接
      urls:url// 需要预览的图片http链接列表
  })
  
  } ,
  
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
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
		}
		axios.get(api.postPage,data).then(res => {
				if(res.data.code==200){
		  let data=res.data.rows
		  let types =data.length == 10 ? 1 : 2;
		  let dtnow;
		  if (left.data.pageNum == 1) {
			dtnow = []
		  } else {
			dtnow = left.data.postPageList
		  }
          data.forEach(item=>{
            item.show=false
            if(item.content.length>100){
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
			postPageList:dtnow.concat(data),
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
  packUp(e){//收起全文
    let index=e.currentTarget.dataset.index
    this.setData({
      [`postPageList[${index}].packUpShow`]:!this.data.postPageList[index].packUpShow,
      [`postPageList[${index}].moreBtns`]:!this.data.postPageList[index].moreBtns
    })
  },
  like(e){
    let postid=e.currentTarget.dataset.postid
    let index=e.currentTarget.dataset.index
      this.setData({
        [`postPageList[${index}].show`]:!this.data.postPageList[index].show,
        postId:postid,
      shadowIf:!this.data.shadowIf,
      showIndex:index
        
    })
  },
  upvote(e){//点赞
    let postId=e.currentTarget.dataset.postid
    let index=e.currentTarget.dataset.index
    let left=this
		let data={
			postId:postId,
		}
		axios.get(api.feedPostLikes,data).then(res => {
				if(res.data.code==200){
          left.postPage()
            left.setData({
              [`postPageList[${index}].show`]:!left.data.postPageList[index].show,
              shadowIf:false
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
  ifInput(e){//评论
    let postId=e.currentTarget.dataset.postid
    let index=e.currentTarget.dataset.index
    let left=this
    console.log(postId);
    this.setData({
      showInput:!left.data.showInput,
      [`postPageList[${index}].show`]:!left.data.postPageList[index].show,
      replyPostId:postId,
      shadowIf:false
    })
  },
    // 获取焦点 唤起软键盘
    bindfocus(e){
      console.log(e);
      this.setData({
        bottomHeight:e.detail.height //将键盘的高度设置为comment容器与page容器下边界之间的距离。
      })
      },
      // 输入内容
      bindinput(e){
        this.setData({
          content:e.detail.value
        })
      },
      // 失去焦点 
      bindblur(e){
        this.setData({
          bottomHeight:0
        })
      },
      sendOut(){
        let left=this
        let data={
          postId:left.data.replyPostId,
          comment:left.data.content
        }
        axios.post(api.feedPostComment,data).then(res => {
            if(res.data.code==200){
              left.postPage()
             left.setData({
              replyShow:!left.data.replyShow,
              content:'',
              showInput: false,
             })
            }else{
              wx.showToast({
                title:  res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.setData({
                showInput: false,
              })
            }
        })
     
    },
    showInput() {
      this.setData({
        showInput: true
      })
    },
  //     //隐藏输入框
  // onHideInput() {
  //   this.setData({
  //   showInput: false,
  //   })
  //   if(this.data.content==''){
  
  //     return
  //   }
  //   console.log(this.data.btnIf);
  //   if(!this.data.btnIf){
  //     this.sendOut()
  //   }
  //   this.setData({
  //     btnIf:true,
  //     })
  // },
  shadow(){
    this.setData({
      shadowIf:false,
      showInput:false,
      [`postPageList[${this.data.showIndex}].show`]:!this.data.postPageList[this.data.showIndex].show,
    })
  },
  homeBrand(){
    let left=this
    axios.get(api.clubInfo).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          listData:res.data.data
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
})
