"use client";

import React, { useState } from "react";
import Content from "@/components/content";

import {
  Image,
  Text,
  Box,
  SimpleGrid,
  Badge,
  useDisclosure,
  HStack,
  useColorMode,
  Card,
  CardHeader,
  CardBody,
  Stack,
  Heading,
  Divider,
  Flex,
  Link,
  Icon,
  useColorModeValue,
  Tooltip,
} from "@chakra-ui/react";
import { ExternalLinkIcon } from "@chakra-ui/icons";
import { SiPython, SiDotnet } from "react-icons/si";

import { FocusableElement } from "@chakra-ui/utils"; // FocusableElement をインポート
import NextImage from "next/image";
import { FileSystemNode } from "@/components/fileSystemNode"; // FileSystemNode コンポーネントをインポート
import DownloadButton from "./parts/DownloadButton";
import styles from "@/styles/home.module.scss";
import { useUserContext } from "@/contexts/useUserContext";
import { AnimationImage } from "@/components/ui/CustomImage";
import CustomLinkBox from "./parts/customLinkBox";
import CustomPopver from "@/components/ui/popver";
import Sidebar from "@/components/sidebar";
import { Global } from "@emotion/react";

import { useLanguage } from "@/contexts/LanguageContext";
import getMessage from "@/utils/getMessage";
import ResponsiveModal from "@/components/responsiveModal";

import LatestUpdateDate from "./parts/LatestUpdateDate";
import { ChangelogAccordion } from "./parts/ChangelogAccordion";
import {
  TechStackAccordion,
  TechIcons,
  TechColors,
} from "./parts/TechStackAccordion";
import UploadSjp from "@/components/howto/UploadSjp";
import BadgeList from "@/components/ui/BadgeList";
import customcardHeader from "./parts/CustomCardHeader";
import CustomCardHeader from "./parts/CustomCardHeader";
import DownloadIconAnimation from "./parts/DownloadIconAnimation";
import CustomModalTab from "./parts/CustomModalTab";
import CustomModal from "app/skillBlogs/components/customModal";
import { ToggleSection } from "./parts/ToggleSection";

import Modal40 from "./tabs/40/Modal40";

import Modal56 from "./tabs/56/Modal56";
import Modal70 from "./tabs/70/Modal70";

import ModalYps from "./tabs/yps/yps";
import YouTubeModal from "./parts/YouTubeModal";
import UsageLogSummaryView from "./parts/UsageLogSummaryView";
import ErrorLogsView from "./parts/ErrorLogsView";

