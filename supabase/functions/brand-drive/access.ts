/**
 * Proof-carrying Drive access. A file is proven once with safety.ts (fileAvailable);
 * the proof is then sealed into a short-lived pass that names the person, brand,
 * proven parent folders, mode and expiry. Loads recheck the person every time and
 * the file (still in a proven folder, not trashed) at most once a minute.
 */
import { fileAvailable, FOLDER, READY, APPROVAL, normalizeName, type BrandRoot, type DriveFile } from './safety.ts';
export const BRANDS_FOLDER = '1YZFol8t9EXYNlJ8Cm_EDdR06PcvkoXS4';
export const SHORTCUT = 'application/vnd.google-apps.shortcut';
export const PASS_MS = 30 * 60_000;
export const RECHECK_MS = 60_000;
export interface Kit { projectId: string; name: string; rootIds: string[] }
export interface RawDrive { file(id: string): Promise<DriveFile>; children(id: string, foldersOnly: boolean): Promise<DriveFile[]> }
export interface Drive { get(id: string): Promise<DriveFile>; list(id: string, foldersOnly?: boolean): Promise<DriveFile[]>; seen(): string[]; peek(id: string): DriveFile | undefined }
/** One request per file or folder listing, however many checks ask for it. */
export function cachedDrive(raw: RawDrive): Drive {
  const files = new Map<string, Promise<DriveFile>>(); const done = new Map<string, DriveFile>(); const lists = new Map<string, Promise<DriveFile[]>>();
  return {
    get(id) { let p = files.get(id); if (!p) { p = raw.file(id).then(f => { done.set(id, f); return f; }); files.set(id, p); } return p; },
    list(id, foldersOnly = false) { const k = `${id}:${foldersOnly}`; let p = lists.get(k); if (!p) { p = raw.children(id, foldersOnly); lists.set(k, p); } return p; },
    seen: () => [...done.keys()], peek: id => done.get(id),
  };
}
const usable = (f: DriveFile) => f.mimeType === FOLDER && !f.trashed;
/** Saved folders first; otherwise one exact-name lookup among the Brands folder's direct children. */
export async function brandRoots(kit: Kit, drive: Drive): Promise<DriveFile[]> {
  const roots = kit.rootIds.length ? await Promise.all(kit.rootIds.map(id => drive.get(id)))
    : (await drive.list(BRANDS_FOLDER, true)).filter(r => r.parents?.includes(BRANDS_FOLDER) !== false && normalizeName(r.name) === normalizeName(kit.name));
  return roots.filter(usable);
}
export async function fullBrand(kit: Kit, drive: Drive): Promise<BrandRoot> { const roots = await brandRoots(kit, drive); return { projectId: kit.projectId, name: kit.name, roots, aliases: [kit.name, ...roots.map(r => r.name)] }; }
/** Saved folder ids are compared without asking Drive; the walk itself fetches the matched folder. */
function stub(kit: Kit): BrandRoot { return { projectId: kit.projectId, name: kit.name, roots: kit.rootIds.map(id => ({ id, name: '', mimeType: FOLDER })), aliases: [kit.name] }; }
export interface Resolved { ok: boolean; projectId: string | null }
export async function resolveAccess(fileId: string, ctx: { admin: boolean; kits: Kit[]; preferred?: string; storedHits?: (ids: string[]) => Promise<string[]> }, drive: Drive): Promise<Resolved> {
  const kits = [...ctx.kits].sort((a, b) => Number(b.projectId === ctx.preferred) - Number(a.projectId === ctx.preferred));
  let brands = kits.map(stub);
  // A saved id that Drive reports as a non-folder or trashed is not a root.
  const verified = () => { brands = brands.map(b => ({ ...b, roots: b.roots.filter(r => { const f = drive.peek(r.id); return !f || usable(f); }) })); };
  const attempt = async (): Promise<Resolved | null> => {
    const ok = await fileAvailable(fileId, { admin: false, brands }, drive.get); verified();
    if (ok) for (const b of brands) if (await fileAvailable(fileId, { admin: false, brands: [b] }, drive.get)) return { ok: true, projectId: b.projectId };
    if (ctx.admin && await fileAvailable(fileId, { admin: true, brands }, drive.get)) return { ok: true, projectId: null };
    return null;
  };
  let found = await attempt(); if (found) return found;
  // Names are needed only for brands without saved folders, or when the walk reached a shared slice.
  const shared = drive.peek(READY) || drive.peek(APPROVAL);
  const needs = kits.filter(k => !k.rootIds.length || (shared && !ctx.admin));
  if (needs.length) { const full = new Map((await Promise.all(needs.map(k => fullBrand(k, drive)))).map(b => [b.projectId, b])); brands = kits.map(k => full.get(k.projectId) ?? stub(k)); found = await attempt(); if (found) return found; }
  // Admin-only exception, asked only after the brand check failed and only for this file's folders.
  if (ctx.admin && ctx.storedHits) { const hits = await ctx.storedHits(drive.seen().slice(0, 100)); if (hits.length && await fileAvailable(fileId, { admin: true, brands, storedRoots: hits }, drive.get)) return { ok: true, projectId: null }; }
  return { ok: false, projectId: null };
}
export interface Pass { v: 2; u: string; p: string | null; f: string; m: 'media' | 'thumbnail' | 'download'; exp: number; par: string[]; mime: string; name: string; th?: string }
const memo = new Map<string, number>();
export function clearRecheckMemo() { memo.clear(); }
export type ServeResult = { status: number; error?: string; source?: { kind: 'thumbnail'; url: string } | { kind: 'drive'; id: string } };
/** Decides a pass load. Thumbnails: person only. Media: person every time, file once a minute. */
export async function checkPass(pass: Pass | null, deps: { now: number; passOk: (user: string, project: string | null) => Promise<boolean>; get: (id: string) => Promise<DriveFile> }): Promise<ServeResult> {
  if (!pass || pass.v !== 2 || typeof pass.exp !== 'number' || pass.exp < deps.now) return { status: 401, error: 'File link expired. Reopen the file.' };
  if (!await deps.passOk(pass.u, pass.p)) return { status: 403, error: 'Not available' };
  if (pass.m === 'thumbnail') {
    let u: URL; try { u = new URL(pass.th ?? ''); } catch { return { status: 404, error: 'No thumbnail available' }; }
    if (u.protocol !== 'https:' || !/(^|\.)googleusercontent\.com$/.test(u.hostname)) return { status: 403, error: 'Not available' };
    return { status: 200, source: { kind: 'thumbnail', url: u.toString() } };
  }
  if (!/^(image|video)\//.test(pass.mime)) return { status: 415, error: 'Open this file in Drive' };
  const key = `${pass.f}:${pass.par.join(',')}`; const at = memo.get(key);
  if (at === undefined || deps.now - at > RECHECK_MS) {
    const f = await deps.get(pass.f);
    if (f.trashed || f.mimeType === SHORTCUT || !(f.parents ?? []).some(p => pass.par.includes(p))) { memo.delete(key); return { status: 403, error: 'Not available' }; }
    memo.set(key, deps.now);
  }
  return { status: 200, source: { kind: 'drive', id: pass.f } };
}
export function makePass(user: string, projectId: string | null, f: DriveFile, mode: Pass['m'], now: number, parents: string[]): Pass {
  return { v: 2, u: user, p: projectId, f: f.id, m: mode, exp: now + PASS_MS, par: parents, mime: f.mimeType, name: f.name, ...(mode === 'thumbnail' && f.thumbnailLink ? { th: f.thumbnailLink } : {}) };
}
