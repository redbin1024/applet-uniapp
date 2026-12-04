// pages/newLogin/employeeManagement/employeeManagement.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const ROOM_SYSTEM_EMPLOYEE_ROLES = ['ADMIN', 'SALES_MANAGER', 'SALES'];

Page({

  /**
   * 页面的初始数据
   */
  data: {
    isRoomSystem: false,
    duration: 500,
    hintShow:true,
    hintList:['http://cdn.xiaodingdang1.com/2025/03/04/324373cd0ed4415ca9fabe2e9192e9c3.png','http://cdn.xiaodingdang1.com/2025/03/04/137f9b04b164489fa762d2119783c509.png'
    ,'http://cdn.xiaodingdang1.com/2025/03/04/0e0ae9401b584876ad9d68227740f5cf.png','http://cdn.xiaodingdang1.com/2025/03/04/0eb82bbb452740d6a19dcbf627c7b928.png'
      ],
    hasData: false,
    roleCode:'',
    employeeId:'',
    oldPassword:'',
    newPassword:'',
    passwordFocus: '',
    showNewPassword: false,
    showConfirmPassword: false,
    showIndexs:null,
    name:'',
    typeName:'',
    charIndex:'',
    charList:[
      {
        name:'护理人员',
        type:'NURSE'
      },
      {
        name:'销售人员',
        type:'SALE'
      },
      {
        name:'其他',
        type:'OTHER'
      },
    ],
    from:{
      id:'',
      name:'',
      type:'',
      sort:0
    },
    type:'',
    showIndex:null,//打开弹窗的对应下标
    height:'',//屏幕高度
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    employeePostPageList:[],
    currentIndex:0,
    isAuditTab: false,
    tabList:[
      {
        name:'管理员录入',
        type:'ADMIN'
      },
      {
        name:'销售主管录入',
        type:'SALES_MANAGER'
      },
      {
        name:'销售录入',
        type:'SALES'
      },
      {
        name:'护理录入',
        type:'NURSE'
      },
      {
        name:'产康录入',
        type:'POSTPARTUM'
      },
      {
        name:'员工审核',
        isAudit: true,
      },
      {
        name:'厨师录入',
        type:'CHEF'
      },
      // {
      //   name:'月嫂录入',
      //   type:'MATERNITY_NANNY'
      // },
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const storedRoomSystem = wx.getStorageSync('isRoomSystem');
    const isRoomSystem = storedRoomSystem === true || storedRoomSystem === 'true';
    this.setData({
      roleCode: 'ADMIN',
      isRoomSystem,
      tabList: this.data.tabList.map(tab => ({
        ...tab,
        disabled: isRoomSystem && !ROOM_SYSTEM_EMPLOYEE_ROLES.includes(tab.type)
      }))
    });
    this.getRecord();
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
      // if(this.data.currentIndex==0){//员工列表
      //   this.getList()
      // }else if(this.data.currentIndex==1){//职位管理
      //   this.getemployeePostPage()
      // }else if(this.data.currentIndex==2){//审核管理
      //   this.getList()
      // }
      }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
       //用户点击tab时调用
       titleClick: function (e) {
        const index = Number(e.currentTarget.dataset.index);
        const tab = this.data.tabList[index];
        if (!tab) return;
        if (tab.disabled) {
          wx.showToast({
            title: '当前系统仅开放管理员、销售主管和销售录入',
            icon: 'none',
            duration: 2000
          });
          return;
        }
        this.setData({
          hasData: false,
          currentIndex: index,
          pageNum: 1,
          myPageList: [],
          isAuditTab: tab.isAudit === true,
          roleCode: tab.type || ''
        });
        this.getList();
      },
      getList(){
        let left=this
        let data={
          pageSize:left.data.pageSize,
          pageNum:left.data.pageNum,
        }
        if(left.data.name){
          data.keyword = left.data.name
        }
        if (left.data.isAuditTab) {
          data.auditStatus = 0;
        } else if (left.data.roleCode) {
          data.roleCode = left.data.roleCode;
        }
        axios.get(api.employeePage,data).then(res => {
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
             let dataList=dtnow.concat(data)
                left.setData({
                  hasData: dataList.length==0, // 根据数据是否为空更新hasData
                  myPageList:dataList,
            types:types,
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
      getemployeePostPage(){//职位管理
        let left=this
        let data={
          pageSize:left.data.pageSize,
          pageNum:left.data.pageNum,
        }
        axios.get(api.employeePostPage,data).then(res => {
          if(res.data.code==200){
            let data=res.data.rows
            let types =data.length == 10 ? 1 : 2;
            let dtnow;
            if (left.data.pageNum == 1) {
            dtnow = []
            } else {
            dtnow = left.data.employeePostPageList
            }
             data.forEach(item => {
               item.check=false
             });
                left.setData({
                  employeePostPageList:dtnow.concat(data),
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
    var itemList = e.currentTarget.dataset.item
    if(type==2){
      this.setData({
        showIndex:index,
        type:type
      })
    }else{
      this.setData({
        showIndex:index,
        type:type,
        itemList:itemList,
        'from.id':itemList.id,
        'from.name':itemList.name,
        'from.type':itemList.type,
        'from.sort':itemList.sort,
        typeName:itemList.type=='OTHER'?'其他':itemList.type=='NURSE'?'护理人员':itemList.type=='SALE'?'销售人员':''
      })
    }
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
  verifyPopup(){
     let from=this.data.from
    //  if(from.type==''){
    //   wx.showToast({
    //     title:  "请填写职业编号",
    //     icon: 'none',
    //     duration: 2000//持续的时间
    //   })
    //   return
    //  }
     if(from.name==''){
      wx.showToast({
        title:  "请填写职业名称",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
     }
     if(from.type==''){
      wx.showToast({
        title:  "请选择岗位类型",
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
     }
     if(this.data.type==1){//修改职位管理
    this.getupdate()
     }else if(this.data.type==2){//新增职位管理
      this.getadd()
     }
  },
  getupdate(){//修改职位
    let left=this
    left.setData({
      showIndex:null
    })
    axios.post(api.employeePostUpdate,left.data.from).then(res => {
      if(res.data.code==200){
        left.getemployeePostPage()
        wx.showToast({
          title:  '修改成功',
          icon: 'none',
          duration: 2000//持续的时间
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
  getadd(){//新增职位
    let left=this
    left.setData({
      showIndex:null
    })
    axios.post(api.employeePostSave,left.data.from).then(res => {
      if(res.data.code==200){
        left.getemployeePostPage()
        wx.showToast({
          title:  '新增成功',
          icon: 'none',
          duration: 2000//持续的时间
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
    var employeeId = e.currentTarget.dataset.id
wx.navigateTo({
  url: '/pages/newLogin/addEmployee/addEmployee?type='+type+'&employeeId='+employeeId+'&roleCode='+this.data.roleCode+'&currentindex='+this.data.currentIndex,
})
  },
  employeDetails(e){//员工详情
    var employeeId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/newLogin/employeDetails/employeDetails?employeeId='+employeeId,
    })
  },
  examine(e){//审核
    var employeeId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/newLogin/employeExamine/employeExamine?employeeId='+employeeId,
    })
  },
  bindInput(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  employeeDisable(e){//禁用员工
    let left=this
    var employeeId = e.currentTarget.dataset.id
    var disable = e.currentTarget.dataset.disable
    let data={
      employeeId:employeeId,
      disable:!disable
    }
    axios.post(api.employeeDisable,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '操作成功',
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
  bindPickerChanges(e) {//岗位类型
    let value=e.detail.value
    this.setData({
      charIndex:value ,
      'from.type':this.data.charList[value].type,
      typeName:this.data.charList[value].name,
  })
  },
  bindInput1(e){
    let name=e.detail.value
    this.setData({
      name:name
    })
  },
  headInputBtn(){
    this.setData({
       pageNum: 1,
    })
    this.getList()
  },
  openUpdate(e){
    var employeeId = e.currentTarget.dataset.id
    this.setData({
      showIndexs:2,
      employeeId:employeeId
    })
    wx.setPageStyle({
      style: {
        overflow: 'hidden'
      }
    })
  },
  resetPassword(){//更改密码
    let left=this
    if(left.data.oldPassword==''){
      wx.showToast({
        title:  '请填写新密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(left.data.newPassword==''){
      wx.showToast({
        title:  '请填写确认密码',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    if(left.data.newPassword!=left.data.oldPassword){
      wx.showToast({
        title:  '填写的两次密码不一致',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let data={
      newPassword:left.data.newPassword,
      employeeId:left.data.employeeId
    }
    axios.post(api.resetPassword,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '修改成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.closePopup1();
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  },
  bindInput2(e){//输入框
    let name=e.currentTarget.dataset.name
    let value=e.detail.value
    this.setData({
      [`${name}`]:value
    })
  },
  focusPasswordField(e) {
    this.setData({ passwordFocus: e.currentTarget.dataset.name });
  },
  blurPasswordField(e) {
    if (this.data.passwordFocus === e.currentTarget.dataset.name) {
      this.setData({ passwordFocus: '' });
    }
  },
  togglePasswordVisibility(e) {
    const field = e.currentTarget.dataset.name;
    if (field === 'showNewPassword' || field === 'showConfirmPassword') {
      this.setData({ [field]: !this.data[field] });
    }
  },
  closePopup1(){
    this.setData({
      showIndexs: null,
      oldPassword: '',
      newPassword: '',
      passwordFocus: '',
      showNewPassword: false,
      showConfirmPassword: false
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },
  employeeDel(e){//删除
    let left=this
    let id= e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定删除该员工吗?',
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
  getRemove(id){
    let left=this
    let data={
      employeeId:id,
    }
    axios.get(api.employeeDelete,data).then(res => {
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
  hintClick(){
    this.setData({
      hintShow:false
    })
  },
  getRecord(){//指引记录判断
    let left=this
    let data={
      module:'员工管理'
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
})