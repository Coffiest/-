import "server-only";
import { NextResponse } from "next/server";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
  }
}

/** 想定外のエラーの中身は利用者に見せず、サーバーの記録にだけ残す */
export async function handle(run: () => Promise<unknown>): Promise<NextResponse> {
  try {
    return NextResponse.json(await run());
  } catch (err) {
    if (err instanceof ApiError) {
      return NextResponse.json({ code: err.code, error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json(
      { code: "internal", error: "サーバーでエラーが発生しました。時間をおいて試してください。" },
      { status: 500 }
    );
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "bad-request", "送信内容が正しくありません。");
  }
  return body as Record<string, unknown>;
}
