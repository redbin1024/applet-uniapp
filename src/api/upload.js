import { endpoints } from './client.js'
import { clientConfig } from './environment.js'
import { readToken } from '../stores/session-storage.js'

/** 将本地临时文件上传到 OSS 并返回可访问的图片 URL */
export function uploadOssFile(filePath) {
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      filePath,
      name: 'file',
      url: endpoints.uploadOSS,
      header: {
        'Content-Type': 'multipart/form-data',
        Authorization: 'Bearer ' + readToken(),
        'Accept-Encoding': 'gzip',
        Clientid: clientConfig.clientId,
      },
      success(response) {
        try {
          const body = JSON.parse(response.data)
          if (Number(body?.code) === 200 && body?.data?.url) {
            resolve(body.data.url)
          } else {
            reject(new Error(body?.msg || '图片上传失败'))
          }
        } catch {
          reject(new Error('上传响应格式异常'))
        }
      },
      fail(error) {
        reject(new Error(error?.errMsg || '图片上传失败'))
      },
    })
  })
}

/** 从相册或相机选择单张压缩图片并上传至 OSS */
export function chooseAndUploadImage() {
  return new Promise((resolve, reject) => {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      async success(res) {
        const filePath = res.tempFilePaths?.[0]
        if (!filePath) return resolve('')
        wx.showLoading({ title: '图片上传中' })
        try {
          const url = await uploadOssFile(filePath)
          resolve(url)
        } catch (error) {
          reject(error)
        } finally {
          wx.hideLoading()
        }
      },
      fail(error) {
        if (error?.errMsg?.includes('cancel')) resolve('')
        else reject(new Error(error?.errMsg || '选择图片失败'))
      },
    })
  })
}
