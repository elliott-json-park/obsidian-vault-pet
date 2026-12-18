'use strict';
// [Plus] 카드 잇기 (루만의 메모 상자식 복습): 옛 카드를 다시 보고 이을 만한 카드를 권한다. 외우기 시험이 아니다.
//  - candidates: 이 카드와 이을 만한 카드 (서로 언급 · 같은 태그 · 같은 이웃이 많은 순 + 우연히 뽑은 한 장) · searchCards: 제목으로 찾기
//  - reasonQuiz: 길들이기 문제. 내가 적은 이유를 보고 그 이유로 이은 카드를 고른다
//  - neighborQuiz: 이유 문제가 모자랄 때. 이 카드와 정말 이어진 카드를 보기 넷 중에 고른다 (정답은 볼트의 실제 링크)
//  - tameQuiz: 길들이기 창에 내는 n 문제. 이유 문제는 절반(올림)까지, 나머지는 이웃 문제 (이유 카드가 몇 장 안 되는 볼트에서 매번 같은 카드만 나오지 않게)
//  - appendLink: '- [[대상]]：이유' 한 줄을 노트 끝이나 정한 제목 아래에. 사용자가 버튼을 눌렀을 때만 쓴다 (plugin/plus.js)
const { namesOf, firstParagraph } = require('./review');
const { aliasOk } = require('./tidy');

const EXCERPT = 200;
const excerptOf = (text) => firstParagraph(text).replace(/\s+/g, ' ').slice(0, EXCERPT);

// resolvedLinks { src: { dst: n } } → 방향 없는 이웃 표 { path: Set }
function neighborsOf(resolved) {
  const nb = {};
  const add = (a, b) => (nb[a] || (nb[a] = new Set())).add(b);
  for (const [src, targets] of Object.entries(resolved || {})) {
    for (const dst of Object.keys(targets)) {
      if (dst === src) continue;
      add(src, dst);
      add(dst, src);
    }
  }
  return nb;
}

function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const mentions = (a, b) => namesOf(b.title).filter(aliasOk).some((alias) => a.text.toLowerCase().includes(alias.toLowerCase()));

// notes = [{ path, title, text, tags }] → [{ path, title, excerpt, why, via }] (why: mention | tag | neighbor | random)
// 이미 이어진 카드는 빼고, 점수 높은 n-1 장 + 우연히 뽑은 한 장 (뻔한 연결은 이미 안다. 새 생각은 뜻밖의 연결에서 나온다)
// 점수: 서로 언급 5 · 같은 이웃 하나마다 2 (셋까지) · 같은 태그 하나마다 2 (셋까지). 이웃 · 태그가 많이 겹칠수록 위로
const LUCKY = 1;
const CAP = 3;
function candidates(note, notes, nb, rand = Math.random, n = 5, skip = []) {
  const mine = nb[note.path] || new Set();
  const titles = new Map(notes.map((x) => [x.path, x.title]));
  const scored = [];
  const rest = [];
  for (const o of notes) {
    if (!eligible(note, o, mine, skip)) continue;
    const tags = (note.tags || []).filter((t) => (o.tags || []).includes(t));
    const shared = [...mine].filter((p) => (nb[o.path] || new Set()).has(p));
    let score = 0, why = null, via = '';
    if (shared.length) { score += 2 * Math.min(shared.length, CAP); why = 'neighbor'; via = titles.get(shared[0]) || ''; }
    if (tags.length) { score += 2 * Math.min(tags.length, CAP); why = 'tag'; via = tags[0]; }
    if (mentions(note, o) || mentions(o, note)) { score += 5; why = 'mention'; via = ''; }
    const c = { path: o.path, title: o.title, excerpt: excerptOf(o.text), why: why || 'random', via };
    (score ? scored : rest).push({ score: score + rand() * 0.5, c });
  }
  scored.sort((a, b) => b.score - a.score);
  const lucky = shuffle(rest, rand).slice(0, Math.max(LUCKY, n - scored.length));
  const sure = scored.slice(0, Math.max(n - lucky.length, n - LUCKY));
  return [...sure, ...lucky].slice(0, n).map((x) => x.c);
}

