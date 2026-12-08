/* 제주 5대 메가프로젝트 — 자체 포함(SVG) 지도. 외부 API·키·네트워크 불필요. */
const COLORS = Object.assign({
  robotaxi: '#e07b39',
  ebike: '#2e8b57',
  eaas: '#2e5395',
  dc: '#7b4fa6',
  pork: '#c0504d',
}, window.MAP_COLORS || {});

/* 단순화된 제주 해안선 (lng, lat) — 시계 방향
   북동 해안(제주항→삼양→조천→함덕) 실측 보정: 제주항 33.527·삼양발전소 해안 33.536·함덕 33.543 */
const JEJU_OUTLINE = [
  [126.29, 33.43], [126.265, 33.455], [126.28, 33.463], [126.31, 33.468],
  [126.36, 33.49], [126.44, 33.505], [126.49, 33.510], [126.533, 33.527],
  [126.568, 33.525], [126.594, 33.536], [126.630, 33.540], [126.660, 33.543],
  [126.690, 33.547], [126.72, 33.544], [126.76, 33.533], [126.80, 33.52],
  [126.88, 33.50], [126.94, 33.47], [126.93, 33.42], [126.88, 33.35],
  [126.81, 33.28], [126.74, 33.24], [126.66, 33.23], [126.56, 33.23],
  [126.45, 33.23], [126.36, 33.25], [126.28, 33.26], [126.21, 33.27],
  [126.17, 33.31], [126.19, 33.36], [126.24, 33.39],
];

/* ── 랜드마크(참조 지물, 회색 마름모) — 프로젝트 마커의 입지 근거를 지도에 직접 표시 ── */
const LANDMARKS = [
  { lng: 126.5940, lat: 33.5270, label: '제주화력발전소 · 동제주 변환소(HVDC #3)' },
];

/* ── 4대 허브: 로보택시 무인 FMS 허브 = EaaS 초급속 허브 입지 공유 ── */
const HUBS4 = [
  { lng: 126.4931, lat: 33.5000, name: '제주국제공항', cat: '모빌리티·상용 거점' },
  { lng: 126.5330, lat: 33.5150, name: '제주항·버스터미널', cat: '공공·교통 거점' },
  { lng: 126.5350, lat: 33.4890, name: '연동·시청 생활권', cat: '생활·업무 거점' },
  { lng: 126.4086, lat: 33.2492, name: '중문관광단지', cat: '관광·숙박 거점' },
];

/* ── 융합 모빌리티 허브 800개소 — 4대 권역
      (전기자전거 스마트 스테이션 = 로보택시 완속 7kW + EaaS 저속충전 공동 입지) ── */
const FUSED = [
  { lng: 126.5600, lat: 33.5080, name: '제주시 권역', n: '320개소', e: '4,500대' },
  { lng: 126.4400, lat: 33.2550, name: '중문·서귀포 권역', n: '200개소', e: '2,500대' },
  { lng: 126.6595, lat: 33.5227, name: '동부 해안 권역', n: '140개소', e: '1,500대' },
  { lng: 126.3020, lat: 33.4400, name: '서부 해안 권역', n: '140개소', e: '1,500대' },
];

