const { followUpSaveFields, canUseFollowUpAi } = require('../../../services/customerFollowUpAdvice');
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({
  onFollowSummaryInput(event) { this.setData({ 'from.customerOperateBO.issueSummary': event.detail.value }); },

  /**
   * 页面的初始数据
   */
  data: {
    tagsList:[],
    from:{
     name:'',
     tel:'',
     source:'',
     isValid:'',
     isToStore:'',
     arrivedAtStoreNumber:'',
     age:'',
     address:'',
     momBirthday:'',
     dueDate:'',
     customerOperateBO:{
      followUpLog:'',
        issueSummary:'',
      customerTagId:'',
      intentLeve:''
     }
    },
    isToStore:'',
    ifisArrivedAtStore:'',
    tagGroupShow:true,
    tagList:[1,2,3,4,5,6,7],
    tagIndex:-1,
    date1:'',
    sourceList:[],
    isArrivedList:[
      {
        name:'是',
        check:'true',
        checked:1
      },
      {
        name:'否',
        check:'false',
        checked:0
      },
    ],
    index1:'',
    isArrivedAtStoreName:'',
    intentionalityList:[
      {
        name:'高意向'
      },
      {
        name:'中意向'
      },
      {
        name:'低意向'
      }
    ],
    index2:'',
    intentionality:'',
    NumberList:[
      {
        name:'一次到店'
      },
      {
        name:'二次到店'
      },
      {
        name:'三次到店'
      },
      {
        name:'四次到店'
      },
      {
        name:'五次到店'
      },
    ],
    index3:'',
    index4:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({ followUpAiEnabled: canUseFollowUpAi() });
   this.getSourceList()
   this.getTagsList()
   if(options.customerId){
    this.getCustomerDetail(options.customerId)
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
  bindDateChange: function(e) {//预产期
    this.setData({
      'from.dueDate': e.detail.value
    })
  },
  bindPickerChange(e){
    //线索来源
    let value=e.detail.value
    this.setData({
      index:value,
      'from.source':this.data.sourceList[value].channelName
    })
  },
  bindPickerChange1(e){
    //是否有效
    let value=e.detail.value
    this.setData({
      index1:value,
      isArrivedAtStoreName:this.data.isArrivedList[value].name,
      'from.isValid':this.data.isArrivedList[value].check
    })
  },
  bindPickerChange2(e){
     //意向度
     let value=e.detail.value
     this.setData({
       index2:value,
       intentionality:this.data.intentionalityList[value].name,
       'from.customerOperateBO.intentLeve':this.data.intentionalityList[value].name
     })
  },
  bindPickerChange3(e){
    //到店次数
    let value=e.detail.value
    this.setData({
      index4:value,
      'from.arrivedAtStoreNumber':this.data.NumberList[value].name
    })
 },
 bindPickerChange4(e){
  //是否到店
  let value=e.detail.value
  this.setData({
    index3:value,
    isToStore:this.data.isArrivedList[value].name,
    'from.isToStore':this.data.isArrivedList[value].check,
    ifisArrivedAtStore:this.data.isArrivedList[value].checked,
  })
  if (this.data.isArrivedList[value].checked==0) {
    this.setData({
      index4:'',
      'from.arrivedAtStoreNumber':''
    })
  }
},
 bindDateChange1: function(e) {//宝妈生日
  this.setData({
    date1: e.detail.value,
    'from.momBirthday':e.detail.value,
  })
},
tag(e){
  //标签选择
  let index=e.currentTarget.dataset.index
  let id=e.currentTarget.dataset.id
  this.setData({
    tagIndex:index,
    'from.customerOperateBO.customerTagId':id
  })
},
unfold(){
  this.setData({
    tagGroupShow:!this.data.tagGroupShow
  })
},
getadd(){//新增
  let left=this
  const { followUpLog, issueSummary, ...attributes } = this.data.from.customerOperateBO || {};
  const checked = followUpSaveFields(followUpLog, issueSummary, true);
  if (!checked.ok) { wx.showToast({ title: checked.message, icon: 'none' }); return; }
  axios.post(api.createCustomer, { ...this.data.from, customerOperateBO: { ...attributes, ...checked.body } }).then(res => {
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
getSourceList(){//线索来源
  let left=this
  let data={
    pageSize:100,
    pageNum:1,
  }
  axios.get(api.channelPage,data).then(res => {
    if(res.data.code==200){
      let data=res.data.rows
          left.setData({
            sourceList:data,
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
bindInput(e){//输入框
  let name=e.currentTarget.dataset.name
  let value=e.detail.value
  this.setData({
    [`${name}`]:value
  })
},
confirm(){
  //确定
  let data=this.data.from
  console.log(data.tel);
  if(data.tel==''){
    wx.showToast({
      title:  '请填写联系方式',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(data.source==''){
    wx.showToast({
      title:  '请选择线索来源',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(data.isValid==''){
    wx.showToast({
      title:  '请选择是否有效',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  if(data.isToStore==''){
    wx.showToast({
      title:  '请选择是否到店',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
  }
  this.getadd()
},
getCustomerDetail(customerId){//查询客户详情
  let left=this
  let data={
    customerId:customerId
  }
  axios.get(api.customerDetail,data).then(res => {
    if(res.data.code==200){
      let data=res.data.data
         left.setData({
          'from.name':data.name,
          'from.tel':data.tel,
          'from.source':data.source,
          'from.arrivedAtStoreNumber':data.arrivedAtStoreNumber,
          'from.age':data.age,
          'from.address':data.address,
          'from.momBirthday':data.momBirthday,
          'from.customerId':data.customerId,
          'from.dueDate':data.dueDate,
          date1:data.momBirthday,
          isArrivedAtStoreName:data.isValid?'是':'否',
          'from.isValid':data.isValid,
          intentionality:data.intentLeve,
          'from.customerOperateBO.intentLeve':data.intentLeve,
          isToStore:data.isToStore?'是':'否',
          'from.isToStore':data.isToStore,
          ifisArrivedAtStore:data.isToStore,
          'from.customerOperateBO.customerTagId':data.followUpLogs?.[0]?.customerTagId || data.customerTagId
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
getTagsList(){//查询客户标签列表
  let left=this
  let data={
    pageSize:100,
    pageNum:1
  }
  axios.get(api.tagsList,data).then(res => {
    if(res.data.code==200){
      let data=res.data.data
         left.setData({
          tagsList:data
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