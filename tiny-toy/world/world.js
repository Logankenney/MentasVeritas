(function (root) {
  const SEASONS = { winter: { name: 'Winter', day: 9, falls: 'snow', wet: 1, find: 'snowball' }, spring: { name: 'Spring', day: 14, falls: 'rain', wet: .5, find: 'petal' },
    summer: { name: 'Summer', day: 19, falls: 'rain', wet: .2, find: 'berry' }, autumn: { name: 'Autumn', day: 12, falls: 'rain', wet: .8, find: 'leaf' } };
  const seasonOf = date => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][date.getMonth()];
  const THINGS = {
    wood: { name: 'Driftwood', kg: 2, litres: 3.4, area: .12, melts: null, hard: .6, grip: .5, shape: 'long' },
    stone: { name: 'Round Stone', kg: 3, litres: 1.2, area: .02, melts: null, hard: 1, grip: .2, shape: 'round' },
    ice: { name: 'Ice Block', kg: 2.7, litres: 3, area: .06, melts: 0, hard: .8, grip: .03, shape: 'flat' },
    feather: { name: 'Feather', kg: .01, litres: .1, area: .02, melts: null, hard: 0, grip: .6, shape: 'long' },
    shell: { name: 'Seashell', kg: .3, litres: .15, area: .01, melts: null, hard: .9, grip: .25, shape: 'round' },
    weed: { name: 'Seaweed', kg: .4, litres: .5, area: .15, melts: null, hard: 0, grip: .9, shape: 'long' },
    snowball: { name: 'Snowball', kg: .5, litres: 1.1, area: .02, melts: 0, hard: .1, grip: .7, shape: 'round' },
    float: { name: 'Glass Float', kg: .6, litres: 1.8, area: .03, melts: null, hard: 1, grip: .15, shape: 'round' },
    petal: { name: 'Cherry Blossom', kg: .002, litres: .01, area: .004, melts: null, hard: 0, grip: .6, shape: 'flat' },
    berry: { name: 'Cloudberry', kg: .01, litres: .009, area: .0004, melts: null, hard: 0, grip: .5, shape: 'round' },
    leaf: { name: 'Red Leaf', kg: .003, litres: .012, area: .008, melts: null, hard: 0, grip: .5, shape: 'flat' },
    bone: { name: 'Fish Bone', kg: .05, litres: .03, area: .012, melts: null, hard: .6, grip: .3, shape: 'flat' }
  };
  const TRIES = {
    water: { name: 'Water', yes: 'Floats', no: 'Sinks', test: t => t.kg / t.litres < 1 },
    wind: { name: 'Wind', yes: 'Flies', no: 'Stays', test: (t, w) => t.area * w.wind * w.wind * .6 / (t.kg * 9.8) > .25 },
    warm: { name: 'Warm Tummy', yes: 'Melts', no: 'Keeps', test: t => t.melts != null && t.melts < 30 },
    tap: { name: 'Tap', yes: 'Rings', no: 'Thuds', test: t => t.hard > .5 },
    push: { name: 'Push', yes: 'Slides', no: 'Stops', test: t => t.grip < .35 }
  };
  const CONTINENTS = [
    { id: 'village', name: 'Tinyvik', active: true, from: 0, to: 480, start: 184,
      places: [
        { id: 'pier', name: 'the old pier', x: 7, water: true },
        { id: 'sheds', name: 'the boat sheds', x: 36 },
        { id: 'racks', name: 'the drying racks', x: 63 },
        { id: 'market', name: 'the fish market', x: 89 },
        { id: 'restaurant', name: 'the restaurant', x: 115, inside: true },
        { id: 'harbour', name: 'the harbour', x: 144, water: true },
        { id: 'apartment', name: 'his apartment', x: 173, inside: true, bed: true },
        { id: 'cafe', name: 'the internet cafe', x: 196, inside: true },
        { id: 'library', name: 'the library', x: 220, inside: true },
        { id: 'community', name: 'the community center', x: 247, inside: true },
        { id: 'movies', name: 'the movie theater', x: 275, inside: true },
        { id: 'art', name: 'the art center', x: 299, inside: true },
        { id: 'museum', name: 'the museum', x: 325, inside: true },
        { id: 'workshop', name: 'the workshop', x: 350, inside: true },
        { id: 'bath', name: 'the hot spring', x: 375, inside: true },
        { id: 'greenhouse', name: 'the greenhouse', x: 399, inside: true },
        { id: 'trees', name: 'the birch trees', x: 425 },
        { id: 'stars', name: 'the star dome', x: 449, inside: true },
        { id: 'light', name: 'the lighthouse', x: 474, water: true }],
      things: { weed: 16, wood: 50, bone: 76, ice: 97, float: 130, stone: 208, feather: 312, shell: 462 }, season: 436 }
  ];
  const DAY = 300, SIGHT = 24, clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  class World {
    constructor(saved, continents = CONTINENTS, season = seasonOf(new Date())) { const d = saved || {}; this.active = continents.filter(c => c.active); this.land = this.active[0];
      this.season = season; this.about = SEASONS[season];
      this.lying = { ...this.land.things, [this.about.find]: this.land.season }; for (const t in d.lying) if (t in this.lying) this.lying[t] = d.lying[t]; for (const t in this.lying) this.lying[t] = this.keep(this.lying[t]);
      this.time = d.time ?? DAY * .15; }
    save() { return { lying: this.lying, time: Math.round(this.time * 10) / 10 }; }
    keep(x) { return clamp(+x || 0, this.land.from + 2, this.land.to - 2); }
    pass(secs) { this.time += secs; }
    toDawn() { this.time = Math.ceil(this.time / DAY) * DAY + DAY * .03; }
    get hour() { return (this.time % DAY) / DAY * 24; }
    get night() { return this.hour > this.about.day; }
    get blow() { const t = this.time; return 9 * Math.sin(t / 41) + 5 * Math.sin(t / 17 + 2); }
    get wind() { return Math.abs(this.blow); }
    get wet() { return clamp(Math.sin(this.time / 67 + 4) * 1.4 - 1.1 + .8 * this.about.wet, 0, 1); }
    sight(x) { const L = this.land, a = Math.max(L.from, x - SIGHT), b = Math.min(L.to, x + SIGHT), near = p => p >= a && p <= b;
      return { from: a, to: b, seaWest: a === L.from, seaEast: b === L.to, places: L.places.filter(p => near(p.x)), things: Object.keys(this.lying).filter(t => near(this.lying[t])).map(t => ({ id: t, x: this.lying[t] })) }; }
    feel(t) { const o = THINGS[t]; return { weight: o.kg > 1.5 ? 'heavy' : o.kg > .2 ? 'middling' : 'light', touch: o.hard > .5 ? 'hard' : 'soft', shape: o.shape, cold: o.melts != null }; }
    canTry(how, x) { return how === 'water' ? this.land.places.some(p => p.water && Math.abs(p.x - x) < 5) : how === 'wind' ? this.wind > 8 : true; }
    tryOut(t, how, x) { const yes = TRIES[how].test(THINGS[t], { wind: this.wind }); let to = x;
      if (how === 'wind' && yes) to = x + this.blow * 2; if (how === 'push' && yes) to = x + 9;
      this.lying[t] = this.keep(to); return { yes, x: this.lying[t] }; }
  }
  const api = { World, THINGS, TRIES, CONTINENTS, SEASONS, seasonOf, DAY, SIGHT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TinyWorld = api;
})(typeof self !== 'undefined' ? self : this);
