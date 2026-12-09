import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const distDir = join(rootDir, 'dist');
const sitePath = join(rootDir, 'src', 'data', 'site.json');

const site = JSON.parse(readFileSync(sitePath, 'utf8'));
const indexHtml = readFileSync(join(distDir, 'index.html'), 'utf8');

function absUrl(url) {
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:')) {
    return url;
  }
  return `${site.identity.url}${url}`;
}

function wrapText(text, maxWidth = 74, indent = '') {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = indent;
  for (const word of words) {
    if (current === indent) {
      current += word;
    } else if (current.length + 1 + word.length <= maxWidth) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = indent + word;
    }
  }
  if (current !== indent) lines.push(current);
  return lines;
}

// 1. resume.json
const resumeJson = {
  identity: site.identity,
  tldr: site.tldr,
  ventures: site.ventures,
  experience: site.experience,
  work: site.work.map((item) => ({ ...item, url: absUrl(item.url) })),
  devGames: site.devGames,
  offScreen: site.offScreen,
  contact: site.contact,
};
writeFileSync(join(distDir, 'resume.json'), `${JSON.stringify(resumeJson, null, 2)}\n`, 'utf8');

// 2. resume.md
const mdLines = [
  `# ${site.identity.name} (${site.identity.nickname})`,
  '',
  `${site.identity.title} · Shipping since ${site.identity.since} · ${site.identity.location} · ${site.identity.url}`,
  '',
  `> ${site.tldr.headline}`,
  '',
  ...site.tldr.paragraphs.flatMap((p) => [p, '']),
  '## Ventures',
  '',
  ...site.ventures.map((v) => `- **[${v.name}](${v.url})** (${v.role}) — ${v.description}`),
  '',
  '## Experience',
  '',
  ...site.experience.flatMap((job) => [
    `### ${job.role} — ${job.company}${job.via ? ` (via [${job.via}](${job.viaUrl}))` : ''}`,
    `*${job.period}*`,
    '',
    job.summary,
    '',
  ]),
  '## Selected Work',
  '',
  ...site.work.map((item) => `- **[${item.name}](${absUrl(item.url)})** \`[${item.tag}]\` — ${item.description}`),
  '',
  '## dev-games',
  '',
  ...site.devGames.map((g) => `- **[${g.name}](${g.url})** \`[${g.lang}]\` — ${g.description}`),
  '',
  '## Off-Screen',
  '',
  site.offScreen,
  '',
  '## Contact',
  '',
  `- Email: [${site.contact.email}](mailto:${site.contact.email})`,
  `- Phone: ${site.contact.phone}`,
  `- GitHub: [${site.contact.githubHandle}](${site.contact.github})`,
  `- Hugging Face: [${site.contact.huggingfaceHandle}](${site.contact.huggingface})`,
  `- License: ${site.identity.license}`,
  '',
];
writeFileSync(join(distDir, 'resume.md'), mdLines.join('\n'), 'utf8');

// 3. ansi.txt (<80 visible cols, ANSI styling + OSC-8 links)
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const osc8 = (url, label) => `\x1b]8;;${url}\x1b\\${label}\x1b]8;;\x1b\\`;

