"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box, Button, ButtonGroup, useColorMode } from "@chakra-ui/react";

import Frame from "../../components/frame";

// 記事本体は public/html/skillBlogs/0018/ の静的HTML。iframeで表示し、
// 見出し(section[data-title])を読み取って右の目次に出す
const ARTICLE_SRC = "/html/skillBlogs/0018/index.html";
// 目次を隠したかどうかをこのブラウザに覚えておくキー
const HIDE_NAV_KEY = "skillBlogs0018HideNav";
// 記事(theme.js)がテーマを覚えるキー。iframeは同じオリジンなので読み込み前に書けば反映される
const ARTICLE_THEME_KEY = "sjpBlogTheme";
// URLで開き方を指定できる。例: /skillBlogs/pages/0018/?toc=hide&theme=dark
//   toc=hide  … 目次を隠した(最大化した)状態で開く。toc=show で表示した状態
//   theme=dark … ダークモードで開く。theme=light でライトモード
//   guest=1    … ログインしていなくても記事を表示する
const NAV_BUTTON_ID = "navToggle";
// ログインしていなくても閲覧でき、ダークモードで開くURL。コピーボタンでこれをクリップボードへ
const SHARE_PATH = "/skillBlogs/pages/0018/?guest=1&theme=dark";
const COPY_BUTTON_ID = "shareCopy";
const ICON_COPY =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const ICON_COPIED =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const COPY_TITLE = "ゲスト閲覧用URL(ダークモード)をコピー";
// 目次の上のタブ。選んだ値は記事の <html data-view="..."> に入れるので、
// 今後 記事側で [data-view="admin"] などを使って表示・非表示を切り替えられる
const VIEW_TABS = [
  { value: "general", label: "一般" },
  { value: "user", label: "使用者" },
  { value: "admin", label: "管理者" },
] as const;
type View = (typeof VIEW_TABS)[number]["value"];
const VIEW_KEY = "skillBlogs0018View";
// 左右に目次がある時(開いた本) / 目次を隠した時(閉じた本)
const ICON_SHOWN =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16"/></svg>';
const ICON_HIDDEN =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/></svg>';
// 左右の目次が出る画面幅(Chakraのlg)。これより狭いと目次は元から出ないので、最大化中以外はボタンを隠す
const NAV_MEDIA_QUERY = "(min-width: 62em)";
// スマホ(目次が出ない幅)では 記事を STUDIO+ のヘッダーの下から画面の下端まで固定して、外側のページはスクロールさせない。
// 記事は iframe の中でスクロールするので、外側が動くと Safari のバーが縮んだりフッターが出たりして表示が安定しない為
const MOBILE_QUERY = "(max-width: 61.99em)";
// サイトのヘッダー(src/components の Header)の高さ
const SITE_HEADER_H = "42px";
// 最大化中に iframe 内のスクロールバーを消すスタイル
const HIDE_SCROLLBAR_STYLE_ID = "navHideScrollbar";
const HIDE_SCROLLBAR_CSS =
  "html, body { scrollbar-width: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }";
// サイトのヘッダー(zIndex 2000)より手前に出す
const MAXIMIZED_Z_INDEX = 2050;
// スマホで固定した記事はサイトのヘッダーより後ろ(ヘッダーのメニューは使える様に)
const MOBILE_Z_INDEX = 1500;

