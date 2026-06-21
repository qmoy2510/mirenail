import { stitch } from '@google/stitch-sdk';

const targetName = process.argv[2] ?? '프로젝트명';

const projects = await stitch.projects();
console.log('PROJECTS:', JSON.stringify(projects.map((p) => ({
  id: p.id,
  title: p.data?.title,
  name: p.data?.name,
})), null, 2));

for (const project of projects) {
  const screens = await project.screens();
  console.log(`\nSCREENS for ${project.data?.title ?? project.id}:`, JSON.stringify(screens.map((s) => ({
    id: s.id,
    title: s.data?.title,
    name: s.data?.name,
  })), null, 2));

  const match = screens.find((s) => {
    const title = s.data?.title ?? '';
    const name = s.data?.name ?? '';
    return title.includes(targetName) || name.includes(targetName);
  });

  if (match) {
    const htmlUrl = await match.getHtml();
    const imageUrl = await match.getImage();
    console.log('\nMATCH:', JSON.stringify({
      projectId: project.id,
      projectTitle: project.data?.title,
      screenId: match.id,
      screenTitle: match.data?.title,
      htmlUrl,
      imageUrl,
    }, null, 2));

    const htmlRes = await fetch(htmlUrl);
    const html = await htmlRes.text();
    console.log('\nHTML_LENGTH:', html.length);
    process.stdout.write('\n---HTML_START---\n');
    process.stdout.write(html);
    process.stdout.write('\n---HTML_END---\n');
  }
}
