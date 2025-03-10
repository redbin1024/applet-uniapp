// pages/excellentMom/add/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    name:'',
    nameIndex:'',
    choiceIndex:-1,
    item:[],
    showIndex:null,//打开弹窗的对应下标
    hlList:[],
    ckList:[],
    csList:[],
    employeeId:[],
    index2:'',
    nameList:[],
    roleName:'',//角色
    index1:'',
    from:{
      name:'',
      age:'',
      tel:'',
      babyWeight:'',
      serviceStartDate:'',
      avatar:''
    },
    listType:[
      {
        name:'护理',
        type:'NURSE'
      },
      {
        name:'产康',
        type:'POSTPARTUM'
      },
      {
        name:'厨师',
        type:'CHEF'
      }
    ],
    medicList:[
      
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.gethl()
   this.getck()
   this.getcs()
   this.getDiaryMomDetail(options.id)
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
  add(){
    let list=this.data.medicList
    list.push( {
      name:'',
      roleName:'',
      employeeId:''
    })
    this.setData({
      medicList:list
    })
  },
  delete(e){
    let index= e.currentTarget.dataset.index
    let list=this.data.medicList
    list.splice(index,1)
    this.setData({
      medicList:list
    })
  },
  save(){//保存
    let from=this.data.from
    if(from.avatar==''){
      wx.showToast({
        title:  '请上传头像',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
if(from.name==''){
  wx.showToast({
    title:  '请填写姓名',
    icon: 'none',
    duration: 2000//持续的时间
  })
  return
}
if(from.age==''){
  wx.showToast({
    title:  '请填写年龄',
    icon: 'none',
    duration: 2000//持续的时间
  })
  return
}
if(from.tel==''){
  wx.showToast({
    title:  '请填写手机号码',
    icon: 'none',
    duration: 2000//持续的时间
  })
  return
}
if(from.serviceStartDate==''){
  wx.showToast({
    title:  '请选择入住时间',
    icon: 'none',
    duration: 2000//持续的时间
  })
  return
}
if(from.babyWeight==''){
  wx.showToast({
    title:  '请填写宝宝体重',
    icon: 'none',
    duration: 2000//持续的时间
  })
  return
}
for (let i = 0; i < this.data.medicList.length; i++) {
  if(this.data.medicList[i].roleName==''){
    wx.showToast({
      title:  '请选择角色',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(this.data.medicList[i].name==''){
    wx.showToast({
      title:  '请选择姓名',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
}

 let employeeId=[]
 this.data.medicList.forEach(item=>{
  employeeId.push(item.employeeId)
 })
 this.setData({
   'from.employeeIds':employeeId
 })
this.getAdd()
  },
  getAdd() {
    let left=this
    axios.post(api.diaryMomUpdate, this.data.from)
      .then((res) => {
        if (res.data.code == 200) {
          wx.showToast({
            title: '保存成功',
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
      });
  },
  searchInput(e) {
    let name = e.currentTarget.dataset.name
    let value = e.detail.value
    this.setData({
      [`${name}`]: value
    })
  },
    bindDateChange(e){
      //入住时间
      let date=e.detail.value
      this.setData({
        'from.serviceStartDate':date
      })
    },
    bindPickerChange(e){
      //角色
      let index=e.currentTarget.dataset.index
      let value=e.detail.value
      this.setData({
        roleName:this.data.listType[value].name,
        index1:value,
        [`medicList[${index}].roleName`]:this.data.listType[value].name,
        [`medicList[${index}].roleCode`]:this.data.listType[value].type,
        [`medicList[${index}].name`]:'',
        [`medicList[${index}].employeeId`]:'',
      })
      // this.getMomTeam(this.data.listType[value].type,index)
    },
    getMomTeam(roleCode,index){//通过角色编码获取人员
      let left=this
      let data={
        roleCode:roleCode
      }
      axios.get(api.getMomTeam, data)
        .then((res) => {
          if (res.data.code == 200) {
            left.setData({
              [`medicList[${index}].nameList`]:res.data.data,
              showIndex:2
            })
          }else{
            wx.showToast({
              title: res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
        });
    },
    bindPickerChange1(e){
      //姓名
      let index=e.currentTarget.dataset.index
      let value=e.detail.value
      let id=this.data.medicList[index].nameList[value].employeeId
      this.setData({
        [`medicList[${index}].name`]:this.data.medicList[index].nameList[value].name,
        [`medicList[${index}].employeeId`]:id
      })
    },
    getDiaryMomDetail(id){//详情
          let left=this
          let data={
            id:id
          }
          axios.get(api.diaryMomDetail, data)
            .then((res) => {
              if (res.data.code == 200) {
          let employees=res.data.data.employees
               employees.forEach(item=>{
                 if (item.roleCode=='NURSE') {
                  item.nameList=left.data.hlList
              }
              if (item.roleCode=='POSTPARTUM') {
                item.nameList=left.data.ckList
            }
            if (item.roleCode=='CHEF') {
              item.nameList=left.data.csList
          }
               })
                         left.setData({
                'from.name':res.data.data.name,
                 'from.age':res.data.data.age,
                 'from.tel':res.data.data.tel,
                'from.serviceStartDate':res.data.data.serviceStartDate,
                'from.babyWeight':res.data.data.babyWeight,
                 'from.momId':res.data.data.momId,
                 'from.avatar':res.data.data.avatar,
                 medicList:employees
                })
              }else{
                wx.showToast({
                  title: res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
            });
        },
      inquire(e){
        let code=e.currentTarget.dataset.code
        this.getMomTeam(code)
      },
      gethl(){//通过角色编码获取人员
        let left=this
        let data={
          roleCode:'NURSE'
        }
        axios.get(api.getMomTeam,data)
          .then((res) => {
            if (res.data.code == 200) {
              left.setData({
                hlList:res.data.data
              })
            }else{
              wx.showToast({
                title: res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
          });
      },
      getck(){//通过角色编码获取人员
        let left=this
        let data={
          roleCode:'POSTPARTUM'
        }
        axios.get(api.getMomTeam,data)
          .then((res) => {
            if (res.data.code == 200) {
              left.setData({
                ckList:res.data.data
              })
            }else{
              wx.showToast({
                title: res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
          });
      },
      getcs(){//通过角色编码获取人员
        let left=this
        let data={
          roleCode:'CHEF'
        }
        axios.get(api.getMomTeam,data)
          .then((res) => {
            if (res.data.code == 200) {
              left.setData({
                csList:res.data.data
              })
            }else{
              wx.showToast({
                title: res.data.msg,
                icon: 'none',
                duration: 2000//持续的时间
              })
            }
          });
      },
      nameSel(e){
        let code=e.currentTarget.dataset.code
        let index=e.currentTarget.dataset.index
        if(code){
           this.getMomTeam(code,index)
        }
      },
      // 打开弹窗
  openPopup(e){
    console.log(e);
    let code=e.currentTarget.dataset.code
    let index=e.currentTarget.dataset.index
    let name=e.currentTarget.dataset.name
   this.setData({
  nameIndex:index,
  name:name
     })
    if(code){
      this.getMomTeam(code,index)
      wx.setPageStyle({
        style: {
          overflow: 'hidden'
        }
      })
    }
  },
  //关闭弹窗
  closePopup(){
    this.setData({
      showIndex:null
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  choice(e){
    //选择姓名
    let item=e.currentTarget.dataset.item
    let index=e.currentTarget.dataset.index
    let name=e.currentTarget.dataset.name
    this.setData({
      item:item,
      choiceIndex:index,
      name:name
    })
  },
  confirmChoice(){
    //确定选择
    let item=this.data.item
    let index=this.data.nameIndex
    this.setData({
      [`medicList[${index}].name`]:item.name,
      [`medicList[${index}].employeeId`]:item.employeeId,
      showIndex:null,
      choiceIndex:-1
    })
    console.log(item.employeeId);
    console.log(index);
    console.log(this.data.medicList);
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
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
                  'from.avatar': data.data.url,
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
})