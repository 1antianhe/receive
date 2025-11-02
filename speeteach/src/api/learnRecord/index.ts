import { http } from "@/utils/http";
import type { learnRcord } from "./type";
enum API {
    RecordByClass_URL = "/api/getRecordByClass",
    Record_URL = "/api/getRecord",
    addRecord = "/api/addRecord"
}

export const reqRecordByClass = async (classId: string) => {
    return await http<learnRcord[]>({
        url: API.RecordByClass_URL,
        method: 'GET',
        data: { classId }
    })
}

export const reqRecord = async () => {
    return await http<number>({
        url: API.Record_URL,
        method: 'GET'
    })
}
export const reqAddRecord = async (seconds: number) => {
    return await http<null>({
        url: API.addRecord,
        method: 'GET',
        data: {seconds }
    })
}