const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    addTag:false,
    tagName:'',
    numberIndex:-1,
    arrivedAtStoreNumber:'',
    numberList:[
      {
        name:'第一次到店',
      },
      {
        name:'第二次到店',
      },
      {
        name:'第三次到店',
      },
      {
        name:'第四次到店',
      },
      {
        name:'第五次到店',
      },
    ],
    isToStore:'',
    reachIndex:-1,
    reachList:[
      {
        name:'是',
        index:1
      },
      {
        name:'否',
        index:0
      }
    ],
    intentionList: ["高意向", "中意向", "低意向"],
    intentionActive: 0,
    listId: 0,
    labelList: [],
    recoverList:[],//收回
    followList: [],
    listIndex: 0,
    isExpant: true,
    //步骤条数据
    stepList: [
      {
        title: "主题",
        text: "这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录",
      },
      {
        title: "主题",
        text: "这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录",
      },
      {
        title: "主题",
        text: "这是一条跟进记条跟进记录这是一条跟",
      },
    ],
    signinShow: false,
    followData: {},
    pageSize: 10,
    pageNum: 1,
    types: "",
    customerId: 0,
    capsuleTop: "", //胶囊距离屏幕顶部的距离
    capsuleHeight: "", //胶囊高度
    navbarHeight: "", //导航栏高度
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      listId: options.customerTagId,
      customerId: options.customerId,
    });
    this.data.intentionList.map((item, index) => {
      if (item == options.intentLeve) {
        this.setData({
          intentionActive: index,
        });
      }
    });
    this.getTags();
    this.followedLogs(options.customerId);
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      capsuleTop: App.globalData.capsule.top,
      capsuleHeight: App.globalData.capsule.height,
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
          2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onClickEx(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      isExpant: !id,
      
    });
    if(id){
      this.setData({
        labelList:this.data.recoverList
      })
    }else{
      this.setData({
        labelList:this.data.followList
      })
    }
  },
  onClicknumber(e){
    let name = e.currentTarget.dataset.name;
    let id = e.currentTarget.dataset.id;
    this.setData({
      arrivedAtStoreNumber: name,
      numberIndex: id,
    });
  },
  onClickReach(e){
    let id = e.currentTarget.dataset.id;
    let index = e.currentTarget.dataset.index;
    this.setData({
      reachIndex: id,
      isToStore:index
    });
  },
  onClickLevel(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      intentionActive: id,
    });
  },
  closeTap() {
    this.setData({
      signinShow: false,
    });
  },
  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    this.setData({
      signinShow: !this.data.signinShow,
    });
    let param = {
      followUpLog: e.detail.value.follow,
      intentLeve: this.data.intentionList[this.data.intentionActive],
      customerId: this.data.customerId,
      customerTagId: this.data.listId,
      isToStore:this.data.isToStore,
    };
    if(this.data.isToStore==1){
      param.arrivedAtStoreNumber=this.data.arrivedAtStoreNumber
    }
    axios.post(api.customerOperate, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "操作成功",
          icon: "success",
          duration: 2000,
        });

        // wx.navigateBack({
        //   delta: 1,
        // });
      } else {
        wx.showToast({
          title: `${res.data.msg}`,
          icon: "none",
          duration: 2000,
        });
      }
    });
  },
  systemScheme(e) {
    //系统方案
    let type = e.currentTarget.dataset.type;

    if (type == 1) {
      let listData = this.data.labelList[this.data.listIndex].solution;

      wx.navigateTo({
        url:
          "/pages/newTailAfter/systemScheme/systemScheme?listData=" +
          JSON.stringify(listData),
      });
    }
    if (type == 2) {
      let listData = this.data.labelList[this.data.listIndex].expertList;
      console.log(listData, "list2");
      if (listData.length >= 1) {
        wx.navigateTo({
          url:
            "/pages/newTailAfter/expertConsultation/expertConsultation?listData=" +
            JSON.stringify(listData),
        });
      } else {
        wx.showToast({
          title: `暂无数据`,
          icon: "none",
          duration: 2000,
        });
      }
    }
    if (type == 3) {
      let listData = this.data.labelList[this.data.listIndex].professionalList;
      console.log(listData, "list3");
      if (listData.length >= 1) {
        wx.navigateTo({
          url:
            "/pages/newTailAfter/professionalSpeech/professionalSpeech?listData=" +
            JSON.stringify(listData),
        });
      } else {
        wx.showToast({
          title: `暂无数据`,
          icon: "none",
          duration: 2000,
        });
      }
    }
  },
  getTags() {
    axios
      .get(api.tagsList)
      .then((res) => {
        if (res.data.code == 200) {
          res.data.data.map((item, index) => {
            if (item.id == this.data.listId) {
              this.setData({
                listIndex: index,
              });
            }
          });
          this.setData({
            labelList: res.data.data.slice(0,5),
            followList: res.data.data.slice(0,5),
            recoverList:res.data.data
          });
        }
      })
      .catch((error) => {});
  },
  onClickLabel(e) {
    let item = e.currentTarget.dataset.item;
    this.setData({
      listIndex: e.currentTarget.dataset.index,
      listId: item.id,
    });
  },
  followedLogs(id) {
    //分页查询跟进记录列表
    wx.showLoading({
      title: "加载中",
    });
    let _this = this;
    let data = {
      pageSize: _this.data.pageSize,
      pageNum: _this.data.pageNum,
      customerId: id,
    };
    axios.get(api.followedLogs, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.rows;
        let types = data.length == 10 ? 1 : 2;
        let dtnow;
        if (_this.data.pageNum == 1) {
          dtnow = [];
        } else {
          dtnow = _this.data.stepList;
        }
        data.forEach((item) => {
          item.check = false;
        });
        _this.setData({
          stepList: dtnow.concat(data),
          types: types,
        });
        wx.hideLoading();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  addTag(){
    this.setData({
      addTag:!this.data.addTag
    })
  },
  onInput(e){
   let tagName=e.detail.value
   this.setData({
    tagName:tagName
   })
  },
  confirmAddTag(){
    //新增标签
    let left=this
    if(left.data.tagName==''){
      wx.showToast({
        title:  '请填写标签',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let data={
      tagName:left.data.tagName,
    }
    axios.put(api.customerTagSave,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '新增成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.getTags()
        left.setData({
          tagName:'',
          addTag:!left.data.addTag
        })
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  }
});
