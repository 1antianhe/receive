interface SendMessageForm {
    classId: string;
    content: string;
    title: string;
    messageType: number;
}

interface AuditMessageForm {
    messageId: string,
    status: number,
}

interface Message {
    messageId: string;
    userId: string;
    classId: string;
    content: string;
    title: string;
    createdAt: string;
    messageType: number;
    status: number;
}

export type { SendMessageForm, Message, AuditMessageForm }