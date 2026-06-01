const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize: 10,
    pageNum: 1,
    types:'',
    list:[],
    customerId:'',
    babyType:'',
    sourceType:'',
    listShow:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    
    this.setData({
      customerId:options.customerId,
      babyType:options.babyType,
      sourceType:options.sourceType
    })
    let title = options.babyType==1?'喂奶记录':options.babyType==2?'宝宝护理':options.babyType==3?'宝宝用药':options.babyType==4?'更换尿布':options.babyType==5?'宝宝记录':options.babyType==6?'宝宝洗澡':''; // 例如，从 URL 参数获取标题
    wx.setNavigationBarTitle({
      title: title // 新标题
    });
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
    this.getList(this.data.customerId)
  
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
    // if(this.data.types==1){
    //   this.setData({
    //     pageNum: this.data.pageNum + 1,
    //   })
    //   this.getList()
    //   }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  details(e){//详情 
    let id=e.currentTarget.dataset.id
    let babyId=e.currentTarget.dataset.babyid
    if(this.data.babyType==1){//喂奶记录
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/nurseDetails/index?id='+id,
      })
    }else if(this.data.babyType==2){//宝宝护理
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyNurseDetails/index?id='+id+'&babyId='+babyId,
      })
    }else if(this.data.babyType==3){//宝宝用药
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/pharmacyDetails/index?id='+id,
      })
    }else if(this.data.babyType==4){//宝宝尿布
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/diaperDetails/index?id='+id,
      })
    }else if(this.data.babyType==5){//宝宝记录
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/logDetails/index?id='+id,
      })
    }
    else if(this.data.babyType==6){//宝宝洗澡
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/bathtubDetails/index?id='+id,
      })
    }
  },
  add(){
    if(this.data.babyType==1){//喂奶记录
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyRecordAdd/index?customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==2){//宝宝护理
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyAdd/index?customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==3){//宝宝用药
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyPharmacyAdd/index?customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==4){//宝宝尿布
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyChangeDiapers/index?customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==5){//宝宝记录
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyRecord/index?customerId='+this.data.customerId,
      })
    }
    else if(this.data.babyType==6){//宝宝洗澡
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyBabhAdd/index?customerId='+this.data.customerId,
      })
    }
    
    
  },
  babyFeedingDelete(e){
    let id=e.currentTarget.dataset.id
    let left=this
    wx.showModal({
      title: '提示',
      content: '确定删除该记录吗?',
      success: function (res) {
        if (res.confirm) {
          let param = {
            id:id,
          };
          axios
            .get(left.data.babyType==1?api.babyFeedingDelete:left.data.babyType==2?api.babyCareDelete:left.data.babyType==3?api.babyMedicationDelete:left.data.babyType==4?api.babyDiaperDelete:left.data.babyType==5?api.babyRoutineDelete:left.data.babyType==6?api.babybathDelete:'', param)
            .then((res) => {
              if (res.data.code == 200) {
                wx.showToast({
                  title:  '删除成功',
                  icon: 'none',
                  duration: 2000//持续的时间
                })
                left.getList(left.data.customerId)
              }else{
                wx.showToast({
                  title:  res.data.msg,
                  icon: 'none',
                  duration: 2000//持续的时间
                })
              }
            });
        } else if (res.cancel) {
          
        }
      },
      fail: function (err) {
        console.error('弹窗失败', err);
        // 弹窗失败的错误处理
      }
    });
    
  },
  getList(customerId){
    let left=this
    let param = {
      customerId:customerId,
    };
    axios
      .get(left.data.babyType==1?api.babyFeedingList:left.data.babyType==2?api.babyCareList:left.data.babyType==3?api.babyMedicationList:left.data.babyType==4?api.babyDiaperList:left.data.babyType==5?api.babyRoutineList:left.data.babyType==6?api.babyBathList:'', param)
      .then((res) => {
        if (res.data.code == 200) {
          left.setData({
                  list:res.data.data,
                  listShow:res.data.data.length>0?false:true
                })
          // let data=res.data.rows
          // let types =data.length == 10 ? 1 : 2;
          // let dtnow;
          // if (left.data.pageNum == 1) {
          // dtnow = []
          // } else {
          // dtnow = left.data.list
          // }
          //     left.setData({
          //       list:dtnow.concat(data),
          //        types:types,
          //     })
        }
      });
  },
  next(e){
    let id=e.currentTarget.dataset.id
    let babyId=e.currentTarget.dataset.babyid
    if(this.data.babyType==1){//喂奶记录
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyRecordAdd/index?id='+id+'&customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==2){//宝宝护理
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyAdd/index?id='+id+'&customerId='+this.data.customerId+'&babyId='+babyId,
      })
    }else if(this.data.babyType==3){//宝宝用药
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyPharmacyAdd/index?id='+id+'&customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==4){//宝宝尿布
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyChangeDiapers/index?id='+id+'&customerId='+this.data.customerId,
      })
    }else if(this.data.babyType==5){//宝宝记录
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyRecord/index?id='+id+'&customerId='+this.data.customerId,
      })
    }
    else if(this.data.babyType==6){//宝宝洗澡
      wx.navigateTo({
        url: '/sub-pages/nurse-sub/nurse/baby/babyBabhAdd/index?id='+id+'&customerId='+this.data.customerId,
      })
    }
    
  },
  signNext(e){
	let id=e.currentTarget.dataset.id
	let Interface=this.data.babyType==1?'babyFeedingGetDetail':this.data.babyType==2?'babyCareDetail':this.data.babyType==3?'babyMedicationGetDetail':this.data.babyType==4?'babyDiaperDetail':this.data.babyType==5?'babyRoutineDetail':this.data.babyType==6?'babyBathDetail':''
	wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/signatureDetails/index?id='+id+'&Interface='+Interface,
      })
  }
})