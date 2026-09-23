// pages/clientList/list/list.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    single:'',
    seasTotal:'',
    customerIds:[],
    indexSel2:'',
    indexSel4:'',
    staffName:'',
    userId:'',
    followerName:'负责人',
    followerId:'',
    followerList:[],
    intentLeve:'全部',
    isAllocation:1,// 默认只显示未分配
    label:'',
    showIndex:null,
    show:false,
    joinModeList: [{
      name:'11111'
    },
    {
      name:'2222'
    },
    {
      name:'3333'
    },
    {
      name:'44444'
    }
  ],
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    listId:[],
    checkboxShow:false,
    date:'',
    indexSel:0,
    intentionalityList:['全部','高意向','中意向','低意向'],
    tabs: [
      {
        name:'未分配',
        num:0,
        isAllocation:1
      },
      {
        name:'已分配',
        num:0,
        isAllocation:2
      },
      {
        name:'全部',
        num:0,
        isAllocation:-1
      }
    ],
    tabIndex: 0,
    selName:'',
    assignList: [
      { name: '全部', val: -1 },
      { name: '已分配', val: 2 },
      { name: '未分配', val: 1 }
    ],
    assignIndex: 2,// 与 isAllocation 保持一致：默认选中「未分配」
    assignName: '未分配'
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
    this.getSales()//查询普通销售员工列表
    this.getSeasTotal()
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
  togglePopup() {
    this.setData({
      show: !this.data.show,
    });
  },
   // 处理点击tab
   onTabClick(e) {
    let id = e.currentTarget.id;
    let isAllocation=e.currentTarget.dataset.isallocation
    this.setData({
      tabIndex: id,
      isAllocation:isAllocation,
      pageNum:1
    })
    this.getList()
  },
  bindPickerChange: function(e) {//意向度
    this.setData({
      indexSel: e.detail.value,
      intentLeve:this.data.intentionalityList[e.detail.value],
      pageNum:1
    })
    this.getList()
  },
  bindPickerChange1(e){//负责人
    this.setData({
      indexSel1: e.detail.value,
      followerName:this.data.followerList[e.detail.value].name,
      followerId:this.data.followerList[e.detail.value].userId,
      pageNum:1
    })
    this.getList()
  },
  bindDateChange: function(e) {//时间筛选
    this.setData({
      date: e.detail.value,
      pageNum:1
    })
    this.getList()
  },
  bindAssignChange(e) {
    const idx = e.detail.value;
    const assignItem = this.data.assignList[idx];
    this.setData({
      assignIndex: idx,
      assignName: assignItem.name,
      isAllocation: assignItem.val,
      pageNum: 1
    });
    this.getList();
  },
  deleteDate(){
    this.setData({
      date:'',
      pageNum:1
    })
    this.getList()
  },
  checkbox(){
    //分配客户 取消分
    console.log('11111111');
    this.setData({
      checkboxShow:!this.data.checkboxShow
    })
  },
  confirm(){
    //确认分配
     if(this.data.customerIds.length==0){
      wx.showToast({
        title: '请选择需要分配的客户',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.setData({
      showIndex:0,
      single:2
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
   
  },
  getList(){
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    if(left.data.isAllocation!=-1){
      data.isAllocation=left.data.isAllocation
    }
    if(left.data.selName!=''){
      data.name=left.data.selName
    }
    if(left.data.intentLeve!='全部'){
      data.intentLeve=left.data.intentLeve
    }
    if(left.data.date){
      data.createTime=left.data.date
    }
    if(left.data.followerId){
      data.followerId=left.data.followerId
    }
    axios.get(api.seasPage,data).then(res => {
			if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
         data.forEach(item => {
           item.check=false
         });
            left.setData({
              myPageList:dtnow.concat(data),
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
  check(e){
    //勾选
    let customerIds=this.data.customerIds
    let index=e.currentTarget.dataset.index
    let id= e.currentTarget.dataset.id
    const indexs = customerIds.indexOf(id);
      if (indexs > -1) {
        customerIds.splice(indexs, 1); // 已选中，移除
      } else {
        customerIds.push(id); // 未选中，添加
      }
    this.setData({
      customerIds:customerIds
    })
    console.log(customerIds,indexs);
  },
  add(){
    //新增
    wx.navigateTo({
      url: '/pages/clientList/add/index',
    })
  },
  next(e){
    let customerId=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/clientList/details/details?customerId='+customerId,
    })
  },
  onConfirm(value, index) {
    Toast(`当前值：${value}, 当前索引：${index}`);
  },
  onCancel() {
    Toast('取消');
  },
  closePopup1(){
    //分配取消
    this.setData({
      showIndex:null,
       staffName:'',
       userId:'',
       indexSel4:'',
       single:''
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  allocation(e){
    //单个分配
    let id=e.currentTarget.dataset.id
    let customerId=[]
    customerId.push(id)
    this.setData({
      showIndex:0,
      customerIds:customerId,
      single:1
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  allocationConfirm(){
    //分配确定
    if(this.data.userId==''){
      wx.showToast({
        title:  '请选择需要分配的客户',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.setData({
      showIndex:null,
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
    this.getAllocationCustomer()
  },
  add(){
    //新增
    wx.navigateTo({
      url: '/pages/clientList/add/index',
    })
  },
  getSales(){//查询普通销售员工列表
    let left=this
    axios.get(api.salesOptions).then(res => {
			if(res.data.code==200){
        let data=res.data.data
        // data.unshift({
        //   userId:'',
        //   name:'全部'
        // });
           left.setData({
            followerList:data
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
  bindPickerChanges(e){//分配客户
    console.log(this.data.followerList[e.detail.value].userId);
    this.setData({
      indexSel4: e.detail.value,
      staffName:this.data.followerList[e.detail.value].name,
      userId:this.data.followerList[e.detail.value].userId,
    })
  },
  getAllocationCustomer(){//客户分配
    let left=this
    let data={
      customerIds:left.data.customerIds,
      userId:left.data.userId
    }
    axios.post(api.allocationCustomer,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  '分配成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        console.log('222222222',left.data.single);
        left.setData({
          showIndex:null,
          staffName:'',
          userId:'',
          indexSel4:'',
          customerIds:[],
          checkboxShow:left.data.single==1?false:!left.data.checkboxShow,
          single:''

        })
        wx.setPageStyle({
          style: {
            overflow: 'auto'
          }
        })
        left.getList()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
		})
  },
  revamp(e){
    //修改
    let id=e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/editCustom/index?id='+id,
    })
  },
  deleteCustomer(e) {
    let id = e.currentTarget.dataset.id;
    let left = this;
    wx.showModal({
      title: '提示',
      content: '确定删除这个客户吗？',
      success: function(res) {
        if (res.confirm) {
          left.getCustomerDelete(id);
        }
      }
    });
  },
  getCustomerDelete(customerId) {
    let data = {
      customerId: customerId
    };
    axios.get(api.customerTrackDelete, data).then(res => {
      if (res.data.code == 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'success',
          duration: 2000
        });
        this.setData({ pageNum: 1 });
        this.getList();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  getSeasTotal(){//公海数量查询
    let left=this
    axios.get(api.seasTotal).then(res => {
			if(res.data.code==200){
        let data=res.data.data
           left.setData({
            [`tabs[${0}].num`]:data.unTotal,
            [`tabs[${1}].num`]:data.stTotal,
            [`tabs[${2}].num`]:data.sumTotal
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
  bindInput(e){
    let value=e.detail.value
    this.setData({
      selName:value,
      pageNum:1
    })
    this.getList()
  },
  onJumpTrajectory(e) {
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${id}`
    });
  }
})