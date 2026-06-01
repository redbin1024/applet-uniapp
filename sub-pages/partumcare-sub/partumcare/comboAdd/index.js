// sub-pages/partumcare-sub/partumcare/comboAdd/index.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({

   
  /**
   * 页面的初始数据
   */
  data: {
	radio1:false,
	quantity: 1,
    detail: {},
    packageName: '',
    packageAmount: '',
    nursingList: [],
    selectedProjectIds: [],
    selectedMap: {},
    quantityMap: {},
    projects: [],
    packageId:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let id=options.id
    if(id){
      this.setData({
        packageId:id
      })
      this.getDetail(id)
    }
    this.getNursingList()
  },

  getDetail(id) {
    axios.get(api.getCardInfo, { packageId: id }).then(res => {
      if (res.data.code == 200) {
        const detail = res.data.data || {};
        const projectList = detail.projects || [];
        const selectedProjectIds = projectList.map(item => String(item.projectId));
        const selectedMap = {};
        const quantityMap = {};
        projectList.forEach(item => {
          const pid = String(item.projectId);
          selectedMap[pid] = true;
          quantityMap[pid] = item.projectCount ? item.projectCount : 1;
        });
        const projects = projectList.map(item => ({
          projectId: item.projectId,
          projectCount: item.projectCount ? item.projectCount : 1
        }));
        this.setData({
          detail,
          packageName: detail.packageName ? detail.packageName : detail.name,
          packageAmount: detail.packageAmount ? detail.packageAmount : detail.amount,
          selectedProjectIds,
          selectedMap,
          quantityMap,
          projects
        })
      }
    })
  },

  getNursingList() {
    axios.get(api.getNursingList, {}).then(res => {
      if (res.data.code == 200) {
        this.setData({
          nursingList: res.data.data || []
        })
      } else {
        wx.showToast({ title: res.data.msg, icon: 'none' })
      }
    })
  },

  onAdd() {
    let { packageName, packageAmount, packageId } = this.data;
    if (!packageName) {
      wx.showToast({ title: '请输入卡类名称', icon: 'none' });
      return;
    }
    let data = {
      packageName,
      packageAmount
    }
    if (packageId) {
      data.packageId = packageId
    }
    if (this.data.projects.length>0) {
      data.projects=this.data.projects
    }
      axios.post(api.getCardSave, data).then(res => {
        if (res.data.code == 200) {
          wx.showToast({ title: '提交成功', icon: 'none' });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({ title: res.data.msg, icon: 'none' });
        }
      })
  },
  onProjectsChange(e) {
    const ids = e.detail.value || [];
    const map = {};
    ids.forEach(id => { map[id] = true });
    const projects = ids.map(id => ({
      projectId: id,
      projectCount: this.data.quantityMap[id] ? this.data.quantityMap[id] : 1
    }));
    this.setData({
      selectedProjectIds: ids,
      selectedMap: map,
      projects
    });
  },
  onQuantityInput(e) {
    const id = e.currentTarget.dataset.projectid;
    let val = parseInt(e.detail.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    const quantityMap = Object.assign({}, this.data.quantityMap, { [id]: val });
    const projects = (this.data.selectedProjectIds || []).map(pid => ({
      projectId: pid,
      projectCount: quantityMap[pid] ? quantityMap[pid] : 1
    }));
    this.setData({
      quantityMap,
      projects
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
  onIncrease: function(e) {
	const id = e.currentTarget.dataset.projectid;
	const current = this.data.quantityMap[id] ? this.data.quantityMap[id] : 1;
	const next = current + 1;
	const quantityMap = Object.assign({}, this.data.quantityMap, { [id]: next });
	const projects = (this.data.selectedProjectIds || []).map(pid => ({
	  projectId: pid,
	  projectCount: quantityMap[pid] ? quantityMap[pid] : 1
	}));
	this.setData({
	  quantityMap,
	  projects
	});
  },
 onDecrease: function(e) {
	const id = e.currentTarget.dataset.projectid;
	const current = this.data.quantityMap[id] ? this.data.quantityMap[id] : 1;
	const next = current > 1 ? current - 1 : 1;
	const quantityMap = Object.assign({}, this.data.quantityMap, { [id]: next });
	const projects = (this.data.selectedProjectIds || []).map(pid => ({
	  projectId: pid,
	  projectCount: quantityMap[pid] ? quantityMap[pid] : 1
	}));
	this.setData({
	  quantityMap,
	  projects
	});
  },
})