// 후보가 될 수 있는 카드: 자기 자신 · 이미 이어진 카드 · 이번에 본 카드가 아닌 것
function eligible(note, o, mine, skip) {
  return o.path !== note.path && !mine.has(o.path) && !skip.includes(o.path) && !note.text.includes(`[[${o.title}`);
}

// 제목으로 찾기 (추천에 없는 카드와 잇고 싶을 때). 제목에 query 가 든 카드, 짧은 제목부터 n 장
function searchCards(note, notes, nb, query, n = 8, skip = []) {
  const q = String(query).trim().toLowerCase();
  if (!q) return [];
  const mine = nb[note.path] || new Set();
  return notes
    .filter((o) => eligible(note, o, mine, skip) && o.title.toLowerCase().includes(q))
    .sort((a, b) => a.title.length - b.title.length || a.title.localeCompare(b.title))
    .slice(0, n)
    .map((o) => ({ path: o.path, title: o.title, excerpt: excerptOf(o.text), why: 'search', via: '' }));
}

// 노트에 적힌 '- [[대상]]：이유' 줄 (appendLink 가 쓰는 꼴, 반각 ':' 도 받는다). 이유가 빈 줄은 뺀다
const REASON_LINE = /^- \[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]\s*[：:]\s*(\S.*)$/;
function reasonsOf(text) {
  return String(text).split('\n').map((l) => l.trim().match(REASON_LINE)).filter(Boolean).map((m) => ({ target: m[1].trim(), reason: m[2].trim() }));
}

// 길들이기 문제: 내가 적은 이유를 보여 주고, 이 카드가 그 이유로 이은 카드를 고른다.
// 이유 없는 링크는 문제가 안 된다 — 대충 이은 링크로는 길들이기에 도움이 안 된다
// 정답은 제목이 같고 실제로 이어진 카드 (같은 제목이 여러 폴더에 있어도 옵시디언이 고른 쪽). 못 찾으면 문제를 내지 않는다
function reasonQuiz(notes, nb, rand = Math.random, n = 3, size = 4) {
  // [[폴더/제목]] 처럼 경로로 적은 링크는 끝 이름으로 찾는다 (어느 쪽인지는 실제 링크가 정한다)
  const nameOf = (target) => target.split('/').pop();
  const pool = notes.flatMap((note) => reasonsOf(note.text).filter((r) => nameOf(r.target) !== note.title).map((r) => ({ note, ...r })));
  const out = [];
  for (const { note, target, reason } of shuffle(pool, rand)) {
    if (out.length >= n) break;
    if (out.some((q) => q.path === note.path)) continue;
    const name = nameOf(target);
    const near = nb[note.path] || new Set();
    const hit = notes.find((o) => o.title === name && near.has(o.path));
    const far = notes.filter((o) => o.path !== note.path && o.title !== name && !near.has(o.path));
    if (!hit || far.length < size - 1) continue;
    const options = shuffle([hit, ...shuffle(far, rand).slice(0, size - 1)], rand).map((o) => ({ path: o.path, title: o.title }));
    out.push({ path: note.path, title: note.title, question: reason, options, answer: hit.path, kind: 'reason' });
  }
  return out;
}

// 이웃이 있는 카드 n 장으로 문제를 낸다: { path, title, question, options: [{ path, title }], answer }
function neighborQuiz(notes, nb, rand = Math.random, n = 3, size = 4) {
  const by = new Map(notes.map((x) => [x.path, x]));
  const out = [];
  for (const note of shuffle(notes, rand)) {
    if (out.length >= n) break;
    const near = [...(nb[note.path] || [])].filter((p) => by.has(p));
    const far = notes.filter((o) => o.path !== note.path && !near.includes(o.path));
    if (!near.length || far.length < size - 1) continue;
    const answer = near[Math.floor(rand() * near.length)];
    const options = shuffle([by.get(answer), ...shuffle(far, rand).slice(0, size - 1)], rand).map((o) => ({ path: o.path, title: o.title }));
    out.push({ path: note.path, title: note.title, question: excerptOf(note.text), options, answer });
  }
  return out;
}

