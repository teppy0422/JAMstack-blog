// /download/<folder>/<file> に静的ファイルが無いとき(next.config.js の fallback rewrite)、
// 同じフォルダ・同じファイル名でアップロードされた最新のファイルへリダイレクトする。
// VBA などが '/download/<folder>/<latestFile>' でURLを組み立てていても動くようにするため。
import { NextRequest } from "next/server";
import {
  FILES_TABLE,
  json,
  normalizeFolder,
  publicUrl,
  supabaseAdmin,
} from "@/lib/downloadsServer";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const parts = (params.path ?? []).map((p) => decodeURIComponent(p));
  const fileName = parts.pop();
  const folder = normalizeFolder(parts.join("/"));
  if (!folder || !fileName) return json({ error: "Not found" }, 404);

  const { data } = await supabaseAdmin
    .from(FILES_TABLE)
    .select("storage_path")
    .eq("folder", folder)
    .eq("file_name", fileName)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return json({ error: "Not found" }, 404);

  return Response.redirect(publicUrl(data.storage_path), 302);
}
