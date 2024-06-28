// pages/evaluate/evaluate.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list:[
      {
      title:'总体评价',
      overallRating:'',
      content:'', 
      photos:[],
      type:'review',
      stardata:[0, 1, 2, 3, 4],
      key:0
      },
      {
        title:'套房评价',
        overallRating:'',
        content:'', 
        photos:[],
        type:'room',
        stardata:[0, 1, 2, 3, 4],
        key:0
        },
        {
          title:'产康评价',
          overallRating:'',
          content:'', 
          photos:[],
          type:'recovery',
          stardata:[0, 1, 2, 3, 4],
          key:0
          },
          {
            title:'套餐评价',
            overallRating:'',
            content:'', 
            photos:[],
            type:'package',
            stardata:[0, 1, 2, 3, 4],
            key:0
            },
    ],
    overallRating:0,
    environmentRating:0,
    serviceRating:0,
    content:'告诉商家，激励我们做的更好',
    tag:[],
    contentPhotos:[],
    imgUrl:[],
    flag:[0, 0, 0],
    stardata: [1, 2, 3, 4, 5],
    tabList:[
      {
        name:'环境舒适',
        check:false
      },
      {
        name:'服务周到',
        check:false
      },
      {
        name:'团队专业',
        check:false
      },
      {
        name:'悉心照顾',
        check:false
      },
    ],
    clubName:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
     this.setData({
      clubName:wx.getStorageSync('clubName')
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
  searchInput(e){//输入框获取值
    var index = e.currentTarget.dataset.index;
    this.setData({
      [`list[${index}].content`]: e.detail.value
    })
  },
  // 五星评价事件
 
  changeColor: function (e) {
    var key = e.currentTarget.dataset.key
    var index = e.currentTarget.dataset.index
    if (this.data.key == 1 && e.currentTarget.dataset.key == 1) {//当有一颗星的时候再次点击取消选中
        key = 0;
    }
    this.setData({
      [`list[${index}].key`]: key,
      [`list[${index}].overallRating`]: key
    })
},
tab(e){
  var index = e.currentTarget.dataset.index;
  this.setData({
    [`tabList[${index}].check`]: !this.data.tabList[index].check
  })
},
// add(){
//   wx.navigateTo({
//     url: '/pages/evaluates/evaluates',
//   })
// },
 // 上传图片
 chooseImg: function (e) { 
  var that = this;
  var index = e.currentTarget.dataset.index;
  console.log(index);
  var contentPhotos = this.data.contentPhotos;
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
          wx.uploadFile({
            filePath: tempFilePaths[0],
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
                console.log(index);
                that.setData({
                  imgUrl: datas,
                  [`list[${index}].photos`]:datas
                })
              }else{
                wx.showToast({
                  icon: 'none',
                  title: data.msg,
                })
              }
         
           
            }
          })
      // 返回选定照片的本地文件路径列表，tempFilePath可以作为img标签的src属性显示图片
      that.setData({
        contentPhotos: contentPhotos,
      });
    
    }
  });
},
add(){
  let left=this
  let list=left.data.list
    for (let i = 0; i < list.length; i++) {
      if(list[i].overallRating==''){
        wx.showToast({
          title: '请选择'+list[i].title,
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
      if(list[i].content==''){
        wx.showToast({
          title: '请填写评价内容',
          icon: 'none',
          duration: 2000//持续的时间
        })
        return
      }
    }
  axios.post(api.reviewSave,list).then(res => {
    if(res.data.code==200){
      wx.showToast({
        title: '评价成功',
        icon: 'none',
        duration: 2000//持续的时间
      })
      setTimeout(()=>{
        wx.navigateBack({
          delta: 1
        });
      },2000)
    }else{
      wx.showToast({
        title: res.data.msg,
        icon: 'none',
        duration: 2000//持续的时间
      })
    }
})
},
    // 删除图片
    deleteImg: function (e) {
      let list=this.data.list
      var index = e.currentTarget.dataset.index;
      list[index].photos.splice(index, 1);
      this.setData({
        list:list
      　　})
    },
    previewImage: function (e) {  
      var index=e.currentTarget.dataset.index;
      var current=e.currentTarget.dataset.src;
      var url=this.data.list[index].photos;
      wx.previewImage({
        current: current, // 当前显示图片的http链接
        urls:url// 需要预览的图片http链接列表
    })
    
    } ,
})
