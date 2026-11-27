const { ORDER_REPORT_PATH, getOrderReportSession } = require('../../utils/orderReportAccess.js');

/** 门店系统小程序（租户 309485） */
const STORE_SYSTEM_APPID = 'wx1df89e340decbc7a';
const STORE_SYSTEM_PATH = 'pages/home/index?tenantId=309485';

Component({
	properties: {
		// 组件模式：'others' = 其他功能页（仅列出已收起的菜单，全部禁用）
		mode: {
			type: String,
			value: ''
		}
	},
	data: {
		roleCode: '',
		showOrderReport: false,
		isRoomSystem: false,
		isAdmin: false,
		// 业务管理系统下收归到「其他功能」页的菜单（全部为禁用状态）
		othersMenus: [
			{ title: '产康管理', desc: '暂未开放', icon: 'icon-heart' },
			{ title: '护理管理', desc: '暂未开放', icon: 'icon-stethoscope' },
			{ title: '客户轨迹', desc: '暂未开放', icon: 'icon-mappin' },
			{ title: '餐单管理', desc: '暂未开放', icon: 'icon-clipboard' },
			{ title: '数据分析', desc: '暂未开放', icon: 'icon-barchart' },
			{ title: '上门月嫂', desc: '暂未开放', icon: 'icon-usercheck' },
			{ title: '物料库存', desc: '暂未开放', icon: 'icon-archive' },
			{ title: '后台配置', desc: '暂未开放', icon: 'icon-settings' }
		]
	},
	pageLifetimes: {
		show() { this.getjurisdiction(); }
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
			const isAdmin = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode);

			this.setData({
				roleCode: roleCode,
				isRoomSystem: isRoomSystem,
				isAdmin: isAdmin,
				showOrderReport: Boolean(getOrderReportSession())
			});
		},

		/** 「其他功能」页内的菜单全部为禁用状态，点击仅提示 */
		onOthersTap() {
			wx.showToast({
				title: '该功能暂未开放',
				icon: 'none'
			});
		},

		onOrderReportTap() {
			if (!getOrderReportSession()) {
				wx.showToast({ title: '暂无报表权限', icon: 'none' });
				return;
			}
			wx.navigateTo({
				url: ORDER_REPORT_PATH,
				fail: () => wx.showToast({ title: '无法打开数据看板，请重试', icon: 'none' })
			});
		},

		onMenuClick(e) {
			const id = e.currentTarget.dataset.id;
			const roleCode = this.data.roleCode || wx.getStorageSync('roleCode');
			const isRoomSystem = this.data.isRoomSystem;

			const adminOnlyIds = ['setup_config'];
			const isAdmin = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode);
			const roomSystemAllowed = ['customer', 'order', 'room', 'analytics', 'ai_customer_analysis', 'setup_config', 'store_system', 'other', 'material', 'menu_manage'];
			const postpartumAllowed = ['partum', 'postpartum_leave', 'customer', 'service_record', 'postpartum_order', 'material'];
			const salesManagerAllowed = ['customer', 'order', 'room', 'analytics'];

			// 销售主管仅允许访问指定菜单
			if (roleCode === 'SALES_MANAGER' && !salesManagerAllowed.includes(id)) {
				wx.showToast({
					title: '暂无权限',
					icon: 'none'
				});
				return;
			}

			// 搭建配置（房间配置、员工配置）仅业务管理系统管理员可用
			if (adminOnlyIds.includes(id)) {
				if (!isRoomSystem || !isAdmin) {
					wx.showToast({
						title: isRoomSystem ? '需要管理员权限' : '暂无权限',
						icon: 'none'
					});
					return;
				}
			}

			// 餐单管理仅管理员与厨师可用
			if (id === 'menu_manage' && !isAdmin && roleCode !== 'CHEF') {
				wx.showToast({
					title: '需要管理员权限',
					icon: 'none'
				});
				return;
			}

			if (isRoomSystem && roleCode !== 'POSTPARTUM' && roleCode !== 'SALES_MANAGER' && !roomSystemAllowed.includes(id)) {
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
					'SALES': "/sub-pages/sales-section-sub/salesSection/index",
					'SALES_MANAGER': "/sub-pages/sales-section-sub/salesSection/index",
					'POSTPARTUM': "/sub-pages/partumcare-sub/partumcare/salesSection/index/index",
					'default': "/sub-pages/sales-section-sub/salesSection/index"
				},
				order: "/sub-pages/sales-section-sub/salesSection/orderManage/index",
				room: "/sub-pages/guest-capital-sub/newRoom/room",
				partum: {
				// 管理员点产康管理 → 产康五菜单入口页
				'ADMIN': "/sub-pages/partumcare-sub/partumcare/adminPanel/index",
				'APP_SUPER_ADMIN': "/sub-pages/partumcare-sub/partumcare/adminPanel/index",
				'BOSS': "/sub-pages/partumcare-sub/partumcare/adminPanel/index",
				// 产康角色直接进产康项目
				'default': "/sub-pages/partumcare-sub/partumcare/service/index"
			},
				postpartum_leave: "/sub-pages/partumcare-sub/partumcare/leaveList/index",
				service_record: "/sub-pages/partumcare-sub/partumcare/serviceRecord/index",
				postpartum_order: "/sub-pages/partumcare-sub/partumcare/salesSection/order/index",
				nursing: "/sub-pages/nurse-sub/nurse/index/index",
				nanny: "/sub-pages/nurse-sub/nurse/maternity/admin/index",
				track: "/pages/management/newDataAnalysis/newDataAnalysis",
				settings: {
					'SALES': "/pages/backstage/index",
					'SALES_MANAGER': "/pages/backstage/index",
					'default': "/pages/HTconfiguration/index"
				},
				setup_config: "/sub-pages/boss-terminal-sub/setupConfig/setupConfig",
				ai_customer_analysis: "/sub-pages/sales-section-sub/salesSection/aiAnalysis/index",
				analytics: {
					'SALES': "/sub-pages/analysis-sub/dataAnalysis/index",
					'SALES_MANAGER': "/sub-pages/analysis-sub/dataAnalysis/index",
					'default': "/pages/dataAnalysis/index"
				},
				material: "/sub-pages/material-sub/material/index/index",
				menu_manage: "/pages/customerMenu/add/index",
				other: "/sub-pages/guest-capital-sub/otherFunctions/index"
			};

			// 门店系统：打开门店小程序并携带租户 309485
			if (id === 'store_system') {
				wx.navigateToMiniProgram({
					appId: STORE_SYSTEM_APPID,
					path: STORE_SYSTEM_PATH,
					fail() {
						wx.showToast({
							title: '打开门店系统失败，请稍后重试',
							icon: 'none'
						});
					}
				});
				return;
			}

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