const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    staffPostList:[
      {
        name:'孕产厨师'
      },
      {
        name:'孕产医师'
      },
      {
        name:'孕产护士'
      },
      {
        name:'孕产月嫂'
      },
      {
        name:'孕产育婴员'
      },
      {
        name:'孕产心理咨询师'
      },
      {
        name:'孕产产后康复师'
      },
      {
        name:'孕产健康管理师'
      },
      {
        name:'孕产母婴护理师'
      },
      {
        name:'母婴顾问'
      },
    ],
    tagTitle:'',
    tagAbbShow:false,
    currentDetail:'',
    employeeDetail:'',
     bgColor:'',
    wzColor:'#ffffff',
    nextIcon:false,
    userId:'',
    selectedIndex: '', // 默认选中第一个对象
    chargeList:[],
    charIndex:'',
    charList:[
      {
        name:'护理',
        code:'NURSE'
      },
      {
        name:'产康',
        code:'POSTPARTUM'
      },
      {
        name:'厨师',
        code:'CHEF'
      }
    ],
    from:{
      name:'',
      phone:'',
      roleCode:'',
      staffPost:'',
      description:'',
      practiceTime:'',
      serviceNum:'',
      tag:[],
      photos:''
    },
    roleName:'',
    tagList:[],
    ifid:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  //  this.getroleList()
   if(options.id){
    this.getcurrentDetail(options.id)
    this.setData({
      ifid:options.id
    })
   }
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
        bgColor:'#ffffff',
        nextIcon:true,
        wzColor:'black'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:'',
        nextIcon:false,
        wzColor:'#ffffff'
      })
    }
  },
  bindPickerChange(e) {//职位
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      'from.staffPost':this.data.staffPostList[value].name,
  })
  },
  bindPickerChanges(e) {//角色
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.roleCode':this.data.charList[value].code,
      roleName:this.data.charList[value].name,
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
   if(from.name==''){
    wx.showToast({
      title: '请填写姓名',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.phone==''){
    wx.showToast({
      title: '请填写手机号',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.roleCode==''){
    wx.showToast({
      title: '请选择角色',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.staffPost==''){
    wx.showToast({
      title: '请选择职位',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.practiceTime==''){
    wx.showToast({
      title: '请填写从业年限',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.serviceNum==''){
    wx.showToast({
      title: '请填写服务人数',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
    this.getadd()
  },
  getadd(){//新增员工
    let left=this
    let practiceTime=left.data.from.practiceTime+'-01-01'
    left.setData({
      'from.tag':left.data.tagList,
      'from.practiceTime':practiceTime
    })
    axios.post(left.data.ifid?api.employeeUpdate:api.employeeCreate,this.data.from).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '操作成功',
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
  getroleList(){//查询员工角色列表
    let left=this

    axios.get(api.roleList).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              charList:data,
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
  getcurrentDetail(id){//获取详情
    let left=this
    let data={
      employeeId:id
    }
    axios.get(api.employeeDetail,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              employeeDetail:data,
              'from.name':data.name,
              'from.phone':data.phone,
              'from.roleCode':data.roleCode,
              roleName:data.roleName,
              'from.practiceTime':data.practiceTime?data.practiceTime.substring(0,4):'',
              'from.serviceNum':data.serviceNum,
              'from.tag':data.tag?[]:data.tag,
              'from.description':data.description,
              'from.employeeId':data.employeeId,
              tagList:data.tag.length>0?data.tag:[],
              'from.photos':data.photos,
              'from.staffPost':data.staffPost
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
  cancel(){
    wx.navigateBack({
      delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  },
  tagAbb(){
    this.setData({
      tagAbbShow:!this.data.tagAbbShow
    })
  },
  confirm(){
    if (this.data.tagTitle=='') {
      wx.showToast({
        title: '请填写标签',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let tagList=this.data.tagList
    tagList.push(this.data.tagTitle)
    this.setData({
      tagAbbShow:!this.data.tagAbbShow,
      tagList:tagList
    })
  },
  bindInput1(e){
    let value=e.detail.value
   this.setData({
     tagTitle:value
   })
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
      var contentPhotos = that.data.contentPhotos;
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
                that.setData({
                  'from.photos': data.data.url,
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
      // that.setData({
      //   contentPhotos: contentPhotos,
      // });
    
    }
  });
},
del(e){
  let tagList=this.data.tagList
  let index=e.currentTarget.dataset.index
  tagList.splice(index,1)
  this.setData({
    tagList:tagList
  })
},
bindDateChange(e){
  this.setData({
    'from.practiceTime':e.detail.value
  })
}
})