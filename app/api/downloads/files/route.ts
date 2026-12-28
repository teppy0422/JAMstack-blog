// /api/downloads/files
//   GET    ?folder=sjp/sjp           アップロード済みファイルの一覧(新しい順)
//   POST   { folder, fileName, path } アップロード完了後の登録(管理者のみ)
//   DELETE ?id=<uuid>                ファイルと登録の削除(管理者のみ)
import { NextRequest } from "next/server";
import {
  BUCKET,
  CHANGELOG_TABLE,
  FILES_TABLE,
  getAdmin,
  json,
  normalizeFolder,
  publicUrl,
  supabaseAdmin,
} from "@/lib/downloadsServer";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const folder = normalizeFolder(req.nextUrl.searchParams.get("folder"));
  if (!folder) return json({ error: "folder が必要です" }, 400);

  const { data, error } = await supabaseAdmin
    .from(FILES_TABLE)
    .select("id, folder, file_name, storage_path, size, created_at")
    .eq("folder", folder)
    .order("created_at", { ascending: false });
  if (error) return json({ error: error.message }, 500);

  return json(
    (data ?? []).map((row) => ({ ...row, url: publicUrl(row.storage_path) }))
  );
}

export async function POST(req: NextRequest) {
  const admin = await getAdmin(req);
  if (!admin) return json({ error: "Forbidden" }, 403);

  const body = await req.json().catch(() => ({}));
  const folder = normalizeFolder(body.folder);
  const fileName = typeof body.fileName === "string" ? body.fileName : "";
  const storagePath = typeof body.path === "string" ? body.path : "";
  if (!folder || !fileName || !storagePath.startsWith(`${folder}/`)) {
    return json({ error: "パラメータが不正です" }, 400);
  }

  // 実際にアップロードされたか確認し、サイズを取得する
  const dir = storagePath.slice(0, storagePath.lastIndexOf("/"));
  const name = storagePath.slice(storagePath.lastIndexOf("/") + 1);
  const { data: listed, error: listError } = await supabaseAdmin.storage
    .from(BUCKET)
    .list(dir, { search: name });
  const object = listed?.find((o) => o.name === name);
  if (listError || !object) {
    return json({ error: "アップロードされたファイルが見つかりません" }, 400);
  }

  const { data, error } = await supabaseAdmin
    .from(FILES_TABLE)
    .insert({
      folder,
      file_name: fileName,
      storage_path: storagePath,
      size: (object.metadata as any)?.size ?? null,
      uploaded_by: admin.id,
    })
    .select()
    .single();
  if (error) return json({ error: error.message }, 500);

  return json({ ...data, url: publicUrl(data.storage_path) });
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdmin(req))) return json({ error: "Forbidden" }, 403);

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return json({ error: "id が必要です" }, 400);

  const { data: row, error } = await supabaseAdmin
    .from(FILES_TABLE)
    .select("id, storage_path")
    .eq("id", id)
    .single();
  if (error || !row) return json({ error: "見つかりません" }, 404);

  const { error: removeError } = await supabaseAdmin.storage
    .from(BUCKET)
    .remove([row.storage_path]);
  if (removeError) return json({ error: removeError.message }, 500);

  const { error: deleteError } = await supabaseAdmin
    .from(FILES_TABLE)
    .delete()
    .eq("id", id);
  if (deleteError) return json({ error: deleteError.message }, 500);

  // このファイルを指していた更新履歴は、テキストを残してダウンロードボタンだけ外す
  const { data: unlinked } = await supabaseAdmin
    .from(CHANGELOG_TABLE)
    .update({ download_path: null, updated_at: new Date().toISOString() })
    .eq("download_path", publicUrl(row.storage_path))
    .select("version");

  return json({
    ok: true,
    unlinkedVersions: (unlinked ?? []).map((r) => r.version),
  });
}
