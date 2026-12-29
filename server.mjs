import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Optional live Supabase REST sync (zero-cost free tier when env vars are provided)
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

const SEED_TALENTS = [
  {
    id: 't1',
    name: '박정훈',
    phone: '010-9102-3341',
    trade: '반도체 특수배관',
    grade: '기공',
    years: 11,
    wage: 28,
    region: '평택·고덕 (삼성 P3/P4)',
    availDate: '2027-01-05',
    housing: '숙소 불필요 (자택 통근)',
    car: '자차 보유 (출퇴근 가능)',
    certs: ['건설업 기초안전보건교육 이수증', '삼성 평택/기흥 안전이수(G-Pass)', '특수용접기능사(TIG/오비탈)'],
    history: '삼성 평택 P3/P4 클린룸 SUS 특수 가스배관 오비탈 용접 6년, 화성 17라인 5년',
    available: true,
    optionalConsent: true,
    suppressedUntil: null,
    contacted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 't2',
    name: '이서연',
    phone: '010-5518-2910',
    trade: '안전관리자',
    grade: '대리~과장급 관리자',
    years: 7,
    wage: 25,
    region: '용인·처인 (SK 클러스터)',
    availDate: '2027-01-15',
    housing: '숙소 불필요 (자택 통근)',
    car: '자차 보유 (출퇴근 가능)',
    certs: ['건설업 기초안전보건교육 이수증', 'SK하이닉스/에코플랜트 안전이수', '산업안전기사/산업기사'],
    history: 'SK에코플랜트 이천 M16·용인 1차 협력사 안전 선임 7년, TBM·위험성평가·PTW 총괄',
    available: true,
    optionalConsent: true,
    suppressedUntil: null,
    contacted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 't3',
    name: '최도현',
    phone: '010-7740-1129',
    trade: '클린룸 덕트(Duct)',
    grade: '반장/팀장',
    years: 13,
    wage: 30,
    region: '평택·용인 양쪽 가능',
    availDate: '2027-01-08',
    housing: '숙소비 지원 시 자체 해결',
    car: '자차 보유 (출퇴근 가능)',
    certs: ['건설업 기초안전보건교육 이수증', '삼성 평택/기흥 안전이수(G-Pass)'],
    history: '삼성물산 평택 P4·기흥 FAB 클린룸 공조/배기 덕트 반장 (5인 팀 리딩 경험)',
    available: true,
    optionalConsent: true,
    suppressedUntil: null,
    contacted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 't4',
    name: '정우성',
    phone: '010-3321-8894',
    trade: 'QA/QC',
    grade: '대리~과장급 관리자',
    years: 8,
    wage: 26,
    region: '평택·고덕 (삼성 P3/P4)',
    availDate: '2027-01-20',
    housing: '숙소 불필요 (자택 통근)',
    car: '자차 보유 (출퇴근 가능)',
    certs: ['건설업 기초안전보건교육 이수증', '삼성 평택/기흥 안전이수(G-Pass)', '비파괴/QA·QC 자격'],
    history: '삼성E&A·평택 반도체 유틸리티 배관 QA/QC (ITP·WPS·RT/PT 검측 및 준공서류)',
    available: true,
    optionalConsent: true,
    suppressedUntil: null,
    contacted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 't5',
    name: '한지호',
    phone: '010-6289-4021',
    trade: '전기·계장',
    grade: '기공',
    years: 6,
    wage: 25,
    region: '용인·처인 (SK 클러스터)',
    availDate: '2027-01-12',
    housing: '숙소 제공 필수 (1인실/2인실)',
    car: '자차 보유 (출퇴근 가능)',
    certs: ['건설업 기초안전보건교육 이수증', 'SK하이닉스/에코플랜트 안전이수', '전기기사/기능사'],
    history: 'SK 청주 M15X·이천 FAB 케이블 트레이 및 계장 결선·루프테스트',
    available: true,
    optionalConsent: true,
    suppressedUntil: null,
    contacted: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 't6',
    name: '강태영',
    phone: '010-2093-5517',
    trade: '공무·시공관리',
    grade: '차장~소장급 관리자',
    years: 14,
    wage: 32,
    region: '평택·용인 양쪽 가능',
    availDate: '2027-02-01',
    housing: '숙소 불필요 (자택 통근)',
    car: '자차 보유 (출퇴근 가능)',
    certs: ['건설업 기초안전보건교육 이수증', '삼성 평택/기흥 안전이수(G-Pass)', '배관기능사/산업기사'],
    history: '삼성물산·SK에코플랜트 1차 협력사 하이테크 기계설비 공무(기성·설계변경·도면검토)',
    available: true,
    optionalConsent: true,
    suppressedUntil: null,
    contacted: false,
    createdAt: new Date().toISOString()
  }
];

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ passMode: 'free', talents: SEED_TALENTS }, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDb(db) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function maskName(name) {
  if (!name || name.length < 2) return name || '';
  return name[0] + '*' + (name.length > 2 ? name.slice(2) : '');
}

function maskPhone(phone) {
  return String(phone || '').replace(/(\d{3})-?(\d{3,4})-?(\d{4})/, '$1-****-$3');
}

