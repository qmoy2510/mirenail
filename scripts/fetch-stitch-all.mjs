import { stitch } from '@google/stitch-sdk';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const targetName = process.argv[2] ?? '프로젝트명';
const outputDir = path.resolve('stitch-ui');

const projects = await stitch.projects();
const bookStep = projects.find((p) =>
  (p.data?.title ?? '').includes('Book') ||
  (p.data?.title ?? '').includes('Step')
) ?? projects[0];

console.log('TARGET_PROJECT:', bookStep.data?.title, bookStep.id);

const screens = await bookStep.screens();
await mkdir(outputDir, { recursive: true });

let matched = null;

for (const screen of screens) {
  const title = screen.data?.title ?? screen.id;
  const htmlUrl = await screen.getHtml();
  const htmlRes = await fetch(htmlUrl);
  const html = await htmlRes.text();

  const safeName = title.replace(/[<>:"/\\|?*]/g, '-');
  const filePath = path.join(outputDir, `${safeName}.html`);
  await writeFile(filePath, html, 'utf8');

  const hit =
    title.includes(targetName) ||
    html.includes(targetName) ||
    html.includes('project name') ||
    html.includes('Project Name');

  console.log(`- ${title} (${html.length} bytes)${hit ? ' [MATCH]' : ''}`);

  if (hit && !matched) matched = { screen, title, html, filePath };
}

if (matched) {
  console.log('\nMATCHED_SCREEN:', matched.title);
  console.log('SAVED_TO:', matched.filePath);
} else {
  console.log('\nNo screen matched targetName. Saved all screens to:', outputDir);
  console.log('Available titles:', screens.map((s) => s.data?.title).join(', '));
}
