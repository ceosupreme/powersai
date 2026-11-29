import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { FOLDER, READY, APPROVAL, ADMIN_ROOTS } from '../../supabase/functions/brand-drive/safety';
import { BRANDS_FOLDER, SHORTCUT, cachedDrive, resolveAccess, checkPass, makePass, brandRoots, clearRecheckMemo, RECHECK_MS, type Kit } from '../../supabase/functions/brand-drive/access';

// Fake Drive: 26 brand folders, a 50-picture Social day folder in Big Paws, a proof folder inside READY.
const files: Record<string, any> = { [READY]: { id: READY, name: 'READY TO POST', mimeType: FOLDER }, [APPROVAL]: { id: APPROVAL, name: 'FOR YOUR APPROVAL', mimeType: FOLDER },
  [BRANDS_FOLDER]: { id: BRANDS_FOLDER, name: 'Supreme Team HQ - Brands', mimeType: FOLDER }, [ADMIN_ROOTS[4]]: { id: ADMIN_ROOTS[4], name: 'Generation Library', mimeType: FOLDER } };
const kits: Kit[] = [];
for (let i = 0; i < 26; i++) { const id = `root${i}`; files[id] = { id, name: `Brand ${i}`, mimeType: FOLDER, parents: [BRANDS_FOLDER] }; kits.push({ projectId: `p${i}`, name: `Brand ${i}`, rootIds: [id] }); }
files.social = { id: 'social', name: 'Social', mimeType: FOLDER, parents: ['root0'] };
files.day = { id: 'day', name: '2026-11-28', mimeType: FOLDER, parents: ['social'] };
for (let i = 0; i < 50; i++) files[`pic${i}`] = { id: `pic${i}`, name: `pic${i}.jpg`, mimeType: 'image/jpeg', parents: ['day'], thumbnailLink: `https://lh3.googleusercontent.com/t${i}` };
files.rday = { id: 'rday', name: '2026-11-28 Saturday', mimeType: FOLDER, parents: [READY] };
files.proof = { id: 'proof', name: 'Brand 0', mimeType: FOLDER, parents: ['rday'] };
files.otherPic = { id: 'otherPic', name: 'x.jpg', mimeType: 'image/jpeg', parents: ['root1'] };
files.loose = { id: 'loose', name: 'loose', mimeType: FOLDER, parents: ['nowhere'] };
files.linked = { id: 'linked', name: 'linked.jpg', mimeType: 'image/jpeg', parents: ['loose'] };
files.cut = { id: 'cut', name: 'cut', mimeType: SHORTCUT, parents: ['root0'] };
files.video = { id: 'video', name: 'run.mp4', mimeType: 'video/mp4', parents: ['day'] };
files.nameless = { id: 'nameless', name: 'Sun Run Travel', mimeType: FOLDER, parents: [BRANDS_FOLDER] };
let calls = 0;
const raw = { file: async (id: string) => { calls++; return files[id] ?? { id, name: id, mimeType: 'x' }; }, children: async (id: string, foldersOnly: boolean) => { calls++; return Object.values(files).filter(f => f.parents?.includes(id) && (!foldersOnly || f.mimeType === FOLDER)); } };
/** Same as one folder open in index.ts: prove the folder, list it once; children ride on the proof. */
async function openFolder(id: string, ctx: Parameters<typeof resolveAccess>[1]) { const d = cachedDrive(raw); const r = await resolveAccess(id, ctx, d); if (!r.ok) return r; await d.list(id); return r; }
const helperKits = [kits[0]];
beforeEach(() => { calls = 0; clearRecheckMemo(); });