// 길들이기 문제 n 개: 내가 적은 이유로 절반(올림), 나머지는 이웃 문제로. 한쪽이 모자라면 다른 쪽으로 채운다.
// 이유 문제만 먼저 다 채우면 이유를 적은 카드가 다섯 장뿐인 볼트에서는 늘 그 카드만 나온다 (2026-12-19)
function tameQuiz(notes, nb, rand = Math.random, n = 3) {
  const mine = reasonQuiz(notes, nb, rand, n);
  const used = new Set(mine.map((q) => q.path));
  const near = neighborQuiz(notes.filter((x) => !used.has(x.path)), nb, rand, n);
  const top = Math.min(mine.length, Math.max(Math.ceil(n / 2), n - near.length));
  return [...mine.slice(0, top), ...near.slice(0, n - top)];
}

// 링크 한 줄: '- [[대상]]：이유' (이유의 줄바꿈 · 겹친 공백은 한 칸으로)
function linkLine(target, reason = '') {
  const why = String(reason).replace(/\s+/g, ' ').trim();
  return `- [[${target}]]${why ? `：${why}` : ''}`;
}

// 링크 한 줄을 노트에 넣는다. 이미 그 카드로 가는 링크가 있으면 null.
//  - heading 이 없으면 노트 끝에 (끝이 링크 목록이면 바로 이어 붙인다)
//  - heading 이 있으면 그 제목 아래 섹션의 끝에. 그 제목이 없으면 노트 끝에 '## heading' 을 만들고 그 아래에
function appendLink(text, target, reason = '', heading = '') {
  if (text.includes(`[[${target}]]`) || text.includes(`[[${target}|`)) return null;
  const line = linkLine(target, reason);
  const body = text.replace(/\s+$/, '');
  const lines = body.split('\n');
  const head = String(heading).trim();
  const isHead = (l) => /^#{1,6}\s+/.test(l);
  const at = head ? lines.findIndex((l) => isHead(l) && l.replace(/^#{1,6}\s+/, '').trim() === head) : -1;
  if (at < 0) {
    if (head) return `${body}${body ? '\n\n' : ''}## ${head}\n${line}\n`;
    const last = lines[lines.length - 1] || '';
    return `${body}${body ? (/^- \[\[/.test(last) ? '\n' : '\n\n') : ''}${line}\n`;
  }
  let end = at + 1;
  while (end < lines.length && !isHead(lines[end])) end++;
  while (end > at + 1 && !lines[end - 1].trim()) end--;
  lines.splice(end, 0, line);
  return lines.join('\n') + '\n';
}

// 이유를 새 카드로: 이유가 첫 줄, 두 카드로 가는 링크 (from · to 는 링크 이름). 제목은 이유에서 파일 이름에 못 쓰는 글자를 뺀 것
// (60자까지, 이모지를 반으로 자르지 않는다. 앞의 점(숨김 파일) · 끝의 점과 공백(윈도에서 못 쓴다)도 뺀다)
const TITLE_MAX = 60;
function newCard(reason, from, to) {
  const body = String(reason).replace(/\s+/g, ' ').trim();
  const safe = body.replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ');
  const title = Array.from(safe.trim()).slice(0, TITLE_MAX).join('').replace(/^[.\s]+/, '').replace(/[.\s]+$/, '') || `${from} × ${to}`;
  return { title, text: `${body}\n\n- [[${from}]]\n- [[${to}]]\n` };
}

// 폴더 안에서 아직 없는 경로. 겹치면 '제목 2' · '제목 3' …
function freePath(folder, title, taken) {
  const at = (name) => `${folder ? folder + '/' : ''}${name}.md`;
  let n = 1;
  while (taken(at(n === 1 ? title : `${title} ${n}`))) n++;
  return at(n === 1 ? title : `${title} ${n}`);
}

module.exports = { excerptOf, neighborsOf, candidates, searchCards, neighborQuiz, tameQuiz, reasonsOf, reasonQuiz, linkLine, appendLink, newCard, freePath };
