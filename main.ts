// Sunpatch grows through four seasons in a self-contained browser game.
// The submission runner packages its static files and browser captures for make.fun.

import {
  closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';

const limits = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

const captureName = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const jpegSignature = Buffer.from('ffd8ff', 'hex');
const number = new Intl.NumberFormat('en-US');

type MeasuredFile = { path: string; size: number };

function stage(source: string, destination: string): void {
  const captures = join(source, 'screenshots');
  const stagedCaptures = join(destination, 'screenshots');
  mkdirSync(destination, { recursive: true });
  cpSync(join(source, 'game'), join(destination, 'game'), { recursive: true });
  mkdirSync(stagedCaptures, { recursive: true });
  if (existsSync(captures)) {
    cpSync(captures, stagedCaptures, { recursive: true });
  }
}

function inspectPath(path: string, label: string, issues: string[]) {
  try {
    return lstatSync(path);
  } catch {
    issues.push(label + ' is missing or could not be inspected.');
  }
}

function readDirectory(path: string, label: string, issues: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    issues.push(label + ' could not be listed.');
    return [];
  }
}

function spaceUsed(bytes: number): string {
  return number.format(bytes) + ' bytes';
}

function inspectGame(root: string, issues: string[]): void {
  const tree = join(root, 'game');
  const rootEntry = inspectPath(tree, 'game/', issues);
  if (!rootEntry) return;
  if (!rootEntry.isDirectory()) {
    issues.push('game/ must be a directory of static files.');
    return;
  }

  const pending = [''];
  const descendants = new Map<string, number>();
  const files: MeasuredFile[] = [];
  let entries = 0;
  let totalBytes = 0;
  let oversizedPaths = 0;
  let sawPageEntry = false;

  while (pending.length > 0) {
    const folder = pending.pop()!;
    const prefix = folder ? folder + '/' : '';
    for (const item of readDirectory(join(tree, folder), 'game/' + prefix, issues)) {
      const relative = prefix + item.name;
      const shown = 'game/' + relative;
      entries += 1;
      if (folder) {
        const top = folder.split('/')[0];
        descendants.set(top, (descendants.get(top) ?? 0) + 1);
      }

      const pathBytes = Buffer.byteLength(relative);
      if (pathBytes > limits.game_path_max_bytes) {
        oversizedPaths += 1;
        if (oversizedPaths <= 5) {
          issues.push(shown + ' uses ' + spaceUsed(pathBytes) + ' of path length. The limit is ' +
            spaceUsed(limits.game_path_max_bytes) + '.');
        }
      }

      const isPage = relative === 'index.html';
      if (isPage) sawPageEntry = true;
      const info = inspectPath(join(tree, relative), shown, issues);
      if (!info) continue;
      if (isPage) {
        if (!info.isFile()) issues.push('game/index.html must be a regular file.');
        else if (info.size > INDEX_HTML_MAX_BYTES) {
          issues.push('game/index.html takes ' + spaceUsed(info.size) + '. The page limit is ' +
            spaceUsed(INDEX_HTML_MAX_BYTES) + '.');
        }
      }

      if (info.isDirectory()) pending.push(relative);
      else if (info.isFile()) {
        totalBytes += info.size;
        files.push({ path: shown, size: info.size });
      } else {
        issues.push(shown + ' is a link or special file. The game can contain plain files and directories.');
      }
    }
  }

  if (!sawPageEntry) issues.push('Place index.html at the root of game/ so the browser can open it.');
  if (oversizedPaths > 5) {
    issues.push(number.format(oversizedPaths - 5) + ' more game paths exceed the path limit.');
  }
  if (entries > limits.game_max_files) {
    issues.push('game/ contains ' + number.format(entries) + ' entries. The limit is ' +
      number.format(limits.game_max_files) + ', counting both files and folders.');
    const busiest = [...descendants].sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (busiest.length) {
      issues.push('Largest branches by entry count: ' + busiest.map(([name, count]) =>
        'game/' + name + '/ (' + number.format(count) + ')').join(', '));
    }
  }
  if (totalBytes > limits.game_max_bytes) {
    issues.push('The files under game/ use ' + spaceUsed(totalBytes) + '. The limit is ' +
      spaceUsed(limits.game_max_bytes) + '.');
    const largest = files.sort((a, b) => b.size - a.size).slice(0, 3);
    issues.push('Largest files: ' + largest.map(file => file.path +
      ' (' + spaceUsed(file.size) + ')').join(', '));
  }
}

function hasImageSignature(path: string): boolean {
  const header = Buffer.alloc(pngSignature.length);
  const handle = openSync(path, 'r');
  try {
    const bytesRead = readSync(handle, header, 0, header.length, 0);
    return header.equals(pngSignature) ||
      (bytesRead >= jpegSignature.length && header.subarray(0, jpegSignature.length).equals(jpegSignature));
  } finally {
    closeSync(handle);
  }
}

function inspectCaptures(root: string, issues: string[]): void {
  const folder = join(root, 'screenshots');
  const folderEntry = inspectPath(folder, 'screenshots/', issues);
  if (!folderEntry) return;
  if (!folderEntry.isDirectory()) {
    issues.push('screenshots/ must be a directory of PNG or JPEG captures.');
    return;
  }

  const captures = readDirectory(folder, 'screenshots/', issues)
    .filter(entry => entry.isFile() && entry.name[0] !== '.')
    .map(entry => entry.name)
    .sort();

  if (captures.length === 0) issues.push('Add browser captures to screenshots/. The first by name is the cover.');
  if (captures.length > limits.screenshots.max) {
    issues.push('screenshots/ contains ' + number.format(captures.length) + ' images. The limit is ' +
      limits.screenshots.max + '. Files: ' + captures.join(', '));
  }

  for (const name of captures) {
    const path = join(folder, name);
    const shown = 'screenshots/' + name;
    if (!captureName.test(name)) {
      issues.push(shown + ' needs a name of 1–128 letters, digits, periods, underscores or hyphens. ' +
        'Begin the name with a letter, digit or underscore.');
    }
    const info = inspectPath(path, shown, issues);
    if (!info) continue;
    if (info.size > limits.screenshots.max_bytes) {
      issues.push(shown + ' takes ' + spaceUsed(info.size) + '. Each image can use up to ' +
        spaceUsed(limits.screenshots.max_bytes) + '.');
    }
    try {
      if (!hasImageSignature(path)) issues.push(shown + ' lacks a PNG or JPEG signature.');
    } catch {
      issues.push(shown + ' could not be opened for image inspection.');
    }
  }
}

function packageSunpatch(): void {
  const source = fileURLToPath(new URL('./', import.meta.url));
  const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
  stage(source, output);
  try {
    const dossier = buildDossier(output, limits);
    writeFileSync(join(output, 'dossier.json'), dossier);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    const issues: string[] = [];
    for (const inspect of [inspectGame, inspectCaptures]) {
      try {
        inspect(output, issues);
      } catch (inspectionError) {
        issues.push('Additional inspection stopped: ' + String(inspectionError));
      }
    }
    console.error([
      'Sunpatch could not write dossier.json.',
      'Builder refusal: ' + error.message,
      ...issues.map(issue => '  - ' + issue),
    ].join('\n'));
    process.exitCode = 1;
  }
}

packageSunpatch();
