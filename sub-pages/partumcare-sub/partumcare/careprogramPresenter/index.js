const axios = require('../../../../utils/request').default;
const api = require('../../../../config/api');

Page({

  /**
   * 页面的初始数据
   */
  data: {
	show:false,
	cartCount: 0, // 购物车商品数量
    totalAmount: 0 ,// 合计金额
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
	collapseIcon: 'http://cdn.xiaodingdang1.com/2025/08/18/46c95958de9d4063bd9cd08b1430f111.png', // 初始图标（展开箭头）
    expandIcon: 'http://cdn.xiaodingdang1.com/2025/08/18/61220bd20b614b1eb6e2e504bf2ef525.png',
    cardList: [], // 卡类套餐列表
    nursingList: [] // 产康项目列表
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const eventChannel = this.getOpenerEventChannel();
    if (eventChannel && eventChannel.on) {
        eventChannel.on('acceptDataFromOpenerPage', (data) => {
            this.setData({
                receivedSelectedItems: data.data || []
            });
            this.updateSelections();
        });
    }
    this.getCardList();
    this.getNursingList();
  },

  updateSelections() {
    const selectedItems = this.data.receivedSelectedItems || [];
    if (selectedItems.length === 0) return;

    let { cardList, nursingList } = this.data;
    let changed = false;

    if (cardList && cardList.length > 0) {
        cardList = cardList.map(item => {
            const selected = selectedItems.find(s => s.packageId === item.packageId);
            if (selected) {
                item.checked = true;
                item.quantity = selected.quantity;
                item.itemType = 'PACKAGE';
                changed = true;
            }
            return item;
        });
    }

    if (nursingList && nursingList.length > 0) {
        nursingList = nursingList.map(item => {
             const selected = selectedItems.find(s => s.projectId === item.projectId);
             if (selected) {
                 item.checked = true;
                 item.quantity = selected.quantity;
                 item.itemType = 'PROJECT';
                 changed = true;
             }
             return item;
        });
    }

    if (changed) {
        this.setData({ cardList, nursingList });
        this.calculateTotals();
    }
  },

  // 获取卡类套餐列表
  getCardList() {
    axios.get(api.getCardList).then(res => {
      if (res.data.code === 200) {
        const list = (res.data.data || []).map(item => ({
          ...item,
          isCollapse: false, // 初始折叠状态
          checked: false,    // 初始选中状态
          quantity: 1        // 初始数量
        }));
        this.setData({ cardList: list });
      }
    });
  },

  // 获取产康项目列表
  getNursingList() {
    axios.get(api.getNursingList).then(res => {
      if (res.data.code === 200) {
        const list = (res.data.data || []).map(item => ({
          ...item,
          checked: false, // 初始选中状态
          quantity: 1     // 初始数量
        }));
        this.setData({ nursingList: list }, () => {
            this.updateSelections();
        });
      }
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
	   toggleCollapse(e) {
         const { index } = e.currentTarget.dataset;
         const list = this.data.cardList;
         list[index].isCollapse = !list[index].isCollapse;
         this.setData({ cardList: list });
       },
       // 选中/取消选中
       toggleSelect(e) {
           const { index, type } = e.currentTarget.dataset;
           const listKey = type === 'card' ? 'cardList' : 'nursingList';
           const list = this.data[listKey];
           list[index].checked = !list[index].checked;

           if (list[index].checked) {
               list[index].itemType = type === 'card' ? 'PACKAGE' : 'PROJECT';
           }

           this.setData({ [listKey]: list });
           this.calculateTotals();
       },
       onIncrease(e) {
        const { index, type } = e.currentTarget.dataset;
        const listKey = type === 'card' ? 'cardList' : 'nursingList';
        const list = this.data[listKey];
        list[index].quantity = (list[index].quantity || 0) + 1;
        this.setData({ [listKey]: list });
        if (list[index].checked) {
            this.calculateTotals();
        }
    },
    onDecrease(e) {
        const { index, type } = e.currentTarget.dataset;
        const listKey = type === 'card' ? 'cardList' : 'nursingList';
        const list = this.data[listKey];
        if (list[index].quantity > 1) {
            list[index].quantity -= 1;
            this.setData({ [listKey]: list });
            if (list[index].checked) {
                this.calculateTotals();
            }
        }
    },
    // 计算合计
     calculateTotals() {
         let count = 0;
         let amount = 0;
         const { cardList, nursingList } = this.data;
     
         cardList.forEach(item => {
             if (item.checked) {
                 count += item.quantity;
                 amount += Number(item.packageAmount || 0) * item.quantity;
             }
         });
     
         nursingList.forEach(item => {
             if (item.checked) {
                 count += item.quantity;
                 amount += Number(item.unitPrice || 0) * item.quantity;
             }
         });
     
         this.setData({
             cartCount: count,
             totalAmount: amount.toFixed(2)
         });
       },
       submit() {
        const { cardList, nursingList, totalAmount } = this.data;
        const selectedCards = cardList.filter(item => item.checked);
        const selectedNursing = nursingList.filter(item => item.checked);
        const selectedItems = [...selectedCards, ...selectedNursing];
    
        if (selectedItems.length === 0) {
          wx.showToast({
            title: '请至少选择一项',
            icon: 'none'
          });
          return;
        }
    
        const pages = getCurrentPages();
        if (pages.length > 1) {
          const prevPage = pages[pages.length - 2];
          const names = selectedItems.map(item => item.packageName || item.projectName).join(',');
          prevPage.setData({
            packageName: names,
            price: totalAmount,
            selectedItems: selectedItems
          });
          console.log(selectedItems);
        }
        wx.navigateBack();
      },
showPopup() { this.setData({ show: true }); },
  onClose() { this.setData({ show: false }); }
})