const PROJECT_MARKERS = [
  /* ① 로보택시 — 4대 허브 + 융합 모빌리티 허브(800개소) */
  ...HUBS4.map(h => ({ g: 'robotaxi', lng: h.lng, lat: h.lat,
    t: '로보택시 허브 — ' + h.name + ' (' + h.cat + ')',
    d: '무인 FMS·O&M 허브: 충전·세차·점검 자동화, 25:1 원격관제, 동적 배차 기지' })),
  ...FUSED.map(f => ({ g: 'robotaxi', lng: f.lng, lat: f.lat,
    t: '융합 모빌리티 허브 ' + f.name + ' (' + f.n + ')',
    d: '로보택시 완속충전(7kW) + 전기자전거 스테이션 + EaaS 저속충전 공동 입지 — 도내 총 800개소' })),
  /* ② 전기자전거 — 융합 모빌리티 허브(800개소) 4대 권역 */
  ...FUSED.map(f => ({ g: 'ebike', lng: f.lng, lat: f.lat,
    t: '융합 모빌리티 허브 ' + f.name + ' — 스마트 스테이션 ' + f.n,
    d: '전기자전거 ' + f.e + ' 배치 · DOOH 패널·배터리 스왑 내장 · 로보택시 완속·EaaS 저속충전 동시 입지(합계 800개소)' })),
  /* ③ EaaS — 로보택시 4대 허브 초급속 + 융합 허브 저속충전 */
  ...HUBS4.map(h => ({ g: 'eaas', lng: h.lng, lat: h.lat,
    t: '초급속 허브(350kW) — ' + h.name,
    d: '로보택시 4대 허브 직결 초급속 · ESS 병합 부하 분산 — 렌터카·로보택시·관광 병목 해소' })),
  ...FUSED.map(f => ({ g: 'eaas', lng: f.lng, lat: f.lat,
    t: '저속 충전 허브 — 융합 모빌리티 허브 ' + f.name + ' (' + f.n + ')',
    d: '생활권 저속 충전 · OCPP 2.0.1 통합 관제, 가동률 95% 이행' })),
  /* ④ DC 클러스터 — 제주화력발전소(126.5940, 33.5345) 우측편(동측) 해안 부지 */
  { g: 'dc', lng: 126.6180, lat: 33.5260, t: '삼양동 발전소 우측편 — DC 클러스터 부지',
    d: '첨단과학기술단지 제3단지(삼양-조천) · 앵커 40MW(1.2조 원) → 2.4GW · Tri-Powered 수전(154kV AC + 150kV DC + BESS) · 제주화력발전소·동제주 변환소·HVDC #3 연접(회색 마름모 우측 해안)' },
  { g: 'dc', lng: 126.3200, lat: 33.4480, t: '애월항 LNG 냉열 연계',
    d: '연 35만 톤 초저온 냉열 공급 — 냉각 전력 37% 중 30% 절감, 폐열 스마트팜 재공급' },
  /* ⑤ 블랙원 — 금악 지역 마을 목장 */
  { g: 'pork', lng: 126.3200, lat: 33.3940, t: '금악 마을 목장 — 클러스터 부지',
    d: '15ha 단일 부지(상시 35,000두·연 출하 6.5~7.5만 두) · 무자본 위탁사육 입점 · Zero-Odor·RE100(태양광 3MW+바이오가스)' },
];
if (window.MAP_MARKERS_EXTRA) PROJECT_MARKERS.push(...window.MAP_MARKERS_EXTRA);

const SVG_NS = 'http://www.w3.org/2000/svg';
const VB = { x: 126.08, y: 33.10, w: 0.95, h: 0.58 };  // lng/lat viewBox
/* 지오렌더 보정 — ① 남북 반전: SVG y축은 아래로 증가 → 위도를 반전해야 북쪽이 위
   ② 동서 길이 보정: 위도 33.45°에서 경도 1° ≈ 92.6km(위도 1° ≈ 111km) → cos φ 압축 */
const KX = Math.cos(33.45 * Math.PI / 180);
const Y = lat => (VB.y * 2 + VB.h) - lat;
const X = lng => VB.x + (lng - VB.x) * KX;

