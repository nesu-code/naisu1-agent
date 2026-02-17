export type SessionMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type SessionData = {
  id: string;
  userId: string;
  messages: SessionMessage[];
  updatedAt: string;
};

const sessions = new Map<string, SessionData>();
const MAX_MESSAGES = 30;

export function getOrCreateSession(sessionId: string, userId: string): SessionData {
  const existing = sessions.get(sessionId);
  if (existing) return existing;

  const created: SessionData = {
    id: sessionId,
    userId,
    messages: [],
    updatedAt: new Date().toISOString()
  };

  sessions.set(sessionId, created);
  return created;
}

export function appendSessionMessage(sessionId: string, userId: string, message: Omit<SessionMessage, "createdAt">): SessionData {
  const session = getOrCreateSession(sessionId, userId);
  session.messages.push({ ...message, createdAt: new Date().toISOString() });
  session.messages = session.messages.slice(-MAX_MESSAGES);
  session.updatedAt = new Date().toISOString();
  sessions.set(sessionId, session);
  return session;
}

export function getSessionContext(sessionId: string, userId: string, limit = 10): SessionMessage[] {
  const session = getOrCreateSession(sessionId, userId);
  return session.messages.slice(-limit);
}
