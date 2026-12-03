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
      notes:'',
      idCard:'',
      name:'',
      tel:'',
      wechat:'',
      source:'',
      isValid:'true',
      isToStore:'',
      arrivedAtStoreNumber:'',
      age:'',
      address:'',
      momBirthday:'',
      dueDate:'',
      entryTime:'',
      isPaidLead: false,
      followerId: '',
      customerOperateBO:{
        followUpLog:'',
        issueSummary:'',
        customerTagId:'',
        intentLeve:'低意向'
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
    index1:0,
    isArrivedAtStoreName:'是',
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
    index2:2,
    intentionality:'低意向',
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
    index4:'',
    isPaidLeadList: ["是", "否"],
    isPaidIndex: 1,
    salesList: [],
    salesIndex: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({ followUpAiEnabled: canUseFollowUpAi() });
   this.getSourceList()
   this.getTagsList()
   this.getSalesList()
   if(options.customerId){
    this.getCustomerDetail(options.customerId)
   }
   
   const today = new Date();
   const year = today.getFullYear();
   const month = String(today.getMonth() + 1).padStart(2, '0');
   const day = String(today.getDate()).padStart(2, '0');
   const formattedDate = `${year}-${month}-${day}`;
   this.setData({
     'from.entryTime': formattedDate
   });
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
 bindPickerEntryTimeChange: function(e) {
  this.setData({
    'from.entryTime': e.detail.value
  })
},
 bindPickerPaidChange: function(e) {
  const idx = e.detail.value;
  this.setData({
    isPaidIndex: idx,
    'from.isPaidLead': idx == 0 ? true : false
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
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  const entryTimeFull = left.data.from.entryTime ? `${left.data.from.entryTime} ${timeStr}` : undefined;

  const { followUpLog, issueSummary, ...attributes } = left.data.from.customerOperateBO || {};
  const checked = followUpSaveFields(followUpLog, issueSummary, true);
  if (!checked.ok) { wx.showToast({ title: checked.message, icon: 'none' }); return; }
  const submitData = {
    ...left.data.from,
    customerOperateBO: { ...attributes, ...checked.body },
    entryTime: entryTimeFull
  };

  axios.post(api.createCustomer, submitData).then(res => {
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
  if (!data.name || data.name.trim() === '') {
    wx.showToast({
      title:  '请填写客户姓名',
      icon: 'none',
      duration: 2000
    })
    return
  }
  if (!data.tel || data.tel.trim() === '') {
    wx.showToast({
      title:  '请填写联系方式',
      icon: 'none',
      duration: 2000
    })
    return
  }
  if (!data.source || data.source.trim() === '') {
    wx.showToast({
      title:  '请选择线索来源',
      icon: 'none',
      duration: 2000
    })
    return
  }
  this.getadd()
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
bindPickerSalesChange(e) {
  console.log("picker发送选择改变，携带值为", e.detail.value);
  const value = e.detail.value;
  const selectedSale = this.data.salesList[value];
  const followerId = (selectedSale && selectedSale.userId) ? selectedSale.userId : '';
  this.setData({
    salesIndex: value,
    'from.followerId': followerId
  });
},
getSalesList() {
  let left = this;
  axios.get(api.salesOptions).then(res => {
    if (res.data.code == 200) {
      const list = res.data.data || [];
      const salesList = [{ name: '暂无', userId: '' }, ...list];
      let salesIndex = 0;
      const roleCode = wx.getStorageSync('roleCode');
      const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';
      if (isSalesRole) {
        const currentUserId = wx.getStorageSync('userId');
        const myIndex = salesList.findIndex(item => item.userId === currentUserId);
        if (myIndex !== -1) {
          salesIndex = myIndex;
        }
      }
      const selectedSale = salesList[salesIndex];
      const followerId = (selectedSale && selectedSale.userId) ? selectedSale.userId : '';
      left.setData({
        salesList: salesList,
        salesIndex: salesIndex,
        'from.followerId': followerId
      });
    } else {
      wx.showToast({
        title: res.data.msg || '获取销售列表失败',
        icon: 'none',
        duration: 2000
      });
    }
  }).catch(err => {
    console.error(err);
  });
}
})