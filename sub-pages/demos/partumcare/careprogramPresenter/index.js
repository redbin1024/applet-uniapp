// sub-pages/demos/partumcare/careprogramPresenter/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
	show:true,
	cartCount: 4, // 购物车商品数量
    totalAmount: 9800 ,// 合计金额
	tabList:[
		{
		  name:'卡类套餐',
		  type:'ADMIN'
		},
		{
		  name:'产康项目',
		  type:'SALES'
		},
	  ],
	  currentIndex:0,
	  isCollapse: false, // 折叠状态（false=收起，true=展开）
	collapseIcon: 'http://cdn.xiaodingdang1.com/2025/08/18/46c95958de9d4063bd9cd08b1430f111.png', // 初始图标（展开箭头）
	quantity: 1 // 默认数量为1
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
		  this.setData({
			currentIndex:index,
		  })

	  },
	   // 点击折叠按钮时触发
	   toggleCollapse() {
		console.log('11111111111');
	 const isCollapse = !this.data.isCollapse; // 切换折叠状态
	 const icon = isCollapse ? 'http://cdn.xiaodingdang1.com/2025/08/18/61220bd20b614b1eb6e2e504bf2ef525.png' : 'http://cdn.xiaodingdang1.com/2025/08/18/46c95958de9d4063bd9cd08b1430f111.png'; // 切换图标
	 this.setData({
	   isCollapse,
	   collapseIcon: icon
	 });
   },
   onIncrease: function() {
	this.setData({
		quantity: this.data.quantity + 1
	});
},
onDecrease: function() {
	if (this.data.quantity > 1) {
		this.setData({
			quantity: this.data.quantity - 1
		});
	}
},
showPopup() { this.setData({ show: true }); },
  onClose() { this.setData({ show: false }); }
})