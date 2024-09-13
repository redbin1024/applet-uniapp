
// 获取应用实例
Component({
  properties: {
    from:{
      type: String,
      value: ''
    },
  },
  data:{
 
  },
  methods: {
    phoneCall(){
      let servicePhone= wx.getStorageSync('servicePhone')
       wx.makePhoneCall({
         phoneNumber:servicePhone,
         success: function () {
         console.log("成功拨打电话")
         },
         })
     },
  }
})
