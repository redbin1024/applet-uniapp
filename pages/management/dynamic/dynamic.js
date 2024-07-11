// pages/clientEnd/dynamic/dynamic.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    types:'',
    showIndex:'',
    shadowIf:false,
	types:'',
    pageSize:10,
    pageNum:1,
    bottomHeight:0 ,//定义comment容器与page容器下边界之间的距离
    content:'',
    replyShow:false,
    userList:'',
    postId:'',
    inputMessage:'',
    showInput:false,
    likeShow:false,
    listData:[],
    // from:{
    //   pageSize:100,
    //   pageNum:1
    // },
    selected:2,//默认选中首页
    color: "#777777",
    selectedColor: "#7E6DFC",
    backgroundColor: "#ffffff",
    list: [
      {
        pagePath: "/pages/management/index/index",
        iconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%289%29.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%286%29.png",
        text: "首页"
      },
      {
        pagePath: "/pages/management/backlog/backlog",
        iconPath: "http://cdn.xiaodingdang1.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x%20%281%29.png ",
        selectedIconPath: "http://cdn.xiaodingdang1.com/%E6%B8%85%E5%8D%95_%E4%BF%A1%E6%81%AF_%E8%AE%BE%E5%A4%87%E5%9F%BA%E7%A1%80%E4%BF%A1%E6%81%AF_%E5%B7%A5%E5%8D%95%E4%BF%A1%E6%81%AF%201%403x.png",
        text: "投诉管理"
      },
      {
        pagePath: "/pages/management/dynamic/dynamic",
        iconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%2810%29.png ",
        selectedIconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%287%29.png",
        text: "动态"
      },
      {
        // pagePath: "/pages/management/dataAnalysis/dataAnalysis",
        pagePath: "/pages/management/newDataAnalysis/newDataAnalysis",
        iconPath: "http://cdn.xiaodingdang1.com/2024/05/17/46f41ef093484c1e9547d6cf618ade59png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/2024/05/17/742bf57a4d70465b8a31d565f8ca180bpng",
        text: "数据分析"
      },
      {
        pagePath: "/pages/management/my/my",
        iconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%2811%29.png",
        selectedIconPath: "http://cdn.xiaodingdang1.com/Frame%20722%403x%20%288%29.png ",
        text: "我的"
      },
    ],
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
    this.getList()
    this.userInfo()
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
  nav(e) {
    const data = e.currentTarget.dataset
    const url = data.path
    if (url){
      wx.redirectTo({
        url:url,
      })
     
    }
  },
  dynamic(){//发动态
    wx.navigateTo({
      url: '/pages/clientEnd/dynamics/dynamics',
    })
  },
  getList(){//列表
	 let left=this
	 let data={
		pageSize:left.data.pageSize,
		pageNum:left.data.pageNum
	  }
    axios.get(api.feedPostPage,data).then(res => {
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
		  dtnow = left.data.listData
		}
        data.forEach(item => {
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
        });
		left.setData({
			listData:dtnow.concat(data),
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
  like(e){
    let listData=this.data.listData
      let index=e.currentTarget.dataset.index
      let postid=e.currentTarget.dataset.postid
      this.setData({
        [`listData[${index}].show`]:!listData[index].show,
        postId:postid,
        shadowIf:!this.data.shadowIf,
        showIndex:index
      })
  },
  // overallLike(){
  //   let listData=this.data.listData
  //   listData.forEach(item => {
  //     if(item.show){
  //       item.show=!item.show
  //     }
  //   });
  //   this.setData({
  //     listData:listData
  //   })
  // }
  //点击出现输入框
  ifInput() {
    let listData=this.data.listData
    listData.forEach(item => {
      if(item.show){
        item.show=!item.show
      }
    });
    this.setData({
      listData:listData,
      shadowIf:false,
      showInput: true
    })
  },
  // //隐藏输入框
  // onHideInput() {
  //   this.setData({
  //     showInput: false
  //   })
  // },
  // 评论输入框
  bindInputMsg(e){
    this.setData({
      inputMessage: e.detail.value.replace(/\s+/g, '')
    })
  },
  // confirm-type="send" 键盘底部发送按钮触发函数
  sendTextMsg(e){
  },
  send(){//发送
    let left=this
    let data={
      postId:left.data.postId,
      comment:left.data.inputMessage
    }
    axios.post(api.feedPostComment,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          inputMessage:'',
          showInput: false,
          showInput: false,
        })
        this.getList()
      }else{
        left.setData({
          showInput: false,
        })
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
  },
  upvote(){//点赞
    let left=this
    let listData=this.data.listData
    listData.forEach(item => {
      if(item.show){
        item.show=!item.show
      }
    });
    this.setData({
      listData:listData,
      // showInput:!left.data.showInput,
      shadowIf:false
    })
    let data={
      postId:left.data.postId,
    }
    axios.get(api.feedPostLikes,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        this.getList()
      }else{
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
      }
  })
  },
  userInfo(){//获取登录用户信息
    let left=this
    axios.get(api.userInfo).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          userList:res.data.data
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
    // 预览图片
    previewImage(e) {
      var current=e.currentTarget.dataset.src;
      var url=e.currentTarget.dataset.url;
      wx.previewImage({
        current: current, // 当前显示图片的http链接
        urls:url// 需要预览的图片http链接列表
    })
    },
    preview(event) {
      let src =  event.currentTarget.dataset.src
      let maparr=[]
      maparr.push({
        type:'video',
        url:src
      })
      let index = 0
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
        [`listData[${index}].packUpShow`]:!this.data.listData[index].packUpShow,
        [`listData[${index}].moreBtns`]:!this.data.listData[index].moreBtns
      })
    },
    
          // 输入内容
          bindinput(e){
            this.setData({
              inputMessage:e.detail.value
            })
          },
          
showInput() {
  this.setData({
    showInput: true
  })
},
shadow(){
  this.setData({
    shadowIf:false,
    showInput:false,
    [`listData[${this.data.showIndex}].show`]:!this.data.listData[this.data.showIndex].show,
  })
}
//   //隐藏输入框
// onHideInput() {
// this.setData({
//   showInput: false
// })
// if(this.data.inputMessage==''){
//   return
// }
// this.send()
// },
})
