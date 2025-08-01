const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
	listTab:['全部','客户餐单'],
	tabIndex:0,
	currentYear: '',
    currentMonth: '',
	daysArray: [],
	myMenuData:'',
	form:{
		breakfast:'',
		lunch:'',
		afternoonTea:'',
		dinner:'',
		nightSnack:'',
		menuDate:'',
		isStandard:true
	},
	date:'',
	roomList:[],
	customerId:'',
	serviceStartDate:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
	const dateStr = options.serviceStartDate
	const [year, month, day] = dateStr.split('-');
	this.setData({
		customerId:options.customerId,
		serviceStartDate:options.serviceStartDate,
		currentYear:year,
		currentMonth:month
	})
	this.generateCalendarData();
	this.getStandardMenu(this.data.date)
	// this.getRoomCustomer(this.data.date)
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
  getRoomCustomer(date){//获取入住宝妈列表
	let left=this
	let data={
		date:date
	}
	axios.get(api.getRoomCustomer,data).then(res => {
		if(res.data.code==200){
           left.setData({
			roomList:res.data.data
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
  getStandardMenu(date){//查询餐单
	let left=this
	let data={
		date:date,
		customerId:this.data.customerId
	}
	axios.get(api.getCustomerMenu,data).then(res => {
		if(res.data.code==200){
           left.setData({
			myMenuData:res.data.data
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
getmenuCreate(){//创建餐单
	let left=this
	axios.post(api.menuCreate,this.data.form).then(res => {
		if(res.data.code==200){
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
getmenuUpdate(){//修改餐单
	let left=this
	this.setData({
		'form.id':this.data.myMenuData.id
	})
	axios.post(api.menuUpdate,this.data.form).then(res => {
		if(res.data.code==200){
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
save(){
	if(this.data.myMenuData.id){
		this.getmenuUpdate()//修改餐单
	}else{
		this.getmenuCreate()//新增餐单
	}
},
searchInput(e) {
    let name = e.currentTarget.dataset.name
    let value = e.detail.value
    this.setData({
      [`${name}`]: value
    })
  },
//   listTab(e){
// 	  let index=e.currentTarget.dataset.index
// 	  this.setData({
// 		tabIndex:index
// 	  })
// 	  this.generateCalendarData();
// 	  if(index==0){
// 		this.getStandardMenu(this.data.date)
// 	  }
// 	  if(index==1){
// 		this.getRoomCustomer(this.data.date)
// 	  }
//   },
   // 生成日历数据
  generateCalendarData() {
    // 如果传入了time参数，则使用该时间，否则使用当前时间
	let dateObj;
	let time=this.data.serviceStartDate
    if (time) {
      dateObj = new Date(time);
    } else {
      dateObj = new Date();
    }
    
    const { currentYear, currentMonth } = this.data;
    const days = [];
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const startWeekDay = firstDay.getDay();
    const totalDays = lastDay.getDate();
    
    // 使用传入的time参数或当前日期来确定today
    const today = dateObj;
    const dateStr = `${today.getFullYear()}-${(today.getMonth()+1).toString().padStart(2,'0')}-${today.getDate().toString().padStart(2,'0')}`
    
    this.setData({
      date:dateStr,
      'form.menuDate':dateStr
    })
    
    // 添加上月残余日期
    const prevMonthDays = new Date(currentYear, currentMonth - 1, 0).getDate();
    for (let i = startWeekDay - 1; i >= 0; i--) {
      days.push(this.createDayData(
        prevMonthDays - i,
        false,
        currentYear,
        currentMonth - 1
      ));
    }

    // 添加本月日期
    for (let i = 1; i <= totalDays; i++) {
      days.push(this.createDayData(
        i,
        true,
        currentYear,
        currentMonth,
        currentYear === today.getFullYear() && 
        currentMonth === today.getMonth() + 1 && 
        i === today.getDate()
      ));
    }

    // 添加下月开头日期
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push(this.createDayData(
        i,
        false,
        currentYear,
        currentMonth + 1
      ));
    }
    this.setData({ daysArray: days });
  },

  // 创建单日数据对象
  createDayData(day, isCurrentMonth, year, month, isToday = false) {
    return {
      day,
      isCurrentMonth,
      isToday,
      fullDate: `${year}-${month}-${day}`,
      hasEvent: Math.random() > 0.7 // 模拟事件标记
    };
  },

  // 月份切换
  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 1) {
      currentYear--;
      currentMonth = 12;
    } else {
      currentMonth--;
    }
    this.setData({ currentYear, currentMonth }, this.generateCalendarData);
  },

  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 12) {
      currentYear++;
      currentMonth = 1;
    } else {
      currentMonth++;
    }
    this.setData({ currentYear, currentMonth }, this.generateCalendarData);
  },

  // 日期点击事件
  handleDayTap(e) {
	const index = e.currentTarget.dataset.index
	const date = e.currentTarget.dataset.date
    const daysArray = this.data.daysArray.map((day, i) => ({
      ...day,
      isToday: i === index && day.isCurrentMonth
    }))
	this.setData({ daysArray,	date:date,
		'form.menuDate':date })
		if(this.data.tabIndex==0){
			this.getStandardMenu(date)
		}
		if(this.data.tabIndex==1){
			this.getRoomCustomer(date)
		}
  },
  nextadd(e){
	  let id=e.currentTarget.dataset.id
	  let roomNumber=e.currentTarget.dataset.number
	  wx.navigateTo({
		url: '/sub-pages/demos/customerMenu/save/index?customerId='+id+'&date='+this.data.date+'&roomNumber='+roomNumber,
	  })
  },
  roomDelete(e){//删除餐单
	let customerId=e.currentTarget.dataset.id
	let left=this
	wx.showModal({
		title: '提示',
		content: '确定删除该餐单吗?',
		success: function (res) {
		  if (res.confirm) {
			let data={
				customerId:customerId,
				date:left.data.date
			}
		  axios.get(api.getCustomerMenuClean,data).then(res => {
			  if(res.data.code==200){
				  wx.showToast({
					  title:  '删除成功',
					  icon: 'none',
					  duration: 2000//持续的时间
					})
					left.getRoomCustomer(left.data.date)
			  }else{
				wx.showToast({
				  title:  res.data.msg,
				  icon: 'none',
				  duration: 2000//持续的时间
				})
			  }
		  })
		  } else if (res.cancel) {
			// 用户点击取消后的逻辑处理
		  }
		},
		fail: function (err) {
		  console.error('弹窗失败', err);
		  // 弹窗失败的错误处理
		}
	  });

 
  }
})