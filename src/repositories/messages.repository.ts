import { db, guestbookMessages, GuestbookMessageRecord, NewGuestbookMessageRecord } from '@/lib/db';
import { desc, eq } from 'drizzle-orm';

export class MessagesRepository {
  async getAll(): Promise<GuestbookMessageRecord[]> {
    return db
      .select()
      .from(guestbookMessages)
      .orderBy(desc(guestbookMessages.created_at), desc(guestbookMessages.id));
  }

  async create(
    data: Pick<NewGuestbookMessageRecord, 'name' | 'email' | 'message'>
  ): Promise<GuestbookMessageRecord> {
    const [created] = await db
      .insert(guestbookMessages)
      .values({
        name: data.name,
        email: data.email ?? null,
        message: data.message,
      })
      .returning();

    if (!created) {
      throw new Error('Failed to persist contact message');
    }

    return created;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await db
      .delete(guestbookMessages)
      .where(eq(guestbookMessages.id, id))
      .returning({ id: guestbookMessages.id });
    return deleted.length > 0;
  }
}

export const messagesRepository = new MessagesRepository();
