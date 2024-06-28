// pages/clientEnd/dynamics/dynamics.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    videosList:[],
    taskNodeId:'',
    customerId:'',
    customerTasksList:[],
    customerList:[],
    nodeIndex:'',
    momIndex:'',
    videosShow:true,
    photosShow:true,
    videos:[],
    content:'',//动态内容
    contentPhotos:[],//动态图片
    imgUrl: [],
    array: ['美国', '中国', '巴西', '日本'],
    type:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      type:options.type
    })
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
  this.customerList()
      this.customerTasks()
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
  uploadVideo(){
    let left=this
    wx.chooseMedia({
      count: 9,
      mediaType: ['video'],
      sourceType: ['album', 'camera'],
      maxDuration: 30,
      camera: 'back',
      success(res) {
        wx.showLoading({
          title: '视频上传中',
        })
        left.setData({
          photosShow:false
        })
        var tempFiles = res.tempFiles[0].tempFilePath;
        let videos=[]
        wx.uploadFile({
          filePath: tempFiles,
          name: 'file',
          url: api.uploadOSS,
          formData: {
          },
          header: {
            "Content-Type": "multipart/form-data",
            "Authorization": "Bearer "+wx.getStorageSync('token'),
            "Accept-Encoding": 'gzip',
            'Clientid': '428a8310cd442757ae699df5d894f051',
          },
          success: function (rests) {
            let data =  JSON.parse(rests.data)
            if(data.code==200){
              let videosList=[]
              wx.hideLoading()
              videos.push(data.data.url)
              videosList.push({
                type:'video',
                  url:data.data.url,
              })
              left.setData({
                videos:videos,
                photosShow:false,
                videosList:videosList
              })
            }else{
              wx.showToast({
                icon: 'none',
                title: data.msg,
              })
            }
           
          }
        })
     
      }
    })
  },
 // 上传图片
 chooseImg: function (e) { 
  var that = this;
  var contentPhotos = this.data.contentPhotos;
  if (contentPhotos.length >= 6) {
    wx.showToast({
      icon: 'none',
      title: '最多上传6张图片',
    })
    return false;
  }
  wx.chooseImage({
    // count: 1, // 默认9
    sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
    sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
    success: function (res) {
      var tempFilePaths = res.tempFilePaths;
      var contentPhotos = that.data.contentPhotos;
      let picNum = tempFilePaths.length
        wx.showLoading({
          title: '图片上传中',
        })
      for (var i = 0; i < tempFilePaths.length; i++) {
        if (contentPhotos.length >= 6) {
          that.setData({
            contentPhotos: contentPhotos
          });
          return false;
        } else {
          contentPhotos.push(tempFilePaths[i]);
          wx.uploadFile({
            filePath: tempFilePaths[i],
            name: 'file',
            url: api.uploadOSS,
            formData: {
            },
            header: {
              "Content-Type": "multipart/form-data",
              "Authorization": "Bearer "+wx.getStorageSync('token'),
              "Accept-Encoding": 'gzip',
              'Clientid': '428a8310cd442757ae699df5d894f051',
            },
            success: function (rests) {
              let data = JSON.parse(rests.data)
              if(data.code==200){
                wx.hideLoading()
                let datas = that.data.imgUrl
                datas.push(data.data.url)
                that.setData({
                  imgUrl: datas,
                })
              }else{
                wx.showToast({
                  title:data.msg,
                  icon: 'none',
                  duration: 3000//持续的时间
                })
              }
            
           
            }
          })
        }
      }
      // 返回选定照片的本地文件路径列表，tempFilePath可以作为img标签的src属性显示图片
      that.setData({
        contentPhotos: contentPhotos,
        videosShow:false
      });
    
    }
  });
},
  deleteImgs(e){//删除视频
    var videos = this.data.videos;
    var index = e.currentTarget.dataset.index;
    videos.splice(index, 1);
    if(videos.length==0){
      this.setData({
        photosShow:true,
        videosShow:true,
      　　})
    }
    this.setData({
      videos: videos,
    　　})
  },
    // 删除图片
    deleteImg: function (e) {
      var contentPhotos = this.data.contentPhotos;
      var imgUrl=this.data.imgUrl
      var index = e.currentTarget.dataset.index;
      contentPhotos.splice(index, 1);
      imgUrl.splice(index, 1);
      if(imgUrl.length==0){
        this.setData({
          photosShow:true,
          videosShow:true,
        　　})
      }
      this.setData({
        contentPhotos: contentPhotos,
        imgUrl:imgUrl
      　　})
    },
    publish(){//发布
      let left=this
       if(left.data.content==''){
        wx.showToast({
          title: '请填写发布内容',
          icon: 'none',
          duration: 3000//持续的时间
        })
        return
       }
       let data={
        content:left.data.content,
        taskNodeId:left.data.taskNodeId?left.data.taskNodeId:null,
        customerId:left.data.customerId?left.data.customerId:null
       }
       if(left.data.imgUrl.length>0){
         data.contentPhotos=left.data.imgUrl
       }
       if(left.data.videos.length>0){
        data.videos=left.data.videos
      }
       axios.put(api.feedPostAdd,data).then(res => {
        if(res.data.code==200){
          wx.showToast({
            title: res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
          setTimeout(()=>{
            wx.navigateBack({
              delta: 1
            })
          },3000)
        }else{
          wx.showToast({
            title: res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
        }
    })
    },
    customerList(){
      let left=this
      axios.get(api.customerList).then(res => {
        if(res.data.code==200){
          wx.showToast({
            title: res.data.msg,
            icon: 'none',
            duration: 2000//持续的时间
          })
          left.setData({
            customerList:res.data.data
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
customerTasks(){
  let left=this
  axios.get(api.getstepnodeList).then(res => {
    if(res.data.code==200){
      wx.showToast({
        title: res.data.msg,
        icon: 'none',
        duration: 2000//持续的时间
      })
      left.setData({
        customerTasksList:res.data.data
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
    searchInput(e){//输入框获取值
      this.setData({
        content: e.detail.value
      })
    },
    cancel(){//取消
      wx.navigateBack({
        delta: 1
      })
    },
    previewImage: function (e) {  
      var current=e.currentTarget.dataset.src;
      var url=e.currentTarget.dataset.url;
      wx.previewImage({
        current: current, // 当前显示图片的http链接
        urls:url// 需要预览的图片http链接列表
    })
    
    } ,
    momBindPickerChange: function(e) {
      this.setData({
        momIndex: e.detail.value,
        customerId:this.data.customerList[e.detail.value].value
      })
    },
    nodeBindPickerChange:function (e) {
      this.setData({
        nodeIndex: e.detail.value,
        taskNodeId:this.data.customerTasksList[e.detail.value].value
      })
    },
    preview(event) {
      let maparr =  this.data.videosList
      let index = 0
      // 既有视频又有图片用这个
      wx.previewMedia({
        sources: maparr, 
        // 官方文档 : 素材展示列表 是个数组对象 一个url链接 一个type 判断这是视频还是图片
        // 接收image 和 video 所以处理数据时 最好给个type 指定 image 或者 video
        current: index
        // 当前显示的资源序号
      })
    },
    
})
