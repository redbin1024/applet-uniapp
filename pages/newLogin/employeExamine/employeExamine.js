// pages/newLogin/addEmployee/addEmployee.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    from:{
      name:'',
      name1:''
    },
    froms:{
      name:'',
      name1:''
    },
    showIndex:null,//打开弹窗的对应下标
    height:'',//屏幕高度
    bgColor:'',
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    charIndex:-1,
    charList:[],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
   this.getsalesOptions()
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
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
  bindPickerChange(e) {//职位
    let value=e.detail.value
    this.setData({
      selectedIndex:value ,
      userId:this.data.chargeList[value].userId,
      'from.name':this.data.chargeList[value].userId,
  })
  },
  bindPickerChanges(e) {//角色
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.name1':value
  })
  },
  getsalesOptions(){//查询普通销售员工列表
    let left=this
    axios.get(api.salesOptions).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              chargeList:data,
              charList:data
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
          this.setData({
            showIndex:index
          })
        },
        //关闭弹窗
        closePopup(){
          this.setData({
            showIndex:null
          })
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
        pass(){//审核通过
          let from=this.data.from
          if(from.name==''){
            wx.showToast({
              title: '请选择职业名称',
              icon: 'none',
              duration: 2000//持续的时间
            })
            return
           }
           if(from.name1==''){
            wx.showToast({
              title: '请选择角色',
              icon: 'none',
              duration: 2000//持续的时间
            })
            return
           }
           this.getPass()
  },
  getPass(){//审核通过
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
  verifyPopup(){
    let from=this.data.froms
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
 bindInput(e){//输入框
  let name=e.currentTarget.dataset.name
  let value=e.detail.value
  this.setData({
    [`${name}`]:value
  })
},
})