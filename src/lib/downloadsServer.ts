// /downloads のファイル管理APIの共通処理(サーバー専用)
import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { ADMIN_USER_ID } from "@/lib/adminUser";

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const BUCKET = "downloads";
export const FILES_TABLE = "download_files";
export const CHANGELOG_TABLE = "download_changelogs";
// 無料プランの1ファイル上限
export const MAX_FILE_SIZE = 50 * 1024 * 1024;

export type FileMeta = {
  latestFile: string | null;
  latestUpdated: string | null;
  fileSize: number | null;
  // ダウンロードURL('/download/...' または Storage の公開URL)
  url?: string | null;
  source?: "static" | "storage";
};

export const json = (body: any, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

// Authorization: Bearer <access_token> のユーザーが管理者なら返す
export async function getAdmin(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id === ADMIN_USER_ID ? data.user : null;
}

// 'sjp/sjp' のような英数字のフォルダだけを許可(パストラバーサル防止)
export function normalizeFolder(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const folder = raw
    .replace(/^\.?\/?download\/?/, "")
    .replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*$/.test(folder) ? folder : null;
}

// Storage のキーに使えるファイル名にする(日本語などは置き換え、拡張子は残す)
export function safeStorageName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() || "file";
  if (/^[A-Za-z0-9._-]+$/.test(base)) return base;
  const ext = (base.match(/\.[A-Za-z0-9]+$/) || [""])[0];
  const stem = base
    .slice(0, base.length - ext.length)
    .replace(/[^A-Za-z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `${stem || "file"}${ext}`;
}

export function publicUrl(storagePath: string): string {
  return supabaseAdmin.storage.from(BUCKET).getPublicUrl(storagePath).data
    .publicUrl;
}

// ビルド時に作られる public/download/download-meta.json
async function readStaticMeta(): Promise<Record<string, FileMeta>> {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "download",
      "download-meta.json"
    );
    const data = JSON.parse(await fs.readFile(filePath, "utf-8"));
    for (const [folder, meta] of Object.entries<FileMeta>(data)) {
      if (meta?.latestFile) {
        meta.url = `/download/${folder}/${meta.latestFile}`;
        meta.source = "static";
      }
    }
    return data;
  } catch (err) {
    console.error("download-meta.json の読み込みに失敗:", err);
    return {};
  }
}

// 静的ファイルとアップロード済みファイルのうち、フォルダごとに新しい方を返す
export async function getMergedMeta(): Promise<Record<string, FileMeta>> {
  const [meta, { data: rows, error }] = await Promise.all([
    readStaticMeta(),
    supabaseAdmin
      .from(FILES_TABLE)
      .select("folder, file_name, storage_path, size, created_at")
      .order("created_at", { ascending: false }),
  ]);
  if (error) {
    console.error("download_files の取得に失敗:", error.message);
    return meta;
  }

  const seen = new Set<string>();
  for (const row of rows ?? []) {
    if (seen.has(row.folder)) continue; // 降順なので最初の1件が最新
    seen.add(row.folder);
    const current = meta[row.folder];
    const isNewer =
      !current?.latestUpdated ||
      new Date(row.created_at) >= new Date(current.latestUpdated);
    if (isNewer) {
      meta[row.folder] = {
        latestFile: row.file_name,
        latestUpdated: row.created_at,
        fileSize: row.size,
        url: publicUrl(row.storage_path),
        source: "storage",
      };
    }
  }
  return meta;
}
