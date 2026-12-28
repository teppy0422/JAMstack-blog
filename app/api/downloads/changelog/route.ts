// /api/downloads/changelog
//   GET    ?folder=sjp/sjp                 更新履歴(上に表示する順)
//   POST   { folder, entry }               1件追加して一番上に置く(管理者のみ)
//   POST   { folder, entries, import:true } 既存の静的な履歴をまとめて取り込む(管理者のみ)
//   PUT    { id, entry }                   1件更新(管理者のみ)
//   DELETE ?id=<uuid>                      1件削除(管理者のみ)
import { NextRequest } from "next/server";
import {
  CHANGELOG_TABLE,
  getAdmin,
  json,
  normalizeFolder,
  supabaseAdmin,
} from "@/lib/downloadsServer";

export const dynamic = "force-dynamic";

// 画面側の ChangelogItem と同じ形
type Entry = {
  id?: string;
  version: string;
  date: string;
  reason?: string[];
  change?: string[];
  inCharge?: string[];
  html?: string;
  htmlText?: string;
  downloadPath?: string;
};

const strList = (v: unknown) =>
  Array.isArray(v)
    ? v.filter((s) => typeof s === "string" && s.trim() !== "").map(String)
    : [];
const strOrNull = (v: unknown) =>
  typeof v === "string" && v !== "" ? v : null;

function toRow(e: any) {
  if (!e || typeof e.version !== "string" || typeof e.date !== "string") {
    return null;
  }
  return {
    version: e.version.trim(),
    date: e.date.trim(),
    reason: strList(e.reason),
    change: strList(e.change),
    in_charge: strList(e.inCharge),
    html: strOrNull(e.html),
    html_text: strOrNull(e.htmlText),
    download_path: strOrNull(e.downloadPath),
  };
}

function toEntry(row: any): Entry {
  return {
    id: row.id,
    version: row.version,
    date: row.date,
    reason: row.reason,
    change: row.change,
    inCharge: row.in_charge,
    html: row.html ?? undefined,
    htmlText: row.html_text ?? undefined,
    downloadPath: row.download_path ?? undefined,
  };
}

export async function GET(req: NextRequest) {
  const folder = normalizeFolder(req.nextUrl.searchParams.get("folder"));
  if (!folder) return json({ error: "folder が必要です" }, 400);

  const { data, error } = await supabaseAdmin
    .from(CHANGELOG_TABLE)
    .select("*")
    .eq("folder", folder)
    .order("sort_order", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) return json({ error: error.message }, 500);

  return json((data ?? []).map(toEntry));
}

export async function POST(req: NextRequest) {
  if (!(await getAdmin(req))) return json({ error: "Forbidden" }, 403);

  const body = await req.json().catch(() => ({}));
  const folder = normalizeFolder(body.folder);
  if (!folder) return json({ error: "folder が必要です" }, 400);

  const { data: top } = await supabaseAdmin
    .from(CHANGELOG_TABLE)
    .select("sort_order")
    .eq("folder", folder)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const maxOrder = top?.sort_order ?? 0;

  if (body.import) {
    // 渡された順(上から)を保って、既存の履歴より下に入れる
    const { count } = await supabaseAdmin
      .from(CHANGELOG_TABLE)
      .select("id", { count: "exact", head: true })
      .eq("folder", folder);
    if (count) {
      return json({ error: "このフォルダの履歴は取り込み済みです" }, 409);
    }
    const entries: any[] = Array.isArray(body.entries) ? body.entries : [];
    const rows = entries.map(toRow);
    if (rows.some((r) => !r)) {
      return json({ error: "version と date は必須です" }, 400);
    }
    const insert = rows.map((r, i) => ({
      ...r,
      folder,
      sort_order: rows.length - i,
    }));
    const { data, error } = await supabaseAdmin
      .from(CHANGELOG_TABLE)
      .insert(insert)
      .select();
    if (error) return json({ error: error.message }, 500);
    return json({ inserted: data?.length ?? 0 });
  }

  const row = toRow(body.entry);
  if (!row) return json({ error: "version と date は必須です" }, 400);
  const { data, error } = await supabaseAdmin
    .from(CHANGELOG_TABLE)
    .insert({ ...row, folder, sort_order: maxOrder + 1 })
    .select()
    .single();
  if (error) return json({ error: error.message }, 500);
  return json(toEntry(data));
}

export async function PUT(req: NextRequest) {
  if (!(await getAdmin(req))) return json({ error: "Forbidden" }, 403);

  const body = await req.json().catch(() => ({}));
  const row = toRow(body.entry);
  if (typeof body.id !== "string" || !row) {
    return json({ error: "id と version・date が必要です" }, 400);
  }
  const { data, error } = await supabaseAdmin
    .from(CHANGELOG_TABLE)
    .update({ ...row, updated_at: new Date().toISOString() })
    .eq("id", body.id)
    .select()
    .single();
  if (error) return json({ error: error.message }, 500);
  return json(toEntry(data));
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdmin(req))) return json({ error: "Forbidden" }, 403);

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return json({ error: "id が必要です" }, 400);

  const { error } = await supabaseAdmin
    .from(CHANGELOG_TABLE)
    .delete()
    .eq("id", id);
  if (error) return json({ error: error.message }, 500);
  return json({ ok: true });
}
