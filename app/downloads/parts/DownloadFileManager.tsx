"use client";
// 管理者用: フォルダごとの配布ファイルのアップロード・一覧・削除
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  IconButton,
  Link,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Spinner,
  Text,
  Tooltip,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { DeleteIcon, SettingsIcon } from "@chakra-ui/icons";
import {
  UploadedFile,
  deleteFile,
  formatBytes,
  listFiles,
  uploadFile,
} from "@/lib/downloadsAdminClient";
import { getLatestFileMeta, toMetaKey } from "@/lib/getLatestFileMeta";

type Props = { folderPath: string };

export default function DownloadFileManager({ folderPath }: Props) {
  const folder = toMetaKey(folderPath);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [staticFile, setStaticFile] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [rows, meta] = await Promise.all([
        listFiles(folder),
        getLatestFileMeta(folder).catch(() => undefined),
      ]);
      setFiles(rows);
      // 最新がアップロード済みファイルでない = public/download の静的ファイル
      const isStatic = meta?.url?.startsWith("/download/");
      setStaticFile(isStatic ? meta?.latestFile ?? null : null);
    } catch (e: any) {
      toast({ status: "error", title: "一覧の取得に失敗", description: e.message });
    } finally {
      setLoading(false);
    }
  }, [folder, toast]);

  useEffect(() => {
    if (isOpen) reload();
  }, [isOpen, reload]);

  const handleFiles = async (list: FileList | null) => {
    const file = list?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadFile(folder, file);
      toast({ status: "success", title: `${file.name} をアップロードしました` });
      await reload();
    } catch (e: any) {
      toast({ status: "error", title: "アップロードに失敗", description: e.message });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDelete = async (f: UploadedFile) => {
    if (
      !window.confirm(
        `${f.file_name} を削除しますか？\n(元に戻せません。このファイルを使っている更新履歴は、テキストを残してダウンロードボタンだけ外れます)`
      )
    ) {
      return;
    }
    setDeletingId(f.id);
    try {
      await deleteFile(f.id);
      toast({ status: "success", title: `${f.file_name} を削除しました` });
      await reload();
    } catch (e: any) {
      toast({ status: "error", title: "削除に失敗", description: e.message });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <Tooltip label="配布ファイルの管理(管理者)" hasArrow>
        <IconButton
          aria-label="配布ファイルの管理"
          icon={<SettingsIcon />}
          size="xs"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
        />
      </Tooltip>

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent onClick={(e) => e.stopPropagation()}>
          <ModalHeader fontSize="md">配布ファイル: {folder}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Box
              border="2px dashed"
              borderColor={dragOver ? "blue.400" : "gray.400"}
              borderRadius="md"
              p={6}
              textAlign="center"
              cursor={uploading ? "wait" : "pointer"}
              onClick={() => !uploading && inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (!uploading) handleFiles(e.dataTransfer.files);
              }}
            >
              {uploading ? (
                <Flex justify="center" align="center" gap={2}>
                  <Spinner size="sm" />
                  <Text fontSize="sm">アップロード中...</Text>
                </Flex>
              ) : (
                <Text fontSize="sm">
                  ここにファイルをドロップ、またはクリックして選択
                  <br />
                  (50MBまで。アップロードするとすぐに最新版になります)
                </Text>
              )}
              <input
                ref={inputRef}
                type="file"
                hidden
                onChange={(e) => handleFiles(e.target.files)}
              />
            </Box>

            {staticFile && (
              <Text fontSize="xs" mt={3} color="gray.500">
                現在の最新はデプロイ済みの静的ファイル「{staticFile}」です
                (public/download。ここからは削除できません)
              </Text>
            )}

            <Text fontSize="sm" fontWeight="bold" mt={4} mb={1}>
              アップロード済み(新しい順)
            </Text>
            {loading ? (
              <Spinner size="sm" />
            ) : files.length === 0 ? (
              <Text fontSize="sm" color="gray.500">
                まだありません
              </Text>
            ) : (
              files.map((f, i) => (
                <Flex
                  key={f.id}
                  align="center"
                  gap={2}
                  py={1}
                  borderBottom="1px solid"
                  borderColor="gray.300"
                  fontSize="sm"
                >
                  <Box flex="1" minW={0}>
                    <Link href={f.url} isExternal wordBreak="break-all">
                      {f.file_name}
                    </Link>
                    {i === 0 && !staticFile && (
                      <Badge ml={2} colorScheme="green">
                        最新
                      </Badge>
                    )}
                    <Text fontSize="xs" color="gray.500">
                      {new Date(f.created_at).toLocaleString("ja-JP", {
                        timeZone: "Asia/Tokyo",
                      })}
                      {"  "}
                      {formatBytes(f.size)}
                    </Text>
                  </Box>
                  <IconButton
                    aria-label="削除"
                    icon={<DeleteIcon />}
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    isLoading={deletingId === f.id}
                    onClick={() => handleDelete(f)}
                  />
                </Flex>
              ))
            )}
            <Flex justify="flex-end" mt={3}>
              <Button size="sm" onClick={onClose}>
                閉じる
              </Button>
            </Flex>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
