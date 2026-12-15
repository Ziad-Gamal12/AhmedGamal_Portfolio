// Page map and per-URL metadata (Annex C2 §1, §4, §7). Titles are the v0.12 ag-title values (Keep, T6-SE-012).
// Descriptions reuse page copy (Proposed PC-01..PC-11). U+200F follows a Latin run before " · " in Arabic plain text (C-106).
export const SITE = 'https://gamaldirects.com';
export const RLM = '‏';
export const DEFAULT_ALT = {
  ar: `أحمد جمال، مصمم بصري للرياضات الإلكترونية، ‎@gamaldirects${RLM}. من التشويق إلى التتويج.`,
  en: 'Ahmed Gamal, Esports Visual Designer, @gamaldirects. From teaser to trophy.',
};
export const SAME_AS = [
  'https://www.behance.net/gamaldirects',
  'https://www.instagram.com/gamaldirects',
  'https://x.com/gamaldirects',
  'https://www.linkedin.com/in/gamaldirects',
];
const P = (slug, n, o) => ({ src: `work-${slug}.html`, key: 'project', nav: 'work', slug, n, path: `work/${slug}/`, theme: '#0B0A09', ...o });
export const PAGES = [
  { src: 'index.html', key: 'home', nav: 'home', path: '', theme: '#EDE7D8',
    title: { ar: 'أحمد جمال · مصمم بصري للرياضات الإلكترونية', en: 'Ahmed Gamal · Esports Visual Designer' },
    desc: { ar: 'أقود حملات الرياضات الإلكترونية من أول تشويق حتى التتويج: توجه واحد، مصمم كنظام، وجاهز لكل نتيجة.',
            en: 'I lead esports campaigns from the first teaser to the trophy: one direction, designed as a system, ready for every result.' },
    prefetch: ['work.html', 'brief.html'] },
  { src: 'work.html', key: 'work', nav: 'work', path: 'work/', theme: '#0B0A09',
    title: { ar: 'الأعمال · أحمد جمال', en: 'Work · Ahmed Gamal' },
    desc: { ar: 'أعمل مباشرة مع العملاء وبالتعاون مع الوكالات.', en: 'I work directly with clients and alongside agencies.' },
    prefetch: ['brief.html'] },
  P('fifae-world-cup-riyadh-2024', 1, {
    name: 'FIFAe World Cup Riyadh 2024', year: '2024',
    genre: { ar: 'حملة البطولة وتغطيتها', en: 'Campaign & tournament coverage' },
    credit: { ar: `لـ Saudi Esports${RLM} · مع hrmny${RLM} · 2024`, en: 'For Saudi Esports · with hrmny · 2024' },
    desc: { ar: `قدت التوجه البصري وطبّقته في تصاميم الحملة ومواد التغطية. لـ Saudi Esports${RLM} · مع hrmny${RLM} · 2024`,
            en: 'I led the visual direction and applied it across the campaign and the tournament coverage. For Saudi Esports · with hrmny · 2024' } }),
  P('saudi-esports-awards-2025', 2, {
    name: 'Saudi Esports Awards 2025', year: '2025',
    genre: { ar: 'حملة الحدث', en: 'Event campaign' },
    credit: { ar: `لـ Saudi Esports${RLM} · مع elv8${RLM} · 2025`, en: 'For Saudi Esports · with elv8 · 2025' },
    desc: { ar: `شاركت مع فريق elv8 في تصميم حملة الجوائز، من أول تشويق حتى ملصق الفائزين. لـ Saudi Esports${RLM} · مع elv8${RLM} · 2025`,
            en: 'I co-designed the awards campaign with the elv8 team, from the first teaser to the all-winners poster. For Saudi Esports · with elv8 · 2025' } }),
  P('saudi-national-esports-team-2026', 3, {
    name: 'Saudi National Esports Team 2026', year: '2026',
    genre: { ar: `دورة الألعاب الآسيوية 2026${RLM} · OVERWATCH`, en: 'Asian Games 2026 · OVERWATCH' },
    credit: { ar: `لـ Saudi Esports${RLM} · مع elv8${RLM} · 2026`, en: 'For Saudi Esports · with elv8 · 2026' },
    desc: { ar: `دورة الألعاب الآسيوية 2026${RLM} · OVERWATCH${RLM} · لـ Saudi Esports${RLM} · مع elv8${RLM} · 2026`,
            en: 'Asian Games 2026 · OVERWATCH · For Saudi Esports · with elv8 · 2026' } }),
  P('bright-future', 4, {
    name: 'Bright Future', year: '2026',
    genre: { ar: 'حملة فريق', en: 'Esports team campaign' },
    credit: { ar: `لـ Bright Future Esports Team${RLM} · عمل مباشر · 2026`, en: 'For Bright Future Esports Team · direct client · 2026' },
    desc: { ar: `قدت التوجه البصري وصممت تغطية ألعاب الفريق في الدوري السعودي للرياضات الإلكترونية. لـ Bright Future Esports Team${RLM} · عمل مباشر · 2026`,
            en: 'I led the visual direction and designed the coverage for the team’s games in the Saudi eLeague. For Bright Future Esports Team · direct client · 2026' } }),
  P('prime-eleague-2026', 5, {
    name: 'PRIME eLEAGUE 2026', year: '2026',
    genre: { ar: 'نظام تغطية بطولة', en: 'Tournament coverage system' },
    credit: { ar: `لـ Saudi Esports${RLM} · مع elv8${RLM} · 2026`, en: 'For Saudi Esports · with elv8 · 2026' },
    desc: { ar: `صممت نظام تغطية للدوري: البراكت وجدول الترتيب، والمباريات المباشرة وإعلانات البث، ومحتوى التواصل، وإعلان الأبطال. لـ Saudi Esports${RLM} · مع elv8${RLM} · 2026`,
            en: 'I designed the league’s coverage system: brackets and standings, live matches and stream announcements, social content, and the champions announcement. For Saudi Esports · with elv8 · 2026' } }),
  P('saudi-eleague-pubg-mobile', 6, {
    name: 'Saudi eLeague X PUBG MOBILE', year: '2026',
    genre: { ar: 'حملة', en: 'Campaign' },
    credit: { ar: `لـ Saudi Esports${RLM} · مع elv8${RLM} · 2026`, en: 'For Saudi Esports · with elv8 · 2026' },
    desc: { ar: `صممت نظام تغطية للبطولة يشمل جدول الترتيب والمباريات المباشرة والأبطال. لـ Saudi Esports${RLM} · مع elv8${RLM} · 2026`,
            en: 'I designed a tournament coverage system for standings, live matches and champions. For Saudi Esports · with elv8 · 2026' } }),
  { src: 'services.html', key: 'services', nav: 'services', path: 'services/', theme: '#0B0A09',
    title: { ar: 'الخدمات · أحمد جمال', en: 'Services · Ahmed Gamal' },
    desc: { ar: 'أعمل مع منظّمي البطولات والاتحادات والفرق في الرياضات الإلكترونية، والوكالات التي تخدمهم.',
            en: 'I work with esports organizers, federations and teams, and the agencies that serve them.' },
    prefetch: ['brief.html'] },
  { src: 'about.html', key: 'about', nav: 'about', path: 'about/', theme: '#0B0A09',
    title: { ar: 'من أنا · أحمد جمال', en: 'About · Ahmed Gamal' },
    desc: { ar: 'أنا أحمد جمال، مصمم بصري مستقل متخصص في الرياضات الإلكترونية.', en: 'I’m Ahmed Gamal, an independent esports visual designer.' },
    prefetch: ['brief.html'] },
  { src: 'brief.html', key: 'brief', nav: 'brief', path: 'brief/', theme: '#EDE7D8',
    title: { ar: 'أرسل موجز مشروعك · أحمد جمال', en: 'Send your brief · Ahmed Gamal' },
    desc: { ar: 'حدثني عن حملتك القادمة. شاركني هدفها وجمهورها والمواعيد الأساسية.',
            en: 'Tell me about your next esports campaign. Share the goals, the audience and the key dates.' } },
  { src: '404.html', key: '404', nav: '', path: '404.html', theme: '#0B0A09', noindex: true,
    title: { ar: 'الصفحة غير موجودة · أحمد جمال', en: 'Page not found · Ahmed Gamal' } },
];
for (const p of PAGES) if (p.key === 'project') p.title = { ar: `${p.name} · أحمد جمال`, en: `${p.name} · Ahmed Gamal` };
export const bySrc = Object.fromEntries(PAGES.map(p => [p.src, p]));
// v0.12 file names that were shared in previews → their clean URL (301 in _redirects)
export const OLD = PAGES.filter(p => p.key !== '404').map(p => [p.src, p.path]);
