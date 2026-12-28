import { NextRequest, NextResponse } from "next/server";
import { getMergedMeta } from "@/lib/downloadsServer";

export const dynamic = "force-dynamic";

// GET /api/version?project=sjp/sjp
// 返す形は従来どおり { latestFile, latestUpdated, fileSize }。
// アップロード済みファイルの方が新しければそちらを返し、url も付ける。
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const project = searchParams.get("project");

  if (!project) {
    return NextResponse.json(
      { error: "Missing project parameter" },
      { status: 400 }
    );
  }

  try {
    const json = await getMergedMeta();
    const data = json[project];

    if (!data || !data.latestFile) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Error reading version meta:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
