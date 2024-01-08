var appConfig = require("../utils/appConfig.js").test;
//测试地址
const baseUrl = appConfig.baseUrl;
const BaseUrl = appConfig.BaseUrl;
const base_Url = appConfig.base_Url;
const myappid = 'wxb1de82c814ff0ac6'; 
module.exports = {
  BaseUrl,
  dilatation_stationList: baseUrl + 'station/stationList',// 站点扩容获取站点列表

}
