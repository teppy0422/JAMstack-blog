import React, { useCallback, useEffect, useState } from "react";

import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Box,
  Flex,
  List,
  ListItem,
  ListIcon,
  Badge,
  PopoverBody,
  Popover,
  PopoverTrigger,
  LinkBox,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalCloseButton,
  ModalBody,
  Text,
  Button,
  IconButton,
  Tooltip,
  useColorMode,
  useToast,
} from "@chakra-ui/react";
import {
  AddIcon,
  CheckCircleIcon,
  DeleteIcon,
  EditIcon,
  WarningTwoIcon,
} from "@chakra-ui/icons";
import { getColor } from "@/lib/getColor";
import { useUserContext } from "@/contexts/useUserContext";

import DownloadButton from "@/components/ui/DownloadButton2";
import { ADMIN_USER_ID } from "@/lib/adminUser";
import { toMetaKey } from "@/lib/getLatestFileMeta";
import {
  ChangelogEntry,
  deleteChangelog,
  importChangelog,
  listChangelog,
} from "@/lib/downloadsAdminClient";
import ChangelogEditor from "./ChangelogEditor";

type ChangelogItem = {
  id?: string;
  date: string;
  version: string;
  reason?: string[];
  change?: string[];
  inCharge?: string[];
  html?: string;
  htmlText?: string;
  downloadPath?: string;
};
type ChangelogAccordionProps = {
  // コードに書かれた履歴。folder を渡し、DBに履歴があればそちらを表示する
  changelog: ChangelogItem[];
  // 例: 'sjp/sjp'。渡すと管理者が画面から編集できる
  folder?: string;
};
export const ChangelogAccordion = ({
  changelog,
  folder: folderProp,
}: ChangelogAccordionProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSrc, setModalSrc] = useState("");
  const handleBoxClick = (src: string) => {
    setModalSrc(src);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };
  const {
    currentUserId,
    currentUserName,
    currentUserMainCompany,
    currentUserCompany,
    currentUserCreatedAt,
    getUserById,
    isLoading: isLoadingContext,
  } = useUserContext();
  const { colorMode } = useColorMode();
  const toast = useToast();

  // DBの履歴(null = 未取得 or 取得失敗 → コードの履歴を表示)
  const folder = folderProp ? toMetaKey(folderProp) : null;
  const isAdmin = !!folder && currentUserId === ADMIN_USER_ID;
  const [dbItems, setDbItems] = useState<ChangelogItem[] | null>(null);
  const [editing, setEditing] = useState<ChangelogEntry | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    if (!folder) return;
    try {
      setDbItems(await listChangelog(folder));
    } catch {
      setDbItems(null);
    }
  }, [folder]);

  useEffect(() => {
    reload();
  }, [reload]);

  const items: ChangelogItem[] =
    dbItems && dbItems.length > 0 ? dbItems : changelog;
  const isFromDb = !!dbItems && dbItems.length > 0;

  const openEditor = (entry: ChangelogEntry | null) => {
    setEditing(entry);
    setEditorOpen(true);
  };

  const handleImport = async () => {
    if (!folder) return;
    if (
      !window.confirm(
        `コードに書かれた履歴 ${changelog.length} 件をDBに取り込みます。\n取り込み後はDBの履歴が表示され、画面から編集できます。`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const { inserted } = await importChangelog(folder, changelog);
      toast({ status: "success", title: `${inserted} 件取り込みました` });
      await reload();
    } catch (e: any) {
      toast({ status: "error", title: "取り込みに失敗", description: e.message });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item: ChangelogItem) => {
    if (!item.id) return;
    if (!window.confirm(`${item.version} (${item.date}) の履歴を削除しますか？`)) {
      return;
    }
    try {
      await deleteChangelog(item.id);
      await reload();
    } catch (e: any) {
      toast({ status: "error", title: "削除に失敗", description: e.message });
    }
  };

  return (
    <Accordion allowMultiple mt={0} borderColor="transparent" w="100%">
      <AccordionItem>
        {({ isExpanded }) => (
          <>
            <AccordionButton p="0" pl="7px">
              <Flex flex="1" textAlign="left" alignItems="center" fontSize="xs">
                <Box
                  fontSize={isExpanded ? "sm" : "xs"}
                  py="1px"
                  px="0"
                  transition="all 0.3s ease-in-out"
                >
                  更新履歴
                </Box>
                <AccordionIcon
                  ml={2}
                  transform={isExpanded ? "rotate(180deg)" : "rotate(0deg)"}
                  transition="transform 0.2s ease-in-out"
                />
              </Flex>
            </AccordionButton>
            <AccordionPanel fontSize="xs" pt={0} px={0} pb={2}>
              {isAdmin && (
                <Flex gap={2} justify="flex-end" mb={1}>
                  {!isFromDb && changelog.length > 0 && (
                    <Button
                      size="xs"
                      variant="outline"
                      isLoading={busy}
                      onClick={handleImport}
                    >
                      DBに取り込んで編集可能にする
                    </Button>
                  )}
                  <Button
                    size="xs"
                    leftIcon={<AddIcon />}
                    colorScheme="blue"
                    variant="outline"
                    isDisabled={!isFromDb && changelog.length > 0}
                    title={
                      !isFromDb && changelog.length > 0
                        ? "先にDBへ取り込んでください"
                        : undefined
                    }
                    onClick={() => openEditor(null)}
                  >
                    追加
                  </Button>
                </Flex>
              )}
              <List spacing={0} styleType="none" pl={0}>
                {items.map((item, index) => {
                  return (
                    <React.Fragment key={item.id ?? index}>
                      <Box h="1.5px" width="100%" bg="gray.500" m={0} p={0} />
                      <ListItem m={0} pl={1} pt={0.5}>
                        <Flex direction="column">
                          <Box flex="1">
                            <Box
                              as="span"
                              fontSize="14px"
                              fontWeight="900"
                              mr={2}
                              mt={0}
                              color={
                                colorMode === "light"
                                  ? "custom.theme.light.900"
                                  : "white"
                              }
                              px="2px"
                              height="10px"
                            >
                              {item.version}
                            </Box>
                            <Box as="span" fontWeight="bold">
                              {item.date}
                            </Box>
                            {isAdmin && isFromDb && item.id && (
                              <Box as="span" float="right">
                                <Tooltip label="編集" hasArrow>
                                  <IconButton
                                    aria-label="編集"
                                    icon={<EditIcon />}
                                    size="xs"
                                    variant="ghost"
                                    onClick={() =>
                                      openEditor(item as ChangelogEntry)
                                    }
                                  />
                                </Tooltip>
                                <Tooltip label="削除" hasArrow>
                                  <IconButton
                                    aria-label="削除"
                                    icon={<DeleteIcon />}
                                    size="xs"
                                    variant="ghost"
                                    colorScheme="red"
                                    onClick={() => handleDelete(item)}
                                  />
                                </Tooltip>
                              </Box>
                            )}
                            {item.inCharge && item.inCharge.length > 0 && (
                              <>
                                {item.inCharge.map((name, i) => {
                                  const { bg, color, borderColor } =
                                    getColor(name);
                                  return (
                                    <Badge
                                      key={i}
                                      bg={bg}
                                      color={color}
                                      border={
                                        borderColor ? "1px solid" : "none"
                                      }
                                      borderColor={borderColor}
                                      fontWeight={600}
                                      fontSize="0.6rem"
                                      ml={1}
                                    >
                                      {name}
                                    </Badge>
                                  );
                                })}
                              </>
                            )}
                            {item.reason && item.reason.length > 0 && (
                              <Box my={0.5} pl={0} ml={1}>
                                <List spacing={1} pl={0}>
                                  {item.reason.map((r, i) => (
                                    <ListItem key={i}>
                                      <ListIcon
                                        as={WarningTwoIcon}
                                        position="relative"
                                        color="red.500"
                                        mr={1}
                                        top="-2px"
                                      />
                                      {r}
                                    </ListItem>
                                  ))}
                                </List>
                              </Box>
                            )}
                            {item.change && item.change.length > 0 && (
                              <Box my={0.5} pl={0} ml={1}>
                                <List spacing={1} pl={0}>
                                  {item.change.map((c, i) => (
                                    <ListItem key={i}>
                                      <ListIcon
                                        as={CheckCircleIcon}
                                        position="relative"
                                        color="green.500"
                                        mr={1}
                                        top="-2px"
                                      />
                                      {c}
                                    </ListItem>
                                  ))}
                                </List>
                              </Box>
                            )}
                          </Box>
                          {item.downloadPath && (
                            <Flex justifyContent="flex-end" mt={2}>
                              <Box
                                width="auto"
                                height="20px"
                                border=".5px solid"
                                borderColor="transparent"
                                overflow="hidden"
                                bg="custom.excel"
                                px={2}
                              >
                                <DownloadButton
                                  currentUserName={currentUserName}
                                  url={item.downloadPath}
                                  bg="custom.excel"
                                  color="white"
                                />
                              </Box>
                            </Flex>
                          )}
                        </Flex>
                      </ListItem>
                      {item.htmlText && (
                        <>
                          <Popover placement="bottom">
                            <PopoverTrigger>
                              <LinkBox
                                as="article"
                                maxW="auto"
                                p="2"
                                mb={2}
                                borderWidth="1px"
                                rounded="md"
                                borderColor="gray.500"
                                _hover={{ boxShadow: "dark-lg" }}
                              >
                                <PopoverBody
                                  height="auto"
                                  style={{ border: "none" }}
                                  p={1}
                                  maxW="100%"
                                >
                                  <Box
                                    display="flex"
                                    justifyContent="space-between"
                                    alignItems="center"
                                  >
                                    <Box
                                      position="relative"
                                      width={{
                                        base: "45%",
                                        sm: "45%",
                                        md: "45%",
                                        lg: "50%",
                                        xl: "50%",
                                      }} // 画面サイズに応じて変更
                                      height={{
                                        base: "100px",
                                        sm: "170px",
                                        md: "200px",
                                        lg: "190px",
                                        xl: "240px",
                                      }}
                                      border="none"
                                    >
                                      <iframe
                                        height="100%"
                                        src={
                                          item.html +
                                          item.version +
                                          `_/index.html`
                                        }
                                        style={{
                                          width: "100%",
                                          height: "100%",
                                          border: "none",
                                        }} // iframeのサイズを100%に設定
                                        title="Embedded Content"
                                      />
                                      <Box
                                        position="absolute"
                                        top="0"
                                        left="0"
                                        width="100%"
                                        height="100%"
                                        onClick={() =>
                                          handleBoxClick(
                                            item.html +
                                              item.version +
                                              `_/index.html`
                                          )
                                        }
                                        style={{
                                          cursor: "pointer",
                                          backgroundColor: "transparent",
                                        }}
                                      />
                                    </Box>
                                    <Box
                                      mx={1}
                                      fontSize="xl"
                                      color="gray.500"
                                      bg="transparent"
                                    >
                                      →
                                    </Box>
                                    <Box
                                      position="relative"
                                      width={{
                                        base: "45%",
                                        sm: "45%",
                                        md: "45%",
                                        lg: "50%",
                                        xl: "50%",
                                      }} // 画面サイズに応じて変更
                                      height={{
                                        base: "100px",
                                        sm: "170px",
                                        md: "200px",
                                        lg: "190px",
                                        xl: "240px",
                                      }}
                                      border="none"
                                    >
                                      <iframe
                                        height="100%"
                                        src={
                                          item.html +
                                          item.version +
                                          `/index.html`
                                        }
                                        style={{
                                          width: "100%",
                                          height: "100%",
                                          border: "none",
                                        }}
                                        title="Embedded Content"
                                      />
                                      <Box
                                        position="absolute"
                                        top="0"
                                        left="0"
                                        width="100%"
                                        height="100%"
                                        onClick={() =>
                                          handleBoxClick(
                                            item.html +
                                              item.version +
                                              `/index.html`
                                          )
                                        }
                                        style={{
                                          cursor: "pointer",
                                          backgroundColor: "transparent",
                                        }}
                                      />
                                    </Box>
                                  </Box>
                                  <Box h="1px" width="100%" bg="gray.500" />
                                  <Text fontSize="sm" fontWeight={400}>
                                    {item.htmlText}
                                  </Text>
                                </PopoverBody>
                              </LinkBox>
                            </PopoverTrigger>
                          </Popover>
                          <Modal
                            isOpen={isModalOpen}
                            onClose={handleCloseModal}
                          >
                            <ModalOverlay bg="rgba(0, 0, 0, 0.1)" />
                            <ModalContent
                              maxW="90vw"
                              maxH="90vh"
                              bg="transparent"
                              boxShadow="none"
                            >
                              <ModalCloseButton
                                _focus={{ boxShadow: "none" }}
                              />
                              <ModalBody mx={0} bg="transparent">
                                <Box
                                  width="99%"
                                  height={{
                                    base: "30vh",
                                    sm: "40vh",
                                    md: "50vh",
                                    lg: "70vh",
                                  }}
                                  border="none"
                                  maxW="90vw"
                                  bg="transparent"
                                >
                                  <iframe
                                    src={modalSrc}
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      border: "none",
                                      backgroundColor: "transparent",
                                    }}
                                    title="Embedded Content"
                                  />
                                </Box>
                              </ModalBody>
                            </ModalContent>
                          </Modal>
                        </>
                      )}
                    </React.Fragment>
                  );
                })}
              </List>
              {isAdmin && folder && (
                <ChangelogEditor
                  folder={folder}
                  isOpen={editorOpen}
                  onClose={() => setEditorOpen(false)}
                  entry={editing}
                  onSaved={reload}
                />
              )}
            </AccordionPanel>
          </>
        )}
      </AccordionItem>
    </Accordion>
  );
};
