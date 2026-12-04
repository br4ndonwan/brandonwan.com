/* Song search for the About page's suggestion box.
   GET /api/search?term=runaway -> { songs:[{id,title,artist,year,art}] }
   Asks Apple's public catalogue from the server, so it works the same on every phone and browser
   (iPhone Safari would not run Apple's search when the page asked for it directly). */
const BAD = /karaoke|originally performed|tribute|in the style of|backing track|made famous|cover version|8-bit|lullaby/i;

module.exports = async (req, res) => {
  const term = String((req.query && req.query.term) || '').trim().slice(0, 80);
  if (term.length < 2) return res.status(200).json({ songs: [] });
  try {
    const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=25&term=' + encodeURIComponent(term));
    const j = await r.json();
    const seen = new Set(), songs = [];
    for (const x of j.results || []) {
      if (BAD.test(x.trackName + ' ' + x.artistName + ' ' + (x.collectionName || ''))) continue;
      const sig = (x.trackName + '|' + x.artistName).toLowerCase(); if (seen.has(sig)) continue; seen.add(sig);
      songs.push({ id: x.trackId, title: x.trackName, artist: x.artistName, year: (x.releaseDate || '').slice(0, 4), art: x.artworkUrl100 });
      if (songs.length === 20) break;
    }
    // the same search is answered from Vercel's cache for a day
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ songs });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Search is not available right now', songs: [] });
  }
};
