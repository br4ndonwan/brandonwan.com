/* Song suggestions for the About page's MPC.
   GET  /api/suggestions          -> { songs:[{id,title,artist,year,art,n,names,t}] } newest first
   POST /api/suggestions {id,name} -> adds a suggestion; the song is looked up on Deezer's catalogue by id,
                                      so only real songs get in (nothing the visitor types is trusted but the name)
   DELETE /api/suggestions {undo}  -> takes back a suggestion within a minute (the Undo link)

   Storage: Upstash Redis, connected from the Vercel dashboard (Storage -> Upstash for Redis). It provides
   KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
   To remove a suggestion: open the database in Upstash, key "suggestions", delete the song's field. */

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'suggestions';
const PER_HOUR = 12;          // suggestions one visitor can add in an hour
const MAX_NAMES = 30;         // names kept per song

async function redis(...cmd) {
  const r = await fetch(URL_, { method:'POST', headers:{ Authorization:'Bearer ' + TOKEN, 'Content-Type':'application/json' }, body:JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const clean = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (_) { return {}; } }
  return await new Promise(res => { let d = ''; req.on('data', c => d += c); req.on('end', () => { try { res(JSON.parse(d)); } catch (_) { res({}); } }); });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error:'Storage is not connected yet' });
  try {
    if (req.method === 'GET') {
      const flat = (await redis('HGETALL', KEY)) || [];
      const songs = [];
      for (let i = 1; i < flat.length; i += 2) { try { songs.push(JSON.parse(flat[i])); } catch (_) {} }
      songs.sort((a, b) => b.t - a.t);
      return res.status(200).json({ songs: songs.slice(0, 500) });
    }

    if (req.method === 'POST') {
      const b = await body(req);
      const id = String(b.id || '').replace(/\D/g, '');
      if (!id) return res.status(400).json({ error:'Pick a song from the list' });
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
      const hits = await redis('INCR', 'rl:' + ip);
      if (hits === 1) await redis('EXPIRE', 'rl:' + ip, 3600);
      if (hits > PER_HOUR) return res.status(429).json({ error:'That’s a lot of songs. Try again in a bit.' });

      // the song has to exist on Deezer's catalogue; its details come from there, not from the visitor
      const x = await (await fetch('https://api.deezer.com/track/' + id)).json();
      if (!x || x.error || !x.title || !x.artist) return res.status(400).json({ error:'That song couldn’t be found' });

      const prevRaw = await redis('HGET', KEY, id);
      const prev = prevRaw ? JSON.parse(prevRaw) : null;
      const name = clean(b.name);
      const song = prev
        ? { ...prev, n: prev.n + 1, names: [name, ...prev.names].slice(0, MAX_NAMES), t: Date.now() }
        : { id: Number(id), title: x.title, artist: x.artist.name, year: String(x.release_date || (x.album && x.album.release_date) || '').slice(0, 4),
            art: (x.album && (x.album.cover_medium || x.album.cover)) || '', link: x.link, n: 1, names: [name], t: Date.now() };
      await redis('HSET', KEY, id, JSON.stringify(song));

      // a one-minute token so the Undo link can put things back the way they were
      const undo = Math.random().toString(36).slice(2) + Date.now().toString(36);
      await redis('SET', 'undo:' + undo, JSON.stringify({ id, name, prevT: prev ? prev.t : null }), 'EX', 60);
      return res.status(200).json({ song, existed: !!prev, undo });
    }

    if (req.method === 'DELETE') {
      const b = await body(req);
      const raw = b.undo ? await redis('GET', 'undo:' + String(b.undo).replace(/[^a-z0-9]/gi, '')) : null;
      if (!raw) return res.status(410).json({ error:'Too late to undo' });
      // take back just this one suggestion, so anyone else's in the meantime stays
      const { id, name, prevT } = JSON.parse(raw);
      const curRaw = await redis('HGET', KEY, id);
      if (curRaw) {
        const cur = JSON.parse(curRaw);
        if (cur.n <= 1) await redis('HDEL', KEY, id);
        else {
          const i = cur.names.indexOf(name);
          if (i >= 0) cur.names.splice(i, 1);
          cur.n -= 1; if (prevT) cur.t = prevT;
          await redis('HSET', KEY, id, JSON.stringify(cur));
        }
      }
      await redis('DEL', 'undo:' + b.undo);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error:'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error:'Something went wrong' });
  }
};
