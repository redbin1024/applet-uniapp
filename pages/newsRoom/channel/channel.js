// pages/newsRoom/channel/channel.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    duration: 500,
    hintShow:true,
    hintList:['http://cdn.xiaodingdang1.com/2025/03/04/a6bb5a5157f84e4a966a6bb4841d7d3b.png','http://cdn.xiaodingdang1.com/2025/03/04/457468f3b7aa4b6e8aae8b0b190a2a91.png'
      ],
  showIndexs:null,
  pageSize:10,
  pageNum:1,
  types:'',
  myPageList:[],
  typeIf:'',
  channelName:'',
  id:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getList()
    this.getRecord()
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
  update(e){
    //修改
    let type= e.currentTarget.dataset.type
    let item= e.currentTarget.dataset.item
    this.setData({
      showIndexs:1,
      typeIf:type,
      id:item.id,
      channelName:item.channelName
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  addEmployee(e){//新增
    let type= e.currentTarget.dataset.type
    this.setData({
      showIndexs:1,
      typeIf:type
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  resetPassword(){//确认
    if(this.data.channelName==''){
      wx.showToast({
        title:  '请填写渠道名称',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(this.data.typeIf==2){
      this.getadd()
    }
    if(this.data.typeIf==1){
      this.getupdate()
    }
    this.setData({
      showIndexs:null,
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  closePopup(){//取消
    this.setData({
      showIndexs:null,
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  remove(e){
    let left=this
    let id= e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定删除该渠道吗?',
      success: function (res) {
        if (res.confirm) {
          left.getRemove(id)
          console.log('用户点击确定');
          // 用户点击确定后的逻辑处理
        } else if (res.cancel) {
          console.log('用户点击取消');
          // 用户点击取消后的逻辑处理
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
     
  },
  getList(){//渠道列表
    let left=this
    let data={
      pageSize:left.data.pageSize,
      pageNum:left.data.pageNum,
    }
    axios.get(api.channelPage,data).then(res => {
      if(res.data.code==200){
        let data=res.data.rows
        let types =data.length == 10 ? 1 : 2;
        let dtnow;
        if (left.data.pageNum == 1) {
        dtnow = []
        } else {
        dtnow = left.data.myPageList
        }
            left.setData({
              myPageList:dtnow.concat(data),
               types:types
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
  getadd(){//渠道录入
    let left=this
    let data={
      channelName:left.data.channelName,
    }
    axios.post(api.channelCreate,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '新增成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          channelName:''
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
  getupdate(){//修改渠道录入
    let left=this
    let data={
      channelName:left.data.channelName,
      id:left.data.id
    }
    axios.post(api.channelUpdate,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '修改成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.setData({
          channelName:''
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
  getRemove(id){//删除渠道
    let left=this
    let data={
      id:id
    }
    axios.get(api.channelRemove,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '删除成功',
          icon: 'none',
          duration: 2000//持续的时间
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
  bindInput(e){
    let value=e.detail.value
    this.setData({
      channelName:value
    })
  },
  getRecord(){//指引记录判断
    let left=this
    let data={
      module:'渠道录入'
    }
    axios.get(api.getRecord,data).then(res => {
      if(res.data.code==200){
           left.setData({
            hintShow:res.data.data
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
  hintClick(){
    this.setData({
      hintShow:false
    })
  },
})