import { http } from "@/utils/http"
import { uploadFile } from "@/utils/http"

enum API {
    SentenceDetect_URL = '/api/ise/sentence',
    WordDetect_URL = "/api/ise/words",
    RandomSentence_URL = '/api/random/sentence',
    RandomWord_URL = '/api/random/word'
}

export const reqSentenceDetect = async (tempFilePath: string, text: string) => {
  return uploadFile({
    url: API.SentenceDetect_URL,
    filePath: tempFilePath,
    name: 'audio',           // 后端接收文件的字段名（与之前 formData.append('audio') 一致）
    formData: { text },      // 附加文本参数
    timeout : 30000
  });
};

export const reqWordDetect = async (tempFilePath: string, text: string) => {
  return uploadFile({
    url: API.WordDetect_URL,
    filePath: tempFilePath,
    name: 'audio',           // 后端接收文件的字段名（与之前 formData.append('audio') 一致）
    formData: { text },      // 附加文本参数
    timeout : 30000
  });
};

  export const reqRandomWord = async () => {
    return await http(
        {
            url: API.RandomWord_URL,
            method: 'GET'
        }
    )
  }
  export const reqRandomSentece = async () => {
    return await http(
        {
            url: API.RandomSentence_URL,
            method: 'GET'
        }
    )
  }

