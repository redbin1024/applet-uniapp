// pages/newLogin/employeeManagement/employeeManagement.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    from:{
      name:'',
      name1:'',
    },
    type:'',
    showIndex:null,//打开弹窗的对应下标
    height:'',//屏幕高度
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    currentIndex:0,
    tabList:[
      {
        name:'员工列表'
      },
      {
        name:'职位管理'
      },
      {
        name:'审核管理'
      },
    ]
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
       //用户点击tab时调用
       titleClick: function (e) {
        let index= e.currentTarget.dataset.index
          this.setData({
            //拿到当前索引并动态改变
            currentIndex:index,
          })
          this.getList()
      },
      getList(){
        let left=this
        let data={
          pageSize:left.data.pageSize,
          pageNum:left.data.pageNum,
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
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
        })
      },
       // 打开弹窗
  openPopup(e){
    var index = e.currentTarget.dataset.index;
    var type = e.currentTarget.dataset.type;
    this.setData({
      showIndex:index,
      type:type
    })
  },
  //关闭弹窗
  closePopup(){
    this.setData({
      showIndex:null
    })
  },
  verifyPopup(){
     let from=this.data.from
     if(from.name==''){
      wx.showToast({
        title:  "请填写职业编号",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
     }
     if(from.name1==''){
      wx.showToast({
        title:  "请填写职业名称",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
     }
     this.getadd()
  },
  getadd(){//新增职位
    let left=this
    // axios.get(api.salesOptions).then(res => {
    //   if(res.data.code==200){
    //     let data=res.data.data
    //         left.setData({
    //           chargeList:data,
    //           charList:data
    //         })
    //       }else{
    //         wx.showToast({
    //           title:  res.data.msg,
    //           icon: 'none',
    //           duration: 2000//持续的时间
    //         })
    //       }
    // })
  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    var that = this;
    // 动态获取屏幕高度
    wx.getSystemInfo({
      success: (result) => {
        that.setData({
          height: result.windowHeight
        });
      },
    })
  },
  addEmployee(e){//新增员工
    var type = e.currentTarget.dataset.type;
wx.navigateTo({
  url: '/pages/newLogin/addEmployee/addEmployee?type='+type,
})
  },
  employeDetails(){//员工详情
    wx.navigateTo({
      url: '/pages/newLogin/employeDetails/employeDetails',
    })
  },
  examine(){//审核
    wx.navigateTo({
      url: '/pages/newLogin/employeExamine/employeExamine',
    })
  },
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
})