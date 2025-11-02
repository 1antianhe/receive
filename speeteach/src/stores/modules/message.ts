import { reqAuditMessagee, reqMessageStudent, reqMessageTeacher, reqSendMessage } from '@/api/message'
import type { AuditMessageForm, Message, SendMessageForm } from '@/api/message/type'
import { defineStore } from 'pinia'
import useClassStore from '@/stores/modules/class';
const classStore = useClassStore()
const useMessageStore = defineStore('message', {
    state: () => {
        return {
            pageMessage: {} as PageData<Message>,
            auditMessage: {} as AuditMessageForm,
            message: {} as Message,
            addOrUpdate: false as boolean,
        }
    },
    actions: {
        async sendMessage() {
            let temp = classStore.classList.find(c => c.className === this.message.classId)?.classId!
            const sendMessage: SendMessageForm = {
                title: this.message.title,
                content: this.message.content,
                classId: temp,
                messageType: this.message.messageType
            }
            const result = await reqSendMessage(sendMessage)
            if (result.code === 200) {
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async auditMessage() {
            const result = await reqAuditMessagee({
                messageId: this.message.messageId,
                status: this.message.status,
            })
            if (result.code === 200) {
                await this.messageTeacher({ pageNumber: this.pageMessage.current, pageSize: this.pageMessage.size })
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async messageStudent(page: PageInfo) {
            const result = await reqMessageStudent(page)
            if (result.code === 200) {
                console.log("学生消息", result.data)
                Object.assign(this.pageMessage, result.data)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async messageTeacher(page: PageInfo) {
            const result = await reqMessageTeacher(page)
            if (result.code === 200) {
                console.log("教师消息", result.data)
                Object.assign(this.pageMessage, result.data)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async addMessageBefore() {
            this.message.classId = ''
            this.message.content = ''
            this.message.messageType = 0
            this.message.title = ''
            this.message.messageType = 0
        }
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
export default useMessageStore