function sanitizeTalentForClient(t) {
  // Privacy rule (#87/#89/#90): NEVER expose raw phone/name in public B2B list until candidate explicitly accepts
  return {
    id: t.id,
    name: maskName(t.name),
    phone: maskPhone(t.phone),
    trade: t.trade,
    grade: t.grade,
    years: t.years,
    wage: t.wage,
    region: t.region,
    availDate: t.availDate,
    housing: t.housing,
    car: t.car,
    certs: t.certs,
    history: t.history,
    available: t.available,
    suppressedUntil: t.suppressedUntil,
    contacted: !!t.contacted,
    contactRevealed: false
  };
}

async function syncToSupabase(entry) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return { synced: false, reason: 'local_db_only' };
  const res = await fetch(`${SUPABASE_URL}/rest/v1/talents`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({
      name: entry.name,
      phone: entry.phone,
      trade: entry.trade,
      grade: entry.grade,
      years: entry.years,
      wage_manwon: entry.wage,
      region: entry.region,
      avail_date: entry.availDate || null,
      housing: entry.housing,
      car: entry.car,
      certs: entry.certs,
      history: entry.history,
      available: entry.available,
      optional_consent: true
    })
  });
  return { synced: res.ok, status: res.status };
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 2_000_000) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { reject(e); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  // Health & DB mode check
  if (req.method === 'GET' && pathname === '/api/health') {
    const db = readDb();
    return sendJson(res, 200, {
      ok: true,
      dbMode: SUPABASE_URL ? 'supabase+local' : 'local_json_db',
      talentCount: db.talents.length,
      passMode: db.passMode
    });
  }

  // List talents (masked server-side!)
  if (req.method === 'GET' && pathname === '/api/talents') {
    const db = readDb();
    return sendJson(res, 200, {
      passMode: db.passMode,
      dbMode: SUPABASE_URL ? 'supabase+local' : 'local_json_db',
      talents: db.talents.map(t => sanitizeTalentForClient(t, db.passMode))
    });
  }

  // Register talent (requires optionalConsent === true)
  if (req.method === 'POST' && pathname === '/api/talents') {
    try {
      const body = await parseBody(req);
      if (!body.optionalConsent) {
        return sendJson(res, 400, { error: '선택 동의(인재풀 등록) 없이는 DB에 저장되지 않습니다.' });
      }
      const db = readDb();
      const entry = {
        id: 't_' + Date.now(),
        name: String(body.name || '미입력').trim(),
        phone: String(body.phone || '').trim(),
        trade: String(body.trade || '반도체 특수배관'),
        grade: String(body.grade || '기공'),
        years: Number(body.years) || 0,
        wage: Number(body.wage) || 0,
        region: String(body.region || '평택·고덕 (삼성 P3/P4)'),
        availDate: String(body.availDate || ''),
        housing: String(body.housing || '숙소 불필요 (자택 통근)'),
        car: String(body.car || '자차 보유 (출퇴근 가능)'),
        certs: Array.isArray(body.certs) ? body.certs : [],
        history: String(body.history || ''),
        available: body.available !== false,
        optionalConsent: true,
        suppressedUntil: null,
        contacted: false,
        createdAt: new Date().toISOString()
      };
      db.talents.unshift(entry);
      writeDb(db);
      const sb = await syncToSupabase(entry).catch(() => ({ synced: false }));
      return sendJson(res, 201, {
        ok: true,
        supabase: sb,
        talent: sanitizeTalentForClient(entry, db.passMode)
      });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  // Toggle Weekly Pass (free | active | paused)
  if (req.method === 'POST' && pathname === '/api/pass') {
    try {
      const body = await parseBody(req);
      if (!['free', 'active', 'paused'].includes(body.passMode)) {
        return sendJson(res, 400, { error: 'Invalid passMode' });
      }
      const db = readDb();
      db.passMode = body.passMode;
      writeDb(db);
      return sendJson(res, 200, {
        ok: true,
        passMode: db.passMode,
        talents: db.talents.map(t => sanitizeTalentForClient(t, db.passMode))
      });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  // Request Contact (requires active pass)
  const contactMatch = pathname.match(/^\/api\/talents\/([^/]+)\/contact$/);
  if (req.method === 'POST' && contactMatch) {
    const db = readDb();
    if (db.passMode !== 'active') {
      return sendJson(res, 402, { error: '주간 연락 패스(50,000원/주 · Pause 가능) 활성화가 필요합니다.' });
    }
    const t = db.talents.find(x => x.id === contactMatch[1]);
    if (!t) return sendJson(res, 404, { error: '후보자를 찾을 수 없습니다.' });
    t.contacted = true;
    writeDb(db);
    return sendJson(res, 200, { ok: true, talent: sanitizeTalentForClient(t, db.passMode) });
  }

  // Confirm Hire -> 90-day Suppression
  const suppressMatch = pathname.match(/^\/api\/talents\/([^/]+)\/suppress$/);
  if (req.method === 'POST' && suppressMatch) {
    const db = readDb();
    const t = db.talents.find(x => x.id === suppressMatch[1]);
    if (!t) return sendJson(res, 404, { error: '후보자를 찾을 수 없습니다.' });
    t.suppressedUntil = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
    writeDb(db);
    return sendJson(res, 200, { ok: true, talent: sanitizeTalentForClient(t, db.passMode) });
  }

  // Static config.js
  if (req.method === 'GET' && pathname === '/config.js') {
    const js = fs.readFileSync(path.join(__dirname, 'config.js'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
    return res.end(js);
  }

  // Static index.html
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  ensureDb();
  console.log(`GONGSU PRO MVP Server running at http://127.0.0.1:${PORT} (DB: ${SUPABASE_URL ? 'Supabase+Local' : DB_FILE})`);
});
