// src/lib/getLatestFileMeta.ts
// 各フォルダの最新ファイル情報。download-meta.json(ビルド時)と
// アップロード済みファイル(Supabase)を合わせたものを /api/downloads/meta から取る。
export type FileMeta = {
  latestFile: string | null;
  latestUpdated: string | null;
  fileSize: number | null;
  url?: string | null; // ダウンロードURL
};

export const DOWNLOAD_META_CHANGED = "download-meta-changed";

// 1ページで何十個もの部品が呼ぶので、取得は1回にまとめる
let metaPromise: Promise<Record<string, FileMeta>> | null = null;

async function fetchAllMeta(): Promise<Record<string, FileMeta>> {
  try {
    const res = await fetch("/api/downloads/meta/", { cache: "no-store" });
    if (res.ok) return await res.json();
  } catch {}
  // API が使えないときは静的なメタ情報だけ使う
  const res = await fetch("/download/download-meta.json", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load metadata");
  return res.json();
}

export function getAllFileMeta(): Promise<Record<string, FileMeta>> {
  if (!metaPromise) {
    metaPromise = fetchAllMeta().catch((err) => {
      metaPromise = null;
      throw err;
    });
  }
  return metaPromise;
}

// アップロード・削除の後に呼ぶ。表示中の部品に再取得させる。
export function invalidateFileMeta() {
  metaPromise = null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DOWNLOAD_META_CHANGED));
  }
}

// '/download/sjp/sjp/' や './download/sjp/sjp' → 'sjp/sjp'
export function toMetaKey(folderOrUrl: string): string {
  return folderOrUrl
    .replace(/^\.?\/?download\/?/, "")
    .replace(/^\/+|\/+$/g, "");
}

export async function getLatestFileMeta(
  folder: string
): Promise<FileMeta | undefined> {
  const allMeta = await getAllFileMeta();
  return allMeta[toMetaKey(folder)];
}

// ボタンに渡された url(フォルダ or ファイル)から、実際のURLと保存名を決める
export async function resolveDownload(
  url: string
): Promise<{ downloadUrl: string; fileName: string }> {
  const last = url.split("?")[0].split("/").pop() || "";
  if (/\.[a-zA-Z0-9]+$/.test(last)) {
    return { downloadUrl: url, fileName: decodeURIComponent(last) };
  }

  const key = toMetaKey(url);
  const allMeta = await getAllFileMeta();
  const meta = allMeta[key];
  if (!meta || !meta.latestFile) {
    throw new Error(
      `指定されたフォルダが見つかりません: ${key}\n利用可能なキー: ${Object.keys(
        allMeta
      ).join(", ")}`
    );
  }
  return {
    downloadUrl: meta.url || `/download/${key}/${meta.latestFile}`,
    fileName: meta.latestFile,
  };
}
