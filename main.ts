// Sunpatch grows through a short gardening season. Stage its browser game and
// screenshots together so the competition dossier describes the same files.
import * as disk from "node:fs";
import * as paths from "node:path";
import { fileURLToPath as localPath } from "node:url";
import { buildDossier as assembleDossier, DossierError, INDEX_HTML as launchPage, INDEX_HTML_MAX_BYTES as pageBudget, readGameTree as inventoryGame } from "./vendor/makefun-game.ts";

const entryFolder = paths.dirname(localPath(import.meta.url));
const stageFolder = paths.resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
const stagedGame = paths.join(stageFolder, "game");
const stagedPhotos = paths.join(stageFolder, "screenshots");
const competitionBudget = {
  game_path_max_bytes: 1_000,
  game_max_bytes: 50_331_648,
  game_max_files: 993,
  screenshots: { max_bytes: 262_144, max: 4 },
  text_max_bytes: 163_840,
} as const;

function stageInputs(): void {
  disk.mkdirSync(stageFolder, { recursive: true });
  const copyOptions = { recursive: true, verbatimSymlinks: true };
  disk.cpSync(paths.join(entryFolder, "game"), stagedGame, copyOptions);

  const photoSource = paths.join(entryFolder, "screenshots");
  const sourceInfo = disk.lstatSync(photoSource, { throwIfNoEntry: false });
  if (sourceInfo) {
    disk.cpSync(photoSource, stagedPhotos, copyOptions);
  } else {
    disk.mkdirSync(stagedPhotos, { recursive: true });
  } // A fresh output gets an empty folder when there are no source screenshots.
} // stageInputs

function describeGame(): string[] {
  const inventory = inventoryGame(stagedGame);
  const findings = [`game/ has ${inventory.count} entries (files and folders) totaling ${inventory.totalBytes} bytes.`];
  const landingFile = inventory.files.find(({ path }) => path === launchPage);
  if (!landingFile) {
    findings.push(`Put a regular ${launchPage} file directly inside game/.`);
  } else if (landingFile.bytes > pageBudget) {
    findings.push(`game/${launchPage} is ${landingFile.bytes} bytes. Reduce it to ${pageBudget} bytes or less.`);
  } // The browser needs a root page within its own size cap.

  const excessEntries = inventory.count - competitionBudget.game_max_files;
  if (excessEntries > 0) findings.push(`Remove at least ${excessEntries} entries from game/ to meet the ${competitionBudget.game_max_files}-entry cap.`);
  const excessBytes = inventory.totalBytes - competitionBudget.game_max_bytes;
  if (excessBytes > 0) {
    findings.push(`Reduce game/ by at least ${excessBytes} bytes to meet the ${competitionBudget.game_max_bytes}-byte cap.`);
    const largest = inventory.files.slice().sort((left, right) => right.bytes - left.bytes).slice(0, 5);
    for (const item of largest) findings.push(`Large file: game/${item.path} (${item.bytes} bytes).`);
  } // Show which files offer the biggest savings.

  const relativeNames = inventory.directories.concat(inventory.files.map((item) => item.path));
  for (const relativeName of relativeNames) {
    const pathBytes = Buffer.byteLength(relativeName, "utf8");
    if (pathBytes > competitionBudget.game_path_max_bytes) {
      findings.push(`Shorten game/${relativeName}. Its relative path takes ${pathBytes} bytes and the cap is ${competitionBudget.game_path_max_bytes}.`);
    } // Count UTF-8 bytes so multibyte filenames are measured correctly.
  } // Include directory names as well as file names.
  return findings;
} // describeGame

function photoSignature(filename: string): "PNG" | "JPEG" | undefined {
  const prefix = Buffer.alloc(8);
  const descriptor = disk.openSync(filename, "r");
  try {
    const bytesRead = disk.readSync(descriptor, prefix, 0, prefix.length, 0);
    if (bytesRead === 8 && prefix.toString("hex") === "89504e470d0a1a0a") return "PNG";
    if (bytesRead >= 3 && prefix.toString("hex", 0, 3) === "ffd8ff") return "JPEG";
    return undefined; // A signature check can flag the wrong format without loading the image.
  } finally {
    disk.closeSync(descriptor);
  } // Release the screenshot even if its header could not be read.
} // photoSignature

function describePhotos(): string[] {
  const visible = disk.readdirSync(stagedPhotos).filter((name) => !name.startsWith(".")).sort();
  const photoBudget = competitionBudget.screenshots;
  const findings = [`screenshots/ has ${visible.length} visible entries. The competition asks for 3 or ${photoBudget.max} screenshots.`];
  if (visible.length === 0) findings.push("Add PNG or JPEG screenshots of Sunpatch to screenshots/.");
  if (visible.length > photoBudget.max) findings.push(`Remove at least ${visible.length - photoBudget.max} screenshot entries.`);

  for (const name of visible) {
    const label = `screenshots/${name}`;
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      findings.push(`Rename ${label}. Use up to 128 letters, digits, dots, underscores or hyphens, and start with a letter, digit or underscore.`);
    } // Hidden names are already excluded from the inventory.
    const photoPath = paths.join(stagedPhotos, name);
    try {
      const metadata = disk.lstatSync(photoPath);
      if (!metadata.isFile()) {
        findings.push(`${label} must be a regular screenshot file.`);
        continue; // Check the entry itself before trying to open it.
      } // Directories and links have no image header to inspect.
      if (metadata.size > photoBudget.max_bytes) {
        findings.push(`${label} is ${metadata.size - photoBudget.max_bytes} bytes over the ${photoBudget.max_bytes}-byte limit.`);
      } // Report how much the image needs to shrink.
      if (!photoSignature(photoPath)) {
        findings.push(`${label} has no recognized PNG or JPEG header. Export it again as one of those formats.`);
      } // The header is enough to flag an obviously unsuitable file.
    } catch (photoError) {
      findings.push(`Could not inspect ${label}: ${String(photoError)}`);
    } // One unreadable image should never hide the other screenshot findings.
  } // Inspect every visible screenshot entry.
  return findings;
} // describePhotos

function explainRefusal(refusal: DossierError): void {
  const report = [`Sunpatch dossier refused in ${stageFolder}`, refusal.message];
  if (refusal.limit) report.push(`Limit reported by the builder: ${refusal.limit}`);
  const inspections = [["game/", describeGame], ["screenshots/", describePhotos]] as const;
  for (const [folder, inspect] of inspections) {
    try {
      report.push(...inspect());
    } catch (inspectionError) {
      report.push(`Could not finish inspecting ${folder}: ${String(inspectionError)}`);
    } // Preserve the builder's refusal if an inventory is unreadable.
  } // Inspect both staged folders, even when the builder stopped at the first issue.
  console.error(report.join("\n"));
} // explainRefusal

stageInputs();
try {
  const dossierBytes = assembleDossier(stageFolder, competitionBudget);
  disk.writeFileSync(paths.join(stageFolder, "dossier.json"), dossierBytes);
} catch (problem) {
  if (!(problem instanceof DossierError)) throw problem;
  explainRefusal(problem);
  process.exitCode = 1;
} // Preserve the full stderr report before exiting with failure.
