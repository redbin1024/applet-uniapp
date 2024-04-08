var appConfig = require("../utils/appConfig.js").test;
//测试地址
const baseUrl = appConfig.baseUrl;
const BaseUrl = appConfig.BaseUrl;
const base_Url = appConfig.base_Url;
const myappid = 'wxb1de82c814ff0ac6'; 
module.exports = {
  BaseUrl,
  login_wx: baseUrl + 'auth/login_wx',// 登录获取token
  clubName: baseUrl + 'mp/club/name',// 获取当前会所名称
  clubInfo: baseUrl + 'mp/club/info',// 获取当前会所基本信息



  clubHome: baseUrl + 'mp/club/home',// 查询会所主页信息
  hotList: baseUrl + 'mp/topic/hot_list',// 热门话题列表
  communityRecord: baseUrl + 'mp/community/record',// 查询宝妈社区动态列表
  postPage: baseUrl + 'mp/club/post_page',// 分页查询会所动态列表
  packagePage: baseUrl + 'mp/package/page',// 查询优惠套餐列表
  packageInfo: baseUrl + 'mp/package/info',// 查询优惠套餐详情
  staffPage: baseUrl + 'mp/staff/page',// 查询护理团队列表
  mealList: baseUrl + 'mp/meal/item_list',// 查询月子餐列表 主页月子餐
  homeBrand: baseUrl + 'mp/club/home_brand',//查询会所品牌介绍
  suitePage: baseUrl + 'mp/suite/page',//查询月子套房列表
  suiteInfo: baseUrl + 'mp/suite/info',//查询月子套房信息
  infoMerchants: baseUrl + 'mp/meal/info/merchants',//查询月子膳食信息
  getItemList: baseUrl + 'mp/meal/get_item_list',//查询菜品列表
  productDeliveryPage: baseUrl + 'mp/meal/product_delivery/page',//查询膳食套餐列表
  productDelivery: baseUrl + 'mp/meal/product_delivery',//查询膳食套餐列表
  staffInfo: baseUrl + 'mp/staff/info',//查询护理团队详情
  feedPostUserPage: baseUrl + 'mp/feed_post/user_page',//查询指定用户朋友圈列表
  postpartumRecoveryPage: baseUrl + 'mp/postpartum_recovery/page',//分页查询产后康复项目列表
  postpartumRecoveryInfo: baseUrl + 'mp/postpartum_recovery/info',//查询产后康复信息
  facilitiesList: baseUrl + 'mp/club/facilities_list',//查询会所设施列表
  reviewTagList: baseUrl + 'mp/review/tag_list',//查询商家总体评价标签列表
  reviewList: baseUrl + 'mp/review/list',//查询商家总体评价列表
  reviewInfo: baseUrl + 'mp/review/info',//查询商家总体评价详情
  mobileNannyPage: baseUrl + 'mp/mobile_nanny/page',//分页查询移动月嫂列表
  mobileNannyInfo: baseUrl + 'mp/mobile_nanny/info',//查询移动月嫂信息
  feedPostInfo: baseUrl + 'mp/feed_post/info',//查询动态详情
  hotList: baseUrl + 'mp/topic/hot_list',//热门话题列表
  arriveUserList: baseUrl + 'mp/feed_post/arrive_user_list',//查询已到店入住客户列表
  dayList: baseUrl + 'mp/feed_post/day_list',//查询客户入住天数列表

  //客户端
  feedPostAdd: baseUrl + 'mp/feed_post/add',// 动态发布
  feedPostPage: baseUrl + 'mp/feed_post/page',// 查询朋友圈列表
  feedPostComment: baseUrl + 'mp/feed_post/comment',// 评论
  feedPostLikes: baseUrl + 'mp/feed_post/likes',// 点赞
  uploadOSS: baseUrl + 'common/uploadOSS',// 文件上传oss
  userInfo: baseUrl + 'mp/user/user_info',// 获取登录用户信息
  notificationList: baseUrl + 'mp/feed_post/notification_list',// 查询我的消息 通知点赞列表
  messageList: baseUrl + 'mp/customer/message_list',// 查询客户端消息列表
  messageDetail: baseUrl + 'mp/customer/message_detail',// 查询客户端消息详情
  resultSatisfaction: baseUrl + 'mp/room_feedback/result_satisfaction',// 处理结果满意度
  staffList: baseUrl + 'mp/room_feedback/staff_list',// 查询房间护理人员列表
}
