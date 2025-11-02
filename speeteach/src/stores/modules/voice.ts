import { reqDeleteAudio, reqGetAudioList } from '@/api/sampleLibrary'
import type { SampleLibrary, Audio } from '@/api/sampleLibrary/type'
import { defineStore } from 'pinia'
import { reactive } from 'vue'
const useVoiceStore = defineStore('voice', {
    state: () => {
        return {
            sampleLibrary: [] as SampleLibrary[],
            autoplay: true as boolean
        }
    },
    actions: {
        async deleteAudio(audioId: string) {
            const result = await reqDeleteAudio(audioId)
            if (result.code === 200) {
                await this.updateAudioList()
                return 'ok'
            } else {
                Promise.reject(new Error(result.message))
            }
        },
        async updateAudioList() {
            const result = await reqGetAudioList()
            const audioList = result.data
            const idSet = new Set(this.sampleLibrary.map((m: SampleLibrary) => m.audioId))
            const tempSample1 = [] as SampleLibrary[]
            const tempSample2 = [] as SampleLibrary[]
            audioList.forEach((a: Audio) => {
                if (!idSet.has(a.audioId)) {
                    const temp = reactive({} as SampleLibrary)
                    Object.assign(temp, a)
                    temp.isPlaying = false;
                    temp.isEditingFileName = false;
                    temp.isEditingVoiceText = false;
                    tempSample1.push(temp)
                } else {
                    tempSample2.push(this.getSample(a.audioId)!)
                }
            })
            this.sampleLibrary = [...tempSample2, ...tempSample1]
            console.log('音频列表', this.sampleLibrary)
        },

        getSample(id: string) {
            return this.sampleLibrary.find((s: SampleLibrary) => s.audioId === id)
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
export default useVoiceStore