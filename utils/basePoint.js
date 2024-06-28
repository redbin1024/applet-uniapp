const api = require('../config/api.js');
const axios = require('../utils/request.js').default;
function basePoint(data) {
	let left=this
	axios.post(api.reportStart,data).then(res => {
			if(res.data.code==200){
			  wx.setStorageSync('eventId', res.data.data)
			}else{
				wx.showToast({
					title:  res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
	})
}
function reportEnd(data) {
	let left=this
	axios.post(api.reportEnd,data).then(res => {
			if(res.data.code==200){
			
			}else{
				wx.showToast({
					title:  res.data.msg,
					icon: 'none',
					duration: 2000//持续的时间
				})
			}
	})
}

module.exports = {
	basePoint,
	reportEnd
}
