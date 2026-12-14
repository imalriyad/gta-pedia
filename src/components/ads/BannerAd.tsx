"use client";

import { useEffect, useRef, useState } from "react";

type BannerSize = { width: 468 | 728; height: 60 | 90; scale: number; visibleWidth: number; visibleHeight: number };

const AD_TAGS = {
  468: { key: "15754c7f298f3a6c1ba232e06f4c1e27", src: "https://bauval.org/22/15754c7f298f3a6c1ba232e06f4c1e27" },
  728: { key: "c97a9272fe8b2457f5f6bbe053317bb0", src: "https://bauval.org/22/c97a9272fe8b2457f5f6bbe053317bb0" },
} as const;

function makeAdDocument(width: 468 | 728, height: 60 | 90) {
  const { key, src } = AD_TAGS[width];
  return `<!doctype html><html style="background:transparent!important"><head><meta name="viewport" content="width=${width},initial-scale=1"><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:transparent!important}</style></head><body><script>(function(){var attached=false,ready=false;var watch=new MutationObserver(function(){var frame=document.querySelector('iframe');if(frame&&!attached&&frame.getAttribute('src')){attached=true;frame.addEventListener('load',function(){ready=true;parent.postMessage('gta6pedia-banner-ready','*')},{once:true})}});watch.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){if(!ready)parent.postMessage('gta6pedia-banner-empty','*')},12000)})();<\/script><script>window.atOptions={key:'${key}',format:'iframe',height:${height},width:${width},params:{}};<\/script><script data-cfasync="false" src="${src}"><\/script></body></html>`;
}

/** A responsive, lazy, sandboxed banner slot. The ad script never executes in the site document. */
export function BannerAd() {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState<BannerSize | null>(null);
  const [loadAd, setLoadAd] = useState(false);
  const [adStatus, setAdStatus] = useState<"waiting" | "ready" | "empty">("waiting");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const availableWidth = container.clientWidth;
      const width = availableWidth >= 728 ? 728 : 468;
      const height = width === 728 ? 90 : 60;
      const scale = Math.min(1, availableWidth / width);
      setSize({ width, height, scale, visibleWidth: width * scale, visibleHeight: height * scale });
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoadAd(true);
          intersectionObserver.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    intersectionObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data === "gta6pedia-banner-ready") setAdStatus("ready");
      if (event.data === "gta6pedia-banner-empty") setAdStatus((status) => status === "ready" ? status : "empty");
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <aside className={`container-x py-5 sm:py-7 ${adStatus === "empty" ? "hidden" : ""}`} aria-label="Advertisement">
      <div className="mx-auto w-full max-w-[728px]">
        <p className="mb-1.5 text-center font-mono text-[8px] uppercase tracking-[0.16em] text-faint">Advertisement</p>
        <div
          ref={containerRef}
          className="relative mx-auto overflow-hidden"
          style={size
            ? { width: `${size.visibleWidth}px`, height: `${size.visibleHeight}px`, aspectRatio: `${size.width} / ${size.height}` }
            : { width: "100%", maxWidth: 728, aspectRatio: "468 / 60" }}
        >
          {loadAd && size && (
            <iframe
              ref={frameRef}
              title="Sponsored banner"
              srcDoc={makeAdDocument(size.width, size.height)}
              width={size.width}
              height={size.height}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              className="absolute left-1/2 top-0 block max-w-none border-0"
              style={{ transform: `translateX(-50%) scale(${size.scale})`, transformOrigin: "top center", width: `${size.width}px`, height: `${size.height}px`, background: "transparent" }}
            />
          )}
        </div>
      </div>
    </aside>
  );
}
