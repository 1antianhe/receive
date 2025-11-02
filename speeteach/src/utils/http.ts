import useUserStore from "@/stores/modules/user"

const baseURL = 'http://39.105.9.179:9000'
const baseURL1 = 'http://localhost:8088'
const baseURL2 = 'http://1.92.83.219:8088'
const httpInterceptor = {
    invoke(options: UniApp.RequestOptions) {
        if (!options.url.startsWith('http')) {
            options.url = baseURL1 + options.url
        }
        if (!options.timeout) {
            options.timeout = 10000
        }
        options.header = {
            ...options.header,
            'source-client': 'miniapp',
        }
        const userStore = useUserStore()
        if (userStore.token) {
            options.header["speeteach-satoken"] = userStore.token
        }
    }
}
uni.addInterceptor('request', httpInterceptor)
uni.addInterceptor('uploadFile', httpInterceptor)
interface Data<T> {
    code: number,
    message: string,
    data: T
}
export const http = <T>(options: UniApp.RequestOptions) => {
    return new Promise<Data<T>>((resolve, reject) => {
        uni.request({
            ...options,
            success(res) {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(res.data as Data<T>)
                } else {
                    uni.showToast({
                        icon: 'none',
                        title: (res.data as Data<T>).message || '请求错误'
                    })
                    reject(res)
                }
            },
            fail(err) {
                uni.showToast({
                    icon: 'none',
                    title: '网络错误',
                })
                reject(err)
            }
        })
    })
}

export const uploadFile = <T>(options: UniApp.UploadFileOption) => {
    return new Promise<Data<T>>((resolve, reject) => {
        uni.uploadFile({
            ...options,
            success(res) {
                const result = JSON.parse(res.data)
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(result as Data<T>)
                } else {
                    uni.showToast({
                        icon: 'none',
                        title: (result as Data<T>).message || '请求错误'
                    })
                    reject(res)
                }
            },
            fail(err) {
                uni.showToast({
                    icon: 'none',
                    title: '网络错误',
                })
                reject(err)
            }
        })
    })
}
