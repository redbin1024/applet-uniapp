// pages/clientList/list/list.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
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
        num:'1000'
      },
      {
        name:'已分配',
        num:'999'
      },
      {
        name:'全部',
        num:'1999'
      }
    ],
    tabIndex: 0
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
   // 处理点击tab
   onTabClick(e) {
    let id = e.currentTarget.id;
    this.setData({
      tabIndex: id,
    })
  },
  bindPickerChange: function(e) {//意向度
    this.setData({
      indexSel: e.detail.value
    })
  },
  bindDateChange: function(e) {//时间筛选
    this.setData({
      date: e.detail.value
    })
  },
  checkbox(){
    //分配客户 取消分配
    this.setData({
      checkboxShow:!this.data.checkboxShow
    })
  },
  confirm(){
    //确认分配
    wx.showActionSheet({
      itemList: ['选项1', '选项2', '选项3'],
      itemColor: '#FF0000', // 自定义文字颜色
      showCancel:'取消',
      confirmText:'确定',
      success (res) {
        if (!res.cancel) {
          console.log(res.tapIndex);
          // 这里可以根据点击的索引执行相应操作
        }
      },
      fail (res) {
        console.log(res.errMsg);
      }
    });
    
    // if(this.data.listId.length==0){
    //   wx.showToast({
    //     title: '请选择需要分配的客户',
    //     icon: 'none',
    //     duration: 2000//持续的时间
    //   })
    // }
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
    axios.get(api.allPage,data).then(res => {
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
    let listId=this.data.listId
    let id= e.currentTarget.dataset.id
    listId.forEach(item=>{
      if(item==id){

      }
    })
    listId.push(id)
    this.setData({
      listId:listId
    })
    console.log(listId);
  },
  add(){
    //新增
    wx.navigateTo({
      url: '/pages/clientList/add/index',
    })
  }
})