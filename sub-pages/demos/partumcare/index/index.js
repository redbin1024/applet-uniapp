// sub-pages/demos/partumcare/index/index.js
Page({
  data: {
    projects: [
      {
        id: '0301675065130122',
        name: '泥灸热敷',
        createdTime: '2024-02-01 15:52',
        handFee: 50,
        price: 500
      },
      {
        id: '0301675065130122',
        name: '泥灸热敷',
        createdTime: '2024-02-01 15:52',
        handFee: 50,
        price: 500
	  },
	  {
        id: '0301675065130122',
        name: '泥灸热敷',
        createdTime: '2024-02-01 15:52',
        handFee: 50,
        price: 500
	  },
	  {
        id: '0301675065130122',
        name: '泥灸热敷',
        createdTime: '2024-02-01 15:52',
        handFee: 50,
        price: 500
      }
	],
	tabList:[
		{
		  name:'项目名称',
		  type:'ADMIN'
		},
		{
		  name:'卡类套餐',
		  type:'SALES'
		},
	  ],
	  currentIndex:0,
  },

  onDelete: function(e) {
    // 删除逻辑
    console.log('删除项目');
  },

  onEdit: function(e) {
    // 编辑逻辑
    console.log('编辑项目');
  },

  onAdd: function() {
	// 新增逻辑
	wx.navigateTo({
	  url: '/sub-pages/demos/partumcare/comboAdd/index',
	})
  },
         //用户点击tab时调用
		 titleClick: function (e) {
			let index= e.currentTarget.dataset.index
			  this.setData({
				currentIndex:index,
			  })
	
		  },
});
