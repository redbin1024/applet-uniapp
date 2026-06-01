// sub-pages/partumcare-sub/partumcare/index/index.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({
  data: {
    projects: [],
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
	  pageSize: 10,
	  pageNum: 1,
	  types: '',
	  toLoad: false
  },

  onLoad() {
  },
  onShow() {
	this.getList()
  },

  getList() {
	let left = this
	if (left.data.toLoad) return
	left.setData({
	  toLoad: true
	})

	let data = {
	  pageSize: left.data.pageSize,
	  pageNum: left.data.pageNum
	}
	axios.get(this.data.currentIndex==0?api.getNursingPage:api.getCardPage, data).then(res => {
	  if (res.data.code == 200) {
		let rows = res.data.rows || []
		let types = rows.length == left.data.pageSize ? 1 : 2;
		let dtnow;
		if (left.data.pageNum == 1) {
		  dtnow = []
		} else {
		  dtnow = left.data.projects
		}

		left.setData({
		  projects: dtnow.concat(rows),
		  types: types,
		  toLoad: false
		})
	  } else {
		left.setData({
		  toLoad: false
		})
		wx.showToast({
		  title: res.data.msg,
		  icon: 'none',
		  duration: 2000
		})
	  }
	}).catch(() => {
	  left.setData({
		toLoad: false
	  })
	  wx.showToast({
		title: '请求失败',
		icon: 'none',
		duration: 2000
	  })
	})
  },

  onReachBottom() {
	if (this.data.types == 1 && !this.data.toLoad) {
	  this.setData({
		pageNum: this.data.pageNum + 1
	  })
	  this.getList()
	}
  },

  onDelete: function(e) {
    // 删除逻辑
    let id = e.currentTarget.dataset.id;
    let that = this;
	if (id&&this.data.currentIndex==0) {
    wx.showModal({
      title: '提示',
      content: '确定删除该项目吗？',
      success: function (res) {
        if (res.confirm) {
           axios.get(api.getNursingRemove, {projectId: id}).then(res => {
             if (res.data.code == 200) {
               wx.showToast({
                 title: '删除成功',
                 icon: 'none'
               });
               that.setData({
                 pageNum: 1,
                 projects: [],
                 toLoad: false
               });
               that.getList();
             } else {
               wx.showToast({
                 title: res.data.msg,
                 icon: 'none'
               });
             }
           });
        }
      }
    });
    }else{
		  wx.showModal({
      title: '提示',
      content: '确定删除该卡类套餐吗？',
      success: function (res) {
        if (res.confirm) {
           axios.get(api.getCardRemove, {packageId: id}).then(res => {
             if (res.data.code == 200) {
               wx.showToast({
                 title: '删除成功',
                 icon: 'none'
               });
               that.setData({
                 pageNum: 1,
                 projects: [],
                 toLoad: false
               });
               that.getList();
             } else {
               wx.showToast({
                 title: res.data.msg,
                 icon: 'none'
               });
             }
           });
        }
      }
    });
	}

  },

  onEdit: function(e) {
    // 编辑逻辑
      let type=e.currentTarget.dataset.type
       let id=e.currentTarget.dataset.id
  let url=type==0?'/sub-pages/partumcare-sub/partumcare/projectAdd/index?id='+id:'/sub-pages/partumcare-sub/partumcare/comboAdd/index?id='+id
	wx.navigateTo({
	  url:url ,
	})
  },

  onAdd: function(e) {
	// 新增逻辑
  let type=e.currentTarget.dataset.type
  let url=type==0?'/sub-pages/partumcare-sub/partumcare/projectAdd/index':'/sub-pages/partumcare-sub/partumcare/comboAdd/index'
	wx.navigateTo({
	  url:url ,
	})
 
  },
         //用户点击tab时调用
		 titleClick: function (e) {
			let index= e.currentTarget.dataset.index
			  this.setData({
				currentIndex:index,
				pageNum: 1,
				types: '',
				projects: []
			  })
			  this.getList()
		  },

		  
});
