// pages/tailAfter/leadClient/leadClient.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    assignmentStats:'',
    batch:'',
    customerIds:[],
    stageStatus:'',
    stageStatusList:[
    {
    code:'NEW_LEAD',
    name:'新线索'
    },
    {
    code:'PENDING_COMMUNICATION',
    name:'待再次沟通'
    },
    {
    code:'INTERESTED',
    name:'有意向'
    },
    {
    code:'DEAL_CLOSED',
    name:'已成交'
    },
    {
    code:'INVALID_LEAD',
    name:'无效线索'
    },
    {
     code:'SECONDARY_LEAD',
     name:'二次线索'
    },
    ],
    customerId:'',
    followUpStatus:'',
    assignmentStatus:'',
    myPageList:[],
    types:'',
    pageSize:10,
    pageNum:1,
    roundIndex:-1,
    compileShow:false,
    popIndex:'',
    showUp:false,
    tabIndex:0,
    listTab:[
      {
        name:'全部',
        followUpStatus:'',
        num:0
      },
      {
        name:'待跟进',
        followUpStatus:'NOT_FOLLOWED_UP',
        num:0
      },
      {
        name:'已跟进',
        followUpStatus:'FOLLOWED_UP',
        num:0
      },
    ],
    listTab1:[
      {
        name:'全部',
        assignmentStatus:'',
        num:0
      },
      {
        name:'已分配',
        assignmentStatus:'ALLOCATED',
        num:0
      },
      {
        name:'未分配',
        assignmentStatus:'NOT_ALLOCATED',
        num:0
      },
    ],
    differentiate:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      differentiate:options.differentiate//1团队2个人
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
    if(this.data.differentiate==1){
      this.followedUpPage(this.data.assignmentStatus)
    }else{
      this.myPage(this.data.followUpStatus)
    }
    this.getAssignmentStats()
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
      if(this.data.differentiate==1){
        this.followedUpPage(this.data.assignmentStatus)
      }else{
        this.myPage(this.data.followUpStatus)
      }
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  tab(e){
    this.setData({
      pageNum:1
    })
    let index= e.currentTarget.dataset.index
    let status= e.currentTarget.dataset.status
    this.setData({
      tabIndex:index,
      followUpStatus:status,
      assignmentStatus:status
    })
    if(this.data.differentiate==1){
      this.followedUpPage(this.data.assignmentStatus)
    }else{
      this.myPage(this.data.followUpStatus)
    }
  },
  add(){
    wx.navigateTo({
      url: '/pages/tailAfter/addThread/addThread',
    })
  },
  popUp(){
    this.setData({
      showUp:!this.data.showUp
    })
  },
  remind(e){//提醒我
    let customerId=e.currentTarget.dataset.customerid
    wx.navigateTo({
      url: '/pages/tailAfter/remind/remind?customerId='+customerId,
    })
  },
  stage(e){//改阶段
    let customerId=e.currentTarget.dataset.customerid
    let stageStatus=e.currentTarget.dataset.stagestatus
    let batch=e.currentTarget.dataset.batch

    this.setData({
      showUp:!this.data.showUp,
      customerId:customerId,
      stageStatus:stageStatus,
      batch:batch
    })
  },
  selPop(e){
    this.setData({
      pageNum:1
    })
    let index=e.currentTarget.dataset.index
    let code=e.currentTarget.dataset.code
    this.setData({
      popIndex:index
    })
    if(this.data.batch==1){
      this.changeStage(code)
    }else{
      let customerIds=[]
      this.data.myPageList.forEach(item=>{
        if(item.check){
          customerIds.push(item.customerId)
        }
      })
      console.log(customerIds);
      if(customerIds.length==0){
        wx.showToast({
          title: '请选择需要修改阶段的数据',
         icon:"none",
         mask:"true"//是否设置点击蒙版，防止点击穿透
       })
       return
      }
      this.setData({
        customerIds:customerIds
      })
      this.batchChangeStage(code)
    }
  },
  tag(e){//打标签
    this.setData({
      pageNum:1
    })
    let customerId=e.currentTarget.dataset.customerid
    let tagBatch=e.currentTarget.dataset.tagbatch
    if(tagBatch==1){
      wx.navigateTo({
        url: '/pages/tailAfter/tag/tag?customerId='+customerId+'&tagBatch='+tagBatch,
      })
    }else{
      let customerIds=[]
      this.data.myPageList.forEach(item=>{
        if(item.check){
          customerIds.push(item.customerId)
        }
      })
      if(customerIds.length==0){
        wx.showToast({
          title: '请选择需要修改标签的数据',
         icon:"none",
         mask:"true"//是否设置点击蒙版，防止点击穿透
       })
       return
      }
      this.setData({
        compileShow:!this.data.compileShow
      })
      wx.navigateTo({
        url: '/pages/tailAfter/tag/tag?customerIds='+JSON.stringify(customerIds)+'&tagBatch='+tagBatch,
      })
    }
   
  },
  compile(){//批量编辑
    this.setData({
      compileShow:!this.data.compileShow
    })
  },
  cancel(){
    this.setData({
      compileShow:!this.data.compileShow
    })
  },
  round(e){//批量编辑选中
    let index=e.currentTarget.dataset.index
    this.setData({
      [`myPageList[${index}].check`]:!this.data.myPageList[index].check,
    })
  },
  copy(e){
    console.log(e);
    let data=e.currentTarget.dataset.copy
    wx.setClipboardData({
      data: data,
      success (res) {
        wx.getClipboardData({
          success (res) {
            if(res.errMsg=='getClipboardData:ok'){
              wx.showToast({
                title: '复制成功',
               icon:"none",
               mask:"true"//是否设置点击蒙版，防止点击穿透
             })
            }
          }
        })
      }
    })
  },
  myPage(followUpStatus){//分页查询个人客资列表
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    if(followUpStatus!=''){
      data.followUpStatus=followUpStatus
    }
		axios.get(api.myPage,data).then(res => {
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
  followedUpPage(followUpStatus){//分页查询客户列表
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    if(followUpStatus!=''){
      data.assignmentStatus=followUpStatus
    }
		axios.get(api.followedUpPage,data).then(res => {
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
  phoneCall(e){
    let tel=e.currentTarget.dataset.tel
    wx.makePhoneCall({
      phoneNumber:tel,
      success: function () {
      },
      })
  },
  changeStage(stageStatus){//更改阶段
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			customerId:left.data.customerId,
			stageStatus:stageStatus
    }
		axios.post(api.changeStage,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  "更改阶段成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        if(left.data.differentiate==1){
          left.followedUpPage(left.data.assignmentStatus)
        }else{
          left.myPage(left.data.followUpStatus)
        }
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
  batchChangeStage(stageStatus){//批量更改阶段
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			customerIds:left.data.customerIds,
			stageStatus:stageStatus
    }
		axios.post(api.batchChangeStage,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  "更改阶段成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          compileShow:!left.data.compileShow
        })
        if(left.data.differentiate==1){
          left.followedUpPage(left.data.assignmentStatus)
        }else{
          left.myPage(left.data.followUpStatus)
        }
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
  followUp(e){//写跟进
    this.setData({
      pageNum:1
    })
    let customerId=e.currentTarget.dataset.customerid
    wx.navigateTo({
      url: '/pages/tailAfter/followUp/followUp?customerId='+customerId,
    })
  },
  log(e){
    let customerId=e.currentTarget.dataset.customerid
    wx.navigateTo({
      url: '/pages/tailAfter/operationLog/operationLog?customerId='+customerId,
    })
  },
  allocation(e){//分配线索
    this.setData({
      pageNum:1
    })
    let tagbatch=e.currentTarget.dataset.tagbatch
    if(tagbatch==1){
      let customerId=e.currentTarget.dataset.customerid
      wx.navigateTo({
        url: '/pages/tailAfter/allocation/allocation?customerId='+customerId+'&tagbatch='+tagbatch,
      })
      // this.setData({
      //   compileShow:!this.data.compileShow
      // })
    }else if(tagbatch==2){
      let customerIds=[]
      this.data.myPageList.forEach(item=>{
        if(item.check){
          customerIds.push(item.customerId)
        }
      })
      if(customerIds.length==0){
        wx.showToast({
          title: '请选择需要分配线索的数据',
         icon:"none",
         mask:"true"//是否设置点击蒙版，防止点击穿透
       })
       return
      }
      this.setData({
        compileShow:!this.data.compileShow
      })
      wx.navigateTo({
        url: '/pages/tailAfter/allocation/allocation?customerIds='+JSON.stringify(customerIds)+'&tagbatch='+tagbatch,
      })
    }

  },
  getAssignmentStats(){//查询客资分配统计 全部、待分配、已分配
    let left=this
    axios.get(api.getAssignmentStats).then(res => {
			if(res.data.code==200){
        left.setData({
          assignmentStats:res.data.data
        })
        console.log(res.data.data);
        if(left.data.differentiate==2){
          left.setData({
            [`listTab[${0}].num`]:res.data.data.total,
            [`listTab[${1}].num`]:res.data.data.notFollowedUpNum,
            [`listTab[${2}].num`]:res.data.data.followedUpNum
          })
        }else if(left.data.differentiate==1){
          left.setData({
            [`listTab1[${0}].num`]:res.data.data.total,
            [`listTab1[${1}].num`]:res.data.data.allocatedNum,
            [`listTab1[${2}].num`]:res.data.data.notAllocatedNum
          }) 
        }
          wx.hideLoading()
				}else{
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  }
})