"use client";

import { useEffect, useState } from "react";
import {
  DOWNLOAD_META_CHANGED,
  getLatestFileMeta,
} from "@/lib/getLatestFileMeta";
import { useUserContext } from "@/contexts/useUserContext";
import { ADMIN_USER_ID } from "@/lib/adminUser";
import DownloadFileManager from "./DownloadFileManager";

type Props = {
  folderPath: string; // e.g., "./download/sjp/nested/"
  removeStrings?: string[]; // ["Sjp", ".zip", "_"]
};

export default function LatestUpdateDate({
  folderPath,
  removeStrings = [],
}: Props) {
  const [dateStr, setDateStr] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");
  const { currentUserId } = useUserContext();
  const isAdmin = currentUserId === ADMIN_USER_ID;
  // アップロード・削除されたら再取得する
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    const onChange = () => setReloadKey((k) => k + 1);
    window.addEventListener(DOWNLOAD_META_CHANGED, onChange);
    return () => window.removeEventListener(DOWNLOAD_META_CHANGED, onChange);
  }, []);

  useEffect(() => {
    // public/download/ 以下の相対パスに変換（例: "sjp/nested"）
    const relativePath = folderPath
      .replace(/^\.?\/?download\/?/, "") // remove leading ./download/
      .replace(/\/+$/, ""); // remove trailing slash

    if (!relativePath) return;

    getLatestFileMeta(relativePath)
      .catch(() => undefined)
      .then((meta) => {
      if (!meta) {
        setDateStr("");
        setFileName("");
        setFileSize("");
        return;
      }

      if (meta.latestUpdated) {
        const date = new Date(meta.latestUpdated);
        const formatted = date.toLocaleDateString("ja-JP", {
          timeZone: "Asia/Tokyo",
        });
        setDateStr(formatted);
      }

      if (meta.latestFile) {
        let name = meta.latestFile;
        for (const str of removeStrings) {
          name = name.replaceAll(str, "");
        }
        setFileName(name);
      }

      if (meta.fileSize) {
        // ファイルサイズを人間が読みやすい形式に変換
        const bytes = meta.fileSize;
        if (bytes < 1024) {
          setFileSize(`${bytes} B`);
        } else if (bytes < 1024 * 1024) {
          setFileSize(`${(bytes / 1024).toFixed(1)} KB`);
        } else if (bytes < 1024 * 1024 * 1024) {
          setFileSize(`${(bytes / (1024 * 1024)).toFixed(1)} MB`);
        } else {
          setFileSize(`${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`);
        }
      }
    });
    // removeStrings は毎回新しい配列が渡されるので中身で比較する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderPath, removeStrings.join("\u0000"), reloadKey]);

  if (!dateStr && !fileName) {
    return isAdmin ? <DownloadFileManager folderPath={folderPath} /> : null;
  }

  return (
    <span>
      {isAdmin && <DownloadFileManager folderPath={folderPath} />}
      #{dateStr}
      <br />
      {fileName}
      {fileSize && (
        <>
          <br />
          {fileSize}
        </>
      )}
    </span>
  );
}
