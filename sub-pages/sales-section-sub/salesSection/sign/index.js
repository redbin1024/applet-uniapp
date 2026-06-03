const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({
	data: {
		width: 350,
		height: 550,
	  signatureImage: null,
	  Interface:'',
	  from:''
	},
  
	onLoad(options) {
    this.setData({
      Interface: options.Interface,
      from: JSON.parse(options.from)
    });
    
    // 动态设置画布尺寸
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      canvasWidth: systemInfo.windowWidth * 0.9,
      canvasHeight: systemInfo.windowHeight * 0.5
    });
    
    const ctx = wx.createCanvasContext('signatureCanvas');
    this.ctx = ctx;
    this.isDrawing = false;
    this.points = [];
    
    // 从本地存储读取签名路径
    const savedSignature = wx.getStorageSync('signatureImage') || this.data.from.signature;
    if (savedSignature) {
      this.setData({ signatureImage: savedSignature });
      this.drawImageToCanvas(savedSignature);
    }
  },
  
	// 触摸开始
	touchStart(e) {
	  this.isDrawing = true;
	  this.points = [];
	  const { x, y } = e.touches[0];
	  this.points.push({ x, y });
	},
  
	// 触摸移动
	touchMove(e) {
	  if (!this.isDrawing) return;
	  const { x, y } = e.touches[0];
	  this.points.push({ x, y });
	  this.drawLine();
	},
  
	// 触摸结束
	touchEnd() {
	  this.isDrawing = false;
	  this.points = [];
	},
  
	// 绘制线条
	drawLine() {
	  const ctx = this.ctx;
	  ctx.beginPath();
	  for (let i = 1; i < this.points.length; i++) {
		const prev = this.points[i - 1];
		const curr = this.points[i];
		ctx.moveTo(prev.x, prev.y);
		ctx.lineTo(curr.x, curr.y);
	  }
	  ctx.setStrokeStyle('#000');
	  ctx.setLineWidth(2);
	  ctx.stroke();
	  ctx.draw(true);
	},
  
	// 清除签名
	clearSignature() {
	  const ctx = this.ctx;
	  ctx.clearRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);
	  ctx.draw();
	  this.setData({ signatureImage: null });
	},
  
	// 保存签名
	saveSignature() {
		let left=this
	  wx.canvasToTempFilePath({
		canvasId: 'signatureCanvas',
		success: (res) => {
			left.setData({ 'from.signature': res.tempFilePath,signatureImage:res.tempFilePath });
			left.uploadSignature()
		  wx.showToast({ title: '签名保存成功' });
		},
		fail: (err) => {
		  wx.showToast({ title: '保存签名失败', icon: 'none' });
		}
	  });
	},
	getAdd(){
		let left=this
		let Interface=left.data.Interface
		let siteApi=Interface=='babyFeedingInsert'?api.babyFeedingInsert:
			Interface=='babyCareInsert'?api.babyCareInsert:
			Interface=='babyMedicationinsert'?api.babyMedicationinsert:
			Interface=='babyDiaperinsert'?api.babyDiaperinsert:
			Interface=='babyRoutineinsert'?api.babyRoutineinsert:
			Interface=='babyBathinsert'?api.babyBathinsert:
			Interface=='bamaCareinsert'?api.bamaCareinsert:
			Interface=='bamaCareUpdate'?api.bamaCareUpdate:
			Interface=='bamaRoundsinsert'?api.bamaRoundsinsert:''
		console.log(siteApi);
		axios.post(siteApi,left.data.from).then(res => {
			if(res.data.code==200){
			  wx.showToast({
				title:  '提交成功',
				icon: 'none',
				duration: 2000//持续的时间
			  })
			  setTimeout(()=>{
				wx.navigateBack({
				  delta: 2  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
				});
			  },2000)
			}else{
			  wx.showToast({
				title:  res.data.msg,
				icon: 'none',
				duration: 2000//持续的时间
			  })
			}
		})
	},
  
	// 上传签名
	uploadSignature() {
	  if (!this.data.signatureImage) {
		wx.showToast({ title: '请先保存签名', icon: 'none' });
		return;
	  }
  
	  var that = this;
          wx.uploadFile({
            filePath:this.data.signatureImage,
            name: 'file',
            url: api.uploadOSS,
            formData: {
            },
            header: {
              "Content-Type": "multipart/form-data",
              "Authorization": "Bearer "+wx.getStorageSync('token'),
              "Accept-Encoding": 'gzip',
              'Clientid': '428a8310cd442757ae699df5d894f051',
            },
            success: function (rests) {
              let data = JSON.parse(rests.data)
              if(data.code==200){
                wx.hideLoading()
                that.setData({
                  'from.signature': data.data.url,
				})
				that.getAdd()
				
              }else{
                wx.showToast({
                  icon: 'none',
                  title: data.msg,
                })
              }
            }
          })
	},
  drawImageToCanvas(imagePath) {
    const ctx = this.ctx;
    wx.getFileInfo({
      filePath: imagePath,
      success: () => {
        ctx.drawImage(imagePath, 0, 0, this.data.canvasWidth, this.data.canvasHeight);
        ctx.draw(false, () => console.log('签名回显完成'));
      },
      fail: (err) => {
        wx.showToast({ title: '签名文件已失效', icon: 'none' });
      }
    });
  },
  });