import { http } from "@/utils/http"
import type { AuditMessageForm, Message, SendMessageForm } from "./type"

enum API {
    SendMessage_URL = '/api/message',
    AuditMessage_URL = '/api/message/audit',
    MessageStudent_URL = '/api/message/student',
    MessageTeacer_URL = '/api/message/teacher',
}

export const reqSendMessage = async (message: SendMessageForm) => {
    return await http<Message>({
        url: API.SendMessage_URL,
        method: 'POST',
        data: message
    })
}

export const reqAuditMessagee = async (message: AuditMessageForm) => {
    return await http<Message>({
        url: API.AuditMessage_URL,
        method: 'POST',
        data: message
    })
}

export const reqMessageStudent = async (page: PageInfo) => {
    return await http<PageData<Message>>({
        url: API.MessageStudent_URL,
        method: 'POST',
        data: page
    })
}

export const reqMessageTeacher = async (page: PageInfo) => {
    return await http<PageData<Message>>({
        url: API.MessageTeacer_URL,
        method: 'POST',
        data: page
    })
}