export default function BlogPage() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const sectionRefs = useRef<HTMLElement[]>([]);
  const sections = useRef<{ id: string; title: string }[]>([]);
  // sections は ref なので、読み取り後に再描画して目次へ反映させる
  const [, setTocVersion] = useState(0);
  const [hideNav, setHideNav] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [allowGuest, setAllowGuest] = useState(false);
  const [view, setView] = useState<View>("general");
  const { colorMode, setColorMode } = useColorMode();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toc = params.get("toc");
    if (toc === "hide" || toc === "show") {
      setHideNav(toc === "hide");
    } else {
      try {
        setHideNav(localStorage.getItem(HIDE_NAV_KEY) === "1");
      } catch (e) {}
    }
    setAllowGuest(params.get("guest") === "1");
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (VIEW_TABS.some((t) => t.value === saved)) setView(saved as View);
    } catch (e) {}
    const theme = params.get("theme");
    if (theme === "dark" || theme === "light") {
      setColorMode(theme);
      try {
        localStorage.setItem(ARTICLE_THEME_KEY, theme);
      } catch (e) {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleNav = () => {
    setHideNav((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(HIDE_NAV_KEY, next ? "1" : "0");
      } catch (e) {}
      return next;
    });
  };

  const changeView = (next: View) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch (e) {}
  };

  // 選んだタブを記事へ伝える
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc?.documentElement) doc.documentElement.dataset.view = view;
  }, [view]);

  const copyShareUrl = (btn: HTMLElement) => {
    const url = window.location.origin + SHARE_PATH;
    const done = () => {
      btn.innerHTML = ICON_COPIED;
      btn.title = "コピーしました";
      window.setTimeout(() => {
        btn.innerHTML = ICON_COPY;
        btn.title = COPY_TITLE;
      }, 1500);
    };
    // クリップボードAPIが使えない時は選んでコピー
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {}
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else {
      fallback();
    }
  };

  // 記事のヘッダー(iframe内)の 目次ボタンの左にURLのコピーボタンを差し込む
  const insertCopyButton = (doc: Document) => {
    const nav = doc.getElementById(NAV_BUTTON_ID);
    if (!nav || doc.getElementById(COPY_BUTTON_ID)) return;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.id = COPY_BUTTON_ID;
    btn.className = "themebtn";
    btn.innerHTML = ICON_COPY;
    btn.title = COPY_TITLE;
    btn.setAttribute("aria-label", COPY_TITLE);
    btn.addEventListener("click", () => copyShareUrl(btn));
    nav.parentElement?.insertBefore(btn, nav);
    // 時計の無い記事では右寄せの起点をこのボタンへ移す
    if (nav.style.marginLeft === "auto") {
      btn.style.marginLeft = "auto";
      nav.style.marginLeft = "-10px";
    }
  };

  // 記事のヘッダー(iframe内)の テーマ切り替えボタンの左にボタンを差し込む
  const insertNavButton = (doc: Document) => {
    const theme = doc.getElementById("theme");
    const header = theme?.parentElement;
    if (!theme || !header || doc.getElementById(NAV_BUTTON_ID)) return;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.id = NAV_BUTTON_ID;
    btn.className = "themebtn";
    btn.addEventListener("click", toggleNav);
    header.insertBefore(btn, theme);
    // 並べ方は記事の CSS(右寄せの起点は ここまでの時間 #flowClock)に任せる。
    // 時計の無い記事だけ、このボタンを起点にしてテーマ切り替えボタンをすぐ右に並べる
    if (!doc.getElementById("flowClock")) {
      btn.style.marginLeft = "auto";
      theme.style.marginLeft = "-10px";
    }
    updateNavButton(doc);
  };

  const updateNavButton = (doc: Document | null | undefined, hidden = hideNav) => {
    const btn = doc?.getElementById(NAV_BUTTON_ID);
    if (!btn) return;
    btn.innerHTML = hidden ? ICON_HIDDEN : ICON_SHOWN;
    btn.title = hidden ? "目次を表示" : "目次を隠す";
    btn.setAttribute("aria-label", btn.title);
    // 最大化中は戻せるよう、画面幅に関係なく出す
    btn.style.display = hidden || window.matchMedia(NAV_MEDIA_QUERY).matches ? "flex" : "none";

    let style = doc?.getElementById(HIDE_SCROLLBAR_STYLE_ID) as HTMLStyleElement | null;
    if (!style && doc) {
      style = doc.createElement("style");
      style.id = HIDE_SCROLLBAR_STYLE_ID;
      style.textContent = HIDE_SCROLLBAR_CSS;
      doc.head.appendChild(style);
    }
    if (style) style.disabled = !hidden;
  };

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // 最大化中とスマホでは外側のページをスクロールさせない(外側のスクロールバーも消える)
  const fixedFrame = hideNav || isMobile;
  useEffect(() => {
    if (!fixedFrame) return;
    const els = [document.documentElement, document.body];
    const prev = els.map((el) => [el.style.overflow, el.style.overscrollBehavior]);
    window.scrollTo(0, 0);
    els.forEach((el) => {
      el.style.overflow = "hidden";
      el.style.overscrollBehavior = "none";
    });
    return () => {
      els.forEach((el, i) => {
        el.style.overflow = prev[i][0];
        el.style.overscrollBehavior = prev[i][1];
      });
    };
  }, [fixedFrame]);

  // 記事の端までスクロールした時に、外側のページへスクロールが伝わらない様にする
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc?.documentElement) doc.documentElement.style.overscrollBehavior = fixedFrame ? "none" : "";
  }, [fixedFrame]);

  useEffect(() => {
    const update = () => updateNavButton(iframeRef.current?.contentDocument, hideNav);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hideNav]);

  const handleLoad = () => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    insertNavButton(doc);
    insertCopyButton(doc);
    doc.documentElement.dataset.view = view;
    doc.documentElement.style.overscrollBehavior = hideNav || isMobile ? "none" : "";
    sections.current = Array.from(
      doc.querySelectorAll<HTMLElement>("section[id][data-title]")
    ).map((el) => ({ id: el.id, title: el.dataset.title || el.id }));
    setTocVersion((v) => v + 1);
  };

  const scrollToSection = (id: string) => {
    const target = iframeRef.current?.contentDocument?.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Frame
      sections={sections}
      sectionRefs={sectionRefs}
      onSectionClick={scrollToSection}
      isThrough={allowGuest}
      hideMenu={hideNav}
      hideToc={hideNav}
      hideReactions={hideNav}
      hideFooter={fixedFrame}
      tocHeader={
        <ButtonGroup size="xs" isAttached variant="outline" w="100%" maxW="240px">
          {VIEW_TABS.map((t) => {
            const active = view === t.value;
            return (
              <Button
                key={t.value}
                flex="1"
                onClick={() => changeView(t.value)}
                aria-pressed={active}
                bg={active ? "#d8cabf" : "transparent"}
                color={active ? "black" : colorMode === "light" ? "black" : "white"}
                _hover={{ bg: active ? "#d8cabf" : colorMode === "light" ? "gray.100" : "whiteAlpha.200" }}
              >
                {t.label}
              </Button>
            );
          })}
        </ButtonGroup>
      }
    >
      <Box
        {...(hideNav
          ? { position: "fixed", inset: 0, w: "100vw", h: "100dvh", zIndex: MAXIMIZED_Z_INDEX }
          : isMobile
            ? { position: "fixed", top: SITE_HEADER_H, left: 0, right: 0, bottom: 0, zIndex: MOBILE_Z_INDEX }
            : { position: "relative", w: "100%", h: "calc(100vh - 120px)", borderRadius: "md" })}
        overflow="hidden"
      >
        <iframe
          ref={iframeRef}
          src={ARTICLE_SRC}
          title="生産準備+とは"
          onLoad={handleLoad}
          style={{ width: "100%", height: "100%", border: "none" }}
        />
      </Box>
    </Frame>
  );
}