function initJejuSvgMap() {
  const host = document.getElementById('jeju-svgmap');
  if (!host) return;
  const filter = window.FILTER_PROJECT || null;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w * KX} ${VB.h}`);
  svg.setAttribute('class', 'jeju-svg');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  // 바다
  const sea = document.createElementNS(SVG_NS, 'rect');
  sea.setAttribute('x', VB.x); sea.setAttribute('y', VB.y);
  sea.setAttribute('width', VB.w); sea.setAttribute('height', VB.h);
  sea.setAttribute('fill', '#e7f0f8');
  svg.appendChild(sea);

  // 섬
  const outline = JEJU_OUTLINE.map(pt => X(pt[0]) + ',' + Y(pt[1])).join(' ');
  const island = document.createElementNS(SVG_NS, 'polygon');
  island.setAttribute('points', outline);
  island.setAttribute('fill', '#eef2e8');
  island.setAttribute('stroke', '#7fa3d8');
  island.setAttribute('stroke-width', '0.006');
  svg.appendChild(island);

  // 한라산
  const halla = document.createElementNS(SVG_NS, 'polygon');
  halla.setAttribute('points', X(126.5300) + ',' + Y(33.3720) + ' ' + X(126.5080) + ',' + Y(33.3520) + ' ' + X(126.5520) + ',' + Y(33.3520));
  halla.setAttribute('fill', '#8d9b7a');
  halla.setAttribute('opacity', '0.85');
  halla.setAttribute('cursor', 'pointer');
  svg.appendChild(halla);
  halla.addEventListener('click', () => {
    if (detail) detail.innerHTML = '<b>한라산 (1,947m)</b><br>도내 중앙 고지대 — 중산간 지역 참조 지물';
  });

  // 랜드마크 (참조 지물 — 발전소·변환소 등 입지 근거)
  LANDMARKS.forEach(l => {
    const r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('x', X(l.lng) - 0.005); r.setAttribute('y', Y(l.lat) - 0.005);
    r.setAttribute('width', '0.010'); r.setAttribute('height', '0.010');
    r.setAttribute('fill', '#8d97a8'); r.setAttribute('opacity', '0.9');
    r.setAttribute('transform', 'rotate(45 ' + X(l.lng) + ' ' + Y(l.lat) + ')');
    r.setAttribute('cursor', 'pointer');
    svg.appendChild(r);
    r.addEventListener('click', () => {
      if (detail) detail.innerHTML = '<b>기준 지물 — ' + l.label + '</b><br>삼양-조천 지구 DC 클러스터 입지의 전력 인프라 기준점';
    });
  });

  // 거점 마커 + 라벨
  const detail = document.getElementById('svgmap-detail');
  const markers = [];
  PROJECT_MARKERS.forEach((m, i) => {
    if (filter && m.g !== filter) return;
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'site-marker');
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', X(m.lng)); c.setAttribute('cy', Y(m.lat));
    c.setAttribute('r', '0.0085');
    c.setAttribute('fill', COLORS[m.g]);
    c.setAttribute('stroke', '#fff');
    c.setAttribute('stroke-width', '0.003');
    c.setAttribute('cursor', 'pointer');
    g.setAttribute('data-g', m.g);
    g.appendChild(c);
    g.addEventListener('click', () => {
      markers.forEach(x => x.g.setAttribute('opacity', '1'));
      g.setAttribute('opacity', '0.55');
      if (detail) detail.innerHTML = `<b>${m.t}</b><br>${m.d}`;
      markers.forEach(x => { if (x.g !== g) x.g.setAttribute('opacity', '1'); });
    });
    g.addEventListener('mouseenter', () => c.setAttribute('r', '0.0105'));
    g.addEventListener('mouseleave', () => c.setAttribute('r', '0.0085'));
    svg.appendChild(g);
    markers.push({ g, c });
  });

  host.appendChild(svg);

  // 범례
  const legend = document.createElement('div');
  legend.className = 'svg-legend';
  const rows = window.MAP_LEGEND || [
    ['robotaxi', '① 로보택시 1만 대 & V2G·상생 SPC'],
    ['ebike', '② 전기자전거 1만 대 & 스마트 스트리트 퍼니처'],
    ['eaas', '③ EaaS 스마트 충전 인프라 고도화'],
    ['dc', '④ 동북아 그린 AI 데이터센터 클러스터'],
    ['pork', '⑤ 블랙원 AI 스마트 축산 클러스터'],
  ];
  legend.innerHTML = '<b>범례</b>' + rows.map(r =>
    `<div class="row" data-g="${r[0]}"><span class="dot" style="background:${COLORS[r[0]]}"></span>${r[1]}</div>`).join('');
  host.parentElement.insertBefore(legend, host);
  legend.querySelectorAll('.row').forEach(row => {
    row.style.cursor = 'pointer';
    row.addEventListener('click', () => {
      const g = row.dataset.g;
      markers.forEach(x => x.g.style.display = (x.g.dataset.g === g) ? '' : 'none');
    });
  });
}

function textEl(x, y, s, size, color, anchor) {
  const t = document.createElementNS(SVG_NS, 'text');
  t.setAttribute('x', x); t.setAttribute('y', y);
  t.setAttribute('font-size', size); t.setAttribute('fill', color);
  if (anchor) t.setAttribute('text-anchor', anchor);
  t.textContent = s;
  return t;
}

document.addEventListener('DOMContentLoaded', initJejuSvgMap);
