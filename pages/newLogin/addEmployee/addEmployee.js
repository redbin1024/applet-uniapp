// pages/newLogin/addEmployee/addEmployee.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    open:false,
    roomNumberIndex:'',
    roomNumberList:[],
    wzColor:'black',
    currentDetail:'',
    employeeDetail:'',
    titleName:'',
    bgColor:'',
    userId:'',
    selectedIndex: -1, // 默认选中第一个对象
    chargeList:[],
    charIndex:-1,
    charList:[],
    roomNumber:[],
    roomIds:[],
    from:{
      name:'',
      phone:'',
      initPassword:'',
      postDescription:''
      // postId:'',
      // roleId:'',
      // password:''
    },
    postName:'',
    roleName:'',
    showIndex:null,//打开弹窗的对应下标,
    currentIndex:'',
    roleCode:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      type:options.type,
      titleName:options.type==1?'修改员工':'新增员工',
      'from.roleCode':options.roleCode,
      currentIndex:options.currentindex,
      roleCode:options.roleCode,
    })
    console.log(options.roleCode);
    if(options.type==1){
   this.employeeDetail(options.employeeId)
    }
  //  this.getsalesOptions()
   this.getpostList()
  //  this.getroleList()
   this.getcurrentDetail()
   if(options.type!=1){
   this.getroom()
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
    let list=[]
    let roomNumber=[]
    list.push(this.data.roomNumberList[value].roomId)
    roomNumber.push(this.data.roomNumberList[value].roomNumber)
    this.setData({
      roomNumberIndex:value ,
      roomNumber:roomNumber,
      roomIds:list,
  })
  },
  bindPickerChanges(e) {//角色
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.roleId':this.data.charList[value].id,
      roleName:this.data.charList[value].name,
  })
  },
  getsalesOptions(){//查询普通销售员工列表
    let left=this
    axios.get(api.salesOptions).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            // left.setData({
            //   chargeList:data,
            //   charList:data
            // })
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
  add(){//新增
   let from=this.data.from
   if(from.name==''){
    wx.showToast({
      title: '请填写姓名',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.phone==''){
    wx.showToast({
      title: '请填写联系方式',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(from.phone.length!=11){
    wx.showToast({
      title: '请填写11位联系方式',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
  //  if(from.initPassword==''&&this.data.type==2){
  //   wx.showToast({
  //     title: '请填写登录密码',
  //     icon: 'none',
  //     duration: 2000//持续的时间
  //   })
  //   return
  //  }
   if((this.data.roomIds.length==0&&this.data.roleCode=='NURSE')||(this.data.roomIds.length==0&&this.data.roleCode=='POSTPARTUM')){
    wx.showToast({
      title: '请选择房间号',
      icon: 'none',
      duration: 2000//持续的时间
    })
    return
   }
   if(this.data.roleCode=='NURSE'||this.data.roleCode=='POSTPARTUM'){
     this.setData({
       'from.roomIds':this.data.roomIds
     })
   }
  //  if(from.postId==''){
  //   wx.showToast({
  //     title: '请选择职业名称',
  //     icon: 'none',
  //     duration: 2000//持续的时间
  //   })
  //   return
  //  }
  //  if(from.roleId==''){
  //   wx.showToast({
  //     title: '请选择角色',
  //     icon: 'none',
  //     duration: 2000//持续的时间
  //   })
  //   return
  //  }
  //  if(from.password==''){
  //   wx.showToast({
  //     title: '请填写密码',
  //     icon: 'none',
  //     duration: 2000//持续的时间
  //   })
  //   return
  //  }
  if(this.data.type==1){
   this.getUpdate()
  }else if(this.data.type==2){
    this.getadd()
  }
  },
  getadd(){//新增员工
    let left=this
    axios.post(api.employeeCreate,this.data.from).then(res => {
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
  getUpdate(){//修改员工
    let left=this
    axios.post(api.employeeUpdate,this.data.from).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '修改成功',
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
  checkPhoneNumber(e) {
    const phoneNumber = e.detail.value;
    const regex = /^1[3-9]\d{9}$/; // 中国大陆手机号正则表达式
    if (phoneNumber && !regex.test(phoneNumber)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none',
      });
      this.setData({
        'from.phone':''
      })
      return;
    }
    this.setData({
      'from.phone':phoneNumber
    })
    // 手机号格式正确的处理逻辑
  },
  employeeDetail(employeeId){//查询员工详情
    let left=this
    let data={
      employeeId:employeeId
    }
    axios.get(api.employeeDetail,data).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              employeeDetail:data,
              'from.name':data.name,
              'from.phone':data.phone,
              // 'from.postId':data.postId,
              // 'from.roleId':data.roleId,
              // 'from.password':'',
              'from.employeeId':data.employeeId,
              'from.postDescription':data.postDescription,
              postName:data.postName,
              roleName:data.roleName,
              
            })
            left.getroom()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  getpostList(){//通过tenantId获取商户职位列表
    let left=this
    axios.get(api.employeePost).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              chargeList:data,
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
  getroleList(){//查询员工角色列表
    let left=this
    axios.get(api.roleList).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              charList:data,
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
  getcurrentDetail(){//获取当前商户详情
    let left=this
    axios.get(api.currentDetail).then(res => {
      if(res.data.code==200){
        let data=res.data.data
            left.setData({
              currentDetail:data,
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
  cancel(){
    wx.navigateBack({
      delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
    });
  },
  getroom(){//查询房间列表
    let left=this
    axios.get(api.roomMplist).then(res => {
      if(res.data.code==200){
        let roomNumber=[]
        let roomIds=[]
        let data=res.data.data
        if(left.data.type!=2){
          let selectRoom=this.data.employeeDetail.rooms
          data.forEach(item=>{
            item.check=false
            selectRoom.forEach(e=>{
              if(item.roomId==e.roomId){
              roomNumber.push(item.roomNumber)
              roomIds.push(item.roomId)
              }
            })
          })
        }
           left.setData({
            roomNumberList:data,
            roomNumber:roomNumber,
            roomIds:roomIds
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
    let selectRoom=this.data.employeeDetail.rooms
    let roomNumberList=this.data.roomNumberList
    if(this.data.type!=2){
      roomNumberList.forEach(item=>{
        selectRoom.forEach(res=>{
          if(item.roomId==res.roomId){
            item.check=true
           
          }
        })
      })
    }
    this.setData({
      showIndex:index,
      roomNumberList:roomNumberList,
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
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
  affirm(){//确认
    let roomNumber=[]
    let roomIds=[]
    this.data.roomNumberList.forEach(item=>{
      if(item.check){
        roomNumber.push(item.roomNumber)
        roomIds.push(item.roomId)
      }
    })
    this.setData({
      showIndex:null,
      roomNumber:roomNumber,
      roomIds:roomIds
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  checkboxChange(e){
    let index=e.currentTarget.dataset.index
    let roomNumberList=this.data.roomNumberList
    roomNumberList[index].check=!this.data.roomNumberList[index].check
     this.setData({
      roomNumberList:roomNumberList
    })
  },
  switch() {
    this.setData({
      open: !this.data.open
    })
  },

})