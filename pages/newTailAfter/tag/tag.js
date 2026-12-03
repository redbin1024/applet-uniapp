const { followUpSaveFields, canUseFollowUpAi } = require('../../../services/customerFollowUpAdvice');
// pages/tailAfter/tag/tag.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({
  onFollowSummaryInput(event) { this.setData({ 'customerOperateBO.issueSummary': event.detail.value }); },

  /**
   * 页面的初始数据
   */
  data: {
    tagIndex:-1,
    customerOperateBO:{
      customerId:'',
      followUpLog:'',
      issueSummary:'',
      customerTagId:'',
      intentLeve:'',
      customerTag:''
    },
    signinShow:false,
    addShow:true,
    tagBatch:'',
    customerIds:[],
    customerId:'',
    tag:'',
    tag1:'',
    tagList:[
       {
        name:'高意向',
      },
      {
        name:'中意向',
      },
      {
        name:'低意向',
      },
     ],
     tagList1:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options = {}) {
    this.setData({ followUpAiEnabled: canUseFollowUpAi() });
    if (!options.tagBatch) {
      const cached = wx.getStorageSync('customerOperateBO');
      if (cached) this.setData({ customerOperateBO: { ...this.data.customerOperateBO, ...cached } });
      return;
    }
    if(options.tagBatch==1){
      this.setData({
        customerId:options.customerId,
        tagBatch:options.tagBatch
       })
    }else{
      this.setData({
        customerIds:JSON.parse(options.customerIds || '[]'),
        tagBatch:options.tagBatch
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
  selTag1(e){
    let index=e.currentTarget.dataset.index
    let tag=e.currentTarget.dataset.tag
    let id=e.currentTarget.dataset.id
    this.setData({
      tag1:tag,
      tagIndex:index,
      'customerOperateBO.customerTagId':id,
      'customerOperateBO.customerTag':tag
    })
  },
  selTag(e){
    let index=e.currentTarget.dataset.index
    let tag=e.currentTarget.dataset.tag
    console.log(tag);
    this.setData({
      'customerOperateBO.intentLeve':tag
    })
    this.tags(tag)
    // if(index==0){
    //   tagList.forEach(item=>{
    //     item.check=!item.check
    //   })
    //   this.setData({
    //     tagList:tagList
    //   })
    // }else{
    //   this.setData({
    //     [`tagList[${index}].check`]:!this.data.tagList[index].check,
    //   })
    // }
  },
  cofig(){//确定
    let customerOperateBO=this.data.customerOperateBO
    if(customerOperateBO.intentLeve==''){
      wx.showToast({
        title:  "请选择意向度标签",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(customerOperateBO.customerTagId==''){
      wx.showToast({
        title:  "请选择客户标签",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    const { followUpLog, issueSummary, ...attributes } = customerOperateBO;
    const checked = followUpSaveFields(followUpLog, issueSummary, true);
    if (!checked.ok) { wx.showToast({ title: checked.message, icon: 'none' }); return; }
    wx.setStorageSync('customerOperateBO', { ...attributes, ...checked.body });
    wx.navigateBack({
      delta:1
    })

  },
  batchChangeTag(){//批量更改标签
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			customerIds:left.data.customerIds,
			tag:left.data.tag
    }
    left.setData({
      addShow:false
    })
		axios.post(api.batchChangeTag,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  "更改标签成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1
          })
        },2000)
          wx.hideLoading()
				}else{
          left.setData({
            addShow:true
          })
					wx.showToast({
						title:  res.data.msg,
						icon: 'none',
						duration: 2000//持续的时间
					})
				}
		})
  },
  changeTag(){//更改标签
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			customerId:left.data.customerId,
			tag:left.data.tag
    }
		axios.post(api.changeTag,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  "更改标签成功",
          icon: 'none',
          duration: 2000//持续的时间
        })
        setTimeout(()=>{
          wx.navigateBack({
            delta: 1
          })
        },2000)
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
  scheme(){//解决方案
    this.setData({
      signinShow:!this.data.signinShow
    })
  },
  lsee(){
    this.setData({
      signinShow:!this.data.signinShow
    })
  },
  systemScheme(e){//系统方案
    console.log(e);
    let type=e.currentTarget.dataset.type
    if(type==1){
     let listData=this.data.tagList1[this.data.tagIndex].solution
      wx.navigateTo({
        url: '/pages/newTailAfter/systemScheme/systemScheme?listData='+JSON.stringify(listData) ,
      })
    }
    if(type==2){
      let listData=this.data.tagList1[this.data.tagIndex].expertList
      wx.navigateTo({
        url: '/pages/newTailAfter/expertConsultation/expertConsultation?listData='+JSON.stringify(listData),
      })
    }
    if(type==3){
     let listData=this.data.tagList1[this.data.tagIndex].professionalList
      wx.navigateTo({
        url: '/pages/newTailAfter/professionalSpeech/professionalSpeech?listData='+JSON.stringify(listData),
      })
    }
  
  },
  tags(name){//查询客户标签
    let left=this
		axios.get(api.tags).then(res => {
			if(res.data.code==200){
        left.setData({
          tagList1:res.data.data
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
      'customerOperateBO.followUpLog':value
    })
  }
})