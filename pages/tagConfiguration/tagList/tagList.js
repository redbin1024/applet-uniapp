// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    duration: 500,
    hintShow:true,
    hintList:['http://cdn.xiaodingdang1.com/2025/03/04/59871a004b9e4361b60debc4928cc200.png','http://cdn.xiaodingdang1.com/2025/03/04/8c62dc825ad44374b455d01ff56ac647.png'
      ],
    typeIf:'',
    label:'',
    label1:'',
    charIndex:-1,
    charList:[],
    floorNumber1:'',
    levelId:'',
    showIndex2:null,
    myPageList:[],
    currentIndex:0,
    tabList:[
      {
        name:'产康',
        type:'POSTPARTUM'
      },
      {
        name:'护理',
        type:'NURSE'
      },
      {
        name:'厨师',
        type:'CHEF'
      },
    ],
    nurseTypeList:[
      {
        name:'产后康复',
        type:'CHKF'
      },
      {
        name:'月子膳食',
        type:'YZSS'
      },
      {
        name:'护理服务',
        type:'HLFW'
      },
      {
        name:'其他服务',
        type:'QTFW'
      },
    ],
    from:{
      //房间
      sortOrder:'',
      nodeName:'',
      nurseType:'',
      nurseName:'',
      nurseRole:'NURSE',
    },
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getTabList(this.data.from.nurseRole)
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
 
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
         //用户点击tab时调用
         titleClick: function (e) {
          let index= e.currentTarget.dataset.index
          let type= e.currentTarget.dataset.type
            this.setData({
              //拿到当前索引并动态改变
              currentIndex:index,
              myPageList:[],
              'from.nurseRole':type
            })
            this.getTabList(type)
        },
        getTabList(type){//标签列表
          let left=this
          let data={
            nurseRole:type
          }
          axios.post(api.listByType,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
                  left.setData({
                    myPageList:data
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
                  packageRemove(e){//删除套餐
                    let left=this
                    let packageId=e.currentTarget.dataset.id
                    wx.showModal({
                      title: '提示',
                      content: '确认删除该标签吗？',
                      success: function (res) {
                        if (res.confirm) {
                          left.getpackageRemove(packageId)
                        } else if (res.cancel) {
                        }
                      },
                      fail: function (err) {
                      }
                    });
                  },
                  getpackageRemove(id){//删除套餐
                    let left=this
                    let data={
                      taskNodeId:id
                    }
          axios.get(api.taskNodeDelete,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '删除成功',
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.getTabList(this.data.from.nurseRole)
                }else{
                  wx.showToast({
                    title:  res.data.msg,
                    icon: 'none',
                    duration: 2000//持续的时间
                  })
                }
          })
                  },
                  addHouseType(e){//新增
                    let type=e.currentTarget.dataset.type
                    let item=e.currentTarget.dataset.item
                    if(type==1){//新增
                  
                    }
                    if(type==5){//修改
                     this.setData({
                      'from.sortOrder':item.sortOrder,
                      'from.nodeName':item.nodeName,
                      'from.nurseType':item.nurseType,
                      'from.nurseName':item.typeName,
                      'from.nurseRole':item.nurseRole,
                      'from.taskNodeId':item.taskNodeId
                     })
                    }
                    this.setData({
                      showIndex2:2,
                      typeIf:type
                    })
                    wx.setPageStyle({
                      style: {
                        overflow: 'hidden'
                      }
                    })
                  },
                  closePopup1(){//取消
                    this.setData({
                      showIndex2:null,
                    })
                    wx.setPageStyle({
                      style: {
                        overflow: 'auto'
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
                  save(){
                      //新增
                      let data=this.data.from
                      if(data.nurseType==''){
                        wx.showToast({
                          title:  '请选择类型',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(data.nodeName==''){
                        wx.showToast({
                          title:  '请填写标签',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(data.sortOrder==''){
                        wx.showToast({
                          title:  '请填写排序',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if (this.data.typeIf==1) {
                      this.getaddinsert()
                      }
                      if (this.data.typeIf==5) {
                        this.getupdateinsert()
                      }
                  },
                  getupdateinsert(){//修改
                    let left=this
                    axios.post(api.taskNodeUpdate,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '操作成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          'from.sortOrder':'',
                      'from.nodeName':'',
                           'from.nurseType':'',
                    'from.nurseName':'',
                    'from.taskNodeId':'',
                    showIndex2:null
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
                        })
                        left.getTabList(this.data.from.nurseRole)
                          }else{
                            wx.showToast({
                              title:  res.data.msg,
                              icon: 'none',
                              duration: 2000//持续的时间
                            })
                          }
                    }) 
                  },
                  getaddinsert(){//新增
                    let left=this
                    axios.post(api.taskNodeInsert,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '操作成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          'from.sortOrder':'',
                          'from.nodeName':'',
                               'from.nurseType':'',
                        'from.nurseName':'',
                    showIndex2:null
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
                        })
                        left.getTabList(this.data.from.nurseRole)
                          }else{
                            wx.showToast({
                              title:  res.data.msg,
                              icon: 'none',
                              duration: 2000//持续的时间
                            })
                          }
                    }) 
                  },
                  bindPickerChanges(e){
                    let value=e.detail.value
                     let nurseTypeList=this.data.nurseTypeList
                     this.setData({
                      'from.nurseType':nurseTypeList[value].type,
                     'from.nurseName':nurseTypeList[value].name,
                     })
                  },
                  getRecord(){//指引记录判断
                    let left=this
                    let data={
                      module:'标签管理'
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