import { auth } from "./firebase";

export class ApiRequestError extends Error {
  constructor(
    readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export async function callApi<T>(method: "POST" | "DELETE", path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    const token = await auth.currentUser?.getIdToken();
    res = await fetch(path, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new ApiRequestError("network", "通信できませんでした。接続を確認してもう一度試してください。");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiRequestError(data.code ?? "unknown", data.error ?? "エラーが発生しました。もう一度試してください。");
  }
  return data as T;
}
