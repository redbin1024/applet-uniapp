// sub-pages/nurse-sub/nurse/formConfiguration/index.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    fieldList:[],
    items: [
      {value: 'USA', name: '美国美国美国'},
      {value: 'CHN', name: '中国美国', checked: 'true'},
      {value: 'BRA', name: '巴西美国'},
    ],
    tabIndexs:0,
    tabs: ['宝宝配置', '宝妈配置'],
    tabIndex: 0,
    tabList:[
      {
        name:"宝宝信息",
        id:'biz_baby_info'
      },
      {
        name:"宝宝护理",
        id:"biz_baby_care"
      },
      {
        name:"宝宝用药",
        id:'biz_baby_medication'
      },
      {
        name:"更换尿布",
        id:'biz_baby_diaper'
      },
      {
        name:"宝宝记录",
        id:"biz_baby_routine"
      },
      {
        name:"喂奶记录",
        id:'biz_baby_feeding'
      },
      {
        name:"宝宝洗澡",
        id:"biz_baby_bath"
      },
    ],
    tabList1:[
      {
        name:"宝妈护理",
        id:'biz_mother_care'
      },
      {
        name:"宝妈查房",
        id:"biz_mother_rounds"
      },
     
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getField()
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
   // 处理点击tab
   onTabClick(e) {
    let id = e.currentTarget.id;
    if(id==0){
      this.setData({
        tableName:this.data.tabList[0].id
      })
       this.getField()
    }
    if(id==1){
      this.setData({
        tableName:this.data.tabList1[0].id
      })
      this.getField()
   }
    this.setData({
      tabIndex: id,
      tabIndexs:0,
    })
  },
     // 处理点击tab
     tab(e){
      let index=e.currentTarget.dataset.index
      let id=e.currentTarget.dataset.id
      this.setData({
        tabIndexs:index,
        tableName:id
      })
      this.getField()
    },
    getField(){//通过表明获取所有列
      let left=this
      let data={
        tableName:left.data.tableName?left.data.tableName:left.data.tabList[0].id
      }
            axios.get(api.getField,data).then(res => {
                if(res.data.code==200){
                  let data=res.data.data
                      left.setData({
                        fieldList:data,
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
    getEnabledField(id,isEnabled){//更新单个列开启关闭状态
      let left=this
      let data={
        configId:id,
        isEnabled:isEnabled
      }
            axios.get(api.enabledField,data).then(res => {
                if(res.data.code==200){
                 
                }else{
                  wx.showToast({
                    title:  res.data.msg,
                    icon: 'none',
                    duration: 2000//持续的时间
                  })
                }
            })
    },
    switch1Change(e){
      let index=e.currentTarget.dataset.index
      let id=e.currentTarget.dataset.id
      let isEnabled=!this.data.fieldList[index].isEnabled
      this.setData({
        [`fieldList[${index}].isEnabled`]:isEnabled
      })
      this.getEnabledField(id,isEnabled)
    }
})