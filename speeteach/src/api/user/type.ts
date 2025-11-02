interface LoginForm {
    username: string,
    password: string
    identity: number
}

interface UserInfo {
    name: string,
    gender: number,
    identity: number,
    voice_sample_id: string,
    student_number: string,
}

interface SatokenInfo {
    isLogin: boolean
    loginDevice: string
    loginId: string
    loginType: string
    sessionTimeout: number
    tag: any
    tokenActiveTimeout: number
    tokenName: string
    tokenSessionTimeout: number
    tokenTimeout: number
    tokenValue: string
}

export type { UserInfo, LoginForm, SatokenInfo }

