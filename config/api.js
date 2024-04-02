var appConfig = require("../utils/appConfig.js").test;
//测试地址
const baseUrl = appConfig.baseUrl;
const BaseUrl = appConfig.BaseUrl;
const base_Url = appConfig.base_Url;
const myappid = 'wxb1de82c814ff0ac6'; 
module.exports = {
  BaseUrl,
  clubHome: baseUrl + 'mp/club/home',// 查询会所主页信息
  hotList: baseUrl + 'mp/topic/hot_list',// 热门话题列表
  communityRecord: baseUrl + 'mp/community/record',// 查询宝妈社区动态列表
  postPage: baseUrl + 'mp/club/post_page',// 分页查询会所动态列表

  //客户端
  feedPostAdd: baseUrl + 'mp/feed_post/add',// 动态发布
  uploadOSS: baseUrl + 'common/uploadOSS',// 文件上传oss
}
