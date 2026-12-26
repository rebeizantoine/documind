import { endSession, getSession, type Session } from "@/lib/session";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface DocumentSummary {
  _id: string;
  filename: string;
  createdAt: string;
  chunkCount: number;
}

export interface Answer {
  answer: string;
  sources: { filename: string; text: string; score: number }[];
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    costUSD: number;
  };
}

export interface Credentials {
  email: string;
  password: string;
}

/** A failed request, with a message that is ready to show to the user. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getSession();
  const headers = new Headers(init.headers);
  if (session) headers.set("Authorization", `Bearer ${session.token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(
      "Can't reach the server. Check your connection and try again.",
      0,
    );
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    // A 401 without a session only means the sign-in details were wrong.
    if (response.status === 401 && session) endSession({ expired: true });
    throw new ApiError(
      body?.message ?? "Something went wrong. Please try again.",
      response.status,
    );
  }

  return body as T;
}

const postJson = <T>(path: string, data: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const api = {
  register: (credentials: Credentials) =>
    postJson<Session>("/api/auth/register", credentials),

  login: (credentials: Credentials) =>
    postJson<Session>("/api/auth/login", credentials),

  listDocuments: async () => {
    const { documents } = await request<{ documents: DocumentSummary[] }>(
      "/api/documents",
    );
    return documents;
  },

  uploadDocument: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    // No Content-Type here: the browser adds it with the form boundary.
    return request<{ documentId: string; chunkCount: number }>(
      "/api/documents/upload",
      { method: "POST", body },
    );
  },

  deleteDocument: (id: string) =>
    request<{ message: string }>(`/api/documents/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  askQuestion: (input: { documentId: string; question: string }) =>
    postJson<Answer>("/api/ask", input),
};

export const errorMessage = (error: unknown) =>
  error instanceof ApiError
    ? error.message
    : "Something went wrong. Please try again.";
