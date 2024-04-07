var appConfig = require("../utils/appConfig.js").test;
//测试地址
const baseUrl = appConfig.baseUrl;
const BaseUrl = appConfig.BaseUrl;
const base_Url = appConfig.base_Url;
const myappid = 'wxb1de82c814ff0ac6'; 
module.exports = {
  BaseUrl,
  login_wx: baseUrl + 'auth/login_wx',// 登录获取token



  clubHome: baseUrl + 'mp/club/home',// 查询会所主页信息
  hotList: baseUrl + 'mp/topic/hot_list',// 热门话题列表
  communityRecord: baseUrl + 'mp/community/record',// 查询宝妈社区动态列表
  postPage: baseUrl + 'mp/club/post_page',// 分页查询会所动态列表
  packagePage: baseUrl + 'mp/package/page',// 查询优惠套餐列表
  staffPage: baseUrl + 'mp/staff/page',// 查询护理团队列表
  mealList: baseUrl + 'mp/meal/item_list',// 查询月子餐列表 主页月子餐
  homeBrand: baseUrl + 'mp/club/home_brand',//查询会所品牌介绍
  suitePage: baseUrl + 'mp/suite/page',//查询月子套房列表
  suiteInfo: baseUrl + 'mp/suite/info',//查询月子套房信息
  infoMerchants: baseUrl + 'mp/meal/info/merchants',//查询月子膳食信息
  getItemList: baseUrl + 'mp/meal/get_item_list',//查询菜品列表
  productDeliveryPage: baseUrl + 'mp/meal/product_delivery/page',//查询膳食套餐列表
  productDelivery: baseUrl + 'mp/meal/product_delivery',//查询膳食套餐列表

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
