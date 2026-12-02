import type PocketBase from 'pocketbase';

export function fixtureBatch(pb: PocketBase) {
  const records: { collection: string; data: Record<string, unknown> }[] = [];
  return {
    create<T extends Record<string, unknown>>(collection: string, data: T) {
      // PocketBase view fields may decode numeric-looking IDs as JSON numbers.
      const record = {
        ...data,
        id:
          typeof data['id'] === 'string'
            ? data['id']
            : `t${crypto.randomUUID().replaceAll('-', '').slice(0, 14)}`,
      };
      records.push({ collection, data: record });
      return record;
    },
    async flush(): Promise<void> {
      for (let start = 0; start < records.length; start += 50) {
        const batch = pb.createBatch();
        for (const { collection, data } of records.slice(start, start + 50))
          batch.collection(collection).create(data);
        const results = await batch.send();
        if (results.some((result) => result.status < 200 || result.status >= 300))
          throw new Error('Fixture batch failed');
      }
      records.length = 0;
    },
  };
}
