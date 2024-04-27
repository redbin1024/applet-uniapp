function basePoint(data) {
		wx.request({
			url: 'https://admin.aiermuying.wdxdt.top/api/mp/club/home',
			data: data,
			method: 'get',
			success: function (res) {
				console.log(data);
				wx.hideLoading()
				if (res.statusCode == 200) {
			   console.log('1111111');
				}
			},
		})
}

module.exports = {
	basePoint
}