const rule = `${DIM}${'─'.repeat(72)}${RESET}`;
const ansiLines = [
  '',
  `${BOLD}${site.identity.name} (${site.identity.nickname})${RESET}  ${DIM}·  ${site.identity.location}${RESET}`,
  `${CYAN}${site.identity.title}${RESET} ${DIM}· shipping since ${site.identity.since}${RESET}`,
  rule,
  ...wrapText(site.tldr.headline, 72),
  '',
  ...site.tldr.paragraphs.flatMap((p) => [...wrapText(p, 72), '']),
  `${BOLD}${YELLOW}VENTURES${RESET}`,
  ...site.ventures.flatMap((v) => [
    `  ${GREEN}●${RESET} ${BOLD}${osc8(v.url, v.name)}${RESET} ${DIM}(${v.role})${RESET}`,
    ...wrapText(v.description, 72, '    '),
  ]),
  '',
  `${BOLD}${YELLOW}EXPERIENCE${RESET}`,
  ...site.experience.flatMap((job) => [
    `  ${BOLD}${job.role}${RESET} — ${job.company.length > 40 ? '2013–2020 Track Record' : job.company} ${DIM}(${job.period})${RESET}`,
    ...wrapText(job.summary, 72, '    '),
  ]),
  '',
  `${BOLD}${YELLOW}SELECTED WORK${RESET}`,
  ...site.work.map((item) => {
    const full = absUrl(item.url);
    const shortUrl = full.replace(/^https?:\/\//, '');
    const label = item.name.length > 22 ? `${item.name.slice(0, 21)}…` : item.name;
    return `  ${CYAN}${osc8(full, label.padEnd(22))}${RESET} ${DIM}[${item.tag.padEnd(14)}]${RESET} ${osc8(full, shortUrl.slice(0, 34))}`;
  }),
  '',
  `${BOLD}${YELLOW}CONTACT${RESET}`,
  `  ${osc8(`mailto:${site.contact.email}`, site.contact.email)}  ${DIM}·${RESET}  ${site.contact.phone}`,
  `  ${osc8(site.contact.github, site.contact.githubHandle)}  ${DIM}·${RESET}  ${osc8(site.contact.huggingface, site.contact.huggingfaceHandle)}`,
  rule,
  `${DIM}Try: curl -s ${site.identity.url} | sh   (or bash, python3, node)${RESET}`,
  `${DIM}     curl -sH "Accept: application/json" ${site.identity.url} | jq .${RESET}`,
  '',
];
writeFileSync(join(distDir, 'ansi.txt'), ansiLines.join('\n'), 'utf8');

// 4. robots-ai.txt (derived from site.json, zero job-seeking or excluded copy)
const robotsAiLines = [
  `# ${site.identity.name} (${site.identity.nickname}) — ${site.identity.title}`,
  '',
  '## Summary',
  '',
  site.robots.summary,
  '',
  '## Ventures',
  '',
  ...site.ventures.map((v) => `- ${v.name} (${v.url}) — ${v.description}`),
  '',
  '## Experience',
  '',
  ...site.experience.flatMap((job) => [
    `### ${job.role} — ${job.company} (${job.period})`,
    job.summary,
    '',
  ]),
  '## Technical Stack',
  '',
  ...site.robots.stack.map((line) => `- ${line}`),
  '',
  '## Selected Work',
  '',
  ...site.work.map((item) => `- ${item.name} (${absUrl(item.url)}) — ${item.description}`),
  '',
  '## Contact',
  '',
  `- Website: ${site.identity.url}`,
  `- Email: ${site.contact.email}`,
  `- Phone: ${site.contact.phone}`,
  `- GitHub: ${site.contact.github}`,
  `- Hugging Face: ${site.contact.huggingface}`,
  `- Location: ${site.identity.location}`,
  '',
];
writeFileSync(join(distDir, 'robots-ai.txt'), robotsAiLines.join('\n'), 'utf8');

// 5. 4-way polyglot: dist/poly.html and dist/poly/index.html
const cliProfileLines = [
  `${site.identity.name} (${site.identity.nickname}) — ${site.identity.title}`,
  `${site.identity.location} | shipping since ${site.identity.since} | ${site.identity.url}`,
  '',
  site.tldr.headline,
  ...site.tldr.paragraphs,
  '',
  'Ventures:',
  ...site.ventures.map((v) => `  - ${v.name} (${v.url}) — ${v.role}`),
  '',
  'Selected Work:',
  ...site.work.map((item) => `  - ${item.name} [${item.tag}]: ${absUrl(item.url)}`),
  '',
  `Contact: ${site.contact.email} | ${site.contact.phone} | ${site.contact.github} | ${site.contact.huggingface}`,
  `License: ${site.identity.license}`,
];
const cliProfileText = cliProfileLines.join('\n');

const styleMatch = indexHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
const headerMatch = indexHtml.match(/<header[\s\S]*?<\/header>/i);
const mainMatch = indexHtml.match(/<main[\s\S]*?<\/main>/i);
const footerMatch = indexHtml.match(/<footer[\s\S]*?<\/footer>/i);

if (!styleMatch || !headerMatch || !mainMatch || !footerMatch) {
  throw new Error('Failed to extract <style>, <header>, <main>, or <footer> from dist/index.html');
}

const baseCss = styleMatch[1];
const polyCss = `${baseCss}
body { max-width: none; margin: 0; padding: 0; font-size: 0; line-height: 0; color: transparent; }
.poly-page { max-width: 65ch; margin: 2.5rem auto; padding: 0 1.25rem; font: 17px/1.6 Georgia, "Times New Roman", Times, serif; color: #111; }
@media (prefers-color-scheme: dark) { .poly-page { color: #e6e6e6; } }`;

const htmlPayload = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${site.identity.name} — ${site.identity.title}</title><meta name="description" content="${site.identity.name} — ${site.identity.title} (${site.identity.location})"><style>${polyCss}</style><div class="poly-page">${headerMatch[0]}${mainMatch[0]}${footerMatch[0]}</div>`;

if (htmlPayload.includes('"""') || htmlPayload.includes('*/')) {
  throw new Error('HTML payload contains polyglot terminator sequence (""" or */)');
}

const polyglot = [
  'a=1//1;b=""""',
  'true /*',
  ': "<!--"',
  "cat <<'EOF_SH'",
  cliProfileText,
  'EOF_SH',
  'exit 0',
  '*/',
  `console.log(${JSON.stringify(cliProfileText)});`,
  'process.exit(0);',
  '/*',
  '"""',
  'import sys',
  `sys.stdout.write(${JSON.stringify(cliProfileText + '\n')})`,
  'raise SystemExit(0)',
  '"""',
  '-->',
  htmlPayload,
  '<!--',
  '"""',
  '# */ // -->',
  '',
].join('\n');

writeFileSync(join(distDir, 'index.html'), polyglot, 'utf8');

console.log('postbuild: generated index.html (4-way polyglot), resume.json, resume.md, ansi.txt, robots-ai.txt');
