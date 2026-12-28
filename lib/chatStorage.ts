const CHAT_KEY_PREFIX = "ai-document-chat:";

export function getChatStorageKey(documentId: string) {
  return `${CHAT_KEY_PREFIX}${documentId}:messages`;
}

/** Removes saved chats, including quoted document text, except the chat of the given document. */
export function removeStoredChats(exceptDocumentId?: string) {
  const keyToKeep = exceptDocumentId ? getChatStorageKey(exceptDocumentId) : null;

  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith(CHAT_KEY_PREFIX) && key !== keyToKeep) window.localStorage.removeItem(key);
  }
}
