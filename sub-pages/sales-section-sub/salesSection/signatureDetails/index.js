const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
Page({
	data: {
		width: 350,
		height: 550,
		canvasWidth:0,
		canvasHeight:0,
	  signatureImage: null,
	  Interface:'',
	  from:''
	},
  
	onLoad(options) {
	   this.Interface=options.Interface
	   this.setData({
		Interface:options.Interface
	   })
		this.babyFeedingGetDetail(options.id);
	},
	babyFeedingGetDetail(id){
		let left=this
		let data={
		  id:id
		}
		let Interface=this.data.Interface     
		let siteApi=Interface=='babyFeedingGetDetail'?api.babyFeedingGetDetail:Interface=='babyCareDetail'?api.babyCareDetail:Interface=='babyMedicationGetDetail'?api.babyMedicationGetDetail:Interface=='babyDiaperDetail'?api.babyDiaperDetail:Interface=='babyRoutineDetail'?api.babyRoutineDetail:Interface=='babyBathDetail'?api.babyBathDetail:Interface=='bamaCareDetail'?api.bamaCareDetail:Interface=='bamaRoundsDetail'?api.bamaRoundsDetail:''
		axios.get(siteApi,data).then(res => {
			if(res.data.code==200){
			  let data=res.data.data
			  const ctx = wx.createCanvasContext('signatureCanvas');
			  // 固定画布尺寸（与规范一致）
			  const systemInfo = wx.getSystemInfoSync();
			  const fixedWidth = systemInfo.windowWidth * 0.9;
			  const fixedHeight = systemInfo.windowHeight * 0.5;
			  left.setData({
				canvasWidth: fixedWidth,
				canvasHeight: fixedHeight
			  }, () => {
				left.ctx = ctx;
				left.isDrawing = false;
				left.points = [];
				const savedSignature = data.signature;
				if (savedSignature) {
				  this.setData({ signatureImage: savedSignature });
				  this.drawImageToCanvas(savedSignature);
				}
			  });
			  this.setData({
				from:data
			  })
			}else{
			  wx.showToast({
				title:  res.data.msg,
				icon: 'none',
				duration: 2000//持续的时间
			  })
			}
		})
	  },
	  drawImageToCanvas(imagePath) {
		const ctx = this.ctx;
		
		if(imagePath.startsWith('http')) {
		  wx.downloadFile({
			url: imagePath,
			success: (res) => {
			  ctx.drawImage(res.tempFilePath, 0, 0, this.data.canvasWidth, this.data.canvasHeight);
			  ctx.draw(false, () => console.log('网络签名回显完成'));
			},
			fail: (err) => {
			  wx.showToast({ title: '签名下载失败', icon: 'none' });
			}
		  });
		  return;
		}
	  
		wx.getFileInfo({
		  filePath: imagePath,
		  success: () => {
			ctx.drawImage(imagePath, 0, 0, this.data.canvasWidth, this.data.canvasHeight);
			ctx.draw(false, () => console.log('本地签名回显完成'));
		  },
		  fail: (err) => {
			wx.showToast({ title: '签名文件已失效', icon: 'none' });
		  }
		});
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
	  wx.canvasToTempFilePath({
		canvasId: 'signatureCanvas',
		success: (res) => {
		  this.setData({ 'from.signature': res.tempFilePath });
		  this.getAdd()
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
		let siteApi=Interface=='babyFeedingGetDetail'?api.babyFeedingUpdate:Interface=='babyCareDetail'?api.babyCareUpdate:Interface=='babyMedicationGetDetail'?api.babyMedicationUpdate:Interface=='babyDiaperDetail'?api.babyDiaperUpdate:Interface=='babyRoutineDetail'?api.babyRoutineUpdate:Interface=='babyBathDetail'?api.babyBathUpdate:Interface=='bamaCareDetail'?api.bamaCareUpdate:Interface=='bamaRoundsDetail'?api.bamaRoundsUpdate:''   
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
				  delta: 1  // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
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
  
	  wx.uploadFile({
		url: 'https://your-api.com/upload-signature', // 替换为你的服务器地址
		filePath: this.data.signatureImage,
		name: 'signature',
		success: (res) => {
		  wx.showToast({ title: '签名上传成功' });
		},
		fail: (err) => {
		  wx.showToast({ title: '签名上传失败', icon: 'none' });
		}
	  });
	}
  });