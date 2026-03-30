Component({
	properties: {},
	data: {
		roleCode: '',
		isRoomSystem: false
	},
	lifetimes: {
		attached: function () {
			this.getjurisdiction();
		}
	},
	methods: {
		getjurisdiction() {
			let roleCode = wx.getStorageSync('roleCode');
			const _raw = wx.getStorageSync('isRoomSystem');
			let isRoomSystem = _raw === true || _raw === 'true';

			this.setData({
				roleCode: roleCode,
				isRoomSystem: isRoomSystem
			});
		},

		onMenuClick(e) {
			const id = e.currentTarget.dataset.id;
			const roleCode = this.data.roleCode || wx.getStorageSync('roleCode');
			const isRoomSystem = this.data.isRoomSystem;

			const roomSystemAllowed = ['customer', 'order', 'room', 'room_manage', 'employee'];
			const postpartumAllowed = ['partum', 'postpartum_leave', 'customer', 'service_record'];

			if (isRoomSystem && roleCode !== 'POSTPARTUM' && !roomSystemAllowed.includes(id)) {
				wx.showToast({
					title: '暂无权限',
					icon: 'none'
				});
				return;
			}

			if (roleCode === 'POSTPARTUM' && !postpartumAllowed.includes(id)) {
				wx.showToast({
					title: '暂无权限',
					icon: 'none'
				});
				return;
			}

			const routeMap = {
				customer: {
					'SALES': "/sub-pages/packageA-sub/salesSection/index",
					'POSTPARTUM': "/sub-pages/demos/partumcare/salesSection/index/index",
					'default': "/sub-pages/packageA-sub/salesSection/index"
				},
				order: "/sub-pages/sales-section-sub/salesSection/orderManage/index",
				room: "/sub-pages/guest-capital-sub/newGuestCapital/newRoom/room",
				partum: "/sub-pages/demos/partumcare/service/index",
				postpartum_leave: "/sub-pages/demos/partumcare/leaveList/index",
				service_record: "/sub-pages/demos/partumcare/serviceRecord/index",
				nursing: "/sub-pages/nurse-sub/nurse/index/index",
				track: "/pages/management/newDataAnalysis/newDataAnalysis",
				settings: {
					'SALES': "/pages/backstage/index",
					'default': "/pages/HTconfiguration/index"
				},
				room_manage: "/pages/newsRoom/index/index",
				employee: "/pages/newLogin/employeeManagement/employeeManagement",
				analytics: {
					'SALES': "/sub-pages/demos/dataAnalysis/index",
					'default': "/pages/dataAnalysis/index"
				}
			};

			const route = routeMap[id];
			const url = typeof route === 'string' ? route : (route ? (route[roleCode] || route['default']) : "");

			if (id === 'customer' && roleCode === 'SALES') {
				wx.requestSubscribeMessage({
					tmplIds: [wx.getStorageSync('tmplIds')],
					success() { },
					fail(err) { console.log(err); }
				});
			}

			if (url) {
				wx.navigateTo({ url });
			} else if (!isRoomSystem || [...roomSystemAllowed, 'settings'].includes(id)) {
				wx.showToast({
					title: '功能建设中，敬请期待',
					icon: 'none'
				});
			}
		}
	}
});