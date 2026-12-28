// GET /api/downloads/meta
// 各フォルダの最新ファイル情報(download-meta.json + アップロード済みファイル)
import { getMergedMeta, json } from "@/lib/downloadsServer";

export const dynamic = "force-dynamic";

export async function GET() {
  return json(await getMergedMeta());
}
