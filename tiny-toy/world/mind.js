(function (root) {
  const STEP = 4, clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  function rng(seed) { let s = seed >>> 0; const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.state = () => s; return f; }
  class Mind {
    constructor(world, tries, saved, seed) { const d = saved || {}; this.world = world; this.tries = tries; this.rand = rng(d.rand ?? seed ?? 1);
      this.x = world.keep(d.x ?? world.land.start); this.energy = d.energy ?? .9;
      this.steps = d.steps || 0; this.sleeps = d.sleeps || 0;
      this.seen = d.seen || null;
      this.places = d.places || {};
      this.things = d.things || {};
      this.likes = d.likes || {};
      this.pull = d.pull || {};
      this.told = d.told || [];
      this.when = d.when || {};
      this.day = d.day || [];
      this.nights = d.nights || [];
      this.rules = d.rules || {};
      this.last = null;
      this.guesses = d.guesses || { right: 0, all: 0 }; this.held = d.held in world.lying ? d.held : null; this.see(); }
    save() { const { x, energy, steps, sleeps, seen, places, things, likes, pull, told, when, day, nights, rules, guesses, held } = this; return JSON.parse(JSON.stringify({ x, energy, steps, sleeps, seen, places, things, likes, pull, told, when, day, nights, rules, guesses, held, rand: this.rand.state() })); }
    see() { const v = this.world.sight(this.x), s = this.seen, fresh = { places: [], things: [], sea: null };
      if (!s) this.seen = { from: v.from, to: v.to, seaWest: v.seaWest, seaEast: v.seaEast };
      else { if (v.seaWest && !s.seaWest) fresh.sea = 'west'; if (v.seaEast && !s.seaEast) fresh.sea = 'east'; s.from = Math.min(s.from, v.from); s.to = Math.max(s.to, v.to); s.seaWest = s.seaWest || v.seaWest; s.seaEast = s.seaEast || v.seaEast; }
      for (const p of v.places) if (!this.places[p.id]) { this.places[p.id] = { x: p.x, name: p.name, water: !!p.water, bed: !!p.bed, inside: !!p.inside, visits: 0 }; fresh.places.push(p.id); }
      for (const t of v.things) { if (this.things[t.id]) Object.assign(this.things[t.id], { x: t.x, lost: 0 }); else { this.things[t.id] = { x: t.x, felt: null, did: {} }; fresh.things.push(t.id); } }
      for (const t in this.things) if (t !== this.held && this.things[t].x != null && this.things[t].x >= v.from && this.things[t].x <= v.to && !v.things.some(q => q.id === t)) this.things[t].x = null;
      return fresh; }
    moveTo(x) { this.x = this.world.keep(x); if (this.held) { this.world.lying[this.held] = this.x; this.things[this.held].x = this.x; } return this.see(); }

    guess(t, how) { const f = this.things[t].felt; if (!f) return null; let yes = 0, no = 0;
      for (const k in f) { const r = this.rules[`${how}|${k}|${f[k]}`]; if (r === true) yes += 40; if (r === false) no += 40; }
      for (const o in this.things) { const q = this.things[o]; if (o === t || !q.felt || q.did[how] === undefined) continue; const like = Object.keys(f).filter(k => f[k] === q.felt[k]).length ** 3; if (q.did[how]) yes += like; else no += like; }
      return yes === no ? null : yes > no; }
    untried(t) { return Object.keys(this.tries).filter(h => this.things[t].did[h] === undefined); }
    curious(kind, on, fresh) { const k = `${kind} ${on}`, own = fresh || Math.min(.3, .03 + (this.steps - (this.when[k] ?? 0)) / 900); return own * Math.exp(1.4 * (this.likes[k] || 0)) + (this.pull[k] || 0); }
    wonder(kind, on, much) { const k = `${kind} ${on}`; this.pull[k] = clamp((this.pull[k] || 0) + much, 0, 2.5); this.note({ did: 'talk', kind, on }); }
    note(e) { this.day.push(e); if (this.day.length > 120) this.day.shift(); }
    hears(what) { this.note({ did: 'told', on: what }); if (!this.told.includes(what)) this.told.push(what); if (this.told.length > 12) this.told.shift(); this.wonder('explore', '', 1); }
    choose(opts) { let r = this.rand() * opts.reduce((a, o) => a + o[0], 0), i = 0; while (i < opts.length - 1 && (r -= opts[i][0]) > 0) i++; return opts[i][1]; }

    plan() { const s = this.seen, opts = [];
      if (this.energy < .15 || (this.world.night && this.energy < .4)) { const bed = Object.values(this.places).find(p => p.bed); return { kind: 'sleep', x: bed ? bed.x : this.x, secs: 9 }; }
      if (this.held) { const t = this.held;
        for (const h in this.tries) { const fresh = this.things[t].did[h] === undefined; let x = this.x;
          if (h === 'water') { const w = Object.values(this.places).filter(p => p.water).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (!w) continue; x = w.x; } else if (!this.world.canTry(h, x)) continue;
          opts.push([this.curious(h, t, fresh && 3), { kind: 'try', thing: t, how: h, x, secs: 4 }]); }
        opts.push([.35, { kind: 'drop', thing: t, x: this.x, secs: 1.5 }]); return this.choose(opts); }
      if (!s.seaWest) opts.push([this.curious('explore', '', 1.5), { kind: 'explore', way: 'west', x: this.world.keep(s.from - 4), secs: 2 }]);
      if (!s.seaEast) opts.push([this.curious('explore', '', 1.5), { kind: 'explore', way: 'east', x: this.world.keep(s.to + 4), secs: 2 }]);
      for (const t in this.things) { const o = this.things[t]; if (o.x == null) continue; const n = this.untried(t).length, far = 1 / (1 + Math.abs(o.x - this.x) / 50);
        opts.push([this.curious('take', t, n && 1 + n * .25) * far, { kind: 'take', thing: t, x: o.x, secs: 1.8 }]); }
      for (const id in this.places) { const p = this.places[id]; if (Math.abs(p.x - this.x) < 3) continue; opts.push([this.curious('visit', id, !p.visits && .9) / (1 + Math.abs(p.x - this.x) / 60), { kind: 'visit', place: id, x: p.x, secs: p.inside ? 9 : 4.5 }]); }
      if (Object.values(this.things).some(o => o.x == null && (o.lost || 0) < 4)) { const p = this.choose(Object.values(this.places).map(q => [1, q])); opts.push([.5, { kind: 'search', x: p.x, secs: 2 }]); }
      return this.choose(opts); }

    finish(a) { this.steps++; this.energy = clamp(this.energy - .025, 0, 1); const out = { ...a }; for (const k in this.pull) if ((this.pull[k] *= .93) < .05) delete this.pull[k];
      if (a.kind === 'sleep') { out.night = this.reflect(); this.energy = 1; this.sleeps++; this.world.toDawn(); }
      if (a.kind === 'visit') { this.places[a.place].visits++; this.judge('visit', a.place, 0); }
      if (a.kind === 'search') for (const o of Object.values(this.things)) if (o.x == null) o.lost = (o.lost || 0) + 1;
      if (a.kind === 'explore') this.judge('explore', '', 0);
      if (a.kind === 'take') { this.see(); const o = this.things[a.thing]; if (o.x == null || Math.abs(o.x - this.x) > 1) return { ...out, gone: true }; out.first = !o.felt; o.felt = this.world.feel(a.thing); out.felt = o.felt; this.held = a.thing; this.moveTo(this.x); this.judge('take', a.thing, 0); }
      if (a.kind === 'drop') this.held = null;
      if (a.kind === 'try') { if (!this.world.canTry(a.how, this.x)) return { ...out, failed: true }; const o = this.things[a.thing]; out.fresh = o.did[a.how] === undefined; out.thought = out.fresh ? this.guess(a.thing, a.how) : o.did[a.how];
        const r = this.world.tryOut(a.thing, a.how, this.x); o.did[a.how] = out.yes = r.yes; for (const k in o.felt) if (this.rules[`${a.how}|${k}|${o.felt[k]}`] === !r.yes) delete this.rules[`${a.how}|${k}|${o.felt[k]}`]; if (out.fresh && out.thought !== null) { this.guesses.all++; if (out.thought === r.yes) this.guesses.right++; }
        if (r.x !== this.x) { this.held = null; o.x = r.x; out.away = r.x; } this.judge(a.how, a.thing, out.fresh && out.thought !== null && out.thought !== r.yes ? .3 : 0); this.see(); }
      return out; }
    reflect() { const did = this.day.filter(e => e.did === 'did'), count = {}, thoughts = [], think = t => thoughts.push(t);
      for (const e of did) { const k = `${e.kind} ${e.on}`; (count[k] = count[k] || { kind: e.kind, on: e.on, n: 0 }).n++; if (e.surprise) count[k].surprise = true; if (e.first) count[k].first = true; }
      const all = Object.entries(count).filter(([, c]) => c.kind !== 'explore'), told_ = {}, once = t => { if (!told_[t.about]) { told_[t.about] = 1; think(t); } }, shift = (k, by) => { this.likes[k] = clamp(Math.round(((this.likes[k] || 0) + by) * 100) / 100, -1, 1.5); };
      for (const [k, c] of all) { if (c.surprise) { shift(k, .15); once({ about: 'surprise', kind: c.kind, on: c.on }); } if (c.n > 2) { shift(k, -.15); once({ about: 'enough', kind: c.kind, on: c.on }); } }
      const went = all.filter(([, c]) => c.kind === 'visit').map(([, c]) => c.on), held = [...new Set(all.filter(([, c]) => c.kind !== 'visit').map(([, c]) => c.on))]; if (went.length || held.length) think({ about: 'day', went, held });
      const best = all.filter(([, c]) => c.kind === 'visit' || c.kind === 'take').sort((a, b) => (this.likes[b[0]] || 0) - (this.likes[a[0]] || 0))[0]; if (best && this.likes[best[0]] > .1) think({ about: 'best', kind: best[1].kind, on: best[1].on });
      const open = {}; for (const e of this.day) if (e.did === 'talk' && !count[`${e.kind} ${e.on}`]) open[`${e.kind} ${e.on}`] = e; for (const e of Object.values(open)) { this.pull[`${e.kind} ${e.on}`] = Math.max(this.pull[`${e.kind} ${e.on}`] || 0, .9); think({ about: 'undone', kind: e.kind, on: e.on }); }
      for (const on of new Set(this.day.filter(e => e.did === 'told').map(e => e.on))) { this.pull['explore '] = Math.max(this.pull['explore '] || 0, .9); think({ about: 'told', on }); }
      for (const how in this.tries) { const seen = {}; for (const t in this.things) { const o = this.things[t]; if (!o.felt || o.did[how] === undefined) continue; for (const q in o.felt) { const k = `${how}|${q}|${o.felt[q]}`; (seen[k] = seen[k] || []).push(o.did[how]); } }
        for (const k in seen) if (seen[k].length > 2 && seen[k].every(v => v === seen[k][0]) && this.rules[k] === undefined) { const [, quality, value] = k.split('|'); this.rules[k] = seen[k][0]; think({ about: 'rule', how, quality, value, yes: seen[k][0] }); } }
      const night = { n: this.sleeps + 1, did: did.length, met: this.day.length - did.length, thoughts: thoughts.sort((a, b) => 'day told undone rule surprise best enough'.indexOf(a.about) - 'day told undone rule surprise best enough'.indexOf(b.about)).slice(0, 6) }; this.nights.push(night); if (this.nights.length > 7) this.nights.shift(); this.day = []; return night; }
    judge(kind, on, surprise) { const k = `${kind} ${on}`; this.when[k] = this.steps; delete this.pull[k]; this.last = [kind, on]; this.note({ did: 'did', kind, on, first: this.likes[k] === undefined, surprise: surprise > 0 }); if (this.likes[k] === undefined) this.likes[k] = Math.round((this.rand() * 1.3 - .45 + surprise) * 100) / 100; }
  }
  const api = { Mind, STEP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TinyMind = api;
})(typeof self !== 'undefined' ? self : this);