describe('Drive request counts', () => {
  it('admin opening the 50-picture folder from Agent Desk (no brand) stays at a handful', async () => {
    const r = await openFolder('day', { admin: true, kits }); assert.equal(r.ok, true); assert.equal(r.projectId, 'p0'); assert.ok(calls <= 5, `calls=${calls}`);
  });
  it('admin opening an Agent Desk proof folder inside READY TO POST', async () => { const r = await openFolder('proof', { admin: true, kits }); assert.equal(r.ok, true); assert.ok(calls <= 4, `calls=${calls}`); });
  it('admin from the brand page', async () => { const r = await openFolder('day', { admin: true, kits, preferred: 'p0' }); assert.equal(r.ok, true); assert.ok(calls <= 5, `calls=${calls}`); });
  it('team member opening their own folder', async () => { const r = await openFolder('day', { admin: false, kits: helperKits }); assert.equal(r.ok, true); assert.ok(calls <= 5, `calls=${calls}`); });
  it('opening the folder twice from the phone cache costs nothing extra in Drive for thumbnails', async () => {
    await openFolder('day', { admin: true, kits }); const first = calls; await openFolder('day', { admin: true, kits }); assert.equal(calls, first * 2);
    // 50 thumbnail loads: person check only, no Drive requests.
    const before = calls; for (let i = 0; i < 50; i++) { const res = await checkPass(makePass('u', 'p0', files[`pic${i}`], 'thumbnail', Date.now(), ['day']), { now: Date.now(), passOk: async () => true, get: raw.file }); assert.equal(res.status, 200); }
    assert.equal(calls, before);
  });
  it('a video with 5 seeks rechecks the file once', async () => {
    const pass = makePass('u', 'p0', files.video, 'media', Date.now(), ['day']); let ok = 0;
    for (let i = 0; i < 6; i++) { const res = await checkPass(pass, { now: Date.now(), passOk: async () => { ok++; return true; }, get: raw.file }); assert.equal(res.status, 200); }
    assert.equal(calls, 1); assert.equal(ok, 6);
    await checkPass(pass, { now: Date.now() + RECHECK_MS + 1, passOk: async () => true, get: raw.file }); assert.equal(calls, 2);
  });
});

describe('Drive access stays closed', () => {
  it('a team member cannot open another brand file by direct id', async () => assert.equal((await resolveAccess('otherPic', { admin: false, kits: helperKits }, cachedDrive(raw))).ok, false));
  it('a team member cannot use a file only linked from Agent Desk or a task', async () => {
    let asked = false; const r = await resolveAccess('linked', { admin: false, kits: helperKits, storedHits: async () => { asked = true; return ['loose']; } }, cachedDrive(raw));
    assert.equal(r.ok, false); assert.equal(asked, false);
  });
  it('the stored-link exception runs only after the brand check fails, and only for admins', async () => {
    let asked = 0; const hits = async () => { asked++; return ['loose']; };
    assert.equal((await resolveAccess('pic1', { admin: true, kits, storedHits: hits }, cachedDrive(raw))).ok, true); assert.equal(asked, 0);
    assert.equal((await resolveAccess('linked', { admin: true, kits, storedHits: hits }, cachedDrive(raw))).ok, true); assert.equal(asked, 1);
  });
  it('shortcuts are refused', async () => assert.equal((await resolveAccess('cut', { admin: true, kits }, cachedDrive(raw))).ok, false));
  it('shared libraries stay admin-only', async () => {
    assert.equal((await resolveAccess(ADMIN_ROOTS[4], { admin: false, kits: helperKits }, cachedDrive(raw))).ok, false);
    assert.equal((await resolveAccess(ADMIN_ROOTS[4], { admin: true, kits }, cachedDrive(raw))).ok, true);
  });
  it('a brand with no saved folder makes one lookup inside the Brands folder only', async () => {
    const seen: string[] = []; const d = cachedDrive({ file: raw.file, children: async (id, f) => { seen.push(id); return raw.children(id, f); } });
    const roots = await brandRoots({ projectId: 'sun', name: 'Sun Run Travel', rootIds: [] }, d); await brandRoots({ projectId: 'none', name: 'Nobody', rootIds: [] }, d);
    assert.deepEqual(seen, [BRANDS_FOLDER]); assert.deepEqual(roots.map(r => r.id), ['nameless']);
  });
});

describe('Passes', () => {
  const deps = (over = {}) => ({ now: Date.now(), passOk: async () => true, get: raw.file, ...over });
  it('expired passes are refused', async () => assert.equal((await checkPass({ ...makePass('u', 'p0', files.pic1, 'media', 0, ['day']) }, deps())).status, 401));
  it('missing or edited passes are refused', async () => assert.equal((await checkPass(null, deps())).status, 401));
  it('someone else or a revoked brand is refused on every load', async () => {
    const pass = makePass('u', 'p0', files.pic1, 'thumbnail', Date.now(), ['day']);
    assert.equal((await checkPass(pass, deps({ passOk: async (u: string, p: string) => u === 'other' && p === 'p0' }))).status, 403);
  });
  it('another brand\'s pass cannot be pointed at a file outside its proven folder', async () => {
    const pass = { ...makePass('u', 'p1', files.otherPic, 'media', Date.now(), ['root1']), f: 'pic1' };
    assert.equal((await checkPass(pass, deps())).status, 403);
  });
  it('a thumbnail pass only fetches Google image addresses', async () => {
    assert.equal((await checkPass({ ...makePass('u', 'p0', files.pic1, 'thumbnail', Date.now(), ['day']), th: 'https://evil.example/x' }, deps())).status, 403);
  });
});
