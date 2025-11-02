import { http } from "@/utils/http"
import type { LoginForm, SatokenInfo, UserInfo } from "./type"

enum API {
    Login_URL = '/api/appLogin',
    GetUserInfo_URL = '/api/user',
    Register_URL = '/api/register',
    Logout_URL = '/api/logout',
    ChangeInfo_URL = '/api/user'
}

export const reqLogin = async (data: LoginForm) => {
    return await http<SatokenInfo>({
        url: API.Login_URL,
        method: 'POST',
        data
    })
}

export const reqGetUserInfo = async () => {
    return await http<UserInfo>({ url: API.GetUserInfo_URL, })
}

export const reqRegister = async (data: LoginForm) => {
    return await http<string>({
        url: API.Register_URL,
        method: 'POST',
        data
    })
}

export const reqLogout = async () => {
    return await http<null>({ url: API.Logout_URL })
}

export const reqChangeInfo = async (data: UserInfo) => {
    return await http<null>({
        url: API.ChangeInfo_URL,
        method: 'PUT',
        data
    })
}