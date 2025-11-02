import { reqGetClassList, reqJoinClass } from "@/api/class"
import type { Class } from "@/api/class/type"
import { defineStore } from "pinia"

const useClassStore = defineStore('Class', {
    state: () => {
        return {
            classList: [] as Class[],
            thisClassId: '' as string
        }
    },
    actions: {
        async getClassList() {
            const result = await reqGetClassList()
            if (result.code === 200) {
                console.log("班级列表", this.classList)
                this.classList.splice(0, this.classList.length, ...result.data)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async joinClass(classCode:string) {
            const result = await reqJoinClass(classCode)
            if (result.code === 200) {
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
    },
    persist: {
        storage: {
            getItem(key: string) {
                return uni.getStorageSync(key)
            },
            setItem(key: string, value: any) {
                uni.setStorageSync(key, value)
            }
        }
    }
})
export default useClassStore