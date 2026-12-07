/* Song search for the About page's suggestion box.
   GET /api/search?term=runaway -> { songs:[{id,title,artist,year,art}] }
   Asks Deezer's public catalogue (free, no key) from the server. Deezer sorts by popularity, so the hit
   comes first ("oh yeah steve lacy" finds Steve Lacy, not a 2015 jazz track). */
const BAD = /karaoke|originally performed|tribute|in the style of|backing track|made famous|cover version|8-bit|lullaby/i;
const SHOW = 20, WITH_YEAR = 10;   // the first few results also get their release year (one more lookup each)

module.exports = async (req, res) => {
  const term = String((req.query && req.query.term) || '').trim().slice(0, 80);
  if (term.length < 2) return res.status(200).json({ songs: [] });
  try {
    const r = await fetch('https://api.deezer.com/search?limit=40&q=' + encodeURIComponent(term));
    const j = await r.json();
    const seen = new Set(), songs = [];
    for (const x of j.data || []) {
      if (!x || x.type !== 'track' || !x.readable) continue;
      if (BAD.test(x.title + ' ' + x.artist.name + ' ' + ((x.album && x.album.title) || ''))) continue;
      const sig = (x.title_short || x.title) .toLowerCase() + '|' + x.artist.name.toLowerCase(); if (seen.has(sig)) continue; seen.add(sig);
      songs.push({ id: x.id, title: x.title, artist: x.artist.name, year: '', art: (x.album && (x.album.cover_medium || x.album.cover)) || '' });
      if (songs.length === SHOW) break;
    }
    // release years: search results don't carry them, the track page does
    await Promise.all(songs.slice(0, WITH_YEAR).map(async s => {
      try { const t = await (await fetch('https://api.deezer.com/track/' + s.id)).json(); s.year = (t.release_date || (t.album && t.album.release_date) || '').slice(0, 4); } catch (_) {}
    }));
    // the same search is answered from Vercel's cache for a day
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ songs });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Search is not available right now', songs: [] });
  }
};
