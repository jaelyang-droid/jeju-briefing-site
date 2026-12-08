/* 제주 5대 메가프로젝트 위치 지도 (Leaflet + OpenStreetMap) */
const COLORS = {
  robotaxi: '#e07b39',
  ebike: '#2e8b57',
  eaas: '#2e5395',
  dc: '#7b4fa6',
  pork: '#c0504d',
};

const PROJECT_MARKERS = [
  // ① 로보택시 (주황)
  { g: 'robotaxi', lat: 33.5009, lng: 126.5312, t: '① 로보택시 — SPC 본사·통합관제센터 (제주시)', d: '1만 대 플릿 운영·25:1 원격관제·상생 SPC 본부' },
  { g: 'robotaxi', lat: 33.5350, lng: 126.7500, t: '① 로보택시 — 분산에너지 특구 V2G 36MW 연계', d: '로보택시 플릿 ↔ V2G 출력제어 흡수 (김녕·조천 방면)' },
  { g: 'robotaxi', lat: 33.5064, lng: 126.4914, t: '① 로보택시 — 제주공항 K-EV 거점', d: '렌터카 18,000대 총량 치환·공항 급속 인프라' },
  // ② 전기자전거 (초록)
  { g: 'ebike', lat: 33.5150, lng: 126.5600, t: '② 전기자전거 — 제주시 동부 생활권 4,500대 / 320개소', d: '공항·항만·노형·연동·삼화지구 통근·통학 허브' },
  { g: 'ebike', lat: 33.2475, lng: 126.4054, t: '② 전기자전거 — 서귀포 동부·중문관광단지 2,500대 / 200개소', d: '혁신도시·올레시장·중문특구 순환망' },
  { g: 'ebike', lat: 33.5227, lng: 126.6595, t: '② 전기자전거 — 동부 해안 권역 1,500대 / 140개소', d: '함덕·월정·세화·성산·표선 해안도로 관광벨트' },
  { g: 'ebike', lat: 33.4622, lng: 126.3124, t: '② 전기자전거 — 서부 해안 권역 1,500대 / 140개소', d: '애월·한림·협재·모슬포·영어교육도시 연계망' },
  // ③ EaaS (파랑)
  { g: 'eaas', lat: 33.5064, lng: 126.4914, t: '③ EaaS — 제주공항 초급속 허브 (350kW)', d: '렌터카·관광객 집중 거점 병목 해소' },
  { g: 'eaas', lat: 33.5260, lng: 126.5260, t: '③ EaaS — 제주항 복합 에너지 스테이션', d: '공공·교통 거점 (급속 50% 믹스)' },
  { g: 'eaas', lat: 33.2475, lng: 126.4054, t: '③ EaaS — 중문 관광·숙박 거점', d: '호텔·리조트 옥외 주차장 대상 초급속 믹스' },
  { g: 'eaas', lat: 33.5009, lng: 126.5430, t: '③ EaaS — 생활·업무 거점 (기축 공동주택)', d: '신축 5%·기축 2% 의무설치 대응 스마트 완속' },
  // ④ DC 클러스터 (보라)
  { g: 'dc', lat: 33.5200, lng: 126.6300, t: '④ 그린 AI DC — 첨단과학기술단지 제2단지', d: 'AI·AX 생태계 연계, 앵커 40MW 후보지' },
  { g: 'dc', lat: 33.5400, lng: 126.6600, t: '④ 그린 AI DC — 제3단지 삼양-조천 지구', d: '에너지·송전 인프라 인접, 2.4GW 확장 부지' },
  { g: 'dc', lat: 33.4630, lng: 126.3020, t: '④ 그린 AI DC — 애월항 LNG 기지 (냉열 연계)', d: '연 35만 톤 LNG 냉열로 냉각 전력 37% 중 30% 절감' },
  // ⑤ 블랙원 축산 (빨강)
  { g: 'pork', lat: 33.4000, lng: 126.5500, t: '⑤ 블랙원 — 15ha 클러스터 후보지 (중산간)', d: '상시 35,000두·연간 출하 65,000~75,000두 단일 부지' },
  { g: 'pork', lat: 33.4000, lng: 126.4200, t: '⑤ 블랙원 — 통합 바이오가스·RE100 플랜트', d: '분뇨 200톤/일 100% 처리 + 태양광 3MW' },
];

function initJejuMap() {
  const map = L.map('jeju-map', { scrollWheelZoom: false }).setView([33.40, 126.53], 10);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 18,
    subdomains: 'abcd',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  }).addTo(map);

  const filter = window.FILTER_PROJECT || null;   // 브리핑 페이지: 해당 사업 마커만 표시
  const groups = {};
  PROJECT_MARKERS.forEach(m => {
    if (filter && m.g !== filter) return;
    const icon = L.divIcon({
      className: 'pin',
      html: `<div style="background:${COLORS[m.g]};width:22px;height:22px;border-radius:50%;
              border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.45)"></div>`,
      iconSize: [22, 22], iconAnchor: [11, 11],
    });
    const mk = L.marker([m.lat, m.lng], { icon }).addTo(map)
      .bindPopup(`<b>${m.t}</b><br><span style="font-size:12.5px">${m.d}</span>`);
    (groups[m.g] = groups[m.g] || []).push(mk);
  });

  const legend = L.control({ position: 'topright' });
  legend.onAdd = function () {
    const div = L.DomUtil.create('div', 'legend');
    const rows = [
      ['robotaxi', '① 로보택시 1만 대 & V2G·상생 SPC'],
      ['ebike', '② 전기자전거 1만 대 & 스마트 스트리트 퍼니처'],
      ['eaas', '③ EaaS 스마트 충전 인프라 고도화'],
      ['dc', '④ 동북아 그린 AI 데이터센터 클러스터'],
      ['pork', '⑤ 블랙원 AI 스마트 축산 클러스터'],
    ];
    div.innerHTML = '<b>5대 메가프로젝트 위치</b>' +
      rows.map(r => `<div class="row"><span class="dot" style="background:${COLORS[r[0]]}"></span>${r[1]}</div>`).join('');
    return div;
  };
  legend.addTo(map);

  // 범례 클릭 시 해당 프로젝트 마커만 토글
  setTimeout(() => {
    const el = legend.getContainer();
    el.style.cursor = 'pointer';
    el.addEventListener('click', () => {
      const visible = Object.values(groups)[0] && map.hasLayer(Object.values(groups)[0][0]);
      Object.values(groups).forEach(arr => arr.forEach(mk => visible ? map.removeLayer(mk) : mk.addTo(map)));
      if (!visible) map.setView([33.40, 126.53], 10);
    });
  }, 100);
}

document.addEventListener('DOMContentLoaded', initJejuMap);
