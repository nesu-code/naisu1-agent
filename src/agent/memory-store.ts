type MemoryItem = {
  key: string;
  value: string;
  updatedAt: string;
};

const memoryByUser = new Map<string, Map<string, MemoryItem>>();

function getUserMemory(userId: string): Map<string, MemoryItem> {
  const existing = memoryByUser.get(userId);
  if (existing) return existing;
  const created = new Map<string, MemoryItem>();
  memoryByUser.set(userId, created);
  return created;
}

export function setMemory(userId: string, key: string, value: string): MemoryItem {
  const userMemory = getUserMemory(userId);
  const item: MemoryItem = { key, value, updatedAt: new Date().toISOString() };
  userMemory.set(key, item);
  return item;
}

export function getMemory(userId: string, key: string): MemoryItem | null {
  const userMemory = getUserMemory(userId);
  return userMemory.get(key) ?? null;
}

export function searchMemory(userId: string, query: string, limit = 5): MemoryItem[] {
  const q = query.toLowerCase();
  const values = Array.from(getUserMemory(userId).values());

  return values
    .filter((item) => item.key.toLowerCase().includes(q) || item.value.toLowerCase().includes(q))
    .slice(0, limit);
}
