import { reqChangeInfo, reqGetUserInfo, reqLogin, reqLogout, reqRegister } from '@/api/user'
import type { LoginForm, UserInfo } from '@/api/user/type'
import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import useVoiceStore from './voice'
import useClassStore from './class'
import useNoteStore from './note'
import useMessageStore from './message'
const messageStore = useMessageStore()
const noteStore = useNoteStore()
const voiceStore = useVoiceStore()
const classStore = useClassStore()
const useUserStore = defineStore('user',
    () => {
        const token = ref<string>('')
        const userInfo = ref<UserInfo | null>(null)
        const registerForm = reactive<LoginForm>({
            username: '' as string,
            password: '' as string,
            identity: 1 as number
        })
        let screen = reactive({
            windowHeight: 0 as number,
            windowWidth: 0 as number
        })
        const advancedSetting = false as boolean //是否开启高级设置
        const voice = {
            tone: '' as string,  //语气
            dialect: '' as string,//方言
            customize: '' as string,//自定义
            speed: "1" as string,//语速
        }
        const setToken = (t: string) => {
            token.value = t
        }
        const login = async (data: LoginForm) => {
            const result = await reqLogin(data)
            console.log('登录返回值', result)
            if (result.code === 200) {
                await clearAllData()
                token.value = result.data.tokenValue
                await getUserInfo()
                await getScreenData()
                await voiceStore.updateAudioList()
                await classStore.getClassList()
                return "ok"
            } else {
                return Promise.reject(new Error("用户名或密码错误"))
            }
        }
        const register = async () => {
            const result = await reqRegister(registerForm)
            if (result.code === 200) {
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        }
        const logout = async () => {
            reqLogout()
            clearAllData()
        }
        const changeInfo = async (data: UserInfo) => {
            console.log(data)
            const result = await reqChangeInfo(data)
            if (result.code === 200) {
                Object.assign(userInfo, data)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        }
        const getUserInfo = async () => {
            const result = await reqGetUserInfo()
            if (result.code === 200) {
                userInfo.value = result.data
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        }
        const getScreenData = async () => {
            uni.getSystemInfo({
                success: (res) => {
                    screen.windowHeight = res.windowHeight
                    screen.windowWidth = res.windowWidth
                }
            });
        }
        const clearAllData = async () => {
            token.value = ''
            userInfo.value = null
            messageStore.$reset()
            noteStore.$reset()
            voiceStore.$reset()
            noteStore.pageNote.records = []
        }
        return {
            token,
            userInfo,
            screen,
            registerForm,
            advancedSetting,
            voice,
            setToken,
            login,
            register,
            logout,
            changeInfo,
            getUserInfo,
            getScreenData
        }
    },
    {
        persist: {
            storage: {
                getItem(key: string) {
                    return uni.getStorageSync(key)
                },
                setItem(key: string, value: any) {
                    uni.setStorageSync(key, value)
                },
            }
        }
    }
)
export default useUserStore