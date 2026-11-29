import { messagesRepository } from '@/repositories/messages.repository';
import { GuestbookMessageRecord } from '@/lib/db';

export interface CreateMessageInput {
  name: string;
  email?: string | null;
  message: string;
}

export class MessagesService {
  async getAllMessages(): Promise<GuestbookMessageRecord[]> {
    return messagesRepository.getAll();
  }

  async createMessage(data: CreateMessageInput): Promise<GuestbookMessageRecord> {
    return messagesRepository.create({
      name: data.name,
      email: data.email ?? null,
      message: data.message,
    });
  }

  async deleteMessage(id: number): Promise<boolean> {
    return messagesRepository.delete(id);
  }
}

export const messagesService = new MessagesService();
