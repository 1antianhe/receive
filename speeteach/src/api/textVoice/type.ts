export interface TextVoiceForm {
    reference_audio_url: string
    reference_text: string
    text: string
}

export interface AdvancedVoiceForm {
    reference_audio_url: string
    text: string;
    instruct: string,
    speed: string,
}