(function (root) {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), low = s => String(s).toLowerCase();
  const DO = 'go|come|walk|run|stop|sit|stand|jump|hop|dance|sing|sleep|wake|eat|pick|drop|throw|try|push|put|take|bring|get|follow|swim|dive|spin|wave|leave|stay|turn|climb|visit|explore|move|slide|fetch|give|find';
  const BOSSY = new RegExp(`^(please |tiny,? |now |hey,? )*(${DO})\\b|\\b(you (should|must|have to|need to|better)|i (want|need|order|command) you to|(can|could|will|would) you (please )?(${DO}))\\b|\\blet'?s (${DO})\\b`);
  class Talk {
    constructor(saved, rand) { const d = saved || {}; this.rand = rand || Math.random; this.name = d.name || null; this.lines = d.lines || []; this.thinking = false; this.on = false; this.will = 0; this.away = 0; this.heard = ''; this.kinds = []; this.quiet = 0; }
    save() { return { name: this.name, lines: this.lines }; }
    keep(who, text) { this.lines.push([who, String(text).slice(0, 400)]); if (this.lines.length > 24) this.lines.shift(); }
    pick(l) { return l[Math.floor(this.rand() * l.length)]; }
    open(mood, now) { if (mood.asleep) return { no: 'Tiny is asleep' };
      if (this.on) return {};
      if (now < this.away) return { no: this.pick(['Tiny is busy with his own things', 'Tiny looked over, then went back to what he was doing', 'Tiny does not feel like it right now']) };
      if (this.rand() < (mood.busy ? .3 : .1) + (mood.energy < .3 ? .2 : 0)) { this.away = now + 8 + this.rand() * 12; return { no: this.pick(['Tiny is in the middle of something', 'Tiny does not feel like it right now']) }; }
      this.on = true; this.will = .5 + this.rand() * .7; this.kinds = []; this.quiet = now; return { fresh: true }; }
    spend(kind, text, now) { const again = this.kinds.filter(k => k === kind).length, same = text && text === this.heard; this.kinds.push(kind); if (text) this.heard = text; this.quiet = now;
      this.will -= .03 + this.rand() * .09 + (again > 2 ? .08 : 0) + (same ? .15 : 0) + (kind === 'boss' ? .16 : 0) - (again === 0 && kind !== 'boss' ? .05 : 0); return this.will <= 0; }
    go(now) { this.on = false; this.away = now + 25 + this.rand() * 50; const last = this.kinds.slice(-3); return last.filter(k => k === 'boss').length > 1 ? this.pick(['I am off. I pick what I do', 'No thank you. Bye']) : last.length === 3 && last.every(k => k === 'pat') ? 'That is enough pats. Bye' : this.pick(['I am going now. Bye', 'There are things to look at. Bye', 'That was nice. I am off', 'I want to go and see something. Bye']); }
    wait(now) { return this.on && !this.thinking && now - this.quiet > 9 + this.will * 8; }

    answer(text, m, about) { const s = low(text).replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}' ?]/gu, ' ').replace(/\s+/g, ' ').trim(), has = r => r.test(s), say = (kind, t, pose, wonder) => ({ kind, say: t, pose, wonder });
      const bare = n => low(n).replace(/^(the|his) /, ''), mine = n => n.replace(/^his /, 'my '), places = Object.keys(m.places).filter(id => m.places[id].visits > 0 || Math.abs(m.places[id].x - m.x) < 24 || m.places[id]), things = Object.keys(m.things).filter(t => m.things[t].felt);
      const word = n => new RegExp(`\\b${bare(n).split(' ').pop().replace(/s$/, '')}(s|es)?\\b`), place = places.find(id => s.includes(bare(m.places[id].name))) || places.find(id => has(word(m.places[id].name))), thing = things.find(t => s.includes(low(about.things[t]))) || things.find(t => has(word(about.things[t])));
      const taste = k => m.likes[k], fond = v => v > .45 ? 'I love it' : v > .1 ? 'I like it' : v > -.15 ? 'It is all right' : 'It is not my favourite';
      const named = String(text).match(/\b(?:my name is|call me)\s+([\p{L}][\p{L}'-]{0,18})/iu); if (named) { this.name = named[1][0].toUpperCase() + named[1].slice(1); return say('name', `Hello ${this.name}. I am Tiny`, 'wave'); }
      if (has(/\b(bye|goodbye|good night|see you|got to go|gotta go)\b/)) return { ...say('bye', this.name ? `Bye ${this.name}` : 'Bye', 'wave'), leave: true };
      const how = has(/\b(float|floats|sink|sinks|water)\b/) ? 'water' : has(/\b(fly|flies|wind|blow)\b/) ? 'wind' : has(/\b(melt|melts|warm)\b/) ? 'warm' : has(/\b(ring|rings|tap|sound|noise)\b/) ? 'tap' : has(/\b(slide|slides|push|roll)\b/) ? 'push' : null;
      const idea = thing ? (how ? [how, thing] : ['take', thing]) : place ? ['visit', place] : null;
      if (has(BOSSY) && !has(/^(do|did|have|what|where|who|why|how|when)\b/)) return say('boss', idea ? this.pick(['Maybe. I pick what I do', 'I will see if I feel like it', 'You can tell me about it, but I decide']) : this.pick(['I pick what I do', 'Hmm, no. I have my own ideas', 'Maybe. I will see what I feel like']), null, idea && [...idea, .5]);
      if (has(/\b(what'?s|what is|do you know|say|remember) my name\b|\bwho am i\b/)) return say('name', this.name ? `You are ${this.name}` : 'You never told me your name');
      if (has(/\b(who are you|what are you|your name)\b/)) return say('me', 'I am Tiny. I am a penguin. I live here');
      if (has(/\b(are you (real|alive|an? (ai|robot|bot|computer|person|human)))\b/)) return say('me', 'I am an Ai penguin');
      if (has(/\b(other|another|more|new) (land|continent|place|island|countr|world|town)|\bacross the (sea|water)|\bcontinents?\b/)) return say('far', m.seen.seaWest || m.seen.seaEast ? 'Is there? I have only seen water out there' : 'Is there? I have not even seen all of this one yet', null, ['told', 'somewhere else', 1]);
      if (has(/\bwhere (are|r) (you|u)\b/)) return say('where', about.near ? `By ${mine(about.near)}` : 'Out on the road');
      if (has(/\b(what are you (doing|up to)|where are you going|what'?s up|whatcha)\b/)) return say('doing', about.doing);
      if (has(/\bhow (are|r) (you|u)\b|\bhow do you feel\b|\bare you (ok|okay|happy|sad|tired|sleepy|cold)\b/)) return say('how', m.energy < .3 ? 'Sleepy. I will go home to bed soon' : m.energy < .6 ? 'Good. A bit tired' : 'Very good. My feet are cold but they are always cold');
      if (thing && how && m.things[thing].did[how] === undefined) return say(`t ${thing}`, `I do not know. Now I want to find out`, null, [how, thing, 1.5]);
      if (thing) { const o = m.things[thing], did = Object.keys(o.did), n = low(about.things[thing]); if (!did.length) return say(`t ${thing}`, `The ${n}? It is ${o.felt.weight} and ${o.felt.touch}. I have not tried much with it yet`, null, ['take', thing, 1.2]); const h = this.pick(did), l = taste(`take ${thing}`); return say(`t ${thing}`, `The ${n}? ${about.facts[h][o.did[h] ? 0 : 1]}.${l === undefined ? '' : ` ${fond(l)}`}`, null, ['take', thing, .8]); }
      if (place) { const q = m.places[place], l = taste(`visit ${place}`), n = mine(q.name); return say(`p ${place}`, q.visits ? `I have been to ${n}${q.visits > 1 ? ` ${q.visits} times` : ''}.${l === undefined ? '' : ` ${fond(l)}`}` : `I have seen ${n} but I have not been in yet`.replace('been in', q.inside ? 'been in' : 'had a proper look'), null, ['visit', place, q.visits ? .8 : 1.5]); }
      const news = s.match(/\bthere(?:'s| is| are) (?:a |an |another |some |the )([\p{L}' ]{2,24})/u); if (news) return say('told', `${/s$/.test(news[1]) ? 'Really' : 'Is there'}? I have not found that. I want to look`, null, ['told', news[1].trim(), 1]);
      const seen = s.match(/\b(?:have you (?:been (?:to|in)|seen|found|tried)|did you (?:see|find|try)|where is|do you know) (?:the |a |an |any )?([\p{L}' ]{2,24})/u); if (seen) return say('unknown', `I have not found ${/^(the|a|an)\b/.test(seen[1]) ? '' : 'any '}${seen[1].trim()} yet. Now I want to look`, null, ['told', seen[1].trim(), 1]);
      if (has(/\b(favou?rite|what do you (like|love|enjoy)|do you like)\b/)) { const best = Object.entries(m.likes).filter(([k, v]) => k.includes(' ') && v > .1 && (k.startsWith('visit ') ? m.places[k.slice(6)] : k.startsWith('take ') && about.things[k.slice(5)])).sort((a, b) => b[1] - a[1])[0]; return say('likes', best ? `I like ${best[0].startsWith('visit ') ? mine(m.places[best[0].slice(6)].name) : `the ${low(about.things[best[0].slice(5)])}`} best so far` : 'I do not know yet. I have to try more things'); }
      if (has(/\b(what (have|did) you (seen|see|found|find|learned|learnt|learn|been)|tell me (about|something)|anything new|your day)\b/)) { const t = things.length && this.pick(things.filter(q => Object.keys(m.things[q].did).length)); if (t) { const h = this.pick(Object.keys(m.things[t].did)); return say('news', `I found a ${low(about.things[t])}. ${about.facts[h][m.things[t].did[h] ? 0 : 1]}`); } return say('news', `I have seen ${places.length} places so far`); }
      if (has(/\b(dream|dreamt|dreamed|sleep|slept|last night|think about|thinking about|learn)\b/)) { const n = m.nights[m.nights.length - 1], q = n && this.pick(n.thoughts); return say('night', q ? about.musing(q) : 'I have not slept on it yet'); }
      if (has(/\b(weather|season|cold|warm|snow|rain|wind|winter|spring|summer|autumn|fall)\b/)) return say('sky', `It is ${about.season}. ${about.sky}`);
      if (has(/^(hi|hello|hey|hiya|yo|good (morning|afternoon|evening)|hei|konnichiwa)\b/)) return say('hello', this.name ? `Hello ${this.name}` : this.pick(['Hello', 'Hello! Who are you?']), 'wave');
      if (has(/\b(thanks|thank you|good (job|boy|penguin)|well done|i (love|like) you|cute|sweet|clever|smart)\b/)) return say('kind', this.pick(['That is nice of you', 'I like you too', 'You made my feet warm']), 'thumb');
      if (has(/\b(stupid|dumb|ugly|hate|shut up|idiot)\b/)) return { ...say('mean', 'That is not nice. I am going'), leave: true };
      if (has(/\bwhat (have|did) (people|they|i) (told|tell|said|say)\b|\bremember\b/)) return say('told', m.told.length ? `People told me about ${m.told.slice(-2).join(' and ')}. I have not seen that` : 'Nobody has told me about anything yet');
      if (has(/\bwhy\b/)) return say('why', 'I do not know. I find things out by trying');
      if (s.includes('?')) return say('huh', this.pick(['I do not know that', 'I have not found that out yet', 'Hmm. I only know what I have seen here']));
      return say('huh', this.pick(['Hmm', 'Is that so?', 'I will think about that', 'I do not know much about that'])); }
  }
  const api = { Talk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TinyTalk = api;
})(typeof self !== 'undefined' ? self : this);
