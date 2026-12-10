"use client";

import Script from "next/script";
import { useEffect } from "react";

// Google Ads 계정·전환 라벨 (광고 담당자 전달 스크립트 기준)
const GOOGLE_ADS_ID = "AW-18543318761";
const GOOGLE_CONVERSION_SEND_TO = "AW-18543318761/zh5uCO-d4LEdEOmtkopF";

// 메타 픽셀 ID — 비어 있으면 픽셀 기본 코드를 싣지 않는다
const META_PIXEL_ID: string = "1438034191169216";

// 카카오 픽셀 트랙 ID
const KAKAO_TRACK_ID = "3755592596838727261";

// 전달받은 전환 클릭 대상 선택자 원문 그대로.
// 이 사이트에 실제로 있는 것은 tel: 링크와 booking.naver.com 링크이고,
// 나머지(.fs_top_menu, button.btn.* 등)는 해당 요소가 생기면 자동 적용된다.
const CONVERSION_CLICK =
  '.fs_top_menu a.lnb_title[href="/385"], #fs_top_menu a.lnb_title[href="/385"], .fs_mtop_menu a.lnb_title[href="/385"], .tel_nember a, a[href^="tel:"], a[href*="booking.naver.com"], a[href*="pf.kakao.com"], button.btn.call, button.btn.kakao, button.btn.online';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    kakaoPixel?: (trackId: string) => {
      pageView: (tag?: string) => void;
      participation: (tag?: string) => void;
    };
  }
}

/**
 * Google Ads(gtag) + 메타 픽셀 + 카카오 픽셀 전환 스크립트.
 * 전화·네이버 예약·카카오 채널 클릭을 Google Ads "conversion", 메타 "Contact",
 * 카카오 "participation"(잠재고객)으로 보낸다.
 */
export default function AdsConversion() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest?.(CONVERSION_CLICK)) return;
      try {
        window.gtag?.("event", "conversion", {
          send_to: GOOGLE_CONVERSION_SEND_TO,
        });
      } catch {}
      try {
        window.fbq?.("track", "Contact");
      } catch {}
      try {
        window.kakaoPixel?.(KAKAO_TRACK_ID).participation();
      } catch {}
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-ads-config" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GOOGLE_ADS_ID}');
        `}
      </Script>
      <Script
        src="https://t1.daumcdn.net/kas/static/kp.js"
        strategy="afterInteractive"
        onLoad={() => {
          try {
            window.kakaoPixel?.(KAKAO_TRACK_ID).pageView();
          } catch {}
        }}
      />
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
    </>
  );
}
