// pages/evaluate/evaluate.js
const axios = require('../../../utils/request.js');
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    overallRating:0,
    environmentRating:0,
    serviceRating:0,
    content:'告诉商家，激励我们做的更好',
    tag:[],
    good1:false,
    good2:false,
    good3:false,
    contentPhotos:[],
    imgUrl:[],
    flag:[0, 0, 0],
    stardata: [1, 2, 3, 4, 5],
    flag1:[0, 0, 0],
    stardata1: [1, 2, 3, 4, 5],
    flag2:[0, 0, 0],
    stardata2: [1, 2, 3, 4, 5],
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
    this.setData({
      content: e.detail.value
    })
  },
  // 五星评价事件
 
  changeColor: function (e) {
    var type = e.currentTarget.dataset.type
    if(type==1){
      var index = e.currentTarget.dataset.index;
      var num = e.currentTarget.dataset.no;
      var a = 'flag[' + index + ']';
      var b = 'startext[' + index + ']';
      var that = this;
      that.setData({
        good1:true,
      })
      if(num == 1) {
          that.setData({
              [a]: 1,
              [b]: '非常不满意',
              overallRating:1
          });
      } else if (num == 2){
          that.setData({
              [a]: 2,
              [b]: '不满意',
              overallRating:2
          });
      } else if (num == 3) {
          that.setData({
              [a]: 3,
              [b]: '一般',
              overallRating:3
          });
      } else if (num == 4) {
          that.setData({
  
              [a]: 4,
              [b]: '满意',
              overallRating:4
          });
      } else if (num == 5) {
          that.setData({
              [a]: 5,
              [b]: '非常满意',
              overallRating:5
          });
     }
    }   
    if(type==2){
      var index = e.currentTarget.dataset.index;
      var num = e.currentTarget.dataset.no;
      var a = 'flag1[' + index + ']';
      var b = 'startext1[' + index + ']';
      var that = this;
      that.setData({
        good2:true,
      })
      if(num == 1) {
          that.setData({
              [a]: 1,
              [b]: '非常不满意',
              environmentRating:1
          });
      } else if (num == 2){
          that.setData({
              [a]: 2,
              [b]: '不满意',
              environmentRating:2
          });
      } else if (num == 3) {
          that.setData({
              [a]: 3,
              [b]: '一般',
              environmentRating:3
          });
      } else if (num == 4) {
          that.setData({
  
              [a]: 4,
              [b]: '满意',
              environmentRating:4
          });
      } else if (num == 5) {
          that.setData({
              [a]: 5,
              [b]: '非常满意',
              environmentRating:5
          });
     }
    }   
    if(type==3){
      var index = e.currentTarget.dataset.index;
      var num = e.currentTarget.dataset.no;
      var a = 'flag2[' + index + ']';
      var b = 'startext2[' + index + ']';
      var that = this;
      that.setData({
        good3:true,
      })
      if(num == 1) {
          that.setData({
              [a]: 1,
              [b]: '非常不满意',
              serviceRating:1
          });
      } else if (num == 2){
          that.setData({
              [a]: 2,
              [b]: '不满意',
              serviceRating:2
          });
      } else if (num == 3) {
          that.setData({
              [a]: 3,
              [b]: '一般',
              serviceRating:3
          });
      } else if (num == 4) {
          that.setData({
  
              [a]: 4,
              [b]: '满意',
              serviceRating:4
          });
      } else if (num == 5) {
          that.setData({
              [a]: 5,
              [b]: '非常满意',
              serviceRating:5
          });
     }
    }   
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
                that.setData({
                  imgUrl: datas,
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
  let data={
    overallRating:left.data.overallRating,
    environmentRating:left.data.environmentRating,
    serviceRating:left.data.serviceRating,
    content:left.data.content
  }
  let tag=[]
  data.tag=tag
  left.data.tabList.forEach(item=>{
    if(item.check){
    tag.push(item.name)
    }
  })
  if(left.data.overallRating==0){
    wx.showToast({
      title: '请选择总体评价',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(left.data.environmentRating==0){
    wx.showToast({
      title: '请选择环境评价',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(left.data.serviceRating==0){
    wx.showToast({
      title: '请选择服务评价',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }

  if(tag.length==0){
    wx.showToast({
      title: '请选择评价标签',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(left.data.content=='告诉商家，激励我们做的更好'){
    wx.showToast({
      title: '请填写评价内容',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(left.data.imgUrl.length>0){
    data.photos=left.data.imgUrl
  }
  axios.post(api.reviewSave,data).then(res => {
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
}
})