interface AudioForm {
    name: string,
    fileUrl: string
    referenceText: string
}

type CommonAudioFields = {
    audioId: string;
    createdAt: string;
    fileUrl: string;
    name: string;
    referenceText: string;
    userId: string;
}

interface SampleLibrary extends CommonAudioFields {
    isEditingFileName: boolean
    isEditingVoiceText: boolean
    isPlaying: boolean
}

interface Audio extends CommonAudioFields { }

export type { SampleLibrary, Audio, AudioForm }