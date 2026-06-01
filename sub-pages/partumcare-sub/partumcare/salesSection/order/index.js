// pages/clientList/list/list.js
const axios = require('../../../../../utils/request.js').default;
const api = require('../../../../../config/api.js');
const dateTimePicker = require('../../../../../utils/dateTimePicker.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    dateTimeArray: null,
    dateTime: null,
    dateTimeArrayEnd: null,
    dateTimeEnd: null,
    startYear: 2000,
    endYear: 2050,
	keyword: '',
    single:'',
    seasTotal:'',
    customerIds:[],
    indexSel2:'',
    indexSel4:'',
    staffName:'',
    userId:'',
    followerName:'负责人',
    followerId:'',
    followerList:[],
    intentLeve:'全部',
    isAllocation:1,
    label:'',
    showIndex:null,
    show:false,
    joinModeList: [{
      name:'11111'
    },
    {
      name:'2222'
    },
    {
      name:'3333'
    },
    {
      name:'44444'
    }
  ],
    pageSize:10,
    pageNum:1,
    types:'',
    myPageList:[],
    listId:[],
    date:'',
    indexSel:0,
    intentionalityList:['全部','高意向','中意向','低意向'],
    tabs: [
      {
        name:'未分配',
        num:0,
        isAllocation:1
      },
      {
        name:'已分配',
        num:0,
        isAllocation:2
      },
      {
        name:'全部',
        num:0,
        isAllocation:-1
      }
    ],
    tabIndex: 0,
    selName:'',
    dateFilterType: 'all', // all, today, week, month
    startDate: '',
    endDate: '',
    startDateLabel: '', // 仅年月日，用于展示
    endDateLabel: ''    // 仅年月日，用于展示
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 初始化日期选择器，截断为年月日三列
    var obj = dateTimePicker.dateTimePicker(this.data.startYear, this.data.endYear);
    var obj1 = dateTimePicker.dateTimePicker(this.data.startYear, this.data.endYear);
    this.setData({
      dateTime: obj.dateTime.slice(0, 3),
      dateTimeArray: obj.dateTimeArray.slice(0, 3),
      dateTimeEnd: obj1.dateTime.slice(0, 3),
      dateTimeArrayEnd: obj1.dateTimeArray.slice(0, 3)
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
    this.getList()
    this.getSales()//查询普通销售员工列表
    this.getSeasTotal()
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
  togglePopup() {
    this.setData({
      show: !this.data.show,
    });
  },
   // 处理点击tab
   onTabClick(e) {
    let id = e.currentTarget.id;
    let isAllocation=e.currentTarget.dataset.isallocation
    this.setData({
      tabIndex: id,
      isAllocation:isAllocation,
      pageNum:1
    })
    this.getList()
  },
  bindPickerChange: function(e) {//意向度
    this.setData({
      indexSel: e.detail.value,
      intentLeve:this.data.intentionalityList[e.detail.value],
      pageNum:1
    })
    this.getList()
  },
  bindPickerChange1(e){//负责人
    this.setData({
      indexSel1: e.detail.value,
      followerName:this.data.followerList[e.detail.value].name,
      followerId:this.data.followerList[e.detail.value].userId,
      pageNum:1
    })
    this.getList()
  },
  bindDateChange: function(e) {//时间筛选
    this.setData({
      date: e.detail.value,
      pageNum:1
    })
    this.getList()
  },
  deleteDate(){
    this.setData({
      date:'',
      pageNum:1
    })
    this.getList()
  },

  // Helper to format date YYYY-MM-DD HH:mm:ss
  formatDateTime(date, isEnd = false) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const time = isEnd ? '23:59:59' : '00:00:00';
    return `${year}-${month}-${day} ${time}`;
  },

  onDateFilterChange(e) {
    const type = e.currentTarget.dataset.type;
    let startDate = '';
    let endDate = '';
    const now = new Date();

    if (type === 'today') {
      startDate = this.formatDateTime(now, false);
      endDate = this.formatDateTime(now, true);
    } else if (type === 'week') {
      const day = now.getDay() || 7; // Get current day number, make Sunday 7
      const start = new Date(now);
      start.setDate(now.getDate() - day + 1); // Set to Monday
      const end = new Date(now);
      end.setDate(now.getDate() + (7 - day)); // Set to Sunday
      startDate = this.formatDateTime(start, false);
      endDate = this.formatDateTime(end, true);
    } else if (type === 'month') {
        const year = now.getFullYear();
        const month = now.getMonth();
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0);
        startDate = this.formatDateTime(start, false);
        endDate = this.formatDateTime(end, true);
    } else if (type === 'all') {
        startDate = '';
        endDate = '';
    }

    this.setData({
      dateFilterType: type,
      startDate,
      endDate,
      startDateLabel: startDate ? startDate.slice(0, 10) : '',
      endDateLabel: endDate ? endDate.slice(0, 10) : '',
      pageNum: 1
    });

    // Update pickers to reflect new dates or reset
    let sDate = startDate || ''; 
    let eDate = endDate || '';
    
    // 展示时同步更新 picker，截断为年月日三列
    let startObj = dateTimePicker.dateTimePicker(this.data.startYear, this.data.endYear, sDate);
    let endObj = dateTimePicker.dateTimePicker(this.data.startYear, this.data.endYear, eDate);
    this.setData({
      dateTimeArray: startObj.dateTimeArray.slice(0, 3),
      dateTime: startObj.dateTime.slice(0, 3),
      dateTimeArrayEnd: endObj.dateTimeArray.slice(0, 3),
      dateTimeEnd: endObj.dateTime.slice(0, 3)
    });

    this.getList();
  },

  changeDateTime(e) {
    // 仅取年月日三列，固定 00:00:00 作为起始时间
    const indices = e.detail.value;
    const arr = this.data.dateTimeArray;
    const dateStr = `${arr[0][indices[0]]}-${arr[1][indices[1]]}-${arr[2][indices[2]]} 00:00:00`;
    this.setData({
      dateTime: indices,
      startDate: dateStr,
      startDateLabel: dateStr.slice(0, 10),
      dateFilterType: '',
      pageNum: 1
    });
    this.getList();
  },
  changeDateTimeColumn(e) {
    // 仅联动年月→日，无时分秒列
    const arr = this.data.dateTime;
    const dateArr = this.data.dateTimeArray;
    arr[e.detail.column] = e.detail.value;
    if (e.detail.column === 0 || e.detail.column === 1) {
      dateArr[2] = dateTimePicker.getMonthDay(dateArr[0][arr[0]], dateArr[1][arr[1]]);
      this.setData({ dateTimeArray: dateArr });
    }
    this.setData({ dateTime: arr });
  },
  changeDateTimeEnd(e) {
    // 仅取年月日三列，固定 23:59:59 作为截止时间
    const indices = e.detail.value;
    const arr = this.data.dateTimeArrayEnd;
    const dateStr = `${arr[0][indices[0]]}-${arr[1][indices[1]]}-${arr[2][indices[2]]} 23:59:59`;
    this.setData({
      dateTimeEnd: indices,
      endDate: dateStr,
      endDateLabel: dateStr.slice(0, 10),
      dateFilterType: '',
      pageNum: 1
    });
    this.getList();
  },
  changeDateTimeColumnEnd(e) {
    // 仅联动年月→日，无时分秒列
    const arr = this.data.dateTimeEnd;
    const dateArr = this.data.dateTimeArrayEnd;
    arr[e.detail.column] = e.detail.value;
    if (e.detail.column === 0 || e.detail.column === 1) {
      dateArr[2] = dateTimePicker.getMonthDay(dateArr[0][arr[0]], dateArr[1][arr[1]]);
      this.setData({ dateTimeArrayEnd: dateArr });
    }
    this.setData({ dateTimeEnd: arr });
  },


  getList(){
    wx.showLoading({
      title: '加载中',
      })
		let left=this
		let data={
			pageSize:left.data.pageSize,
			pageNum:left.data.pageNum
    }
    if(left.data.keyword!=''){
      data.keyword=left.data.keyword
    }
    // if(left.data.followerId){
    //   data.createBy=left.data.followerId
    // }
    if(left.data.date){
      data.payTime=left.data.date
    }
    if(left.data.startDate){
      data.startTime = left.data.startDate
    }
    if(left.data.endDate){
      data.endTime = left.data.endDate
    }
    axios.get(api.getOrderPage,data).then(res => {
			if(res.data.code==200){
        let data=res.data.rows || []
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
            wx.hideLoading()
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
		})
  },
  check(e){
    //勾选
    let customerIds=this.data.customerIds
    let index=e.currentTarget.dataset.index
    let id= e.currentTarget.dataset.id
    const indexs = customerIds.indexOf(id);
      if (indexs > -1) {
        customerIds.splice(indexs, 1); // 已选中，移除
      } else {
        customerIds.push(id); // 未选中，添加
      }
    this.setData({
      customerIds:customerIds
    })
    console.log(customerIds,indexs);
  },

  next(e){
    wx.navigateTo({
      url: '/sub-pages/partumcare-sub/partumcare/ckend/ckprojectDetails/index',
    })
  },
  onConfirm(value, index) {
    Toast(`当前值：${value}, 当前索引：${index}`);
  },
  onCancel() {
    Toast('取消');
  },
  closePopup1(){
    //分配取消
    this.setData({
      showIndex:null,
       staffName:'',
       userId:'',
       indexSel4:'',
       single:''
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
  },

  allocationConfirm(){
    //分配确定
    if(this.data.userId==''){
      wx.showToast({
        title:  '请选择需要分配的客户',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    this.setData({
      showIndex:null,
    })
    wx.setPageStyle({
      style: {
        overflow: 'auto'
      }
    })
    this.getAllocationCustomer()
  },
  add(){
    //新增
    wx.navigateTo({
      url: '/pages/clientList/add/index',
    })
  },
  getSales(){//查询普通销售员工列表
    let left=this
    axios.get(api.salesOptions).then(res => {
			if(res.data.code==200){
        let data=res.data.data
        // data.unshift({
        //   userId:'',
        //   name:'全部'
        // });
           left.setData({
            followerList:data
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
  bindPickerChanges(e){//分配客户
    console.log(this.data.followerList[e.detail.value].userId);
    this.setData({
      indexSel4: e.detail.value,
      staffName:this.data.followerList[e.detail.value].name,
      userId:this.data.followerList[e.detail.value].userId,
    })
  },
  getAllocationCustomer(){//客户分配
    let left=this
    let data={
      customerIds:left.data.customerIds,
      userId:left.data.userId
    }
    axios.post(api.allocationCustomer,data).then(res => {
			if(res.data.code==200){
        wx.showToast({
          title:  '分配成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        console.log('222222222',left.data.single);
        left.setData({
          showIndex:null,
          staffName:'',
          userId:'',
          indexSel4:'',
          customerIds:[],
          checkboxShow:left.data.single==1?false:!left.data.checkboxShow,
          single:''

        })
        wx.setPageStyle({
          style: {
            overflow: 'auto'
          }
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

  getSeasTotal(){//公海数量查询
    let left=this
    axios.get(api.seasTotal).then(res => {
			if(res.data.code==200){
        let data=res.data.data
           left.setData({
            [`tabs[${0}].num`]:data.unTotal,
            [`tabs[${1}].num`]:data.stTotal,
            [`tabs[${2}].num`]:data.sumTotal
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
  bindInput(e){
    let value=e.detail.value
    this.setData({
      selName:value,
      pageNum:1
    })
    this.getList()
  },
  purchase(e){
    let id=e.currentTarget.dataset.id
	  wx.navigateTo({
		url: '/sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index?id='+id+'&type=1',
	  })
  },
   log(e){
    let id=e.currentTarget.dataset.id
	  wx.navigateTo({
		url: '/sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index?id='+id+'&type=2',
	  })
  },
  onChange(e) { this.setData({ keyword: e.detail }); }, // 输入内容同步
  goOrderEntry() {
    wx.navigateTo({
      url: '/sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index'
    })
  },
  
  onSearch() { console.log('搜索关键词:', this.data.keyword); this.getList(); },
  onBlur() { this.getList(); }
})