"use client";
// 管理者用: 更新履歴1件の追加・編集フォーム
import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Flex,
  FormControl,
  FormHelperText,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import {
  ChangelogEntry,
  UploadedFile,
  addChangelog,
  listFiles,
  updateChangelog,
  uploadFile,
} from "@/lib/downloadsAdminClient";
import { FileMeta, getLatestFileMeta } from "@/lib/getLatestFileMeta";

type Props = {
  folder: string;
  isOpen: boolean;
  onClose: () => void;
  entry: ChangelogEntry | null; // null = 新規
  onSaved: () => void;
};

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
const names = (s: string) =>
  s
    .split(/[,、]/)
    .map((l) => l.trim())
    .filter(Boolean);

const today = () =>
  new Date()
    .toLocaleDateString("ja-JP", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/-/g, "/");

// 'Sjp3.104.56_.zip' → '3.104.56'
const versionFromFileName = (name: string) =>
  name.match(/(\d+(?:\.\d+)+)/)?.[1] ?? "";

export default function ChangelogEditor({
  folder,
  isOpen,
  onClose,
  entry,
  onSaved,
}: Props) {
  const toast = useToast();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [version, setVersion] = useState("");
  const [date, setDate] = useState("");
  const [inCharge, setInCharge] = useState("");
  const [reason, setReason] = useState("");
  const [change, setChange] = useState("");
  const [downloadPath, setDownloadPath] = useState("");
  const [html, setHtml] = useState("");
  const [htmlText, setHtmlText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [staticMeta, setStaticMeta] = useState<FileMeta | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // フォームから直接アップロードして、そのファイルを選択する
  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const row = await uploadFile(folder, file);
      setFiles((prev) => [row, ...prev]);
      setDownloadPath(row.url);
      if (!version.trim()) setVersion(versionFromFileName(row.file_name));
      toast({ status: "success", title: `${file.name} をアップロードしました` });
    } catch (e: any) {
      toast({ status: "error", title: "アップロードに失敗", description: e.message });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setVersion(entry?.version ?? "");
    setDate(entry?.date ?? today());
    setInCharge((entry?.inCharge ?? []).join(", "));
    setReason((entry?.reason ?? []).join("\n"));
    setChange((entry?.change ?? []).join("\n"));
    setDownloadPath(entry?.downloadPath ?? "");
    setHtml(entry?.html ?? "");
    setHtmlText(entry?.htmlText ?? "");

    listFiles(folder)
      .then((rows) => {
        setFiles(rows);
        // 新規なら最新のアップロードファイルを初期値にする
        if (!entry && rows[0]) {
          setDownloadPath(rows[0].url);
          setVersion(versionFromFileName(rows[0].file_name));
        }
      })
      .catch((e) => {
        setFiles([]);
        toast({
          status: "error",
          title: "アップロード済みファイルの取得に失敗",
          description: e.message,
        });
      });

    // public/download にある静的な最新ファイルも選べるようにする
    getLatestFileMeta(folder)
      .then((meta) =>
        setStaticMeta(meta?.url?.startsWith("/download/") ? meta : null)
      )
      .catch(() => setStaticMeta(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, entry, folder]);

  const save = async () => {
    if (!version.trim() || !date.trim()) {
      toast({ status: "warning", title: "バージョンと日付は必須です" });
      return;
    }
    const data: ChangelogEntry = {
      version: version.trim(),
      date: date.trim(),
      inCharge: names(inCharge),
      reason: lines(reason),
      change: lines(change),
      downloadPath: downloadPath.trim() || undefined,
      html: html.trim() || undefined,
      htmlText: htmlText || undefined,
    };
    setSaving(true);
    try {
      if (entry?.id) await updateChangelog(entry.id, data);
      else await addChangelog(folder, data);
      toast({ status: "success", title: "保存しました" });
      onSaved();
      onClose();
    } catch (e: any) {
      toast({ status: "error", title: "保存に失敗", description: e.message });
    } finally {
      setSaving(false);
    }
  };

  const isKnownFile =
    files.some((f) => f.url === downloadPath) ||
    (!!staticMeta?.url && staticMeta.url === downloadPath);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalOverlay />
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader fontSize="md">
          更新履歴の{entry?.id ? "編集" : "追加"} ({folder})
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Flex gap={2}>
            <FormControl isRequired>
              <FormLabel fontSize="sm">バージョン</FormLabel>
              <Input
                size="sm"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="3.104.56"
              />
            </FormControl>
            <FormControl isRequired>
              <FormLabel fontSize="sm">日付</FormLabel>
              <Input
                size="sm"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="2026/09/20"
              />
            </FormControl>
          </Flex>
          <FormControl mt={3}>
            <FormLabel fontSize="sm">担当者</FormLabel>
            <Input
              size="sm"
              value={inCharge}
              onChange={(e) => setInCharge(e.target.value)}
              placeholder="徳島, 秋山さん"
            />
            <FormHelperText fontSize="xs">カンマ区切り</FormHelperText>
          </FormControl>
          <FormControl mt={3}>
            <FormLabel fontSize="sm">理由・不具合(赤)</FormLabel>
            <Textarea
              size="sm"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <FormHelperText fontSize="xs">1行に1項目</FormHelperText>
          </FormControl>
          <FormControl mt={3}>
            <FormLabel fontSize="sm">変更内容(緑)</FormLabel>
            <Textarea
              size="sm"
              rows={4}
              value={change}
              onChange={(e) => setChange(e.target.value)}
            />
            <FormHelperText fontSize="xs">1行に1項目</FormHelperText>
          </FormControl>
          <FormControl mt={3}>
            <FormLabel fontSize="sm">ダウンロードファイル</FormLabel>
            <Select
              size="sm"
              value={isKnownFile ? downloadPath : downloadPath ? "__custom" : ""}
              onChange={(e) => {
                if (e.target.value !== "__custom") {
                  setDownloadPath(e.target.value);
                }
              }}
            >
              <option value="">なし</option>
              {files.map((f) => (
                <option key={f.id} value={f.url}>
                  {f.file_name} (
                  {new Date(f.created_at).toLocaleDateString("ja-JP")})
                </option>
              ))}
              {staticMeta?.url && (
                <option value={staticMeta.url}>
                  {staticMeta.latestFile} (デプロイ済み)
                </option>
              )}
              {downloadPath && !isKnownFile && (
                <option value="__custom">{downloadPath}</option>
              )}
            </Select>
            <Flex align="center" gap={2} mt={2}>
              <Button
                size="xs"
                variant="outline"
                isLoading={uploading}
                loadingText="アップロード中"
                onClick={() => fileInputRef.current?.click()}
              >
                ファイルをアップロードして選択
              </Button>
              <Text fontSize="xs" color="gray.500">
                50MBまで。アップロードすると最新版になります
              </Text>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </Flex>
          </FormControl>
          <Flex gap={2} mt={3}>
            <FormControl>
              <FormLabel fontSize="sm">比較HTMLのパス(任意)</FormLabel>
              <Input
                size="sm"
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="/html/Sjp/"
              />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">比較の説明(任意)</FormLabel>
              <Input
                size="sm"
                value={htmlText}
                onChange={(e) => setHtmlText(e.target.value)}
              />
            </FormControl>
          </Flex>
        </ModalBody>
        <ModalFooter gap={2}>
          <Button size="sm" variant="ghost" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            size="sm"
            colorScheme="blue"
            onClick={save}
            isLoading={saving}
          >
            保存
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
