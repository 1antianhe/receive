import { http, uploadFile } from "@/utils/http";
import type { Audio, AudioForm } from "./type";

enum API {
    UploadFile_URL = '/product/file/upload',
    UploadAudio_URL = '/api/audio/upload',
    GetAudioList_URL = '/api/audio/list',
    DeleteAudio_URL = '/api/audio/delete'
}

export const reqUploadFile = async (filePath: string) => {
    return await uploadFile<string>({
        url: API.UploadFile_URL,
        name: 'file',
        filePath: filePath,
    })
}

export const reqUploadAudio = async (data: AudioForm) => {
    console.log(data)
    return await http<string>({
        url: API.UploadAudio_URL,
        method: 'POST',
        data: data
    })
}

export const reqGetAudioList = async () => {
    return await http<Audio[]>({ url: API.GetAudioList_URL })
}

export const reqDeleteAudio = async (audioId: string) => {
    const data = { audioId: audioId }
    return await http<string>({
        url: API.DeleteAudio_URL,
        data
    })
}