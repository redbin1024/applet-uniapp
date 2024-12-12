// pages/newRoom/roomList/roomList.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tagName:'',
    charIndex1:-1,
    tagIntentLevel:'',
    typeIf:'',
    label:'',
    label1:'',
    charIndex:-1,
    charList:[],
    floorNumber1:'',
    levelId:'',
    showIndex2:null,
    myPageList:[],
    nurseTypeList:[
      {
        name:'全部',
        type:'全部'
      },
      {
        name:'高意向',
        type:'高意向'
      },
      {
        name:'中意向',
        type:'中意向'
      },
      {
        name:'低意向',
        type:'低意向'
      },
    ],
    from:{
      //房间
      tagName:'',
      tagIntentLevel:'',
      tagDesc:'',
    },
    types:'',
    pageSize:10,
    pageNum:1,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getTabList()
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
		this.getTabList()
	  }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
        getTabList(){//标签列表
          let left=this
          let data={
            pageSize:left.data.pageSize,
            pageNum:left.data.pageNum,
          }
          if(left.data.tagIntentLevel!='全部'){
            data.tagIntentLevel=left.data.tagIntentLevel
          }
          if(left.data.tagName){
            data.tagName=left.data.tagName
          }
          axios.get(api.customerTag,data).then(res => {
            if(res.data.code==200){
              let data=res.data.rows
		  let types =data!=null?data.length == 10 ? 1 : 2:'';
		  let dtnow;
		  if (left.data.pageNum == 1) {
			dtnow = []
		  } else {
			dtnow = left.data.myPageList
		  }
    let dtnows=dtnow.concat(data)
		   left.setData({
        myPageList:dtnows,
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
                  packageRemove(e){//删除标签
                    let left=this
                    let id=e.currentTarget.dataset.id
                    wx.showModal({
                      title: '提示',
                      content: '确认删除该标签吗？',
                      success: function (res) {
                        if (res.confirm) {
                          left.getpackageRemove(id)
                        } else if (res.cancel) {
                        }
                      },
                      fail: function (err) {
                      }
                    });
                  },
                  getpackageRemove(id){//删除标签
                    let left=this
                    let data={
                      id:id
                    }
          axios.get(api.customerTagDelete,data).then(res => {
            if(res.data.code==200){
              wx.showToast({
                title:  '删除成功',
                icon: 'none',
                duration: 2000//持续的时间
              })
              left.setData({
                pageNum:1
              })
              left.getTabList()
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
                      'from.tagName':item.tagName,
                      'from.tagDesc':item.tagDesc,
                      'from.id':item.id,
                      'from.tagIntentLevel':item.tagIntentLevel,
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
                      if(data.tagName==''){
                        wx.showToast({
                          title:  '请填写标签名称',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if(data.tagIntentLevel==''){
                        wx.showToast({
                          title:  '请选择分类',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        return
                      }
                      if (this.data.typeIf==1) {
                      this.getAdd()
                      }
                      if (this.data.typeIf==5) {
                        this.getupdateinsert()
                      }
                  },
                  getupdateinsert(){//修改
                    let left=this
                    axios.post(api.customerTagUpdate,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '修改成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          'from.tagName':'',
                      'from.tagIntentLevel':'',
                           'from.tagDesc':'',
                    showIndex2:null,
                    pageNum:1
                        })
                        wx.setPageStyle({
                          style: {
                            overflow: 'auto'
                          }
                        })
                        left.getTabList()
                          }else{
                            wx.showToast({
                              title:  res.data.msg,
                              icon: 'none',
                              duration: 2000//持续的时间
                            })
                          }
                    }) 
                  },
                  getAdd(){//新增
                    let left=this
                    axios.put(api.customerTagSave,left.data.from).then(res => {
                      if(res.data.code==200){
                        wx.showToast({
                          title:  '新增成功',
                          icon: 'none',
                          duration: 2000//持续的时间
                        })
                        left.setData({
                          'from.tagName':'',
                          'from.tagIntentLevel':'',
                               'from.tagDesc':'',
                    showIndex2:null,
                    pageNum:1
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
                      'from.tagIntentLevel':nurseTypeList[value].type,
                     })
                  },
                  bindPickerChanges1(e){
                    let value=e.detail.value
                     let nurseTypeList=this.data.nurseTypeList
                     this.setData({
                   tagIntentLevel:nurseTypeList[value].type,
                     })
                     this.getTabList()
                  },
                  bindInput1(e){
                    this.setData({
                      tagName:e.detail.value
                    })
                    this.getTabList()
                  }
                  
})