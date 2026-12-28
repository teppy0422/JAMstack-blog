// POST /api/downloads/upload-url  { folder, fileName, size }  (管理者のみ)
// ブラウザから Storage へ直接アップロードするための署名付きURLを発行する。
// (Vercel の関数はリクエスト本文が約4.5MBまでなので、ファイル本体は経由させない)
import { NextRequest } from "next/server";
import {
  BUCKET,
  MAX_FILE_SIZE,
  getAdmin,
  json,
  normalizeFolder,
  safeStorageName,
  supabaseAdmin,
} from "@/lib/downloadsServer";

export async function POST(req: NextRequest) {
  if (!(await getAdmin(req))) return json({ error: "Forbidden" }, 403);

  const body = await req.json().catch(() => ({}));
  const folder = normalizeFolder(body.folder);
  const fileName = typeof body.fileName === "string" ? body.fileName : "";
  if (!folder || !fileName) {
    return json({ error: "folder と fileName が必要です" }, 400);
  }
  if (typeof body.size === "number" && body.size > MAX_FILE_SIZE) {
    return json({ error: "ファイルサイズは50MBまでです" }, 400);
  }

  // 同名ファイルを何度上げても衝突しないよう時刻のフォルダを挟む
  const storagePath = `${folder}/${Date.now()}/${safeStorageName(fileName)}`;
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKET)
    .createSignedUploadUrl(storagePath);
  if (error || !data) {
    return json({ error: error?.message || "URLの発行に失敗しました" }, 500);
  }
  return json({ path: data.path, token: data.token });
}
