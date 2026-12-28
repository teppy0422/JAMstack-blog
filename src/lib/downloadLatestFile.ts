// lib/downloadFile.ts
import getMessage from "@/utils/getMessage";
import { resolveDownload } from "@/lib/getLatestFileMeta";

type DownloadOptions = {
  url: string;
  currentUserName: string | null;
  language: string;
  onProgress?: (progress: number) => void;
  onSuccess?: (fileName: string) => void;
  onError?: (errorMessage: string) => void;
};

export async function downloadLatestFile({
  url,
  currentUserName,
  language,
  onProgress,
  onSuccess,
  onError,
}: DownloadOptions): Promise<void> {
  if (!currentUserName) {
    onError?.(
      getMessage({
        ja: "ダウンロードするにはログインが必要です。",
        us: "Login is required to download.",
        cn: "下载需要登录。",
        language,
      })
    );
    return;
  }

  try {
    const { downloadUrl, fileName } = await resolveDownload(url);

    const xhr = new XMLHttpRequest();
    xhr.open("GET", downloadUrl, true);
    xhr.responseType = "blob";

    xhr.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = (event.loaded / event.total) * 100;
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        const blob = xhr.response;
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(blobUrl);

        onSuccess?.(fileName);
      } else {
        onError?.(`HTTP ${xhr.status}`);
      }
    };
    xhr.onerror = () => {
      onError?.("Network error");
    };
    xhr.send();
  } catch (err: any) {
    onError?.(err.message);
  }
}