export default function Ui({ filterId }: { filterId?: string }) {
  const { colorMode } = useColorMode();
  const bg = useColorModeValue(
    "custom.theme.light.500",
    "custom.theme.dark.500"
  );
  const { currentUserId, currentUserName } = useUserContext();

  const [isHovered, setIsHovered] = useState(false);
  const [showAllMap, setShowAllMap] = useState<Record<number, boolean>>({});
  const toggleShowAll = (groupIndex: number) => {
    setShowAllMap((prev) => ({
      ...prev,
      [groupIndex]: !prev[groupIndex],
    }));
  };

  const { language, setLanguage } = useLanguage();
  const [hoverdId, setHoveredId] = useState<string | null>(null);

  return (
    <>
      <Global
        styles={{
          "@media print": {
            ".page-number::after": {
              content: "counter(page)",
              position: "fixed",
              top: "10px",
              right: "10px",
              fontSize: "12px",
            },
            ".print-only": {
              display: "block !important",
            },
            body: {
              counterReset: "page",
            },
            "@page": {
              "@top-right": {
                content: "counter(page)",
              },
            },
          },
          ".print-only": {
            display: "none",
          },
        }}
      />
      <Text ml={4} className="print-only">
        ※別紙3
      </Text>
      <Sidebar isDrawer={false} />
      <Content>
        <Box
          className={styles.me}
          sx={{
            paddingTop: "30px",
            fontWeight: "400",
          }}
          fontFamily={getMessage({
            ja: "Noto Sans JP",
            us: "Noto Sans,Noto Sans JP",
            cn: "Noto Sans SC,Noto Sans JP",
            language,
          })}
        >
          <Box textAlign="center" mb={6}>
            <HStack
              spacing={2}
              alignItems="center"
              justifyContent="center"
              mb={3}
            >
              <DownloadIconAnimation />
              <AnimationImage
                src="/images/illust/hippo/hippo_007_pixcel.gif"
                width="50px"
                position="relative"
                left="-40px"
              />
            </HStack>
            <Box fontSize="md">
              {getMessage({
                ja: "ダウンロードは適宜追加していきます",
                us: "Downloads and descriptions will be added as appropriate.",
                cn: "将酌情添加下载和说明",
                language,
              })}
              <br />
              {getMessage({
                ja: "右側にある",
                us: "Click on the ",
                cn: "点击右侧的",
                language,
              })}
              <Badge backgroundColor="#555" color="white" mt={-0.5} mr={0.5}>
                {getMessage({
                  ja: "バッジ",
                  us: "badge",
                  cn: "奖章",
                  language,
                })}
              </Badge>
              {getMessage({
                ja: "をクリックすると説明ページが表示されます",
                us: "on the right to go to the description page",
                cn: "进入说明页面",
                language,
              })}
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width="auto"
                mt={2}
              >
                <Text fontSize="13px">
                  ※ExcelとAccessは32bitのみ対応。64bitに対応するには修正が必要
                </Text>
              </Box>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width="auto"
                mt={2}
              >
                <Text fontSize="13px">
                  ※Office365は月額制なので対応が困難(時間が掛かる)
                </Text>
              </Box>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                width="auto"
                mt={2}
              >
                <Text fontSize="13px">
                  {getMessage({
                    ja: "※コンパイル型言語はGitHubにソースをアップロードしています",
                    us: "※Compiled languages have their source code uploaded to GitHub.",
                    cn: "※编译型语言的源代码已上传至GitHub",
                    language,
                  })}
                </Text>
              </Box>
            </Box>
          </Box>
          <SimpleGrid
            columns={{ base: 1, md: 1, lg: 1, xl: 1 }}
            spacing={0}
            mx={{ base: 2, md: 20, lg: 30, xl: 30 }}
          >
            {(!filterId || filterId === "sjp") && (
              <>
                <Card
                  backgroundColor="transparent"
                  border="1px solid"
                  borderColor="gray.500"
                >
                  <CustomCardHeader
                    text={getMessage({
                      ja: "生産準備+",
                      language,
                    })}
                    link={<UploadSjp />}
                  />
                  <Divider borderColor="gray.500" />
                  <CardBody p={0}>
                    <Box
                      key="01"
                      position="relative"
                      px={2}
                      pl={7}
                      py={1}
                      _hover={{
                        boxShadow: "dark-lg",
                      }}
                      onMouseEnter={() => setHoveredId("01")}
                    >
                      <Tooltip
                        placement="left"
                        label="最新バージョンのダウンロード"
                        shouldWrapChildren
                        display="inline"
                      >
                        <DownloadButton
                          path="/download/sjp/sjp/"
                          isHovered={hoverdId === "01"}
                          backGroundColor="custom.excel"
                          userName={currentUserName}
                        />
                      </Tooltip>
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Flex
                          direction="column"
                          alignItems="flex-start"
                          flex={1}
                        >
                          <Heading size="sm" mb="3px" mt="-20px">
                            {getMessage({
                              ja: "Sjp",
                              us: "Sjp",
                              cn: "Sjp",
                              language,
                            })}
                          </Heading>
                          <BadgeList
                            labels={["EXCEL2010", "EXCEL2013", "EXCEL365"]}
                            useGetColor={[true, true, false]}
                          />
                          <BadgeList
                            labels={["32bit", "64bit"]}
                            useGetColor={[true, false]}
                          />
                          <Text pt="3px" fontSize="sm" textAlign="left">
                            {getMessage({
                              ja: "最初はこれから始めるのがおすすめです",
                              us: "I recommend starting with this one.",
                              cn: "建议从这里开始。",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "ハメ図を作成したりサブ形態を入力する本体",
                              us: "Main body to create frame diagrams and enter sub-forms",
                              cn: "用于创建框架图和输入子表格的主单元",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "PVSW.csvとRLTF.txtが必須",
                              us: "PVSW.csv and RLTF.txt are required",
                              cn: "需要 PVSW.csv 和 RLTF.txt 文件",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "配策誘導とか検査履歴ポイント点滅はこのシステムが作成",
                              us: "This system generates the distribution strategy guidance and inspection history point flashes.",
                              cn: "策略引导和检查记录点闪烁功能由本系统生成",
                              language,
                            })}
                            <br />
                            <Badge
                              backgroundColor="#555"
                              color="white"
                              mt={-0.5}
                              mr={0.5}
                            >
                              {"41." +
                                getMessage({
                                  ja: "先ハメ誘導",
                                  language,
                                })}
                            </Badge>
                            {getMessage({
                              ja: "は生産準備+が自動立案したサブ形態のみ対応",
                              us: "is only supported for sub-forms automatically planned by Production Preparation+.",
                              cn: "仅支持由生产准备+ 自动起草的子表格。",
                              language,
                            })}
                          </Text>
                        </Flex>
                        <Stack
                          spacing={1}
                          direction="column"
                          alignItems="flex-start"
                          mt="-20px"
                        >
                          <Flex justifyContent="flex-end" width="100%">
                            <Box fontSize="xs" textAlign="right">
                              <LatestUpdateDate
                                folderPath="/download/sjp/sjp/"
                                removeStrings={[]}
                              />
                            </Box>
                          </Flex>
                          <CustomModalTab
                            path=""
                            text="10.竿レイアウト"
                            media=""
                          />
                          <Modal40 />

                          <YouTubeModal
                            text={
                              "41." +
                              getMessage({
                                ja: "先ハメ誘導",
                                us: "How to use the Pre-Fitting Guidance",
                                cn: "如何使用 先装引导",
                                language,
                              })
                            }
                            initialVideoId="41"
                            isModal={true}
                          />
                          <Modal56 />
                          <Modal70 />
                        </Stack>
                      </Flex>
                    </Box>
                    <Divider borderColor="gray.500" />
                    <ChangelogAccordion folder="sjp/sjp"
                      changelog={[
                        {
                          downloadPath: "/download/sjp/sjp/Sjp3.104.56_.zip",
                          version: "3.104.56",
                          date: "2026/09/20",
                          change: [
                            "クボタMDの分解に対応",
                            "サブ図の承認とか社外秘のハンコとか",
                            "先ハメ誘導SSCの何か",
                            "配策誘導Ver3.1の更新"
                          ],
                          inCharge: ["徳島", "秋山さん","補給の秋山さん","橋本さん"],
                        },
                        {
                          downloadPath: "/download/sjp/sjp/Sjp3.103.90_.zip",
                          version: "3.103.90",
                          date: "2026/09/09",
                          reason: [
                            "コネクタ座標登録の描画が遅い",
                            "シートをインポートする方式なので修正が手間"
                          ],
                          change: [
                            "Shift + EnterでWEBで確認モードの追加",
                            "シートイベントをWorkbookに変更",
                            "Verup.xlsmを更新する処理を追加"
                          ],
                          inCharge: ["徳島", "秋山さん"],
                        },
                        {
                          version: "3.103.90",
                          date: "2026/09/09",
                          reason: [
                            "MENUの表示が遅い!遅すぎる!!",
                            "ヘルプページアドレスにアクセスできない"
                          ],
                          change: [
                            "先ハメ誘導SSCの追加",
                            "MENUの表示を最適化",
                            "アドレスの修正",
                            "その他の細かい調整"
                          ],
                          inCharge: ["徳島", "秋山さん,橋本さん"],
                        },
                        {
                          version: "3.103.16",
                          date: "2026/08/28",
                          reason: [
                            "改訂履歴を全サブに付けるのが面倒"
                          ],
                          change: [
                            "改訂履歴を各サブ図の末尾に追加",
                          ],
                          inCharge: ["徳島", "秋山さん"],
                        },
                        {
                          version: "3.103.07",
                          date: "2026/08/25",
                          change: [
                            "先ハメ誘導SSCを更新",
                          ],
                          inCharge: ["徳島", "坂東さん"],
                        },
                        {
                          version: "3.103.04",
                          date: "2026/08/24",
                          reason: [
                            "WH_DataConvert.extでエラーになる"
                          ],
                          change: [
                            "生準+が08_MD2として分解するように修正(CAV一覧のみ)",
                          ],
                          inCharge: ["徳島", "秋山さん"],
                        },
                        {
                          version: "3.101.38",
                          date: "2026/07/05",
                          reason: [
                            "配策図(紙)の出力時にエラー",
                            "生準+のコネクタ登録から略図の座標を取得できない"
                          ],
                          change: [
                            "k_が0の時のエラー回避",
                            "実行速度の改善(10%UP)",
                            "治具の座標入力が無い場合の警告を追加",
                            
                          ],
                          inCharge: ["徳島", "秋山さん"],
                        },
                        {
                          version: "3.101.28",
                          date: "2025/11/12",
                          reason: [
                            "PVSWに必要なフィールドが含まれていない場合にエラー停止する",
                          ],
                          change: [
                            "とりあえずエラー停止しないように修正",
                            "本当は必要なフィールド名が無い事の警告を実装するべき",
                          ],
                          inCharge: ["徳島", "秋山さん"],
                        },
                        {
                          version: "3.101.27",
                          date: "2025/10/30",
                          reason: [
                            "有線と無線などのIPアドレスが複数ある場合に意図しない無線のIPを取得してしまう事があり実行できない",
                          ],
                          change: ["10系を優先するように修正"],
                          inCharge: ["徳島", "秋山さん"],
                        },
                        {
                          version: "3.101.26",
                          date: "2025/10/07",
                          reason: [
                            "生産準備+ファイル毎にサーバーアドレス変更が必要(現場対応)",
                            "部品リスト作成時に新しいメーカーに無い項目がDSWにある場合エラー停止",
                            "コネクタ座標登録で写真が無い場合に写真を選択するとエラー停止",
                          ],
                          change: [
                            "メインサーバーを変更:新見→徳島",
                            "各項目を必須じゃないように修正",
                            "エラー停止をメッセージ表示に修正",
                          ],
                          inCharge: ["徳島", "山田さん"],
                        },
                        {
                          version: "3.101.21",
                          date: "2025/06/07",
                          reason: [
                            "座標データに負の値がある場合にエラーが発生する",
                          ],
                          change: [
                            "コネクタ画像登録で負の数がある場合は警告/登録できないように変更",
                            "ハメ図作成時に負の値を正に置き換えて実行するように変更",
                            "書き直し:システムパーツの参照を動的に変更",
                          ],
                          inCharge: ["高知", "王さん"],
                        },
                        {
                          version: "3.101.18",
                          date: "2025/04/25",
                          reason: [
                            "82111_Aで検査履歴が作成できない?端末114がネック",
                          ],
                          change: [
                            "114でのstopを削除",
                            "まとめて作成する場合に進捗を必ず存在する端末を返すように修正",
                          ],
                          inCharge: ["高知", "王さん"],
                        },
                        {
                          version: "3.100.29",
                          date: "2024/10/18",
                          reason: [
                            "部品リスト作成時に新規部品がある場合Edgeエラー",
                          ],
                          change: ["EdgeまたはIEの選択式に変更"],
                          inCharge: ["高知", "王さん"],
                          html: "/html/Sjp/",
                          htmlText: " ",
                        },
                        {
                          version: "3.100.26",
                          date: "2024/10/07",
                          change: ["ハメ図作成の選択肢にコネクタ性別を追加"],
                          inCharge: ["高知", "王さん", "徳島", "山田さん"],
                          html: "/html/Sjp/",
                          htmlText: "コネクタ性別がMaleの場合は点線にする",
                        },
                        {
                          version: "3.100.00",
                          date: "2024/09/15",
                          change: ["タッチ操作に対応した配策誘導ナビの追加"],
                          inCharge: ["開発", "書き直し", "新機能"],
                          html: "/html/Sjp/",
                          htmlText: "ハメ図の数字は相手端末ナンバー",
                        },
                        {
                          version: "3.005.19",
                          date: "2024/08/25",
                          change: [
                            "配策誘導ナビ端末-のデザインとコードを最適化",
                          ],
                          inCharge: ["開発", "書き直し"],
                          html: "/html/Sjp/",
                          htmlText: "ハメ図の数字は相手端末ナンバー",
                        },
                        {
                          version: "3.005.18",
                          date: "2024/08/25",
                          change: [
                            "配策誘導ナビ端末のデザインとコードを最適化",
                          ],
                          inCharge: ["開発", "書き直し"],
                          html: "/html/Sjp/",
                          htmlText: " ",
                        },
                        {
                          version: "3.005.17",
                          date: "2024/08/24",
                          change: ["配策誘導ナビ構成のタブ情報を最適化"],
                          inCharge: ["開発", "書き直し"],
                          html: "/html/Sjp/",
                          htmlText: "電線コードと端末部品名を追加",
                        },
                        {
                          version: "3.005.16",
                          date: "2024/08/24",
                          reason: ["画面サイズが小さい場合にデザインが崩れる"],
                          change: ["レスポンシブデザインに対応"],
                          inCharge: ["開発", "書き直し", "不具合"],
                          html: "/html/Sjp/",
                          htmlText:
                            "構成No毎の.cssを廃止->ファイルサイズ284->264MB。ファイル数1269->1105",
                        },
                        {
                          version: "3.005.15",
                          date: "2024/08/24",
                          reason: ["モバイルでサイズのバランスが崩れる"],
                          change: ["レスポンシブデザインに対応"],
                          inCharge: ["開発", "書き直し", "不具合"],
                          html: "/html/Sjp/",
                          htmlText: "検査履歴システム※IE11以上が必要",
                        },
                        {
                          version: "3.005.06",
                          date: "2024/08/18",
                          change: ["ポイント点滅をグループ単位で作成に対応"],
                          inCharge: ["開発", "書き直し"],
                          html: "/html/Sjp/",
                          htmlText: "デザインの変更",
                        },
                        {
                          version: "3.004.94",
                          date: "2024/07/18",
                          reason: [
                            "ダブり圧着で先ハメの時に片方しか赤枠にならない",
                          ],
                          change: ["複数電線でも赤枠になるように修正"],
                          inCharge: ["高知", "王さん", "不具合"],
                          html: "/html/Sjp/",
                          htmlText:
                            "ダブり圧着の赤枠を複数電線でも赤枠になるように修正",
                        },
                        {
                          version: "3.004.86",
                          date: "2024/07/14",
                          reason: [
                            "検査履歴システムで先ハメ/後ハメが分かるようにしたい",
                          ],
                          change: [
                            "検査履歴用の画像で共用ポイントを点滅するように修正",
                          ],
                          inCharge: ["高知", "王さん"],
                          html: "/html/Sjp/",
                          htmlText:
                            "先ハメ/後ハメが分かるように更新。共用ポイントは点滅",
                        },
                        {
                          version: "3.004.82",
                          date: "2024/06/10",
                          change: ["空のフォントサイズを9に変更"],
                          inCharge: ["徳島", "秋山さん"],
                        },
                      ]}
                    />
                  </CardBody>
                </Card>
                <ToggleSection
                  id={3}
                  isShown={showAllMap[3]}
                  toggleShowAll={toggleShowAll}
                >
                  <Card
                    bg={bg}
                    border="1px solid"
                    borderColor="gray.500"
                    mb="20px"
                  >
                    <CustomCardHeader
                      text={getMessage({
                        ja: "回路マトリクス+",
                        language,
                      })}
                      textSize="sm"
                    />
                    <Divider borderColor="gray.500" />
                    <CardBody p={0}>
                      <Box
                        key="10"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setHoveredId("10")}
                      >
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                          display="inline"
                        >
                          <DownloadButton
                            path="/download/sjp/kairo/"
                            isHovered={hoverdId === "10"}
                            backGroundColor="custom.excel"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                            mt="-20px"
                          >
                            <BadgeList
                              labels={["EXCEL2010", "EXCEL2013", "EXCEL365"]}
                              useGetColor={[true, true, false]}
                            />
                            <BadgeList
                              labels={["32bit", "64bit"]}
                              useGetColor={[true, false]}
                            />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "製造指示書印刷システムのサブナンバーを変更するSub.txtを管理するシステム。",
                                us: "System for managing Sub.txt files that change sub-numbers in the manufacturing instruction printing system.",
                                cn: "用于管理Sub.txt文件的系统，该文件用于更改制造指示书打印系统的子编号。",
                                language,
                              })}
                              {getMessage({
                                ja: "生産準備+からもサブナンバーを変更できるけどこっちの方が都合が良い場合に使用。",
                                us: "You can also change the sub-number from Production Preparation+, but use this method when it's more convenient.",
                                cn: "虽然也可以从生产准备阶段开始更改子编号，但当此方式更方便时使用。",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "生産準備+から回路マトリクスを作成する方がスマートで無駄が無いが徳島では困難なので現状に合わせるために作成。",
                                us: "Creating a circuit matrix from production preparation is smarter and more efficient, but since it's difficult in Tokushima, we created it to fit the current situation.",
                                cn: "虽然创建电路矩阵更为智能且无浪费，但在德岛难以实现，因此为适应现状而创建。",
                                language,
                              })}
                              <br />
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-20px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="/download/sjp/kairo/"
                                  removeStrings={[]}
                                />
                              </Box>
                            </Flex>
                          </Stack>
                        </Flex>
                      </Box>
                      <Divider borderColor="gray.500" />
                      <ChangelogAccordion folder="sjp/kairo"
                        changelog={[
                          {
                            downloadPath: "/download/sjp/sjp/Sjp3.101.18_.zip",
                            version: "0.011",
                            date: "2025/11/13",
                            change: ["公開用に修正"],
                            inCharge: ["開発", "片岡"],
                          },
                          {
                            version: "0.010",
                            date: "2019/07/02",
                            reason: [
                              "生産準備+の端末毎のサブナンバーをここから取得したい",
                            ],
                            change: ["端末毎のサブナンバーの出力機能を追加"],
                            inCharge: ["徳島", "山田さん"],
                          },
                        ]}
                      />
                    </CardBody>
                  </Card>
                  <Card bg={bg} border="1px solid" borderColor="gray.500">
                    <CustomCardHeader
                      text={getMessage({
                        ja: "画像ビューワー",
                        language,
                      })}
                      textSize="sm"
                    />
                    <Divider borderColor="gray.500" />
                    <CardBody p={0}>
                      <Box
                        key="12"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        overflow="hidden"
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setHoveredId("12")}
                      >
                        <Box
                          position="absolute"
                          top={0}
                          left={0}
                          right={0}
                          bottom={0}
                          backgroundImage="url('/images/illust/hippo/hippo_019.png')"
                          backgroundSize="152px"
                          backgroundPosition="88% -3%"
                          backgroundRepeat="no-repeat"
                          opacity={0.1}
                          sx={{
                            filter: "grayscale(100%)",
                          }}
                          zIndex={0}
                          pointerEvents="none"
                        />
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                          display="inline"
                        >
                          <DownloadButton
                            path="/download/sjp/pdf/"
                            isHovered={hoverdId === "12"}
                            backGroundColor="custom.windows"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                          position="relative"
                          zIndex={1}
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                            mt="-24px"
                          >
                            <Flex alignItems="center" gap={2} mb="3px">
                              <Heading size="sm">PDFXyViewer.exe</Heading>
                            </Flex>
                            <BadgeList
                              labels={["WINDOWS10", "WINDOWS11"]}
                              useGetColor={[true, true]}
                            />
                            <BadgeList
                              labels={["32bit", "64bit"]}
                              useGetColor={[false, true]}
                            />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "配策図の治具データを効率良く作成する為だけの専用ソフト",
                                us: "",
                                cn: "",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "インストール不要で動作します(たぶん)",
                                us: "",
                                cn: "",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "クリックで座標を取得してくれたりする機能を想像で作ってみました。",
                                us: "",
                                cn: "",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "実際に使ってみて改善案があれば連絡ください",
                                us: "",
                                cn: "",
                                language,
                              })}
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-20px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="/download/sjp/pdf/"
                                  removeStrings={[]}
                                />
                              </Box>
                            </Flex>
                          </Stack>
                        </Flex>
                      </Box>
                      <Divider borderColor="gray.500" />
                      <TechStackAccordion
                        techStack={[
                          {
                            category: "言語",
                            name: "Python",
                            version: "3.131",
                            description:
                              "32bit版は32bitのOSでビルドする必要があります。Macも同じです。",
                            githubUrl:
                              "https://github.com/teppy0422/PDFXYViewer",
                            icon: TechIcons.Python,
                            iconColor: TechColors.Python,
                            libraries: [
                              "PyMuPDF,1.23.0",
                              "Pillow,10.0.0",
                              "pyperclip,1.8.2",
                              "tkinterdnd2,0.3.0",
                            ],
                          },
                        ]}
                      />
                      <Divider borderColor="gray.500" />
                      <ChangelogAccordion folder="sjp/pdf"
                        changelog={[
                          {
                            version: "1.0.0",
                            date: "2025/11/13",
                            reason: [
                              "配策図を作成する時に.pdfの座標が出る軽いソフトがあったらいいな",
                              "GIMPは重くて操作が複雑",
                            ],
                            change: ["新規開発"],
                            inCharge: ["徳島", "山田さん"],
                          },
                        ]}
                      />
                    </CardBody>
                  </Card>
                  <Box position="relative" h="20px" w="100%" m="0" />
                  <Card bg={bg} border="1px solid" borderColor="gray.500">
                    <CustomCardHeader
                      text={getMessage({
                        ja: "コネクタ撮影",
                        language,
                      })}
                      textSize="sm"
                    />
                    <Divider borderColor="gray.500" />
                    <CardBody p={0}>
                      <Box
                        key="13"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setHoveredId("13")}
                      >
                        <Box
                          position="absolute"
                          top={0}
                          left={0}
                          right={0}
                          bottom={0}
                          backgroundImage="url('/images/illust/obj/obj_004.png')"
                          backgroundSize="220px"
                          backgroundPosition="5% 20%"
                          backgroundRepeat="no-repeat"
                          opacity={0.1}
                          sx={{
                            filter: "grayscale(100%)",
                          }}
                          zIndex={0}
                          pointerEvents="none"
                        />
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                          display="inline"
                        >
                          <DownloadButton
                            path="/download/sjp/camera/"
                            isHovered={hoverdId === "13"}
                            backGroundColor="custom.windows"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                            mt="-24px"
                          >
                            <Flex alignItems="center" gap={2} mb="3px">
                              <Heading size="sm">CAMERA+</Heading>
                            </Flex>
                            <BadgeList
                              labels={["WINDOWS7以上"]}
                              useGetColor={[true]}
                            />
                            <BadgeList
                              labels={["32bit", "64bit"]}
                              useGetColor={[true, true]}
                            />
                            <BadgeList
                              labels={["高知", "徳島"]}
                              useGetColor={[true, true]}
                            />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "コネクタを撮影するだけの専用アプリケーション。",
                                us: "Application to shoot connectors.",
                                cn: "应用于拍摄连接器。",
                                language,
                              })}
                              {getMessage({
                                ja: "SONYのカメラのみ対応。",
                                us: "Only SONY cameras are supported.",
                                cn: "仅与 SONY 相机兼容。",
                                language,
                              })}
                              {getMessage({
                                ja: "カメラをWifiの親機としてワイヤレス通信でカメラを制御。",
                                us: "Control the camera wirelessly by using it as a Wi-Fi access point.",
                                cn: "将相机作为Wi-Fi路由器，通过无线通信控制相机。",
                                language,
                              })}
                              {getMessage({
                                ja: "生産準備+で自動インストールされるので通常はダウンロードは必要ありません",
                                us: "Automatically installed when running a photo shoot in Production Preparation+, so not required for use.",
                                cn: "无需使用，因为在 生产准备+ 中运行照片拍摄时会自动安装。",
                                language,
                              })}
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-20px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="/download/sjp/camera/"
                                  removeStrings={[]}
                                />
                              </Box>
                            </Flex>
                            <CustomModalTab
                              path=""
                              text={getMessage({
                                ja: "撮影方法",
                                us: "Shooting Method",
                                cn: "拍摄方法",
                                language,
                              })}
                              media=""
                            />
                          </Stack>
                        </Flex>
                      </Box>
                      <Divider borderColor="gray.500" />
                      <TechStackAccordion
                        techStack={[
                          {
                            category: "言語",
                            name: "VB.NET",
                            version: "Framework 4.8",
                            description:
                              "Sony camera SDKでAPIを確認してVB.NETで送るだけの専用アプリケーション",
                            githubUrl: "https://github.com/teppy0422/camera",
                            libraries: [
                              "Newtonsoft.Json,6.0.0.0",
                              "System,4.8.x",
                              "System.Data,4.8.x",
                            ],
                            icon: TechIcons.VBNet,
                            iconColor: TechColors.VBNet,
                          },
                        ]}
                      />
                      <Divider borderColor="gray.500" />
                      <ChangelogAccordion folder="sjp/camera"
                        changelog={[
                          {
                            version: "1.0.0.4",
                            date: "2020/12/09",
                            reason: [
                              "撮影環境が異なる場合、コネクタ写真の色が異なる",
                              "コネクタ写真の登録が面倒",
                            ],
                            change: [
                              "撮影するとコネクタ品番を付けて写真を生産準備+に渡す",
                            ],
                            inCharge: ["徳島", "補給品"],
                          },
                        ]}
                      />
                    </CardBody>
                  </Card>
                  <Box position="relative" h="20px" w="100%" m="0" />

                  <Card
                    bg={bg}
                    border="1px solid"
                    borderColor="gray.500"
                    mx="0px"
                  >
                    <CustomCardHeader
                      text={getMessage({
                        ja: "誘導ナビ.net",
                        language,
                      })}
                      textSize="sm"
                    />
                    <Divider borderColor="gray.500" />
                    <CardBody p={0}>
                      <Box
                        key="14"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setHoveredId("14")}
                      >
                        <Box
                          position="absolute"
                          top={0}
                          left={0}
                          right={0}
                          bottom={0}
                          backgroundImage="url('/images/illust/hippo/hippo_001_cir.png')"
                          backgroundSize="180px"
                          backgroundPosition="105% 10%"
                          backgroundRepeat="no-repeat"
                          opacity={0.08}
                          sx={{
                            filter: "grayscale(100%)",
                          }}
                          zIndex={0}
                          pointerEvents="none"
                        />
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                          display="inline"
                        >
                          <DownloadButton
                            path="/download/sjp/yudo/yudo/"
                            isHovered={hoverdId === "14"}
                            backGroundColor="custom.windows"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                            mt="-24px"
                          >
                            <Flex alignItems="center" gap={2} mb="3px">
                              <Heading size="sm">yudo.net</Heading>
                            </Flex>
                            <BadgeList
                              labels={["WINDOWS7以上"]}
                              useGetColor={[true]}
                            />
                            <BadgeList
                              labels={["32bit", "64bit"]}
                              useGetColor={[true, true]}
                            />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "",
                                us: "Application for displaying ",
                                cn: "申请显示 ",
                                language,
                              })}
                              <Badge
                                backgroundColor="#555"
                                color="white"
                                mt={-0.5}
                                mr={0.5}
                              >
                                {"56." +
                                  getMessage({
                                    ja: "配策誘導ナビ",
                                    language,
                                  })}
                              </Badge>
                              {getMessage({
                                ja: " の表示とディスプレイ移動の為のアプリケーション。",
                                us: " and moving the display.",
                                cn: " 和移动显示屏",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "ディスプレイ移動が必要無い場合は不要です。",
                                us: "Created because the browser requires permission to access the COM port on a page-by-page basis.",
                                cn: "创建的原因是浏览器需要逐页访问 COM 端口的权限",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: ".NetFrameWork4.8はインストーラーに含まれますが初回はオンラインでの実行。もしくは.NET FrameWork 4.8のオフラインインストールが必要。",
                                us: ".NetFrameWork4.8 is included in the installer.",
                                cn: "安装程序中包含 .NetFrameWork4.8",
                                language,
                              })}
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-20px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="/download/sjp/yudo/yudo/"
                                  removeStrings={[]}
                                />
                              </Box>
                            </Flex>
                          </Stack>
                        </Flex>
                      </Box>
                      <Divider borderColor="gray.500" />
                      <TechStackAccordion
                        techStack={[
                          {
                            category: "言語",
                            name: "VB.NET",
                            version: "Framework 4.8",
                            description:
                              "ブラウザはIE11ベースでHTML5/CSS3は動作しない。生産準備+の配策誘導のVer3に対応するにはWebView2への更新が必要。",
                            githubUrl: "https://github.com/teppy0422/yudo",
                            libraries: ["標準ライブラリのみ"],
                            icon: TechIcons.VBNet,
                            iconColor: TechColors.VBNet,
                          },
                        ]}
                      />
                      <Divider borderColor="gray.500" />
                      <Box
                        key="11"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setHoveredId("11")}
                      >
                        <Box
                          position="absolute"
                          top={0}
                          left={0}
                          right={0}
                          bottom={0}
                          backgroundImage="url('/images/illust/obj/arduino.webp')"
                          backgroundSize="300px"
                          backgroundPosition="30% 40%"
                          backgroundRepeat="no-repeat"
                          opacity={0.08}
                          sx={{
                            filter: "grayscale(100%)",
                          }}
                          zIndex={0}
                          pointerEvents="none"
                        />
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                          display="inline"
                        >
                          <DownloadButton
                            path="/download/sjp/yudo/sketch"
                            isHovered={hoverdId === "11"}
                            backGroundColor="custom.arduino"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                            mt="-24px"
                          >
                            <Heading size="sm" mb="3px" maxW="100%">
                              i_000L6470_SPI_stepMoter_sketch
                            </Heading>
                            <BadgeList labels={["Arduino"]} />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "yudo.netから信号を受けて配策誘導のディスプレイを移動させるArduinoのスケッチ。",
                                us: "Sketch of an Arduino that receives a signal from yudo.net and moves the display of the routing guidance.",
                                cn: "接收来自 yudo.net 的信号并移动分发指南显示屏的 Arduino 的草图。",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "ArduinoのATmega328P系にArduino IDEをつかってこのプログラムを書き込む事で動作可能。",
                                us: "Can be operated by writing a program to Arduino's ATmega328P series.",
                                cn: "可通过向 Arduino ATmega328P 系列编写程序来操作。",
                                language,
                              })}
                              {getMessage({
                                ja: "配線図などが必要な場合は連絡ください。",
                                us: "Please contact us if you require wiring diagrams or similar documents.",
                                cn: "如需配线图等资料，请随时联系我们。",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "書き込みにはArduinoのインストールが必要。",
                                us: "Installing Arduino is required for writing.",
                                cn: "写入操作需要安装Arduino。",
                                language,
                              })}
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-20px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="/download/sjp/yudo/sketch/"
                                  removeStrings={["SPI_stepMoter_sketch_"]}
                                />
                              </Box>
                            </Flex>
                            <YouTubeModal
                              text={getMessage({
                                ja: "ディスプレイ移動",
                                us: "Display Movement",
                                cn: "显示屏移动",
                                language,
                              })}
                              initialVideoId="56.net"
                              isModal={true}
                            />
                          </Stack>
                        </Flex>
                      </Box>
                    </CardBody>
                  </Card>
                  <Box position="relative" h="20px" w="100%" m="0" />
                  <Card
                    bg={bg}
                    border="1px solid"
                    borderColor="gray.500"
                    mx="0px"
                  >
                    <CardBody p={0}>
                      <Box
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setIsHovered(true)}
                      >
                        <Box
                          position="absolute"
                          top={0}
                          left={0}
                          bottom={0}
                          width="1.4rem"
                          backgroundColor="transparent"
                          borderRight="2px dotted"
                          borderColor="gray.500"
                        />
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                          >
                            <Heading size="sm" mb="3px">
                              {getMessage({
                                ja: "検査履歴システム",
                                language,
                              })}
                            </Heading>
                            <BadgeList labels={["VB.net"]} />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "検査実績の記憶とラベル印刷が可能",
                                us: "Capable of storing inspection results and printing labels.",
                                cn: "能够存储检测结果并打印标签",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "瀬戸内部品の開発なのでここではダウンロードできません",
                                us: "Not available for download here as it is a development of the Setouchi component.",
                                cn: "在此无法下载，因为它是 Setouchi 组件的开发版本。",
                                language,
                              })}
                              <br />
                              <Badge
                                backgroundColor="#444"
                                color="white"
                                mt={-0.5}
                                mr={0.5}
                              >
                                {"70." +
                                  getMessage({
                                    ja: "ポイント点滅",
                                    language,
                                  })}
                              </Badge>
                              {getMessage({
                                ja: "を利用すると更に作業効率の向上を図れます",
                                us: "can be used to further improve work efficiency.",
                                cn: "可以用来进一步提高工作效率。",
                                language,
                              })}
                              <br />
                              {"⚠️" +
                                getMessage({
                                  ja: "ブラウザのバージョンはPCに依存しているので注意",
                                  us: "Note that browser version is PC-dependent.",
                                  cn: "请注意，浏览器版本取决于电脑。",
                                  language,
                                })}
                              {getMessage({
                                ja: "※最新Verは不明です",
                                us: "*Latest version is unknown.",
                                cn: "*最新版本未知。",
                                language,
                              })}
                              <br />
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex justifyContent="flex-end" width="100%">
                              <Text fontSize="xs" textAlign="right" right={0}>
                                #2019/12/05
                                <br />
                                2.0.5.4
                              </Text>
                            </Flex>
                          </Stack>
                        </Flex>
                      </Box>
                    </CardBody>
                  </Card>
                </ToggleSection>
              </>
            )}
            {(!filterId || filterId === "bip") && (
              <>
                <Card
                  bg={bg}
                  border="1px solid"
                  borderColor="gray.500"
                  my="20px"
                >
                  <CustomCardHeader
                    text={getMessage({
                      ja: "部材一覧+",
                      language,
                    })}
                    textSize="md"
                  />
                  <Divider borderColor="gray.500" />
                  <CardBody p={0}>
                    <Box
                      key="03"
                      position="relative"
                      px={2}
                      pl={7}
                      py={1}
                      minH={140}
                      onMouseEnter={() => setHoveredId("03")}
                    >
                      <Tooltip
                        placement="left"
                        label="最新バージョンのダウンロード"
                        shouldWrapChildren
                      >
                        <DownloadButton
                          path="/download/bip/bip/"
                          isHovered={hoverdId === "03"}
                          backGroundColor="custom.excel"
                          userName={currentUserName}
                        />
                      </Tooltip>
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Flex
                          direction="column"
                          alignItems="flex-start"
                          flex={1}
                        >
                          <Heading size="sm" mb="3px" mt="-20px">
                            Bip+
                          </Heading>
                          <BadgeList
                            labels={["EXCEL2010", "EXCEL2013", "EXCEL365"]}
                            useGetColor={[true, true, false]}
                          />
                          <BadgeList
                            labels={["32bit", "64bit"]}
                            useGetColor={[true, false]}
                          />
                          <Text pt="3px" fontSize="sm">
                            {getMessage({
                              ja: "全製品品番の使用部品リストの一覧表を作成",
                              us: "Create a list of parts used for all product part numbers",
                              cn: "编制所有产品部件号所用部件清单",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "EXTESを自動制御して手入力の手間とミスを無くせます",
                              us: "Automatically control EXTES to eliminate manual input and errors.",
                              cn: "自动控制 EXTES，消除手动输入和错误。",
                              language,
                            })}
                          </Text>
                        </Flex>
                        <Stack
                          spacing={1}
                          direction="column"
                          alignItems="flex-start"
                        >
                          <Flex
                            justifyContent="flex-end"
                            width="100%"
                            mt="-20px"
                          >
                            <Box fontSize="xs" textAlign="right">
                              <LatestUpdateDate
                                folderPath="/download/bip/bip/"
                                removeStrings={[]}
                              />
                            </Box>
                          </Flex>
                        </Stack>
                      </Flex>
                    </Box>
                    <Divider borderColor="gray.500" />
                    <ChangelogAccordion folder="bip/bip"
                      changelog={[
                        {
                          version: "2.200.16",
                          date: "2026/07/09",
                          reason: ["サーバーが移動したからエラー","エクセルが新しいバージョンになった","DSWのUrlが変わった"],
                          change: ["サーバーを新見から徳島に修正","エクセルのバージョンに関係なく動作するように修正","あたらしいDSWのUrlに変更"],
                          inCharge: ["徳島"],
                        },
                        {
                          version: "2.200.15",
                          date: "2025/01/23",
                          reason: ["製品品番の点数が146を超える場合にエラー"],
                          change: ["146点を超える場合は実行前に警告を追加"],
                          inCharge: ["徳島"],
                        },
                      ]}
                    />
                  </CardBody>
                </Card>
              </>
            )}
            {(!filterId || filterId === "yps") && (
              <>
                <Card
                  bg={bg}
                  border="1px solid"
                  borderColor="gray.500"
                  mt="20px"
                >
                  <CustomCardHeader
                    text={getMessage({
                      ja: "誘導ポイント設定一覧表",
                      language,
                    })}
                    link={
                      <Link
                        href="/skillBlogs/pages/0010"
                        isExternal
                        fontWeight="bold"
                        fontSize="xs"
                      >
                        <Icon as={ExternalLinkIcon} mr={0.5} />
                        {getMessage({
                          ja: "使い方のページ",
                          us: "Upload Procedure",
                          cn: "上传程序",
                          language,
                        })}
                      </Link>
                    }
                  />
                  <Divider borderColor="gray.500" />
                  <CardBody p={0}>
                    <Box
                      key="07"
                      position="relative"
                      px={2}
                      pl={7}
                      py={1}
                      minH={"9em"}
                      onMouseEnter={() => setHoveredId("07")}
                    >
                      <Box
                        position="absolute"
                        top={0}
                        left={0}
                        right={0}
                        bottom={0}
                        backgroundImage="url('/images/illust/obj/suzume.webp')"
                        backgroundSize="190px"
                        backgroundPosition="100% 30%"
                        backgroundRepeat="no-repeat"
                        opacity={0.1}
                        sx={{
                          filter: "grayscale(100%)",
                        }}
                        zIndex={0}
                        pointerEvents="none"
                      />
                      <Tooltip
                        placement="left"
                        label="最新バージョンのダウンロード"
                        shouldWrapChildren
                      >
                        <DownloadButton
                          path="/download/yps/yps/"
                          isHovered={hoverdId === "07"}
                          backGroundColor="custom.excel"
                          userName={currentUserName}
                        />
                      </Tooltip>
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Flex
                          direction="column"
                          alignItems="flex-start"
                          flex={1}
                        >
                          <Heading size="sm" mb="3px" mt="-20px">
                            {getMessage({
                              ja: "Yps",
                              language,
                            })}
                          </Heading>
                          <BadgeList
                            labels={["EXCEL2010", "EXCEL2013", "EXCEL365"]}
                            useGetColor={[true, true, false]}
                          />
                          <BadgeList
                            labels={["32bit", "64bit"]}
                            useGetColor={[true, true]}
                          />
                          <Text pt="3px" fontSize="sm">
                            {getMessage({
                              ja: "誘導ポイント設定一覧表(作業内容とインラインNo./忘れん棒番号/製品品番の使い分けを記した作業手順書)",
                              us: "Induction point setting list (work procedure document describing the work and the use of inline No./forgotten bar number/product part number)",
                              cn: "上岗点设置清单（附有工作描述的工作程序以及内联编号/遗忘的条形码/产品部件编号的使用）。",
                              language,
                            })}
                            {getMessage({
                              ja: "からYICの書き込み器にデータ転送を行います。作業効率化/入力ミス削減が図れます。",
                              us: "The data is transferred from the YIC to the writer of the YIC. This improves work efficiency and reduces input errors.",
                              cn: "数据从 YIC 传输到 YIC 写入器。提高工作效率/减少输入错误。",
                              language,
                            })}
                          </Text>
                        </Flex>
                        <Stack
                          spacing={1}
                          direction="column"
                          alignItems="flex-start"
                        >
                          <Flex
                            justifyContent="flex-end"
                            width="100%"
                            mt="-20px"
                          >
                            <Box fontSize="xs" textAlign="right">
                              <LatestUpdateDate
                                folderPath="./download/yps/yps/"
                                removeStrings={[]}
                              />
                            </Box>
                          </Flex>
                          <ModalYps />
                        </Stack>
                      </Flex>
                    </Box>
                    <Divider borderColor="gray.500" />
                    <UsageLogSummaryView app="yps" />

                    <Divider borderColor="gray.500" />
                    <ErrorLogsView project="yps" />

                    <Divider borderColor="gray.500" />
                    <ChangelogAccordion folder="yps/yps"
                      changelog={[
                        {
                          downloadPath: "/download/yps/yps/Yps1.23_.zip",
                          version: "1.23",
                          date: "2025/11/18",
                          reason: [
                            "アップロード時にエラー停止",
                            "1.19あたりの更新が原因",
                          ],
                          change: [
                            "フォルダ作成とファイル作成を分けて扱うように修正",
                          ],
                          inCharge: ["桒原さん", "不具合"],
                        },
                        {
                          version: "1.22",
                          date: "2025/11/12",
                          reason: [
                            "エラー都度がメッセージが表示される",
                            "COM.txtがフォルダとして作成される",
                          ],
                          change: [
                            "エラー送信とメッセージは最後のエラーのみに変更",
                            "作成の最後がファイルの場合はファイルを作成",
                          ],
                          inCharge: ["不具合"],
                        },
                        {
                          version: "1.19",
                          date: "2025/11/06",
                          reason: ["365 32bitで.CodeModuleにアクセスできない"],
                          change: [
                            "DoEvents,Application.VBE.MainWindow.Visible=trueを事前に追加",
                          ],
                          inCharge: ["365不具合"],
                        },
                        {
                          version: "1.18",
                          date: "2025/10/17",
                          reason: ["アップロードの修正", "64bitに対応"],
                          change: ["FastONを追加", "宣言文の修正"],
                          inCharge: ["不具合"],
                        },
                        {
                          version: "1.17",
                          date: "2025/07/08",
                          reason: ["1.04以降でVerupが出来ない"],
                          change: [
                            "Verupボタンの配置",
                            "シートイベントを削除",
                            "不具合報告ログを修正",
                          ],
                          inCharge: ["開発"],
                        },
                        {
                          version: "1.13",
                          date: "2025/07/08",
                          reason: ["エラー報告が手間"],
                          change: ["WEBにエラー報告を追加"],
                          inCharge: ["開発"],
                        },
                        {
                          version: "1.10",
                          date: "2025/07/04",
                          reason: ["エラー報告が手間"],
                          change: [
                            "エラー発生時にログを作成する機能を追加",
                            "Web上のバージョンチェック機能を追加",
                          ],
                          inCharge: ["開発"],
                        },
                        {
                          version: "1.03",
                          date: "2025/06/29",
                          reason: ["書き込めない"],
                          change: [
                            "MENUを閉じるタイミングの修正",
                            "徳島のサーバー設定を反映",
                            "設定一覧表のwritingNameを固定",
                          ],
                          inCharge: ["徳島", "桒原さん", "不具合"],
                        },
                        {
                          version: "1.01",
                          date: "2025/06/04",
                          reason: ["印鑑の設定が無い時にエラーが出る"],
                          change: ["文字サイズを取得する関数を追加"],
                          inCharge: ["徳島", "桒原さん", "不具合"],
                        },
                        {
                          version: "1.00",
                          date: "2025/06/02",
                          change: ["リリース"],
                        },
                        {
                          version: "0.61",
                          date: "2025/05/26",
                          change: ["パスチェックを修正"],
                        },
                      ]}
                    />
                  </CardBody>
                </Card>
                <ToggleSection
                  id={1}
                  isShown={showAllMap[1]}
                  toggleShowAll={toggleShowAll}
                >
                  <Card
                    bg={bg}
                    border="1px solid"
                    borderColor="gray.500"
                    mx="24px"
                    overflow="hidden"
                  >
                    <CardBody p={0}>
                      <Box
                        key="08"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        minH={"9em"}
                        onMouseEnter={() => setHoveredId("08")}
                      >
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                        >
                          <DownloadButton
                            path="/download/yps/verup/"
                            isHovered={hoverdId === "08"}
                            backGroundColor="custom.excel"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                          >
                            <Heading size="sm" mb="3px" mt="-20px">
                              {getMessage({
                                ja: "バージョンアップ",
                                language,
                              })}
                            </Heading>
                            <BadgeList
                              labels={["EXCEL2010", "EXCEL2013", "EXCEL365"]}
                              useGetColor={[true, true, false]}
                            />
                            <BadgeList
                              labels={["32bit", "64bit"]}
                              useGetColor={[true, true]}
                            />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "誘導ポイント設定一覧表(作業内容とインラインNo./忘れん棒番号/製品品番の使い分けを記した作業手順書)",
                                us: "Induction point setting list (work procedure document describing the work and the use of inline No./forgotten bar number/product part number)",
                                cn: "上岗点设置清单（附有工作描述的工作程序以及内联编号/遗忘的条形码/产品部件编号的使用）。",
                                language,
                              })}
                              {getMessage({
                                ja: "からYICの書き込み器にデータ転送を行います。作業効率化/入力ミス削減が図れます。",
                                us: "The data is transferred from the YIC to the writer of the YIC. This improves work efficiency and reduces input errors.",
                                cn: "数据从 YIC 传输到 YIC 写入器。提高工作效率/减少输入错误。",
                                language,
                              })}
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-20px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="./download/yps/verup/"
                                  removeStrings={[]}
                                />
                              </Box>
                            </Flex>
                          </Stack>
                        </Flex>
                      </Box>
                      <Divider borderColor="gray.500" />
                      <ChangelogAccordion folder="yps/verup"
                        changelog={[
                          {
                            downloadPath: "/download/yps/verup/VerUp.zip",
                            version: "1.00",
                            date: "2025/05/28",
                            change: ["リリース"],
                          },
                        ]}
                      />
                    </CardBody>
                  </Card>
                </ToggleSection>
                <Box mb="20px" />
              </>
            )}
            {(!filterId || filterId === "jdss") && (
              <>
                <Card bg={bg} border="1px solid" borderColor="gray.500">
                  <CustomCardHeader
                    text={getMessage({
                      ja: "順立生産システム",
                      language,
                    })}
                    textSize="md"
                  />
                  <Divider borderColor="gray.500" />
                  <CardBody p={0}>
                    <Box
                      key="04"
                      position="relative"
                      px={2}
                      pl={7}
                      py={1}
                      _hover={{
                        boxShadow: "dark-lg",
                      }}
                      onMouseEnter={() => setHoveredId("04")}
                    >
                      <Tooltip
                        placement="left"
                        label="最新バージョンのダウンロード"
                        shouldWrapChildren
                      >
                        <DownloadButton
                          path="/download/jdss/main"
                          isHovered={hoverdId === "04"}
                          backGroundColor="custom.access"
                          userName={currentUserName}
                        />
                      </Tooltip>
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Flex
                          direction="column"
                          alignItems="flex-start"
                          flex={1}
                        >
                          <Heading size="sm" mb="3px" mt="-20px">
                            main
                          </Heading>
                          <BadgeList
                            labels={["ACCESS2003", "ACCESS2010"]}
                            useGetColor={[true, true]}
                          />
                          <BadgeList
                            labels={["32bit", "64bit"]}
                            useGetColor={[true, false]}
                          />
                          <Text pt="3px" fontSize="sm">
                            {getMessage({
                              ja: "一貫工程などの連続して生産する工程で有効",
                              us: "Effective in continuous production processes such as integrated processes.",
                              cn: "适用于连续生产工艺，如集成工艺",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "かんばん等のデータを読み込んでその順番で各作業場所で生産指示を行う",
                              us: "Reads Kanban and other data and gives production instructions at each work location in that order.",
                              cn: "读取来自看板和其他来源的数据，并按顺序在每个工作地点下达生产指令。",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "生産指示の対象は[作業者] [自動機(SA,AS)] ",
                              us: "The subject of the production order is [Operator] [automatic(SA,AS)] ",
                              cn: "生产订单受 [工人] [自动(SA,AS)] ",
                              language,
                            }) + "[CB10,70] [YSS]."}
                            <br />
                            {getMessage({
                              ja: "※宮崎部品が委託開発した3つのシステムを統合して機能追加しました",
                              us: "*Miyazaki Parts has integrated three systems developed on consignment and added functionality.",
                              cn: "*宮崎部品 整合了由 委托开发的三个系统，并增加了其他功能",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "※QRラベル印刷に桜咲くQRが必要",
                              us: "*Cherry Blossom QR for QR label printing.",
                              cn: "*QR标签打印需使用樱花绽放QR",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "※バーコードリーダーがシリアルタイプの場合は、RS232C変換にRS-reciiverLightが必要。",
                              us: "*If the barcode reader is a serial type, an RS-ReceiverLight is required for RS232C conversion.",
                              cn: "*若条码阅读器为串行类型，则需使用RS-reciiverLight进行RS232C转换. ",
                              language,
                            })}
                            {getMessage({
                              ja: "※USBタイプの場合は不要です。",
                              us: "*Not required for USB types.",
                              cn: "*USB类型的则不需要。 ",
                              language,
                            })}
                            <br />
                            {getMessage({
                              ja: "QR印刷やUSBシリアル変換のためにソフトをインストールする為、セットアップが若干複雑",
                              us: "Setup is somewhat complex due to the need to install software for QR printing and USB-to-serial conversion.",
                              cn: "由于需要安装软件以实现QR码打印和USB串口转换功能，设置过程稍显复杂。",
                              language,
                            })}
                          </Text>
                        </Flex>
                        <Stack
                          spacing={1}
                          direction="column"
                          alignItems="flex-start"
                        >
                          <Flex
                            justifyContent="flex-end"
                            width="100%"
                            mt="-20px"
                          >
                            <Box fontSize="xs" textAlign="right">
                              <LatestUpdateDate
                                folderPath="./download/jdss/main"
                                removeStrings={[]}
                              />
                            </Box>
                          </Flex>
                          <CustomModalTab
                            path=""
                            media=""
                            text={
                              "main1." +
                              getMessage({
                                ja: "指示",
                                us: "directives",
                                cn: "指示",
                                language,
                              })
                            }
                          />
                          <YouTubeModal
                            text={getMessage({
                              ja: "MAIN2.SSC",
                              us: "MAIN2.SSC",
                              cn: "MAIN2.SSC",
                              language,
                            })}
                            initialVideoId="jdss_main2"
                            isModal={true}
                          />
                          <CustomModalTab path="" media="" text="main3.CB" />
                          <YouTubeModal
                            text={getMessage({
                              ja: "MAIN3.PLC",
                              us: "MAIN3.PLC",
                              cn: "MAIN3.PLC",
                              language,
                            })}
                            initialVideoId="jdss_main3_plc"
                            isModal={true}
                          />
                        </Stack>
                      </Flex>
                    </Box>
                    <Divider borderColor="gray.500" />
                    <ChangelogAccordion folder="jdss/main"
                      changelog={[
                        {
                          version: "168",
                          date: "2025/11/17",
                          downloadPath: "/download/jdss/main/main_168.zip",
                          reason: [
                            "SSC側の照合OKが最後の一つの時に読み込むとそのレコードが重複して複製される不具合",
                          ],
                          change: ["claudeに投げて修正"],
                          inCharge: [
                            "徳島",
                            "小松さん",
                            "藤原さん",
                            "川原さん",
                            "不具合",
                          ],
                        },
                        {
                          version: "167",
                          date: "2025/11/14",
                          reason: [
                            "ネーム読み取り形式になってメーカー不明エラーstop",
                          ],
                          change: ["QR背番号読み込みに変更"],
                          inCharge: [
                            "徳島",
                            "小松さん",
                            "藤原さん",
                            "川原さん",
                            "不具合",
                          ],
                        },
                        {
                          version: "166",
                          date: "2025/11/14",
                          reason: [
                            "SSC側が照合前1件で自動機送信前データが0の時にループする",
                            "ループの結果オーバースタックを起こしてカレントエラー",
                          ],
                          change: [
                            "ループを避ける為にカウントを追加の暫定対応",
                            "SSC側最終レコードが増える不具合が発生中",
                          ],
                          inCharge: [
                            "徳島",
                            "小松さん",
                            "藤原さん",
                            "川原さん",
                            "不具合",
                          ],
                        },
                        {
                          version: "165",
                          date: "2025/03/18",
                          reason: [
                            "access2003のみ(?)で送信/印刷ボタンを押すと設定枚数以上に処理される",
                          ],
                          change: [
                            "送信/印刷ボタンを押した時のみ処理完了までこのボタンを無効",
                          ],
                          inCharge: ["徳島", "小松さん", "不具合"],
                        },
                        {
                          version: "164",
                          date: "2025/02/05",
                          reason: [],
                          change: [
                            "軽微な不具合の修正",
                            "送信/印刷の数量の初期値を設定に追加",
                          ],
                          inCharge: ["徳島", "作業者さん"],
                        },
                        {
                          version: "163",
                          date: "2025/02/04",
                          reason: ["access2003で開くとaccessが強制終了する"],
                          change: ["Form!F_main2_settingが破損=>作り直し"],
                          inCharge: ["徳島", "訪問対応", "小松さん"],
                        },
                        {
                          html: "/html/Jdss/",
                          htmlText: "デザインの変更",
                          version: "158",
                          date: "2025/02/03",
                          reason: [],
                          change: ["不要なコードの削除", "デザインの変更"],
                          inCharge: ["徳島"],
                        },
                        {
                          html: "/html/Jdss/",
                          htmlText:
                            "自動機を使用しない場合にラベル印刷だけ行えるように修正",
                          version: "123",
                          date: "2024/10/07",
                          reason: ["main2_次回QRラベルが飛ぶ時がある"],
                          change: ["SQLクエリ->専用関数に書き直し"],
                          inCharge: ["徳島", "小松さん", "藤原さん"],
                        },
                      ]}
                    />
                  </CardBody>
                </Card>
                <ToggleSection
                  id={2}
                  isShown={showAllMap[2]}
                  toggleShowAll={toggleShowAll}
                >
                  <Card
                    bg={bg}
                    border="1px solid"
                    borderColor="gray.500"
                    mx="0px"
                    overflow="hidden"
                  >
                    <CustomCardHeader
                      text={getMessage({
                        ja: "PLCとの連携",
                        language,
                      })}
                      textSize="sm"
                    />
                    <Divider borderColor="gray.500" />
                    <CardBody p={0}>
                      <Box
                        key="05"
                        position="relative"
                        px={2}
                        pl={7}
                        py={1}
                        _hover={{
                          boxShadow: "dark-lg",
                        }}
                        onMouseEnter={() => setHoveredId("05")}
                      >
                        <Tooltip
                          placement="left"
                          label="最新バージョンのダウンロード"
                          shouldWrapChildren
                        >
                          <DownloadButton
                            path="/download/jdss/main3/"
                            isHovered={hoverdId === "05"}
                            backGroundColor="custom.omron"
                            userName={currentUserName}
                          />
                        </Tooltip>
                        <Flex
                          justifyContent="space-between"
                          alignItems="flex-start"
                        >
                          <Flex
                            direction="column"
                            alignItems="flex-start"
                            flex={1}
                            mt="-24px"
                          >
                            <Heading size="sm" mb="3px">
                              {getMessage({
                                ja: "main3用ラダー図",
                                us: "PLC for main3",
                                cn: "main3 的梯形图",
                                language,
                              })}
                            </Heading>
                            <BadgeList labels={["OMRON CP**"]} />
                            <Text pt="3px" fontSize="sm">
                              {getMessage({
                                ja: "main3からPLCへデータを送信して部品セットを行う",
                                us: "Send data from main3 to PLC to set parts",
                                cn: "从 main3 向 PLC 发送数据以设置部件。",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "main3からシリアル送信するデータは2進数でPLC受信で対応した内部リレーをON/OFFする",
                                us: "Data sent serially from main3 is binary and turns on/off the internal relay corresponding to the PLC reception.",
                                cn: "从 main3 串行发送的数据为二进制数，在 PLC 接收到这些数据时会打开/关闭相应的内部继电器。",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "このラダー図そのままでは使用できるケースは少ないですが部品セットの参考になると思います",
                                us: "This ladder diagram can be used as is in only a few cases, but it can be used as a reference for the parts set.",
                                cn: "这种梯形图只能在少数情况下使用，但可以作为组件集的参考。",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "PLCへの書込みにはオムロン社のCX-Programmerが必要です",
                                us: "Requires Omron's CX-Programmer",
                                cn: "需要使用 Omron 的 CX-Programmer",
                                language,
                              })}
                              <br />
                              {getMessage({
                                ja: "ダウンロードファイルには配線図とPLCシリアル設定の説明が含まれます。",
                                us: "The download file contains wiring diagrams and instructions for PLC serial configuration.",
                                cn: "下载文件包含 PLC 串行配置的接线图和说明。",
                                language,
                              })}
                            </Text>
                          </Flex>
                          <Stack
                            spacing={1}
                            direction="column"
                            alignItems="flex-start"
                          >
                            <Flex
                              justifyContent="flex-end"
                              width="100%"
                              mt="-24px"
                            >
                              <Box fontSize="xs" textAlign="right">
                                <LatestUpdateDate
                                  folderPath="/download/jdss/main3/"
                                  removeStrings={[]}
                                />
                              </Box>
                            </Flex>
                            <Flex>
                              <Flex direction="column" mr={2}></Flex>
                              <Flex direction="column"></Flex>
                            </Flex>
                          </Stack>
                        </Flex>
                      </Box>
                      <Divider borderColor="gray.500" />
                      <ChangelogAccordion folder="jdss/main3"
                        changelog={[
                          {
                            version: "17",
                            date: "2024/03/13",
                            change: ["内部タイマーの調整"],
                          },
                        ]}
                      />
                    </CardBody>
                  </Card>
                </ToggleSection>
              </>
            )}

            {(!filterId || filterId === "library") && (
              <>
                <Card
                  mt="20px"
                  bg={bg}
                  border="1px solid"
                  borderColor="gray.500"
                  overflow="hidden"
                >
                  <CustomCardHeader
                    text={getMessage({
                      ja: "その他ライブラリなど",
                      us: "Other libraries, etc.",
                      cn: "其他图书馆等",
                      language,
                    })}
                    textSize="sm"
                  />
                  <Divider borderColor="gray.500" />
                  <CardBody p={0}>
                    <Box
                      key="06"
                      position="relative"
                      px={2}
                      pl={7}
                      py={1}
                      minH={"9em"}
                      onMouseEnter={() => setHoveredId("06")}
                    >
                      <Tooltip
                        placement="left"
                        label="最新バージョンのダウンロード"
                        shouldWrapChildren
                      >
                        <DownloadButton
                          path="/download/library/code39/"
                          isHovered={hoverdId === "06"}
                          backGroundColor="#555"
                          userName={currentUserName}
                        />
                      </Tooltip>
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Flex
                          direction="column"
                          alignItems="flex-start"
                          flex={1}
                        >
                          <Heading size="sm" mb="3px" mt="-20px">
                            {getMessage({
                              ja: "バーコードフォント",
                              us: "bar code font",
                              cn: "条形码字体",
                              language,
                            })}
                          </Heading>
                          <BadgeList labels={["Windows", "Mac", "Linux"]} />
                          <Text pt="3px" fontSize="sm">
                            {getMessage({
                              ja: "バーコードを表示するためのフォント",
                              us: "",
                              cn: "",
                              language,
                            })}
                            <br />
                            <br />
                          </Text>
                        </Flex>
                        <Stack
                          spacing={1}
                          direction="column"
                          alignItems="flex-start"
                        >
                          <Flex
                            justifyContent="flex-end"
                            width="100%"
                            mt="-20px"
                          >
                            <Box fontSize="xs" textAlign="right">
                              <LatestUpdateDate
                                folderPath="/download/library/code39/"
                                removeStrings={[]}
                              />
                            </Box>
                          </Flex>
                        </Stack>
                      </Flex>
                    </Box>
                    <Divider borderColor="gray.500" />
                    <Box
                      key="09"
                      position="relative"
                      px={2}
                      pl={7}
                      py={1}
                      minH={"9em"}
                      onMouseEnter={() => setHoveredId("09")}
                    >
                      <Tooltip
                        placement="left"
                        label="最新バージョンのダウンロード"
                        shouldWrapChildren
                      >
                        <DownloadButton
                          path="/download/library/MSCOMM32/"
                          isHovered={hoverdId === "09"}
                          backGroundColor="custom.windows"
                          userName={currentUserName}
                        />
                      </Tooltip>
                      <Flex
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Flex
                          direction="column"
                          alignItems="flex-start"
                          flex={1}
                        >
                          <Heading size="sm" mb="3px" mt="-20px">
                            {getMessage({
                              ja: "シリアル通信用ライブラリ",
                              us: "",
                              cn: "",
                              language,
                            })}
                          </Heading>
                          <BadgeList
                            labels={["Windows", "VB6", "VB.net"]}
                            useGetColor={[true, true, false]}
                          />
                          <Text pt="3px" fontSize="sm">
                            {getMessage({
                              ja: "VBの環境でシリアル通信を行うためのライブラリ。",
                              us: "Library for serial communication in the VB environment",
                              cn: "用于在VB环境中进行串行通信的库",
                              language,
                            })}
                            {getMessage({
                              ja: "PCが新しくなったら無い場合があるのでその際にダウンロードして使用してください",
                              us: "If your PC is new, it may not be installed, so please download and use it at that time.",
                              cn: "更换新电脑时可能无法使用，届时请下载后使用。",
                              language,
                            })}
                            <br />
                            <br />
                          </Text>
                        </Flex>
                        <Stack
                          spacing={1}
                          direction="column"
                          alignItems="flex-start"
                        >
                          <Flex
                            justifyContent="flex-end"
                            width="100%"
                            mt="-20px"
                          >
                            <Box fontSize="xs" textAlign="right">
                              <LatestUpdateDate
                                folderPath="/download/library/MSCOMM32/"
                                removeStrings={[]}
                              />
                            </Box>
                          </Flex>
                        </Stack>
                      </Flex>
                    </Box>
                  </CardBody>
                </Card>
              </>
            )}
            {!filterId && (
              <HStack spacing={2} justifyContent="center" mt={0} height="100%">
                <Image
                  src="/images/illust/hippo/hippo_001.png"
                  alt="hippo_001.png"
                  height={100}
                  style={{ marginTop: "40px" }}
                />
              </HStack>
            )}
          </SimpleGrid>
        </Box>
        <Box mb={10} />
      </Content>
    </>
  );
}
