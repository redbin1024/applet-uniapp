// 分页为如下格式：
// {
// 	"total": 300,
// 	"currentPage": 1,
// 	"list": []
// }
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');

var TOTAL = 200;
var CURRENT_INDEX = 100;

// 请求一页数据
function request({ params, currentPage, size, onSuccess, onFailed }) {
  let data = {};
  data.total = TOTAL
  data.currentPage = currentPage
  let requests = [];
  let query = {}

  for (let i = 0; i < size; i++) {

    query = calculateDateForIndex(CURRENT_INDEX, params.knownDateStr, i + (currentPage - 1) * size);
    if (params.suiteId) {
      query.suitesId = params.suiteId;
    }

    const requestPromise = axios.get(api.checkinStatus, query)
      .then(res => {
        let item = {}
        item.currentPage = currentPage
        item.index = i + (currentPage - 1) * size
        item.total = data.total
        item.data = res.data.data;
        return item;
      }).catch(error => {
        onFailed(error);
        throw error;
      });
    requests.push(requestPromise);
  }
  // 等待所有请求完成
  Promise.all(requests)
    .then(result => {
      data.dataList = result;
      onSuccess(data);
    })
    .catch(err => {
      console.error(err);
    });
}

// 同时请求多页数据
function requestMulti({ params, pageList, size, onSuccess, onFailed }) {
  wx.showLoading({
    title: '加载中',
  })
  const uniquePageList = [...new Set(pageList)];

  let promise = Promise.all(uniquePageList.map(function (pageNum) {
    return new Promise(function (resolve, reject) {
      request({
        params: params,
        currentPage: pageNum,
        size: size,
        onSuccess: function (res) {
          resolve(res)
        },
        onFailed: function (msg) {
          reject(new Error(msg));
        }
      })
    })
  }))
  promise.then(function (results) {
    wx.hideLoading()
    onSuccess(results)
  }).catch(function (err) {
    wx.hideLoading()
    onFailed(err)
  })
}

// 根据初始index和每页item的数量获取当前是第几页
var getInitcurrentPage = function (index, size) {
  let pageNum = parseInt((index + 1) / size)
  let remain = (index + 1) % size
  return remain == 0 ? pageNum : pageNum + 1
}


// 获取初始的pageList, 可能一页，可能两页
var getInitPageList = function (currentIndex, size, currentPage, total) {
  if ((currentIndex + 1) % size == 1 && currentIndex != 0) {
    return [currentPage - 1, currentPage]
  }
  if ((currentIndex + 1) % size == 0 && currentIndex != (total - 1)) {
    return [currentPage, currentPage + 1]
  }
  return [currentPage]
}

// 计算指定索引对应的时间
var calculateDateForIndex = function (knownIndex, knownDateStr, targetIndex) {
  const currentDate = new Date(knownDateStr + '-01');

  if (isNaN(currentDate)) {
    throw new Error("当前时间格式错误，应为 yyyy-MM");
  }

  const indexDifference = targetIndex - knownIndex;

  const date = new Date(currentDate);
  date.setMonth(date.getMonth() + indexDifference);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return {
    year: year,
    month: month
  };
}

module.exports = {
  TOTAL: TOTAL,
  CURRENT_INDEX: CURRENT_INDEX,
  request: request,
  requestMulti: requestMulti,
  getInitcurrentPage: getInitcurrentPage,
  getInitPageList: getInitPageList
}