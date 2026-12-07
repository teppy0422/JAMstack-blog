import "@/styles/globals.css"; // グローバルCSS
import type { Metadata } from "next";
import Script from "next/script";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "STUDIO+",
  description: "",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        {/* ダークモードの人がリロードした時、一瞬ライトモードで描かれるのを防ぐ。
            Chakra は JS が動いてから色を切り替えるので、それまでは暗い背景だけ出して中身を隠す(ColorModeReady で外す。3 秒で必ず外す) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement,m=localStorage.getItem("chakra-ui-color-mode"),q=/[?&]theme=(dark|light)\\b/.exec(location.search);if(q)m=q[1];if(m!=="dark")return;d.style.background="#202024";d.style.colorScheme="dark";d.classList.add("cm-wait");setTimeout(function(){d.classList.remove("cm-wait")},3000);}catch(e){}})();`,
          }}
        />
        <style>{`html.cm-wait body{visibility:hidden}`}</style>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
        <Script
          id="adobe-fonts"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(d) {
                var config = {
                  kitId: 'anl2kgw',
                  scriptTimeout: 3000,
                  async: true
                },
                h=d.documentElement,t=setTimeout(function(){h.className=h.className.replace(/\\bwf-loading\\b/g,"")+" wf-inactive";},config.scriptTimeout),tk=d.createElement("script"),f=false,s=d.getElementsByTagName("script")[0],a;
                h.className+=" wf-loading";
                tk.src='https://use.typekit.net/'+config.kitId+'.js';
                tk.async=true;
                tk.onload=tk.onreadystatechange=function(){a=this.readyState;if(f||a&&a!="complete"&&a!="loaded")return;f=true;clearTimeout(t);try{Typekit.load(config)}catch(e){}};s.parentNode.insertBefore(tk,s)
              })(document);
            `,
          }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
