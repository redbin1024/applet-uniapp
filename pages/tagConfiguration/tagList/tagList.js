// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    typeIf:'',
    label:'',
    label1:'',
    charIndex:-1,
    charList:[],
    floorNumber1:'',
    levelId:'',
    showIndex2:null,
    tabIndex:-1,
    floorList:[],
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    currentIndex:0,
    tabList:[
      {
        name:'护理'
      },
      {
        name:'产康'
      },
      {
        name:'厨师'
      },
    ],
    from:{
      //房间
      suiteId:'',
      roomNumber:''
    },
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getsuiteMpList()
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
      if(this.data.currentIndex==0){
      }else if(this.data.currentIndex==1){
      }else if(this.data.currentIndex==2){
      }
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
              pageNum:1,
              myPageList:[]
            })
            if(index==0){
            }else if(index==1){
            }else if(index==2){
            }
        },
        getsuiteMpList(){//房型管理 
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
          }
          axios.get(api.suiteMpList,data).then(res => {
            if(res.data.code==200){
              let data=res.data.data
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
                  packageRemove(e){//删除套餐
                    let left=this
                    let packageId=e.currentTarget.dataset.id
                    wx.showModal({
                      title: '提示',
                      content: '确认删除该套餐吗？',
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
                      packageId:id
                    }
          axios.get(api.packageRemove,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '删除成功',
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.setData({
                pageNum:1
              })
              left.getmpList()
                }else{
                  wx.showToast({
                    title:  res.data.msg,
                    icon: 'none',
                    duration: 2000//持续的时间
                  })
                }
          })
                  },

                  //房间
                  addHouseType(e){//新增
                    let type=e.currentTarget.dataset.type
                    let item=e.currentTarget.dataset.item
                    if(type==1){//新增房间
                      this.setData({
                        'from.roomId':'',
                        'from.roomNumber':'',
                         label:'',
                        'from.suiteId':''
                      })
                    }
                    if(type==5){//房型修改
                      this.setData({
                        'from1.roomName':item.roomName,
                        'from1.suiteId':item.suiteId
                      })
                    }
                    this.getsuiteOptions()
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
                 
                  getsuiteOptions(){//获取房型列表
                    let left=this
                    axios.get(api.suiteOptions).then(res => {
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
                  bindInput(e){//输入框
                    let name=e.currentTarget.dataset.name
                    let value=e.detail.value
                    this.setData({
                      [`${name}`]:value
                    })
                  },
                  save(){
                    let currentIndex=this.data.currentIndex
                    let typeIf=this.data.typeIf
                    let from=this.data.from
                      //新增
                      if(from2.packageName==''){
                        wx.showToast({
                          title:  '请填写套餐名称',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(from2.packagePrice==''){
                        wx.showToast({
                          title:  '请填写套餐价格',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(from2.suiteId==''){
                        wx.showToast({
                          title:  '请选择关联房型',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      this.getpackageSave()
                  },
                  getaddRoom(){//房间新增
                    let left=this
                    axios.put(api.addRoom,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '操作成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          showIndex2:null,
                          'from.suiteId':'',
                          'from.roomNumber':'',
                          pageNum:1,
                          label:'',
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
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