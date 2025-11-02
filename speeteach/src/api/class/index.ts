import { http } from "@/utils/http"
import type { Class } from "./type"

enum API {
    GetClassList_URL = '/api/classes',
    JoinClass_URL = '/api/joinClass',
    CreateClass_URL = '/api/createClass'
}

export const reqGetClassList = async () => {
    return await http<Class[]>({ url: API.GetClassList_URL })
}

export const reqJoinClass = async (inviteCode: string) => {
    return await http<null>({
        url: API.JoinClass_URL,
        data: { inviteCode }
    })
}
export const reqCreateClass = async (className: string) => {
    return await http<Class>({
        url: API.CreateClass_URL,
        data: { className }
    })
}

