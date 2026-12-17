// The last year of GitHub activity, read from the public profile page and cached for six hours.
// Answers { start: 'YYYY-MM-DD', counts: [per day], levels: '0-4 per day' }.
export function parse(html) {
  const says = {}, days = [];
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)) says[m[1]] = m[2] === 'No' ? 0 : +m[2].replace(/,/g, '');
  for (const [tag] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
    const at = (k) => tag.match(new RegExp(`\\b${k}="([^"]*)"`))?.[1];
    days.push({ date: at('data-date'), level: at('data-level'), count: says[at('id')] });
  }
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  if (days.length < 360 || days.some((d) => d.count === undefined || !/^[0-4]$/.test(d.level))) throw new Error('GitHub page changed');
  return { start: days[0].date, counts: days.map((d) => d.count), levels: days.map((d) => d.level).join('') };
}

export default async function handler(req, res) {
  try {
    const r = await fetch('https://github.com/users/yb311/contributions', { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=604800');
    res.status(200).json(parse(await r.text()));
  } catch (e) {
    console.error(e);
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(502).json({ error: 'unavailable' });
  }
}
