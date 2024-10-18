const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    contentPhotos:[],
    currentDetail:'',
    employeeDetail:'',
    bgColor:'',
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[
      {
        label:'1.2米单人床'
      },
      {
        label:'1.35米床'
      },
      {
        label:'1.5米大床'
      },
      {
        label:'1.8米大床'
      },
      {
        label:'2米大床'
      }
    ],
    charIndex:-1,
    charList:[
      {
        label:'东'
      },
      {
        label:'南'
      },
      {
        label:'西'
      },
      {
        label:'北'
      },
      {
        label:'东南'
      },
      {
        label:'西南'
      },
      {
        label:'东北'
      },
      {
        label:'西北'
      }
    ],
    from:{
      suitePhotos:[],
      roomName:'',
      minArea:'',
      maxArea:'',
      bedType:'',
      orientation:'',
      description:''
    },
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getsuiteInfoMp(options.suiteId)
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  bindPickerChange(e) {//床型
    let value=e.detail.value
    this.setData({
      selectedIndex:value,
      'from.bedType':this.data.chargeList[value].label,
  })
  },
  bindPickerChanges(e) {//朝向
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.orientation':this.data.charList[value].label,
  })
  },
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  add(){//新增
   let from=this.data.from
   if(from.suitePhotos.length==0){
    wx.showToast({
      title: '请上传套房照片',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.roomName ==''){
    wx.showToast({
      title: '请填写房型名称',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.minArea==''){
    wx.showToast({
      title: '请填写房间最小面积',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.maxArea==''){
    wx.showToast({
      title: '请填写房间最大面积',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.bedType==''){
    wx.showToast({
      title: '请选择床型',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.orientation==''){
    wx.showToast({
      title: '请选择朝向',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
    this.getadd()
  },
  getadd(){//新增房型
    let left=this
    axios.put(api.suiteSave,this.data.from).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '新增成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
          });
        },2000)
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  cancel(){
    wx.navigateBack({
      delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  },
   // 上传图片
 chooseImg: function (e) { 
  var that = this;
  wx.chooseImage({
    // count: 1, // 默认9
    sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
    sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
    success: function (res) {
      var tempFilePaths = res.tempFilePaths;
      var suitePhotos = that.data.from.suitePhotos;
      let picNum = tempFilePaths.length
        wx.showLoading({
          title: '图片上传中',
        })
        suitePhotos.push(tempFilePaths[0]);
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
                let datas = that.data.from.suitePhotos
                datas.push(data.data.url)
                that.setData({
                  'from.suitePhotos': datas,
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
        'contentPhotos': contentPhotos,
      });
    
    }
  });
},
deleteImg(e){//删除视频
  var contentPhotos = this.data.contentPhotos;
  contentPhotos.splice(0, 1);
  this.setData({
    contentPhotos: contentPhotos,
  　　})
},
getsuiteInfoMp(suiteId){//查询房型详情
  let left=this
  let data={
    suiteId:suiteId
  }
  axios.get(api.suiteInfoMp,data).then(res => {
    if(res.data.code==200){
      let data=res.data.data
    left.dataset({
      'form':data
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