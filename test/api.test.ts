import { beforeEach, describe, expect, it, vi } from "vitest";
import { endSession, getSession, startSession } from "@/lib/session";
import { api } from "@/services/api";

const session = { token: "abc", user: { id: "1", email: "a@example.com" } };

const stubFetch = (status: number, body: unknown) => {
  const fetchMock = vi.fn<typeof fetch>(
    async () => new Response(JSON.stringify(body), { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const sentHeaders = (fetchMock: ReturnType<typeof stubFetch>) =>
  new Headers(fetchMock.mock.calls[0][1]?.headers);

beforeEach(() => endSession());

describe("api", () => {
  it("sends the token once signed in", async () => {
    startSession(session);
    const fetchMock = stubFetch(200, { documents: [] });

    await api.listDocuments();

    expect(sentHeaders(fetchMock).get("Authorization")).toBe("Bearer abc");
  });

  it("lets the browser set the content type of an upload", async () => {
    const fetchMock = stubFetch(201, { documentId: "1", chunkCount: 1 });

    await api.uploadDocument(new File(["hi"], "a.txt"));

    expect(sentHeaders(fetchMock).has("Content-Type")).toBe(false);
  });

  it("ends the session when the server refuses its token", async () => {
    startSession(session);
    stubFetch(401, { message: "Session is invalid or has expired." });

    await expect(api.listDocuments()).rejects.toThrow("Session is invalid");
    expect(getSession()).toBeNull();
  });

  it("keeps the session when a request fails for another reason", async () => {
    startSession(session);
    stubFetch(429, { message: "Too many requests." });

    await expect(api.listDocuments()).rejects.toThrow("Too many requests.");
    expect(getSession()).toEqual(session);
  });

  it("explains when the server can't be reached or sends no JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));
    await expect(api.listDocuments()).rejects.toThrow("Can't reach the server");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("<html>", { status: 502 })),
    );
    await expect(api.listDocuments()).rejects.toThrow("Something went wrong");
  });
});
