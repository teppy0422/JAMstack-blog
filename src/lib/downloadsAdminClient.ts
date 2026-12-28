// /downloads の管理API(アップロード・削除・更新履歴の編集)をブラウザから呼ぶ
import { supabase } from "@/utils/supabase/client";
import { invalidateFileMeta } from "@/lib/getLatestFileMeta";

export const DOWNLOADS_BUCKET = "downloads";
export const MAX_UPLOAD_SIZE = 50 * 1024 * 1024; // 無料プランの1ファイル上限

export type UploadedFile = {
  id: string;
  folder: string;
  file_name: string;
  storage_path: string;
  size: number | null;
  created_at: string;
  url: string;
};

export type ChangelogEntry = {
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

export async function api<T = any>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const res = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
      ...(init.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error || `HTTP ${res.status}`);
  return body as T;
}

export const listFiles = (folder: string) =>
  api<UploadedFile[]>(
    `/api/downloads/files/?folder=${encodeURIComponent(folder)}`
  );

export async function uploadFile(folder: string, file: File) {
  if (file.size > MAX_UPLOAD_SIZE) {
    throw new Error("ファイルサイズは50MBまでです");
  }
  // 1) 署名付きURLを発行(管理者チェックはサーバー側)
  const { path, token } = await api<{ path: string; token: string }>(
    "/api/downloads/upload-url/",
    {
      method: "POST",
      body: JSON.stringify({ folder, fileName: file.name, size: file.size }),
    }
  );
  // 2) ブラウザから Storage へ直接アップロード
  const { error } = await supabase.storage
    .from(DOWNLOADS_BUCKET)
    .uploadToSignedUrl(path, token, file);
  if (error) throw new Error(error.message);
  // 3) 登録
  const row = await api<UploadedFile>("/api/downloads/files/", {
    method: "POST",
    body: JSON.stringify({ folder, fileName: file.name, path }),
  });
  invalidateFileMeta();
  return row;
}

export async function deleteFile(id: string) {
  await api(`/api/downloads/files/?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  invalidateFileMeta();
}

export const listChangelog = (folder: string) =>
  api<ChangelogEntry[]>(
    `/api/downloads/changelog/?folder=${encodeURIComponent(folder)}`
  );

export const addChangelog = (folder: string, entry: ChangelogEntry) =>
  api<ChangelogEntry>("/api/downloads/changelog/", {
    method: "POST",
    body: JSON.stringify({ folder, entry }),
  });

export const importChangelog = (folder: string, entries: ChangelogEntry[]) =>
  api<{ inserted: number }>("/api/downloads/changelog/", {
    method: "POST",
    body: JSON.stringify({ folder, entries, import: true }),
  });

export const updateChangelog = (id: string, entry: ChangelogEntry) =>
  api<ChangelogEntry>("/api/downloads/changelog/", {
    method: "PUT",
    body: JSON.stringify({ id, entry }),
  });

export const deleteChangelog = (id: string) =>
  api(`/api/downloads/changelog/?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
