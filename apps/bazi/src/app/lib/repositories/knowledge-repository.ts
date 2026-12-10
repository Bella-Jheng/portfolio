import { db } from '../firebase';

export type KnowledgeDoc = { id: string } & Record<string, unknown>;

class KnowledgeRepository {
  private collection() {
    return db.collection('knowledge');
  }

  async listAll(): Promise<KnowledgeDoc[]> {
    const snapshot = await this.collection().orderBy('createdAt', 'desc').get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }

  async create(id: string, data: Record<string, unknown>): Promise<void> {
    await this.collection().doc(id).set(data);
  }

  async update(id: string, patch: Record<string, unknown>): Promise<void> {
    await this.collection().doc(id).update(patch);
  }

  async delete(id: string): Promise<void> {
    await this.collection().doc(id).delete();
  }
}

export const knowledgeRepository = new KnowledgeRepository();
