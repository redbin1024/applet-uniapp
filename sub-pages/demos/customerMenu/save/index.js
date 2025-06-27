const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

	/**
	 * 页面的初始数据
	 */
	data: {
		customerMenu:'',
		customerNames:['张三', '李四', '王五'], // 客户姓名列表
		selectedCustomerIndex: -1, // 当前选中的客户索引
		roomNumber: '', // 入住房号
		phoneNumber: '', // 联系电话
		date: '', // 用餐日期
		customerId:'',
		form:{
			breakfast:'',
			lunch:'',
			afternoonTea:'',
			dinner:'',
			nightSnack:'',
			menuDate:'',
			isStandard:false,
			customerId:'',
			roomNumber:''
		},
	},
  
	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad(options) {
		this.setData({
			roomNumber:options.roomNumber,
			customerId:options.customerId,
			date:options.date,
			'form.customerId':options.customerId,
			'form.menuDate':options.date
		})
		this.getCustomerMenu(options.customerId,options.date)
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
	handleCustomerChange: function (e) {
		const selectedCustomerIndex = e.detail.value;
		
		// 根据选中的客户索引，模拟设置入住房号和联系电话
		let roomNumber = '房间号XXX'; // 实际应从后端获取或预设数据
		let phoneNumber = '13800000000'; // 实际应从后端获取或预设数据
		
		// 为了示例，这里简单根据索引设置模拟数据
		roomNumber = `房间号${selectedCustomerIndex + 1}`;
		// 电话号码这里固定，实际应动态获取
		
		this.setData({
		  selectedCustomerIndex: selectedCustomerIndex,
		  roomNumber: roomNumber,
		  phoneNumber: phoneNumber
		});
	  },
	  bindDateChange: function(e) {
		console.log('picker发送选择改变，携带值为', e.detail.value)
		this.setData({
		  date: e.detail.value
		})
	  },
	  getCustomerMenu(id,date){//获取客户个性化餐单
		let left=this
		let data={
			customerId:id,
			date:date
		}
		axios.get(api.getCustomerMenu,data).then(res => {
			if(res.data.code==200){
			   left.setData({
				customerMenu:res.data.data,
				'form.breakfast':res.data.data.breakfast,
				'form.lunch':res.data.data.lunch,
				'form.afternoonTea':res.data.data.afternoonTea,
				'form.dinner':res.data.data.dinner,
				'form.nightSnack':res.data.data.nightSnack,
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
	searchInput(e) {
		let name = e.currentTarget.dataset.name
		let value = e.detail.value
		this.setData({
		  [`${name}`]: value
		})
	  },
	  save(){
		  if(this.data.customerMenu.id){
			this.getmenuUpdate()
		  }else{
			this.getmenuCreate()
		  }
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
			'form.id':this.data.customerMenu.id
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
  })