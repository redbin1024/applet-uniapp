export function createEndpoints(baseUrl) {
  const BaseUrl = baseUrl
  const myappid = 'wx05f19dcaa257242c'
  return {
    BaseUrl,
    internal: baseUrl + 'mp/internal/',
    myappid: myappid,
    login_wx: baseUrl + "auth/login_wx", // 登录获取token
    clubName: baseUrl + "mp/club/name", // 获取当前会所名称
    clubInfo: baseUrl + "mp/club/info", // 获取当前会所基本信息

    clubHome: baseUrl + "mp/club/home", // 查询会所主页信息
    communityRecord: baseUrl + "mp/community/record", // 查询宝妈社区动态列表
    postPage: baseUrl + "mp/club/post_page", // 分页查询会所动态列表
    packagePage: baseUrl + "mp/package/page", // 查询优惠套餐列表
    packageInfo: baseUrl + "mp/package/info", // 查询优惠套餐详情
    staffPage: baseUrl + "mp/staff/page", // 查询护理团队列表
    mealList: baseUrl + "mp/meal/item_list", // 查询月子餐列表 主页月子餐
    homeBrand: baseUrl + "mp/club/home_brand", //查询会所品牌介绍
    suitePage: baseUrl + "mp/suite/page", //查询月子套房列表
    suiteInfo: baseUrl + "mp/suite/info", //查询月子套房信息
    infoMerchants: baseUrl + "mp/meal/info/merchants", //查询月子膳食信息
    getItemList: baseUrl + "mp/meal/get_item_list", //查询菜品列表
    productDeliveryPage: baseUrl + "mp/meal/product_delivery/page", //查询膳食套餐列表
    productDelivery: baseUrl + "mp/meal/product_delivery", //查询膳食套餐详情
    staffInfo: baseUrl + "mp/staff/info", //查询护理团队详情
    feedPostUserPage: baseUrl + "mp/feed_post/user_page", //查询指定用户朋友圈列表
    postpartumRecoveryPage: baseUrl + "mp/postpartum_recovery/page", //分页查询产后康复项目列表
    postpartumRecoveryInfo: baseUrl + "mp/postpartum_recovery/info", //查询产后康复信息
    facilitiesList: baseUrl + "mp/club/facilities_list", //查询会所设施列表
    reviewTagList: baseUrl + "mp/review/tag_list", //查询商家总体评价标签列表
    reviewList: baseUrl + "mp/review/list", //查询商家总体评价列表
    reviewInfo: baseUrl + "mp/review/info", //查询商家总体评价详情
    mobileNannyPage: baseUrl + "mp/mobile_nanny/page", //分页查询移动月嫂列表
    mobileNannyInfo: baseUrl + "mp/mobile_nanny/info", //查询移动月嫂信息
    mobileNannyAdd: baseUrl + "mp/mobile_nanny/add", //新增移动月嫂
    mobileNannyUpdate: baseUrl + "mp/mobile_nanny/update", //修改移动月嫂
    mobileNannyDelete: baseUrl + "mp/mobile_nanny/delete", //删除移动月嫂
    mobileNannyReviews: baseUrl + "mp/mobile_nanny/reviews", //分页查询月嫂评价
    mobileNannyReplyReview: baseUrl + "mp/mobile_nanny/reply_review", //商家回复评价
    mobileNannyPackages: baseUrl + "mp/mobile_nanny/packages", //查询所有启用套餐
    feedPostInfo: baseUrl + "mp/feed_post/info", //查询动态详情
    hotList: baseUrl + "mp/topic/hot_list", //热门话题列表
    topicInfo: baseUrl + "mp/topic/info", //查询话题详情
    arriveUserList: baseUrl + "mp/feed_post/arrive_user_list", //查询已到店入住客户列表
    dayList: baseUrl + "mp/feed_post/day_list", //查询客户入住天数列表
    roomFeedbackList: baseUrl + "mp/room_feedback/list", //查询指定用户评价列表
    communityInfo: baseUrl + "mp/community/info", //查询宝妈社区动态详情
    listComment: baseUrl + "mp/community/list_comment", //查询宝妈社区动态评论列表
    communitySave: baseUrl + "mp/community/save", //新增宝妈社区动态
    communityHistory: baseUrl + "mp/community/history", //查询宝妈社区我的动态列表
    pageView: baseUrl + "mp/bookmark/page_view", //分页查询我收藏页面&界面列表
    favoritePage: baseUrl + "mp/feed_post/favorite_page", //查询当前用户收藏的朋友圈动态
    pageTopic: baseUrl + "mp/bookmark/page_topic", //分页查询我收藏的话题列表
    pagePost: baseUrl + "mp/bookmark/page_post", //分页查询我收藏宝妈社区动态列表
    communityLike: baseUrl + "mp/message/community_like", //查询宝妈社区动态我的消息点赞通知
    communityComment: baseUrl + "mp/message/community_comment", //查询宝妈社区动态我的消息评论通知
    communityBookmark: baseUrl + "mp/community/bookmark", //社区动态收藏
    topicBookmark: baseUrl + "mp/topic/bookmark", //话题收藏&订阅
    feedPostFavorite: baseUrl + "mp/feed_post/favorite", //朋友圈收藏
    feedPostShare: baseUrl + "mp/feed_post/share", //朋友圈分享
    saveComment: baseUrl + "mp/community/save_comment", //新增宝妈社区动态评论
    commentLike: baseUrl + "mp/community/comment_like", //宝妈社区动态评论点赞
    recordsInfo: baseUrl + "mp/check_in/records_info", //获取当前登录用户签到信息
    checkinSignIn: baseUrl + "mp/check_in/signIn", //签到
    pregnancyTracker: baseUrl + "mp/pregnancy_tracker", //获取孕期助手周数据
    userPhone: baseUrl + "mp/user/phone", //获取用户绑定手机号信息
    userUpdateInfo: baseUrl + "mp/user/update_info", //更新微信用户信息
    saveLike: baseUrl + "mp/community/save_like", //宝妈社区动态点赞

    reportStart: baseUrl + "mp/event_tracking/report_start", //开始事件上报
    reportEnd: baseUrl + "mp/event_tracking/report_end", //结束事件上报

    reviewSave: baseUrl + "mp/review/save_batch", //新增商家总体评价
    notificationNum: baseUrl + "mp/feed_post/notification_num", //查询朋友圈我的未读消息数量(点赞和评论全部数量)
    userPost: baseUrl + "mp/feed_post/user_post",
    suiteRrecommendation: baseUrl + "mp/suite/recommendation", //查询套房热门推荐列表
    packagerRecommendation: baseUrl + "mp/package/recommendation", //查询优惠套餐热门推荐列表
    recoveryRecommendation: baseUrl + "mp/postpartum_recovery/recommendation", //查询产后康复热门推荐列表
    questionList: baseUrl + "mp/question/list", //查询问题列表
    reviewPage: baseUrl + "mp/review/page", //分页查询商家总体评价列表
    customerAllTasks: baseUrl + "mp/customer_task/get_customer_all_tasks", //获取客户所有任务节点
    signing: baseUrl + "mp/contract_gifts/signing", //签约礼品领取
    couponPage: baseUrl + "mp/coupon/page", //分页查询优惠券列表
    getCustomerServiceStep:
      baseUrl + "mp/customer_service_step/get_customer_service_step", //获取用户服务过程天数以及对应的节点
    customerServiceStep: baseUrl + "mp/feed_post/customer_service_step", //通过服务过程查询朋友圈动态列表
    checkinInfo: baseUrl + "mp/check_in/info", //查询礼品信息
    customerPage: baseUrl + "mp/feed_post/grow_grass_page", //分页查询所有宝妈和护理人员动态列表 已经排除会所动态
    featuredList: baseUrl + "mp/feed_post/featured_list", //查询精选动态列表
    geocodes: baseUrl + "mp/club/geocodes", //获取地理/逆地理编码
    featuredNodList: baseUrl + "mp/feed_post/featured_node_list", //查询精选节点列表
    //客户端
    feedPostAdd: baseUrl + "mp/feed_post/add", // 动态发布
    feedPostPage: baseUrl + "mp/feed_post/page", // 查询朋友圈列表
    feedPostComment: baseUrl + "mp/feed_post/comment", // 评论
    feedPostLikes: baseUrl + "mp/feed_post/likes", // 点赞
    uploadOSS: baseUrl + "common/uploadOSS", // 文件上传oss
    userInfo: baseUrl + "mp/user/user_info", // 获取登录用户信息
    notificationList: baseUrl + "mp/feed_post/notification_list", // 查询我的消息 通知点赞列表
    messageList: baseUrl + "mp/customer/message_list", // 查询客户端消息列表
    messageDetail: baseUrl + "mp/customer/message_detail", // 查询客户端消息详情
    resultSatisfaction: baseUrl + "mp/room_feedback/result_satisfaction", // 处理结果满意度
    staffList: baseUrl + "mp/room_feedback/staff_list", // 查询房间护理人员列表
    roomFeedbackSave: baseUrl + "mp/room_feedback/save", // 新增评价
    roomFeedbackHistory: baseUrl + "mp/room_feedback/history", // 历史评价
    feedPostHistory: baseUrl + "mp/feed_post/history", // 查询朋友圈历史动态列表
    feedPostRemove: baseUrl + "mp/feed_post/remove", // 删除朋友圈动态

    //管理端
    roomList: baseUrl + "mp/room/list", // 查询房间列表
    roomInfo: baseUrl + "mp/room/info", // 查询房间详情
    feedPostRoomPage: baseUrl + "mp/feed_post/room_page", // 查询房间的朋友圈列表（包括：房间服务人员的动态；入住客户的动态；）
    roomTodo: baseUrl + "mp/room/todo", // 查询房间待办
    statusNumber: baseUrl + "mp/room/status_number", // 查询房间入住状态数量
    roomStatus: baseUrl + "mp/room/stats", // 获取房间待办状态数量统计
    roomTodoInfo: baseUrl + "mp/room/todo/info", // 查询房间待办详情
    roomReply: baseUrl + "mp/room/reply", // 回复投诉
    userStatsList: baseUrl + "mp/user_stats/list", // 查询微信访问用户列表
    userStatsVisits: baseUrl + "mp/user_stats/visits", // 统计用户访问详情 总访问次数、总访问时常、访问最多模块、访问时间最长模块、首次访问模块、最近访问模块

    customerList: baseUrl + "mp/customer_service_step/get_customer_list", // 获取当前服务人员可用的客户列表
    customerTasks: baseUrl + "mp/customer_service_step/get_customer_tasks", // 查询指定客户的待完成任务节点
    getstepnodeList: baseUrl + "mp/customer_service_step/get_step_node_list", // 获取所有节点
    getCustomerServiceNode:
      baseUrl + "mp/customer_service_step/get_customer_service_node", // 获取所有节点

    lastList: baseUrl + "mp/user_stats/last_list", // 查询最近访问用户列表
    mList: baseUrl + "mp/user_stats/m_list", // 根据模块类型查询访问最多、访问最长用户列表

    //客资跟踪
    getWorkResult: baseUrl + "mp/customer_track/get_work_result", // 获取个人工作成果
    getpendingCustomerCount:
      baseUrl + "mp/customer_track/get_pending_customer_count", // 获取待跟进客户数量
    myPage: baseUrl + "mp/customer_track/my_page", // 分页查询个人客资列表
    followedUpPage: baseUrl + "mp/customer_track/followed_up_page", // 分页查询客户列表
    createCustomer: baseUrl + "mp/customer_track/create_customer", // 新增客资线索
    changeStage: baseUrl + "mp/customer_track/change_stage", // 更改阶段
    changeTag: baseUrl + "mp/customer_track/change_tag", // 更改标签
    customerFollowUp: baseUrl + "mp/customer_track/customer_follow_up", // 跟进客户
    getMyReminders: baseUrl + "mp/customer_track/get_my_reminders", // 获取我的提醒事项
    operationLogs: baseUrl + "mp/customer_track/operation_logs", // 分页查询操作记录列表
    batchChangeTag: baseUrl + "mp/customer_track/batch_change_tag", // 批量更改标签
    batchChangeStage: baseUrl + "mp/customer_track/batch_change_stage", // 批量更改阶段
    userPage: baseUrl + "mp/customer_track/user_page", // 分页查询销售员列表
    assignLead: baseUrl + "mp/customer_track/assign_lead", // 分配线索
    batchAssignLead: baseUrl + "mp/customer_track/batch_assign_lead", // 批量分配线索
    getAssignmentStats: baseUrl + "mp/customer_track/getAssignmentStats", // 查询客资分配统计 全部、待分配、已分配
    allPage: baseUrl + "mp/customer_track/all_page", // 分页查询全部客资列表
    customerDetail: baseUrl + "mp/customer_track/customer_detail", // 查询客户详情

    tags: baseUrl + "mp/customer_track/tags", // 查询客户标签列表

    createCustomerSale: baseUrl + "mp/customer_track/create_customer", //销售端新增客户
    tagsList: baseUrl + "mp/customer_track/tags", //查询客户标签列表
    myStats: baseUrl + "mp/customer_track/my_stats",//我的客户统计
    notification: baseUrl + "mp/customer_track/notification_list", //查询销售系统通知提醒列表
    leadStats: baseUrl + 'mp/customer_track/lead_stats',// 客户线索统计
    customerTrackExport: baseUrl + 'mp/customer_track/export',// 导出客资




    packageList: baseUrl + "mp/package/list", //套餐列表
    contract: baseUrl + "mp/customer_track/contract", //客户签约
    customerOperate: baseUrl + "mp/customer_track/customer_operate", //跟进客户
    contractList: baseUrl + "mp/customer_track/contract_list", //查询客户签约列表
    confirmArrivedAtStore: baseUrl + "mp/customer_track/confirmArrivedAtStore", //确认到店
    collectContractPayment: baseUrl + "mp/customer_track/collectContractPayment", //收取合同金
    contractDetail: baseUrl + "mp/customer_track/contract_detail", //查询客户签约详情
    createReminder: baseUrl + "mp/customer_track/create_reminder",  //创建或修改提醒事项
    getReminder: baseUrl + "mp/customer_track/get_reminder_by_id", //获取提醒事项详情
    updateDetail: baseUrl + "mp/customer_track/update_detail",  //修改客户详情
    suitesList: baseUrl + "mp/room/suites_list", //通过房型id查询套餐列表


    houseTypeList: baseUrl + "mp/suite/list", //查询月子套房列表
    checkinStatus: baseUrl + "mp/room/status", //查询房间入住状态
    occupationRange: baseUrl + "mp/room/occupation_range", //查询房间排房数据
    apply: baseUrl + "mp/merchant/apply", //申请入驻
    salesLogin: baseUrl + "auth/sales_login", //销售端用户登录
    loginDetail: baseUrl + "mp/employee/login_detail", //查询当前登录员工详情
    salesOptions: baseUrl + "mp/employee/sales_options", //查询普通销售员工列表
    orderEntry: baseUrl + "mp/customer_track/orderEntry", //销售端订单录入
    contractPage: baseUrl + "mp/customer_track/contract_page", //分页查询客户签约列表
    customerTrackPage: baseUrl + "mp/customer_track/page", //分页查询客户列表
    merchantDetail: baseUrl + "mp/merchant/detail", //通过tenantId获取商户详细信息
    employeRegister: baseUrl + "mp/merchant/employee/register", //员工注册
    roleList: baseUrl + "mp/merchant/role_list", //查询员工角色列表
    postList: baseUrl + "mp/merchant/post_list", //通过tenantId获取商户职位列表
    getCustomerSourceStats: baseUrl + "mp/customer_track/getCustomerSourceStats", //查询每个渠道的客户信息统计
    getCustomerSalesStats: baseUrl + "mp/customer_track/getCustomerSalesStats", //查询每个销售员的客户统计
    tagGroup: baseUrl + "mp/customer_stats/tag_group", //标签分类统计

    employeePost: baseUrl + "mp/employee_post/options", //查询员工职位下拉列表选项
    currentDetail: baseUrl + "mp/merchant/current_detail", //获取当前商户详情
    employeePage: baseUrl + "mp/employee/page", //分页查询员工列表
    employeeDetail: baseUrl + "mp/employee/detail", //查询员工详情
    employeeCreate: baseUrl + "mp/employee/create", //新增员工
    employeeUpdate: baseUrl + "mp/employee/update", //修改员工
    employeeDisable: baseUrl + "mp/employee/disable", //禁用员工
    resetPassword: baseUrl + "mp/employee/reset_password", //重置密码

    employeePostPage: baseUrl + "mp/employee_post/page", //查询员工职位列表
    employeePostUpdate: baseUrl + "mp/employee_post/update", //修改员工职位
    employeePostSave: baseUrl + "mp/employee_post/save", //新增员工职位
    employeeAudit: baseUrl + "mp/employee/audit", //员工注册审核
    //房间管理
    roomMplist: baseUrl + "mp/room/mpList", //查询房间列表
    addLevel: baseUrl + "mp/room/add_level", //新增楼层
    addRoom: baseUrl + "mp/room/add_room", //新增房间
    listLevel: baseUrl + "mp/room/list_level", //获取楼层列表
    suiteOptions: baseUrl + "mp/suite/options", //获取房型列表
    infoMp: baseUrl + "mp/room/infoMp", // 查询房间列表
    //房型管理
    suiteMpList: baseUrl + "mp/suite/mpList", //查询房型列表
    suiteSave: baseUrl + "mp/suite/save", //新增房型
    suiteDelete: baseUrl + "mp/suite/remove", //删除房型
    suiteInfoMp: baseUrl + "mp/suite/infoMp", //查询房型详情
    //套餐管理
    mpList: baseUrl + "mp/package/mpList", //查询房型列表
    packageSave: baseUrl + "mp/package/save", //新增修改套餐
    packageRemove: baseUrl + "mp/package/remove", //删除套餐
    nannyPackageAdd: baseUrl + "mp/nanny_package/add", //新增月嫂套餐
    nannyPackageUpdate: baseUrl + "mp/nanny_package/update", //修改月嫂套餐
    nannyPackagePage: baseUrl + "mp/nanny_package/page", //分页查询月嫂套餐
    nannyPackageDetail: baseUrl + "mp/nanny_package/detail", //查询月嫂套餐详情
    nannyPackageDelete: baseUrl + "mp/nanny_package/delete", //删除月嫂套餐

    //渠道分析
    customerStatsLead: baseUrl + "mp/customer_stats/lead", //客户线索统计
    customerStatsIncome: baseUrl + "mp/customer_stats/income", //客户收入统计
    customerStatsPackage: baseUrl + "mp/customer_stats/package", //套餐收入统计
    customerStatsInterest: baseUrl + "mp/customer_stats/interest", //意向度统计
    storeDay: baseUrl + "mp/customer_stats/store_day", //每日客户统计
    sourceDar: baseUrl + "mp/customer_stats/source_bar", //每个渠道的客户统计
    customerSourceList: baseUrl + "mp/customer_track/customer_source_list", //查询客户来源列表
    salesBar: baseUrl + "mp/customer_stats/sales_bar", //查询每个销售员的客户统计

    updateOrder: baseUrl + "mp/customer_track/updateOrder", //订单修改-销售端
    cancelOrder: baseUrl + "mp/customer_track/cancelOrder", //取消订单

    //渠道录入
    channelPage: baseUrl + "mp/customer/channel/page", //分页查询渠道列表
    channelCreate: baseUrl + "mp/customer/channel/create", //新增客户渠道
    channelUpdate: baseUrl + "mp/customer/channel/update", //修改客户渠道
    channelRemove: baseUrl + "mp/customer/channel/remove", //删除渠道
    //客户轨迹
    like: baseUrl + "mp/analysis/like", //用户点赞
    forward: baseUrl + "mp/analysis/forward", //用户转发
    comment: baseUrl + "mp/analysis/comment", //用户评论
    collect: baseUrl + "mp/analysis/collect", //用户收藏
    trajectoryTop: baseUrl + "mp/analysis/trajectoryTop", //客户轨迹分析-头部信息

    getOrderDetail: baseUrl + "mp/customer_track/getOrderDetail", //获取订单详情-销售端

    complaintPage: baseUrl + "mp/complaint/page", //分页获取所有客户投诉
    comptaskNodelaintDetail: baseUrl + "mp/complaint/detail", //投诉id获取详情
    complaintHandle: baseUrl + "mp/complaint/handle", //处理投诉


    listByType: baseUrl + "mp/taskNode/listByType", //通过类型与角色查询标签列表
    taskNodeInsert: baseUrl + "mp/taskNode/insert", //新增标签
    taskNodeUpdate: baseUrl + "mp/taskNode/update", //修改标签
    taskNodeDelete: baseUrl + "mp/taskNode/delete", //删除标签

    employeeDelete: baseUrl + "mp/employee/delete", //删除员工

    customerTag: baseUrl + "mp/customer_tag/page", //分页查询客户标签列表
    customerTagSave: baseUrl + "mp/customer_tag/save", //新增客户标签
    customerTagUpdate: baseUrl + "/mp/customer_tag/update", //修改客户标签
    customerTagDelete: baseUrl + "mp/customer_tag/delete", //删除客户标签

    //公海
    seasPage: baseUrl + "mp/customer_track/seasPage", //公海分页查询
    allocationCustomer: baseUrl + "mp/customer_track/allocationCustomer", //客户分配
    seasTotal: baseUrl + "mp/customer_track/seasTotal", //公海数量查询
    refundSeas: baseUrl + "mp/customer_track/refundSeas", //退回公海

    //优质宝妈
    diaryMomPage: baseUrl + "mp/diary_mom/page", //分页查询优质宝妈列表
    diaryMomCreate: baseUrl + "mp/diary_mom/create", //新增优质宝妈
    getMomTeam: baseUrl + "mp/diary_mom/getMomTeam", //通过角色编码获取人员
    diaryMomDetail: baseUrl + "mp/diary_mom/detail", //获取优质宝妈详情（包括医护团队）
    diaryMomUpdate: baseUrl + "mp/diary_mom/update", //修改优质宝妈信息
    diaryMomDelete: baseUrl + "mp/diary_mom/delete", //删除宝妈
    diaryMomIsShow: baseUrl + "mp/diary_mom/isShow", //是否推荐

    getCustomerSalesTable: baseUrl + "mp/customer_track/getCustomerSalesTable", //查询每个销售员的客户统计-表格\
    getCustomerSourceTable: baseUrl + "mp/customer_track/getCustomerSourceTable", //查询每个销售员的客户统计-表格
    customerTrackDelete: baseUrl + "mp/customer_track/delete", //删除客户


    //护理
    getField: baseUrl + "mp/field/config/getField", //通过表明获取所有列
    enabledField: baseUrl + "mp/field/config/enabledField", //更新单个列开启关闭状态
    getNurseList: baseUrl + "mp/field/config/getNurseList", //查询宝妈护理列表
    createInfo: baseUrl + "mp/baby/info/createInfo", //创建宝宝信息
    getDetailByCustomerId: baseUrl + "mp/baby/info/getDetailByCustomerId", //获取宝宝信息

    //喂奶
    babyFeedingInsert: baseUrl + "mp/baby/feeding/insert", //新增宝宝喂奶记录
    babyFeedingList: baseUrl + "mp/baby/feeding/list", //喂奶记录列表
    babyFeedingDelete: baseUrl + "mp/baby/feeding/delete", //喂奶删除记录
    babyFeedingGetDetail: baseUrl + "mp/baby/feeding/getDetail", //获取记录详情 （宝宝喂奶）
    babyFeedingUpdate: baseUrl + "mp/baby/feeding/update", //修改宝宝喂奶记录
    //护理
    babyCareList: baseUrl + "mp/baby/care/list", //护理记录列表
    babyCareInsert: baseUrl + "mp/baby/care/insert", //新增宝宝护理记录
    babyCareUpdate: baseUrl + "mp/baby/care/update", //修改宝宝护理记录
    babyCareDelete: baseUrl + "mp/baby/care/delete", //删除宝宝护理记录
    babyCareDetail: baseUrl + "mp/baby/care/getDetail", //获取记录详情 （宝宝护理）
    babyInfoDetail: baseUrl + "mp/baby/info/getDetail", //获取记录详情 （宝宝护理）
    //用药
    babyMedicationList: baseUrl + "mp/baby/medication/list", //用药记录列表
    babyMedicationinsert: baseUrl + "mp/baby/medication/insert", //新增宝宝用药记录
    babyMedicationUpdate: baseUrl + "mp/baby/medication/update", //修改宝宝用药记录
    babyMedicationDelete: baseUrl + "mp/baby/medication/delete", //删除宝宝用药记录
    babyMedicationGetDetail: baseUrl + "mp/baby/medication/getDetail", //获取记录详情 （宝宝用药）

    //跟换尿不湿
    babyDiaperList: baseUrl + "mp/baby/diaper/list", //尿布记录列表
    babyDiaperinsert: baseUrl + "mp/baby/diaper/insert", //新增宝宝尿布记录
    babyDiaperUpdate: baseUrl + "mp/baby/diaper/update", //修改宝宝尿布记录
    babyDiaperDelete: baseUrl + "mp/baby/diaper/delete", //删除宝宝尿布记录
    babyDiaperDetail: baseUrl + "mp/baby/diaper/getDetail", //获取记录详情 （宝宝尿布）

    //宝宝洗澡
    babyBathList: baseUrl + "mp/baby/bath/list", //洗澡记录列表
    babyBathinsert: baseUrl + "mp/baby/bath/insert", //新增宝宝洗澡记录
    babyBathUpdate: baseUrl + "mp/baby/bath/update", //修改宝宝洗澡记录
    babybathDelete: baseUrl + "mp/baby/bath/delete", //删除宝宝洗澡记录
    babyBathDetail: baseUrl + "mp/baby/bath/getDetail", //获取记录详情 （宝宝洗澡）

    //宝宝常规记录
    babyRoutineList: baseUrl + "mp/baby/routine/list", //规记录列表
    babyRoutineinsert: baseUrl + "mp/baby/routine/insert", //新增宝宝常规记录
    babyRoutineUpdate: baseUrl + "mp/baby/routine/update", //修改宝宝常规记录
    babyRoutineDelete: baseUrl + "mp/baby/routine/delete", //删除记录
    babyRoutineDetail: baseUrl + "mp/baby/routine/getDetail", //获取记录详情 （宝宝规）
    //宝妈护理
    bamaCareList: baseUrl + "mp/mother/care/list", //护理记录列表
    bamaCareinsert: baseUrl + "mp/mother/care/insert", //新增宝妈护理记录
    bamaCareUpdate: baseUrl + "mp/mother/care/update", //修改宝妈护理记录
    bamaCareDelete: baseUrl + "mp/mother/care/delete", //删除记录
    bamaCareDetail: baseUrl + "mp/mother/care/getDetail", //获取记录详情 （宝妈护理）
    bamaCareGetMomInfo: baseUrl + "mp/mother/care/getMomInfo", //获取记录详情 （宝妈护理）
    //宝妈查房
    bamaRoundsList: baseUrl + "mp/mother/rounds/list", //查房记录列表
    bamaRoundsinsert: baseUrl + "mp/mother/rounds/insert", //新增宝妈查房记录
    bamaRoundsUpdate: baseUrl + "mp/mother/rounds/update", //修改宝妈查房记录
    bamaRoundsDelete: baseUrl + "mp/mother/rounds/delete", //删除记录
    bamaRoundsDetail: baseUrl + "mp/mother/rounds/getDetail", //获取记录详情 （宝妈查房）

    getBabyAnalysis: baseUrl + "mp/baby/info/getBabyAnalysis", //获取宝宝数据分析
    getRecord: baseUrl + "mp/userGuide/record/getRecord", //指引记录判断

    followedLogsNumber: baseUrl + "mp/customer_track/followed_logs_number", //分页跟进记录数量
    followedLogs: baseUrl + "mp/customer_track/followed_logs", //分页查询跟进记录列表

    getCareTopInfo: baseUrl + "mp/baby/info/getCareTopInfo", //护理端-获取头部统计信息


    menuUpdate: baseUrl + "mp/daily/menu/update", //更新餐单
    menuCreate: baseUrl + "mp/daily/menu/create", //创建餐单
    getMyMenu: baseUrl + "mp/daily/menu/getMyMenu", //获取当前登录客户的餐单
    menuList: baseUrl + "mp/daily/menu/list", //获取当前登录客户的餐单
    getStandardMenu: baseUrl + "mp/daily/menu/getStandardMenu", //获取指定日期的标准餐单
    getRoomCustomer: baseUrl + "mp/daily/menu/getRoomCustomer", //获取入住宝妈列表
    getCustomerMenu: baseUrl + "mp/daily/menu/getCustomerMenu", //获取客户个性化餐单
    getCustomerMenuClean: baseUrl + "mp/daily/menu/getCustomerMenuClean", //清除客户个性化餐单
    // 模板管理相关接口
    mealTemplateCreate: baseUrl + "biz/meal/template/create", //创建模板
    mealTemplateUpdate: baseUrl + "biz/meal/template/update", //更新模板
    mealTemplateDelete: baseUrl + "biz/meal/template/delete", //删除模板
    mealTemplateDetail: baseUrl + "biz/meal/template/detail", //模板详情
    mealTemplateList: baseUrl + "biz/meal/template/list", //模板列表
    mealTemplateSaveAs: baseUrl + "biz/meal/template/saveAs", //另存为模板
    mealTemplateApply: baseUrl + "biz/meal/template/apply", //套用模板
    // 批量操作相关接口
    menuCopyRange: baseUrl + "mp/daily/menu/copyRange", //通用复制
    menuCopyByWeekday: baseUrl + "mp/daily/menu/copyByWeekday", //按星期复制
    generateFromStandard: baseUrl + "mp/daily/menu/generateFromStandard", //一键生成客户餐单
    batchReplaceMeal: baseUrl + "mp/daily/menu/batchReplaceMeal", //批量替换某餐
    batchClean: baseUrl + "mp/daily/menu/batchClean", //批量清空
    suiteStatus: baseUrl + "mp/room/suiteStatus", //查询套餐占用状态
    archivePage: baseUrl + "mp/customers/archive/page", //分页查询客户存档
    archiveGetDetail: baseUrl + "mp/customers/archive/getDetail", //获取客户存档详情
    getTemplateByType: baseUrl + "mp/wechat_template_config/getTemplateByType", //微信消息推送模板配置相关接口
    reminderPage: baseUrl + "mp/customers/archive/reminderPage", //查询存档推送记录
    //获取最新记录
    getbabymedication: baseUrl + "mp/baby/medication/getNewRecords", //宝宝用药
    getbabyfeeding: baseUrl + "mp/baby/feeding/getNewRecords", //宝宝喂奶
    getbabydiaper: baseUrl + "mp/baby/diaper/getNewRecords", //宝宝尿布
    getbabycare: baseUrl + "mp/baby/care/getNewRecords", //宝宝护理
    getbabybath: baseUrl + "mp/baby/bath/getNewRecords", //宝宝洗澡
    getmotherrounds: baseUrl + "mp/mother/rounds/getNewRecords", //宝妈查房
    getmothercare: baseUrl + "mp/mother/care/getNewRecords", //宝妈护理
    getbabyroutine: baseUrl + "mp/baby/routine/getNewRecords", //宝宝常规


    //产康
    getNursingSave: baseUrl + "mp/nursing-postpartum/save", //新增或修改产康项目
    getNursingRemove: baseUrl + "mp/nursing-postpartum/remove", //删除产康项目
    getNursingPage: baseUrl + "mp/nursing-postpartum/page", //分页查询产康项目列表
    getNursingInfo: baseUrl + "mp/nursing-postpartum/info", //查询产康项目详情
    getNursingList: baseUrl + "mp/nursing-postpartum/list", //查询产康项目列表

    getCardSave: baseUrl + "mp/postpartum-card-package/save", //新增或修改产康卡类套餐
    getCardRemove: baseUrl + "mp/postpartum-card-package/remove", //删除产康卡类套餐
    getCardPage: baseUrl + "mp/postpartum-card-package/page", //分页查询产康卡类套餐列表
    getCardInfo: baseUrl + "mp/postpartum-card-package/info", //查询产康卡类套餐详情
    getCardList: baseUrl + "mp/postpartum-card-package/list", //查询产康卡类套餐列表

    //客资
    getCustomerAdd: baseUrl + "mp/postpartum-customer/add", //新增产康客资
    getCustomerPage: baseUrl + "mp/postpartum-customer/page", //分页查询产康客资列表
    getCustomerDetail: baseUrl + "mp/postpartum-customer/detail", //查询产康客资详情
    getCustomerUpdate: baseUrl + "mp/postpartum-customer/update", //修改产康客资

    getCreateFromCustomer: baseUrl + "mp/postpartum-order/create_from_customer", //从客资生成订单

    getOrderPage: baseUrl + "mp/postpartum-order/page", //分页查询产康订单列表
    getOrderAdd: baseUrl + "mp/postpartum-order/add", //新增产康订单
    getOrderDetailck: baseUrl + "mp/postpartum-order/detail", //查询产康订单详情
    getOrderUpdateCK: baseUrl + "mp/postpartum-order/update", //修改产康订单
    getFollowLogs: baseUrl + "mp/postpartum-customer/follow_logs", //查询客户的跟进记录列表
    getAddFollowLogs: baseUrl + "mp/postpartum-customer/add_follow_log", //添加跟进记录
    getCreateReminder: baseUrl + "mp/postpartum-customer/create_reminder", //创建提醒事项
    completeService: baseUrl + "mp/postpartum-appointment/therapist/complete_service", //完成服务(签退)
    CKtodaylist: baseUrl + "mp/postpartum-appointment/therapist/today_list", //产康师查看预约列表
    CKmyservicelist: baseUrl + "mp/postpartum-appointment/therapist/my_service_list", //产康师服务记录
    CKsaveSignature: baseUrl + "mp/postpartum-appointment/sign", //客户签名
    CKleaveCreate: baseUrl + "mp/postpartum-therapist-leave/create", //登记请假
    CKleavePage: baseUrl + "mp/postpartum-therapist-leave/page", //分页查询请假列表
    CKservicePage: baseUrl + "mp/postpartum-appointment/page", //分页查询服务记录列表(管理员)
    CKleaveMyList: baseUrl + "mp/postpartum-therapist-leave/my_list", //我的请假记录（支持时间范围筛选）
    CKleaveMyServiceList: baseUrl + "mp/postpartum-appointment/my_list", //我的预约列表
    CKstatistics: baseUrl + "mp/postpartum-customer/statistics", //查询客资统计数据

    // 客户端服务预约
    myavailableProjects: baseUrl + "mp/postpartum-appointment/my_available_projects", //我的可预约项目列表
    CKcreate: baseUrl + "mp/postpartum-appointment/create", //创建预约
    availableTherapists: baseUrl + "mp/postpartum-appointment/available_therapists", //查询指定日期可用产康师列表
    CKsignpackageProjects: baseUrl + "mp/postpartum-appointment/sign_package_projects", //套餐内可预约项目列表

    // 物料库存
    materialPermission: baseUrl + "mp/material/permission", // 物料操作权限预检
    materialList: baseUrl + "mp/material/list", // 物料分页（带库存）
    materialDetail: baseUrl + "mp/material/detail", // 物料详情, 拼接 /{id}
    materialLowStock: baseUrl + "mp/material/lowStock", // 低库存列表
    materialStockOut: baseUrl + "mp/material/stockOut", // 房间/会所出库
    materialRecordList: baseUrl + "mp/material/record/list", // 流水分页
    materialStatsOverview: baseUrl + "mp/material/stats/overview", // 总览看板
    materialStatsRoom: baseUrl + "mp/material/stats/room", // 单房间消耗, 拼接 /{roomId}
    materialStatsContract: baseUrl + "mp/material/stats/contract", // 合同消耗, 拼接 /{contractId}

    // 上门月嫂订单API
    nannyOrderAdd: baseUrl + "mp/nanny_order/add", // 创建订单
    nannyOrderUpdate: baseUrl + "mp/nanny_order/update", // 修改订单
    nannyOrderReserve: baseUrl + "mp/nanny_order/reserve", // 提交预约
    nannyOrderPage: baseUrl + "mp/nanny_order/page", // 分页查询订单
    nannyOrderDetail: baseUrl + "mp/nanny_order/detail", // 查询订单详情
    nannyOrderDelete: baseUrl + "mp/nanny_order/delete", // 删除订单
    nannyOrderConfirm: baseUrl + "mp/nanny_order/confirm", // 确认订单
    nannyOrderCancel: baseUrl + "mp/nanny_order/cancel", // 取消订单
    nannyOrderStartService: baseUrl + "mp/nanny_order/start_service", // 开始服务
    nannyOrderComplete: baseUrl + "mp/nanny_order/complete", // 完成订单
    nannyOrderServiceLogs: baseUrl + "mp/nanny_order/service_logs", // 查询日志列表
    trajectoryPage: baseUrl + "mp/customer_track/trajectory_page", // 分页查询客户轨迹列表
    trajectoryDetail: baseUrl + "mp/customer_track/trajectory_detail", // 查询客户轨迹详情

    // 管理端 AI 助手
    orderReport: baseUrl + "mp/ai/assistant/order-report",
    assistantConversations: baseUrl + "mp/ai/assistant/conversations",
    assistantChat: baseUrl + "mp/ai/assistant/chat",
    assistantActions: baseUrl + "mp/ai/assistant/actions",

    // 移动端客资 AI 分析
    // 拼接 /{customerId}。customerId 是长整型，调用方必须用字符串拼接，禁止 Number()/parseInt()
    customerAiAnalysis: baseUrl + "mp/ai/customer-analysis",
    // 流式接口：拼接 /{customerId}/stream，SSE 事件协议同客资跟进点评
    customerAiAnalysisStream: baseUrl + "mp/ai/customer-analysis",

    // 移动端客资跟进 AI 点评
    // 只分析传入的一段跟进文字，不需要客资 ID，也不占用客资分析缓存。
    // 同步接口兼容旧客户端；流式接口为推荐方式（Accept: text/event-stream）
    customerFollowUpIssueSummary: baseUrl + "mp/ai/customer-follow-up/issue-summary",
    salesKnowledgeSupplements: baseUrl + "mp/ai/customer-sales-knowledge/supplements",
    salesKnowledgeEntries: baseUrl + "mp/ai/customer-sales-knowledge/entries",
    salesTrainingCards: baseUrl + "mp/ai/customer-sales-knowledge/training-cards",
    customerFollowUpAdvice: baseUrl + "mp/ai/customer-follow-up/advice",
    customerFollowUpAdviceStream: baseUrl + "mp/ai/customer-follow-up/advice/stream",
    customerFollowUpExpertAdvice: baseUrl + "mp/ai/customer-follow-up/expert-advice",
    customerFollowUpExpertAdviceStream: baseUrl + "mp/ai/customer-follow-up/expert-advice/stream",
  };
}
