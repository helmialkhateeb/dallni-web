import { T } from "../theme.js";

export function GlobalStyles({ theme }) {
  const t = T[theme];
  const css = `
    *{box-sizing:border-box;margin:0;padding:0;}
    html{height:100%;overflow-x:clip;max-width:100%;scroll-behavior:smooth;}
    body{margin:0;min-height:100vh;min-height:100dvh;max-width:100%;overflow-x:clip;background:${t.bg}!important;color:${t.text}!important;-webkit-text-size-adjust:100%;}
    #root{min-height:100vh;min-height:100dvh;max-width:100%;overflow-x:clip;}
    img,video{max-width:100%;height:auto;}
    /* Leaflet: قاعدة max-width على img تُشوّه البلاط أو تُنقّص وضوحه */
    .leaflet-container img.leaflet-tile{max-width:none!important;}
    .leaflet-container .leaflet-marker-pane img,.leaflet-container .leaflet-shadow-pane img{max-width:none!important;}
    .layout-outlet{width:100%;max-width:100%;box-sizing:border-box;padding-left:max(0px, env(safe-area-inset-left, 0px));padding-right:max(0px, env(safe-area-inset-right, 0px));}
    html[dir="rtl"] body,html[dir="rtl"] #root{font-family:'Cairo','Tajawal',system-ui,sans-serif;}
    html[dir="ltr"] body,html[dir="ltr"] #root{font-family:'Inter',system-ui,sans-serif;}
    @keyframes cardIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes blink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(1.5)}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes dalniPickGlow{0%,100%{box-shadow:0 16px 48px rgba(0,200,150,0.22),0 0 0 1px rgba(0,200,150,0.15)}50%{box-shadow:0 22px 56px rgba(0,200,150,0.38),0 0 36px rgba(0,200,150,0.28)}}
    @keyframes dalniSurpriseTitlePulse{0%,100%{text-shadow:0 0 0 transparent}50%{text-shadow:0 0 26px rgba(0,200,150,0.55),0 0 48px rgba(0,200,150,0.2)}}
    .dalni-surprise-title{animation:dalniSurpriseTitlePulse 2.4s ease-in-out infinite;}
    @keyframes dalniLocateGlow{0%,100%{box-shadow:0 8px 26px rgba(0,200,150,0.38),0 0 0 1px rgba(0,200,150,0.28),0 0 24px rgba(0,200,150,0.12)}50%{box-shadow:0 11px 32px rgba(0,200,150,0.48),0 0 32px rgba(0,200,150,0.18)}}
    .dalni-locate-cta{animation:dalniLocateGlow 3s ease-in-out infinite;}
    @keyframes dalniCtaBreathSoft{
      0%,100%{box-shadow:0 6px 20px rgba(0,200,150,0.22),0 0 0 1px rgba(0,200,150,0.15);}
      50%{box-shadow:0 10px 28px rgba(0,200,150,0.34),0 0 22px rgba(0,200,150,0.12);}
    }
    .dalni-cta-premium-breath{animation:dalniCtaBreathSoft 3.2s ease-in-out infinite;}
    @keyframes dalniFloatSoft{
      0%,100%{transform:translateY(0);}
      50%{transform:translateY(-3px);}
    }
    .dalni-home-suggestion-wrap{animation:dalniFloatSoft 7s ease-in-out infinite;}
    @keyframes dalniShimmerSweep{
      0%{background-position:-120% 0;}
      100%{background-position:220% 0;}
    }
    .dalni-feature-pick-shimmer{position:relative;overflow:hidden;}
    .dalni-feature-pick-shimmer::after{
      content:"";
      position:absolute;
      inset:0;
      z-index:2;
      pointer-events:none;
      background:linear-gradient(105deg,transparent 0%,transparent 40%,rgba(255,255,255,0.06) 50%,transparent 60%,transparent 100%);
      background-size:220% 100%;
      animation:dalniShimmerSweep 5.5s ease-in-out infinite;
      opacity:0.9;
    }
    .dalni-home-mood-chip{
      transition:transform 0.28s cubic-bezier(0.22,1,0.36,1),box-shadow 0.32s ease,border-color 0.28s ease,background 0.28s ease,filter 0.24s ease;
    }
    .dalni-home-mood-chip:hover:not(.dalni-home-mood-chip--active){transform:scale(1.03);filter:brightness(1.06);}
    .dalni-home-mood-chip--active{
      transform:scale(1.07);
      box-shadow:0 0 0 1px rgba(0,232,176,0.45),0 0 24px rgba(0,200,150,0.32),0 4px 16px rgba(0,0,0,0.2);
    }
    .dalni-home-mood-chip:active{transform:scale(0.98);}
    .dalni-search-suggestion-row:last-child{border-bottom:none!important;}
    .dalni-search-suggestion-row:hover{background:rgba(0,200,150,0.08)!important;}
    .dalni-search-suggestion-row:active{background:rgba(0,200,150,0.14)!important;}
    @keyframes dalniHomeSurprisePulse{
      0%,100%{box-shadow:0 6px 22px rgba(0,200,150,0.26),0 0 14px rgba(0,200,150,0.1);}
      50%{box-shadow:0 10px 30px rgba(0,200,150,0.34),0 0 22px rgba(0,200,150,0.14);}
    }
    @keyframes dalniFabRippleTap{
      0%{opacity:0.85;transform:scale(0.65);}
      100%{opacity:0;transform:scale(1.5);}
    }
    .dalni-home-surprise-fab-inner{display:inline-flex;align-items:center;gap:10px;}
    .dalni-home-surprise-fab{
      animation:dalniHomeSurprisePulse 2.8s ease-in-out infinite;
      position:fixed;
      z-index:160;
      bottom:calc(88px + env(safe-area-inset-bottom, 0px));
      min-height:52px;
      padding:12px 18px;
      border-radius:999px;
      border:1px solid rgba(255,255,255,0.28);
      cursor:pointer;
      font-weight:900;
      font-size:0.9rem;
      letter-spacing:0.02em;
      line-height:1.2;
      background:linear-gradient(145deg,#00f0b8,#00c896 40%,#00a078);
      color:#0b0e17;
      backdrop-filter:blur(16px);
      -webkit-backdrop-filter:blur(16px);
      max-width:calc(100vw - 32px);
      transition:filter 0.2s ease, transform 0.18s ease;
      overflow:visible;
    }
    .dalni-home-surprise-fab.dalni-fab-ripple::after{
      content:"";
      position:absolute;
      inset:0;
      border-radius:inherit;
      background:radial-gradient(circle at 50% 50%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 62%);
      opacity:0;
      pointer-events:none;
    }
    .dalni-home-surprise-fab.dalni-fab-ripple:active::after{
      animation:dalniFabRippleTap 0.45s ease-out forwards;
    }
    .dalni-home-surprise-fab:hover{filter:brightness(1.08);}
    .dalni-home-surprise-fab:active{filter:brightness(0.94);transform:scale(0.97);}
    /* inline-start = leading edge: LTR left, RTL right (thumb-friendly) */
    .dalni-home-surprise-fab{
      left:auto;
      right:auto;
      inset-inline-start:max(14px, env(safe-area-inset-inline-start, 0px));
    }
    .home-landing{padding-bottom:52px;}
    @media (min-width: 1024px){
      .layout-root--web .dalni-home-surprise-fab{bottom:max(22px, env(safe-area-inset-bottom, 0px)) !important;}
    }
    @keyframes dalniDiceShake{0%,100%{transform:rotate(0deg) translateY(0)}20%{transform:rotate(-14deg) translateY(-3px)}40%{transform:rotate(12deg) translateY(2px)}60%{transform:rotate(-10deg) translateY(-2px)}80%{transform:rotate(8deg) translateY(1px)}}
    .dalni-surprise-dice{display:inline-block;animation:dalniDiceShake 0.42s ease-in-out infinite;transform-origin:50% 60%;}
    .dalni-surprise-dice-static{display:inline-block;}
    .bottom-tab-pick{transition:transform 0.2s ease, box-shadow 0.22s ease, filter 0.2s ease;}
    .bottom-tab-pick:hover{transform:translateY(-1px);filter:brightness(1.05);}
    .bottom-tab-pick:active{transform:scale(0.96);}
    .dalni-search-glass{
      backdrop-filter:blur(22px) saturate(145%);
      -webkit-backdrop-filter:blur(22px) saturate(145%);
      transition:box-shadow 0.28s ease, border-color 0.28s ease, transform 0.22s ease;
    }
    .dalni-search-glass:focus-within{
      box-shadow:0 0 0 1.5px rgba(0,200,150,0.35), 0 12px 40px rgba(0,0,0,0.32) !important;
      border-color:rgba(0,200,150,0.38) !important;
    }
    .dalni-play-cta{
      transition:transform 0.22s ease, box-shadow 0.28s ease, filter 0.22s ease;
    }
    .dalni-play-cta:hover{
      transform:translateY(-2px);
      filter:brightness(1.08);
      box-shadow:0 16px 44px rgba(0,200,150,0.58), 0 0 32px rgba(0,200,150,0.35) !important;
    }
    .dalni-play-cta:active{transform:translateY(0) scale(0.98);}
    .dalni-feature-pick{transition:transform 0.32s cubic-bezier(0.22,1,0.36,1), box-shadow 0.32s ease, filter 0.28s ease;}
    .dalni-feature-pick:hover{
      transform:translateY(-4px) scale(1.01);
      z-index:1;
      box-shadow:0 20px 48px rgba(0,200,150,0.18), 0 16px 44px rgba(0,0,0,0.42) !important;
      filter:brightness(1.03);
    }
    .dalni-feature-pick:active{transform:translateY(-1px) scale(0.995);}
    .home-cat-card{transition:transform 0.24s cubic-bezier(0.22,1,0.36,1), box-shadow 0.24s ease;}
    .home-cat-card:hover{transform:scale(1.03);}
    @keyframes dalniFabQuizPulse{
      0%,100%{box-shadow:0 8px 28px rgba(0,200,150,0.42),0 0 0 0 rgba(0,200,150,0.35);}
      50%{box-shadow:0 14px 40px rgba(0,200,150,0.55),0 0 36px 14px rgba(0,200,150,0.28);}
    }
    .dalni-fab-quiz{
      animation:dalniFabQuizPulse 2.3s ease-in-out infinite;
      transition:transform 0.2s ease, filter 0.2s ease;
      border:1px solid rgba(255,255,255,0.22) !important;
      backdrop-filter:blur(10px);
      -webkit-backdrop-filter:blur(10px);
    }
    .dalni-fab-quiz:hover{transform:scale(1.06);filter:brightness(1.08);}
    .dalni-fab-quiz:active{transform:scale(0.94);}
    .directory-cat-chip{transition:transform 0.2s ease, box-shadow 0.22s ease, background 0.2s ease, color 0.2s ease, border-color 0.2s ease;}
    .directory-cat-chip:hover:not(:disabled){transform:scale(1.04);}
    .directory-cat-chip:active{transform:scale(0.97);}
    .directory-feature-chip{transition:transform 0.2s ease, box-shadow 0.22s ease, background 0.2s ease, color 0.2s ease, border-color 0.2s ease;}
    .directory-feature-chip:hover:not(:disabled){transform:scale(1.03);}
    .directory-feature-chip:active{transform:scale(0.97);}
    #hamburger-nav-panel{animation:fadeUp 0.26s ease both;}
    .card-press:active{transform:scale(0.97);opacity:0.94;}
    .chip:hover{border-color:#00c896!important;color:#00c896!important;background:rgba(0,200,150,0.08)!important;}
    .search-box:focus-within{border-color:rgba(0,200,150,0.42)!important;}
    .spin{width:18px;height:18px;border:2.5px solid rgba(11,14,23,0.25);border-top-color:#0b0e17;border-radius:50%;animation:spin 0.7s linear infinite;}
    select option{background:${t.surface}!important;color:${t.text}!important;}
    ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:${t.border2};border-radius:4px;}
    .leaflet-container{width:100%;height:100%;min-height:300px;border-radius:16px;z-index:1;touch-action:none;-webkit-tap-highlight-color:transparent;}
    .place-detail-map .leaflet-container{min-height:0!important;height:100%!important;border-radius:14px;touch-action:pan-x pan-y pinch-zoom;}
    .place-detail-map .leaflet-control-container .leaflet-control{margin-top:8px;}
    /* Leaflet يفترض content-box — border-box على * يفسد البلاط والتحكم */
    .leaflet-container,.leaflet-container *,.leaflet-popup,.leaflet-popup *{box-sizing:content-box!important;}
    .h-scroll{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 12px;margin:0 -4px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:thin;}
    .h-scroll::-webkit-scrollbar{height:4px;}
    .h-scroll > *{scroll-snap-align:start;}
    .week-picks-swiper{display:flex;gap:16px;overflow-x:auto;overflow-y:hidden;padding:8px 4px 18px;margin:0 -16px;padding-inline:16px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:thin;touch-action:pan-x;}
    .week-picks-swiper::-webkit-scrollbar{height:5px;}
    .week-picks-swiper::-webkit-scrollbar-thumb{background:${t.border2};border-radius:4px;}
    .week-picks-swiper > article{scroll-snap-align:center;flex:0 0 min(86vw,360px);max-width:360px;}
    .nearby-picks-noscroll{scrollbar-width:none;-ms-overflow-style:none;}
    .nearby-picks-noscroll::-webkit-scrollbar{display:none;height:0;width:0;}
    .home-header-row{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px;}
    .home-header-row--web{
      display:grid!important;
      grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);
      align-items:start;
      column-gap:12px;
    }
    .home-header-row--web > *:nth-child(1){grid-column:1;min-width:0;}
    .home-header-row--web > .home-header-center{grid-column:2;justify-self:center;max-width:min(100%,520px);}
    .home-header-row--web > .home-header-icons{grid-column:3;justify-self:end;}
    .home-header-center{flex:1 1 160px;min-width:0;text-align:center;}
    .home-header-icons{display:flex;align-items:center;gap:8px;flex-shrink:0;}
    @media (max-width: 440px){
      .home-header-row:not(.home-header-row--web) .home-header-center{flex:1 1 100%;order:3;padding-top:4px;}
      .home-header-row:not(.home-header-row--web) .home-header-icons{order:2;margin-inline:auto;}
      .home-header-row:not(.home-header-row--web) .home-header-burger{order:1;}
    }
    .map-filter-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
    @media (max-width: 520px){
      .map-filter-row .map-filter-search{flex:1 1 100%;min-width:0!important;width:100%;}
      .map-filter-row .map-filter-select{flex:1 1 calc(50% - 4px);min-width:0;max-width:100%;}
    }
    @media (max-width: 480px){
      .week-picks-swiper{padding-inline:max(12px, env(safe-area-inset-left, 0px))!important;margin-inline:0!important;}
      .week-picks-swiper > article{flex:0 0 min(88vw, 340px);max-width:min(88vw, 340px);}
      .h-scroll{gap:10px;padding-inline:max(2px, env(safe-area-inset-left, 0px)) max(2px, env(safe-area-inset-right, 0px));}
    }
    @media (max-width: 400px){
      .leaflet-container{min-height:260px!important;}
      .bottom-tab-label{font-size:0.52rem!important;line-height:1.15;}
    }
    @media (max-width: 360px){
      .nav-brand-text{display:none;}
    }
    /* —— Web: شريط علوي + فوتر، بدون bottom nav على الشاشات الواسعة —— */
    .nav-web-links{display:none;flex:1;justify-content:center;align-items:center;gap:2px;min-width:0;padding:0 8px;}
    .nav-web-links--pro{
      background:color-mix(in srgb, ${t.surface} 80%, transparent);
      border:1px solid ${t.border};
      border-radius:999px;
      box-shadow:0 10px 24px rgba(0,0,0,0.08);
      padding:6px;
    }
    .nav-brand-pill{
      padding:6px 10px;
      border-radius:999px;
      background:color-mix(in srgb, ${t.surface} 86%, transparent);
      border:1px solid ${t.border};
      box-shadow:0 8px 18px rgba(0,0,0,0.08);
    }
    .layout-root--web .nav-web-links{
      display:flex;
      flex-wrap:wrap;
      row-gap:4px;
      overflow-x:auto;
      -webkit-overflow-scrolling:touch;
      scrollbar-width:thin;
      padding:0 4px;
    }
    .layout-root--web .nav-web-link{
      padding:6px 10px;
      border-radius:10px;
      font-size:0.72rem;
      font-weight:700;
      text-decoration:none;
      white-space:nowrap;
      color:${t.text};
      transition:background 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
    }
    .layout-root--web .nav-web-link:hover{
      background:rgba(0,200,150,0.12);
      color:#00c896!important;
      transform:translateY(-1px);
    }
    .layout-root--web .nav-web-link.is-active{
      background:linear-gradient(135deg, rgba(0,200,150,0.24), rgba(0,200,150,0.1));
      color:#00c896!important;
      box-shadow:0 8px 20px rgba(0,200,150,0.22);
    }
    @media (min-width: 1024px){
      .layout-root--web .nav-web-links{flex-wrap:nowrap;padding:0 8px;}
      .layout-root--web .bottom-tab-bar{display:none!important;}
      .layout-root--web .layout-outlet{padding-bottom:max(28px, env(safe-area-inset-bottom, 0px))!important;}
      .layout-root--web .app-footer{padding-bottom:28px!important;}
      .layout-root--web .home-category-cards{
        display:grid;
        grid-template-columns:repeat(auto-fill, minmax(112px, 1fr));
        gap:14px;
        overflow:visible;
        padding:4px 0 18px;
        margin:0 auto;
        max-width:960px;
        scroll-snap-type:none;
      }
      .layout-root--web .home-category-cards > a{
        width:100%;
        max-width:160px;
        justify-self:center;
        height:122px;
      }
      .layout-root--web .week-picks-swiper{
        display:grid;
        grid-template-columns:repeat(4, minmax(0, 1fr));
        gap:16px;
        overflow:visible;
        margin:0 auto;
        padding:12px 0 22px;
        max-width:1100px;
        scroll-snap-type:none;
      }
      .layout-root--web .week-picks-swiper > article{
        flex:none!important;
        width:100%!important;
        max-width:none!important;
      }
      .layout-root--web .nav-web-link{
        padding:8px 14px;
        border-radius:12px;
        font-size:0.82rem;
        font-weight:700;
        text-decoration:none;
        white-space:nowrap;
        transition:background 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
      }
      .layout-root--web .nav-web-link:hover{background:rgba(0,200,150,0.12);color:#00c896!important;transform:translateY(-1px);}
    }
  `;
  return <style>{css}</style>;
}
