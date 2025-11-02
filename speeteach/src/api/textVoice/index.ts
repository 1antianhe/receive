import type { AdvancedVoiceForm, TextVoiceForm } from "./type";
enum API {
    TextVoice_URL = "http://1.92.83.219:49125/generateAudioByUrl",
    GetBase64ByFileUrl_URL = "http://51e00595d10c4f228bdeebb7ee189ec9.cloud.lanyun.net:10012/generate_instruct2_url"
}
export const reqTextVoice = async (type: number, data: TextVoiceForm | AdvancedVoiceForm) => {
    return new Promise<string>((resolve, reject) => {
        console.log(data)
        uni.request({
            url: type === 0 ? API.TextVoice_URL : API.GetBase64ByFileUrl_URL,
            method: 'POST',
            header: {
                'content-type': 'application/json;charset:utf-8'
            },
            data: data,
            responseType: 'arraybuffer',
            timeout:100000,
            success(res) {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    const base64 = "data:audio/mp3;base64," + uni.arrayBufferToBase64(res.data as ArrayBuffer)
                    resolve(base64) // 解析成功
                } else {
                    uni.showToast({
                        icon: 'none',
                        title: (res.data as any)?.message || '请求错误'
                    })
                    reject(res) // 解析失败
                }
            },
            fail(err) {
                uni.showToast({
                    icon: 'none',
                    title: '网络错误',
                })
                reject(err) // 网络错误
            }
        })
    })
}

// export const reqGetBase64ByLoaclPath = async (filePath: string, formData: AdvancedVoiceForm) => {
//     return new Promise<string>((resolve, reject) => {
//         uni.uploadFile({
//             url: API.GetBase64ByLoaclPath_URL,
//             name:"file",
//             filePath,
//             formData,
//             responseType: 'arraybuffer',
//             success(res) {
//                 if (res.statusCode >= 200 && res.statusCode < 300) {
//                     console.log("根据本地音频返回的数据",res)
//                     const result = JSON.parse(res.data)
//                     const base64 = "data:audio/mp3;base64," + uni.arrayBufferToBase64(result as ArrayBuffer)
//                     resolve(base64) // 解析成功
//                 } else {
//                     uni.showToast({
//                         icon: 'none',
//                         title: (res.data as any)?.message || '请求错误'
//                     })
//                     reject(res) // 解析失败
//                 }
//             },
//             fail(err) {
//                 uni.showToast({
//                     icon: 'none',
//                     title: '网络错误',
//                 })
//                 reject(err) // 网络错误
//             }
//         })
//     })
// }

// export const reqGetLocalPathByUrl = async (url: string) => {
//     return new Promise<string>((resolve, reject) => {
//         uni.downloadFile({
//             url: url,
//             success(res) {
//                 if (res.statusCode >= 200 && res.statusCode < 300) {
//                     uni.saveFile({
//                         tempFilePath: res.tempFilePath, // 临时文件路径
//                         success: (saveRes) => {
//                             resolve(saveRes.savedFilePath)
//                         },
//                         fail: (err) => console.error("保存失败:", err),
//                     });
//                 } else {
//                     uni.showToast({
//                         icon: 'none',
//                         title: '请求错误'
//                     })
//                     reject(res) // 解析失败
//                 }
//             },
//             fail(err) {
//                 uni.showToast({
//                     icon: 'none',
//                     title: '网络错误',
//                 })
//                 reject(err) // 网络错误
//             }
//         })
//     })
// }
