export interface Complaint {
    id: number;
    userId: number;
    messageText: string;
    aiCategory: string;
    created: Date;
}