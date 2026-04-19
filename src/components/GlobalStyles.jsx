import { T } from "../theme.js";

export function GlobalStyles({ theme }) {
  const t = T[theme];
  const css = `
    *{box-sizing:border-box;margin:0;padding:0;}
    @keyframes cardIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes blink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(1.5)}}
    @keyframes spin{to{transform:rotate(360deg)}}
    .chip:hover{border-color:#00c896!important;color:#00c896!important;background:rgba(0,200,150,0.08)!important;}
    .search-box:focus-within{border-color:rgba(0,200,150,0.42)!important;}
    .spin{width:18px;height:18px;border:2.5px solid rgba(11,14,23,0.25);border-top-color:#0b0e17;border-radius:50%;animation:spin 0.7s linear infinite;}
    select option{background:${t.surface}!important;color:${t.text}!important;}
    ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:${t.border2};border-radius:4px;}
    .leaflet-container{width:100%;height:100%;min-height:280px;border-radius:16px;z-index:1;touch-action:none;-webkit-tap-highlight-color:transparent;}
    .place-detail-map .leaflet-container{min-height:0!important;height:100%!important;border-radius:14px;}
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
  `;
  return <style>{css}</style>;
}
