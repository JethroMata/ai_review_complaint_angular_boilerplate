export interface Suggestion {
  id: number;
  userId: number;
  messageText: string;
  category?: string;
  aiReply?: string | null;
  created: string;
}