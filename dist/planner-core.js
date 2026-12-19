(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Nest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 2;
  const cities = {
    Bengaluru: { state: 'Karnataka', rate: 2400, climate: 'Plan for rainwater harvesting, shaded openings and cross-ventilation.' },
    Hyderabad: { state: 'Telangana', rate: 2200, climate: 'Shade western walls and discuss summer heat and water storage.' },
    Chennai: { state: 'Tamil Nadu', rate: 2350, climate: 'Discuss heat, intense rain, drainage and coastal corrosion where applicable.' },
    Kochi: { state: 'Kerala', rate: 2300, climate: 'Prioritise monsoon drainage, moisture protection and shaded verandahs.' },
    Thiruvananthapuram: { state: 'Kerala', rate: 2250, climate: 'Discuss monsoon protection, ventilation and site drainage.' },
    Pune: { state: 'Maharashtra', rate: 2400, climate: 'Discuss sun control, monsoon drainage and local water availability.' },
    Mumbai: { state: 'Maharashtra', rate: 3000, climate: 'Discuss heavy rain, constrained access and coastal exposure where relevant.' },
    'Delhi NCR': { state: 'Delhi / neighbouring states', rate: 2500, climate: 'Design for both summer heat and winter comfort; check the actual local authority.' },
    Jaipur: { state: 'Rajasthan', rate: 2100, climate: 'Deep shade, protected courtyards and heat-conscious materials deserve attention.' },
    Ahmedabad: { state: 'Gujarat', rate: 2200, climate: 'Discuss shaded courts, ventilation and summer heat protection.' },
    Kolkata: { state: 'West Bengal', rate: 2250, climate: 'Consider humidity, monsoon drainage and flood exposure at the actual site.' },
    Lucknow: { state: 'Uttar Pradesh', rate: 2050, climate: 'Discuss seasonal temperature swings, shading and local drainage.' },
    Coimbatore: { state: 'Tamil Nadu', rate: 2150, climate: 'Discuss prevailing breezes, shading and rainwater storage.' },
    'My city / town': { state: 'Choose with your local professional', rate: 2200, climate: 'Use a local contractor rate and confirm climate, access and site conditions.' }
  };
  const styles = [
    { id: 'kerala', name: 'Kerala soul', region: 'Verandahs · warm timber · sloping-roof inspiration', palette: ['#d7c6a1', '#8d4935', '#436757'], note: 'Explore deep eaves, a shaded sit-out and moisture-resistant detailing. Roof form needs local structural design.', factor: 1.06 },
    { id: 'courtyard', name: 'Indian courtyard', region: 'An aangan at the heart of family life', palette: ['#dfb68c', '#a65038', '#657855'], note: 'An open court needs architect-designed drainage, waterproofing, privacy and daylight checks.', factor: 1.04 },
    { id: 'jaipur', name: 'Earth & jaali', region: 'Rajasthan-inspired shade · lime tones · texture', palette: ['#edd3b0', '#b7774e', '#857651'], note: 'Jaali screens and local stone can provide character; assess heat, maintenance and local availability.', factor: 1.05 },
    { id: 'contemporary', name: 'Modern Indian', region: 'Simple forms · local materials · everyday ease', palette: ['#e2dcd0', '#857360', '#42665e'], note: 'A restrained material palette and shaded openings can balance contemporary character with practical upkeep.', factor: 1 }
  ];
  const defaults = {
    name: 'Our family home', city: 'Bengaluru', unit: 'ft',
    width: 30, depth: 50, front: 5, rear: 3, left: 3, right: 3,
    road: 'East', bedrooms: 2, bathrooms: 2,
    parking: false, pooja: true, utility: true, accessible: false,
    stairs: false, courtyard: false, vastu: 'balanced',
    style: 'kerala', quality: 'standard', baseRate: 2400,
    budget: 50, interiors: true, contingency: 10, tax: 0,
    notes: ''
  };
  const checklist = [
    { id: 'title', stage: 'Before design', title: 'Confirm ownership & plot records', detail: 'Review title, encumbrances and the locally applicable records with a qualified property lawyer.' },
    { id: 'survey', stage: 'Before design', title: 'Get a measured site survey', detail: 'Confirm boundaries, north, levels, road access, easements and neighbouring buildings.' },
    { id: 'rules', stage: 'Before design', title: 'Confirm local development rules', detail: 'Ask the approving authority / registered architect about land use, setbacks, coverage, FAR/FSI, height and parking. This app does not verify them.' },
    { id: 'soil', stage: 'Before design', title: 'Arrange soil & site assessment', detail: 'Let your structural engineer specify the investigation and foundation design. Do not choose foundations from an app estimate.' },
    { id: 'architect', stage: 'Design & approvals', title: 'Appoint your local architect', detail: 'Review room sizes, daylight, ventilation, privacy, accessibility, climate and your family’s priorities.' },
    { id: 'structure', stage: 'Design & approvals', title: 'Commission structural & service designs', detail: 'Obtain engineered foundations, structure, electrical and plumbing designs, including any future floors.' },
    { id: 'approval', stage: 'Design & approvals', title: 'Secure applicable permissions', detail: 'Confirm sanctioned drawings and other locally required permissions before starting work.' },
    { id: 'quotes', stage: 'Budget & contractor', title: 'Compare itemised contractor quotations', detail: 'Use matching specifications and scope; confirm GST, exclusions, price validity and variations in writing.' },
    { id: 'contract', stage: 'Budget & contractor', title: 'Agree a written contract & milestones', detail: 'Document payment stages, quality checks, schedule, insurance, safety responsibilities and defect liability.' },
    { id: 'utilities', stage: 'On site & handover', title: 'Plan site access, water & electricity', detail: 'Confirm temporary services, drainage, construction access, material storage and neighbour protection.' },
    { id: 'inspection', stage: 'On site & handover', title: 'Arrange independent quality inspections', detail: 'Have qualified professionals inspect reinforcement, concrete, waterproofing and concealed services at the right stages.' },
    { id: 'handover', stage: 'On site & handover', title: 'Collect completion & handover records', detail: 'Confirm locally required completion/occupancy documentation, as-built drawings, test records and warranties.' }
  ];
  const directions = ['North', 'East', 'South', 'West'];
  const constraints = {
    width: [20, 120], depth: [25, 160], front: [0, 40], rear: [0, 30],
    left: [0, 25], right: [0, 25], bedrooms: [1, 4], bathrooms: [1, 3],
    baseRate: [1000, 15000], budget: [5, 1000], contingency: [5, 30], tax: [0, 28]
  };
  function validate(input) {
    const errors = [];
    if (!input || typeof input !== 'object' || Array.isArray(input)) return ['Project details must be an object.'];
    for (const [key, [min, max]] of Object.entries(constraints)) {
      if (typeof input[key] !== 'number' || !Number.isFinite(input[key]) || input[key] < min || input[key] > max) errors.push(`${key}: enter ${min}–${max}${['budget'].includes(key) ? ' lakh' : ''}.`);
    }
    for (const key of ['bedrooms', 'bathrooms']) if (!Number.isInteger(input[key])) errors.push(`${key}: choose a whole number.`);
    for (const key of ['parking', 'pooja', 'utility', 'accessible', 'stairs', 'courtyard', 'interiors']) if (typeof input[key] !== 'boolean') errors.push(`${key}: choose yes or no.`);
    if (!Object.hasOwn(cities, input.city)) errors.push('Choose a supported city or My city / town.');
    if (!directions.includes(input.road)) errors.push('Choose the cardinal road side; diagonal roads need professional review.');
    if (!['ft', 'm'].includes(input.unit)) errors.push('Choose feet or metres.');
    if (!['off', 'balanced', 'priority'].includes(input.vastu)) errors.push('Choose a Vaastu preference.');
    if (!styles.some(s => s.id === input.style)) errors.push('Choose an Indian design style.');
    if (!['standard', 'premium', 'signature'].includes(input.quality)) errors.push('Choose a specification level.');
    if (typeof input.name !== 'string' || !input.name.trim() || input.name.length > 80) errors.push('Give your project a name, up to 80 characters.');
    if (typeof input.notes !== 'string' || input.notes.length > 2000) errors.push('Keep family notes within 2,000 characters.');
    return errors;
  }
  function cleanBrief(input) {
    const result = {};
    for (const key of Object.keys(defaults)) result[key] = input[key];
    return result;
  }
  function worldPosition(room, model, road) {
    const x = (room.x + room.w / 2) / model.W - .5;
    const y = (room.y + room.d / 2) / model.D - .5;
    // x = right as seen from the road; y = inward from the road.
    const vectors = {
      South: { e: x, n: y }, North: { e: -x, n: -y },
      East: { e: -y, n: x }, West: { e: y, n: -x }
    };
    return vectors[road];
  }
  function compass(road) {
    return {
      South: { top: 'N', right: 'E', bottom: 'S', left: 'W' },
      North: { top: 'S', right: 'W', bottom: 'N', left: 'E' },
      East: { top: 'W', right: 'N', bottom: 'E', left: 'S' },
      West: { top: 'E', right: 'S', bottom: 'W', left: 'N' }
    }[road];
  }
  function vastuReview(model, brief) {
    if (brief.vastu === 'off') return { enabled: false, checks: [], matched: 0, total: 0 };
    const zone = id => {
      const r = model.rooms.find(r => r.id === id);
      return r ? worldPosition(r, model, brief.road) : null;
    };
    const kitchen = zone('kitchen'), primary = zone('bed1'), pooja = zone('pooja');
    const checks = [
      { id: 'kitchen', label: 'Kitchen toward south-east', match: !!kitchen && kitchen.e > .03 && kitchen.n < -.03, reason: 'A common directional preference is the south-east. Rules differ across traditions; discuss alternatives with your advisor.' },
      { id: 'primary', label: 'Primary bedroom toward south-west', match: !!primary && primary.e < -.03 && primary.n < -.03, reason: 'This checks the centre of the primary-bedroom zone against the actual north direction.' }
    ];
    if (brief.pooja) checks.push({ id: 'pooja', label: 'Pooja toward north-east', match: !!pooja && pooja.e > .03 && pooja.n > .03, reason: 'A common preference is the north-east. This is a zone-level concept, not a detailed ritual or entrance assessment.' });
    return { enabled: true, checks, matched: checks.filter(c => c.match).length, total: checks.length };
  }
  const roomSpec = {
    living: { name: 'Living + dining', minW: 9.75, minD: 11, color: '#ead9bb' },
    kitchen: { name: 'Kitchen', minW: 8.75, minD: 8.75, color: '#d6e3d5' },
    bedroom: { name: 'Bedroom', minW: 9.75, minD: 10, color: '#ead8cf' },
    bath: { name: 'Bathroom', minW: 5.75, minD: 6, color: '#d9e7e7' },
    pooja: { name: 'Pooja', minW: 4.75, minD: 5, color: '#f2e4b9' },
    utility: { name: 'Utility', minW: 5.75, minD: 5.5, color: '#e4e4d9' },
    stairs: { name: 'Future stair zone', minW: 7, minD: 10.75, color: '#dedbea' },
    court: { name: 'Open aangan', minW: 7.75, minD: 8, color: '#cbdcc6' }
  };
  function room(type, id, name) {
    return { ...roomSpec[type], type, id, name: name || roomSpec[type].name };
  }
  function generate(brief, variant, mirrored, reverse) {
    const frontUsed = Math.max(brief.front, brief.parking ? 16 : 0);
    const W = brief.width - brief.left - brief.right;
    const D = brief.depth - frontUsed - brief.rear;
    const corridor = brief.accessible ? 4.75 : 4.25;
    const fullLiving = variant !== 'family';
    const livingDepth = fullLiving ? 11 : 0;
    const bodyDepth = D - livingDepth;
    const ratio = variant === 'privacy' ? .54 : .5;
    const a = (W - corridor) * ratio, b = W - corridor - a;
    if (W < 20 || bodyDepth < 12 || Math.min(a, b) < 8.75) return null;
    const items = [room('kitchen', 'kitchen')];
    if (!fullLiving) items.push(room('living', 'living'));
    for (let i = 1; i <= brief.bedrooms; i++) items.push(room('bedroom', 'bed' + i, i === 1 ? 'Primary bedroom' : 'Bedroom ' + i));
    for (let i = 1; i <= brief.bathrooms; i++) items.push(room('bath', 'bath' + i, 'Bathroom ' + i));
    if (brief.bathrooms >= 2 && Math.max(a, b) >= 11.5) {
      const children = items.filter(r => r.id === 'bath1' || r.id === 'bath2');
      for (const child of children) items.splice(items.indexOf(child), 1);
      // A shared lobby gives both side-by-side bathrooms access without passing through another room.
      items.push({ type: 'bath', id: 'bath-pair', minW: 11.5, minD: 6 + corridor, children });
    }
    if (brief.pooja) items.push(room('pooja', 'pooja'));
    if (brief.utility) items.push(room('utility', 'utility'));
    if (brief.stairs) items.push(room('stairs', 'stairs'));
    if (brief.courtyard || variant === 'court') items.push(room('court', 'court'));
    const sorted = [...items].sort((x, y) => y.minD - x.minD);
    if (sorted.reduce((sum, item) => sum + item.minD, 0) > bodyDepth * 2 + 1e-6) return null;
    const bins = [[], []], lengths = [0, 0], widths = [a, b];
    function pack(i) {
      if (i === sorted.length) return true;
      const item = sorted[i];
      const preferred = lengths[0] <= lengths[1] ? [0, 1] : [1, 0];
      for (const col of preferred) {
        if (widths[col] + 1e-6 < item.minW || lengths[col] + item.minD > bodyDepth + 1e-6) continue;
        bins[col].push(item); lengths[col] += item.minD;
        if (pack(i + 1)) return true;
        bins[col].pop(); lengths[col] -= item.minD;
        if (Math.abs(widths[0] - widths[1]) < 1e-6 && lengths[0] === 0 && lengths[1] === 0) break;
      }
      return false;
    }
    if (!pack(0)) return null;
    const rooms = [];
    if (fullLiving) rooms.push({ ...room('living', 'living'), x: 0, y: 0, w: W, d: livingDepth, entry: 'front' });
    rooms.push({ id: 'passage', name: 'Circulation', type: 'passage', color: '#f4f0e7', x: a, y: livingDepth, w: corridor, d: bodyDepth });
    for (let col = 0; col < 2; col++) {
      const priority = type => {
        const orders = variant === 'privacy'
          ? ['pooja', 'kitchen', 'utility', 'stairs', 'bath', 'bedroom', 'court', 'living']
          : ['living', 'kitchen', 'pooja', 'court', 'utility', 'bath', 'stairs', 'bedroom'];
        return orders.indexOf(type);
      };
      const list = [...bins[col]].sort((x, y) => priority(x.type) - priority(y.type));
      if (reverse) list.reverse();
      const extra = list.length ? (bodyDepth - lengths[col]) / list.length : 0;
      let y = livingDepth;
      for (const item of list) {
        const x = col ? a + corridor : 0;
        if (item.children) {
          rooms.push({ id: 'bath-lobby', name: 'Bathroom lobby', type: 'passage', color: '#f4f0e7', x, y, w: widths[col], d: corridor });
          for (let index = 0; index < item.children.length; index++) {
            rooms.push({ ...item.children[index], x: x + index * widths[col] / 2, y: y + corridor, w: widths[col] / 2, d: item.minD + extra - corridor, entry: 'front' });
          }
        } else rooms.push({ ...item, x, y, w: widths[col], d: item.minD + extra, entry: col ? 'left' : 'right' });
        y += item.minD + extra;
      }
      if (!list.length) rooms.push({ id: 'flex' + col, name: 'Flexible family space', type: 'living', color: '#ead9bb', x: col ? a + corridor : 0, y: livingDepth, w: widths[col], d: bodyDepth, entry: col ? 'left' : 'right' });
    }
    if (mirrored) for (const r of rooms) {
      r.x = W - r.x - r.w;
      if (r.entry === 'left') r.entry = 'right'; else if (r.entry === 'right') r.entry = 'left';
    }
    const courtArea = rooms.filter(r => r.type === 'court').reduce((s, r) => s + r.w * r.d, 0);
    const footprint = W * D;
    const model = { W, D, rooms, footprint, coveredArea: footprint - courtArea, courtArea, frontUsed, circulation: corridor, road: brief.road };
    model.vastu = vastuReview(model, brief);
    model.warnings = [
      'Concept zones, not working drawings. Dimensions include notional wall allowances; final clear sizes, doors, ventilation and structure need an architect.',
      'Setbacks, coverage, FAR/FSI, road access and local approvals have not been checked.',
      'Bathrooms are common-access zones; attached bathrooms are not designed.'
    ];
    if (brief.accessible) model.warnings.push('A wider circulation zone is reserved. Step-free access, turning circles, door widths, bathroom fit-out and slopes still need a detailed accessibility review.');
    if (brief.stairs) model.warnings.push('The future stair zone is an allowance only. Stair geometry and structural capacity for another floor are not designed or priced as another storey.');
    if (brief.parking) model.warnings.push('An uncovered 8.5 × 16 ft parking allowance is reserved at the road edge. Gate turning, vehicle size and permission to use any setback need local review.');
    if (model.courtArea) model.warnings.push('The open aangan is excluded from covered-area pricing. Drainage, waterproofing, edge protection and court construction remain within approximate allowances.');
    return model;
  }
  function plans(brief) {
    const errors = validate(brief);
    if (errors.length) return { errors, options: [] };
    const options = [], unavailable = [];
    const definitions = [
      { id: 'family', name: 'Family connect', tag: 'Shared everyday spaces', description: 'Side-by-side social zones with a central route to the quieter rooms.' },
      { id: 'privacy', name: 'Everyday ease', tag: 'A welcoming front room', description: 'Full-width living and dining at the entrance, with private rooms beyond.' },
      { id: 'court', name: 'Aangan living', tag: 'An open-to-sky pause', description: 'An open courtyard zone adds a green family moment within the footprint.' }
    ];
    for (const def of definitions) {
      const candidates = [];
      for (const mirror of [false, true]) for (const reverse of [false, true]) {
        const model = generate(brief, def.id, mirror, reverse);
        if (model) candidates.push(model);
      }
      if (!candidates.length) { unavailable.push(def.name); continue; }
      if (brief.vastu !== 'off') candidates.sort((a, b) => b.vastu.matched - a.vastu.matched);
      const model = candidates[0];
      options.push({ ...def, ...model, estimate: estimate(brief, model) });
    }
    if (brief.vastu === 'priority') options.sort((a, b) => (b.vastu.matched / b.vastu.total) - (a.vastu.matched / a.vastu.total));
    return {
      errors: options.length ? [] : ['Your requested rooms do not fit our current single-floor layout families with these gaps. Try a larger plot, fewer rooms or fewer optional spaces. Do not reduce required local setbacks to force a fit.'],
      options, unavailable,
      notes: unavailable.length && options.length ? [`${unavailable.join(' and ')} could not fit this brief. Feasible options below retain every selected room requirement.`] : []
    };
  }
  function estimate(brief, model) {
    const quality = { standard: 1, premium: 1.2, signature: 1.45 }[brief.quality];
    const style = styles.find(s => s.id === brief.style);
    const rate = brief.baseRate * quality * style.factor;
    const construction = model.coveredArea * rate;
    const split = [
      ['Site preparation', .04], ['Foundations allowance', .15], ['Structure allowance', .28],
      ['Walls & plaster', .12], ['Flooring, doors & finishes', .19],
      ['Electrical allowance', .08], ['Plumbing & sanitary allowance', .08], ['Weatherproofing & roof finishes', .06]
    ];
    const lines = split.map(([name, share]) => ({ name, amount: construction * share, category: 'construction' }));
    const interiors = brief.interiors ? model.coveredArea * 450 * quality : 0;
    const external = Math.max(60000, brief.width * brief.depth * 45) + (brief.parking ? 8.5 * 16 * 550 : 0);
    const fees = construction * .05;
    lines.push({ name: brief.interiors ? 'Basic interiors allowance' : 'Interiors not included', amount: interiors, category: 'interiors' });
    lines.push({ name: 'External works & uncovered parking allowance', amount: external, category: 'external' });
    lines.push({ name: 'Design & approval-fee allowance (5% of construction)', amount: fees, category: 'fees' });
    const subtotal = construction + interiors + external + fees;
    const contingency = subtotal * brief.contingency / 100;
    const tax = (subtotal + contingency) * brief.tax / 100;
    lines.push({ name: `Contingency (${brief.contingency}%)`, amount: contingency, category: 'contingency' });
    lines.push({ name: brief.tax ? `User-set tax allowance (${brief.tax}%)` : 'Tax not assessed — confirm with your contractor', amount: tax, category: 'tax' });
    const total = subtotal + contingency + tax;
    const low = total * .85, high = total * 1.25;
    return {
      rate, construction, interiors, external, fees, contingency, tax, lines, total, low, high,
      budget: brief.budget * 100000,
      budgetStatus: high <= brief.budget * 100000 ? 'within' : low > brief.budget * 100000 ? 'over' : 'close',
      exclusions: ['Land purchase, stamp duty, registration and finance costs', 'Extra floors, basement, lift, solar system and major retaining works', 'Unusual soil, flood mitigation, demolition and difficult site access', ...(brief.interiors ? ['Appliances, loose furniture and premium/custom interiors beyond the allowance'] : ['All interiors, appliances and loose furniture']), ...(!brief.tax ? ['GST / taxes: not assessed; this is not a final payable quotation'] : ['Actual taxes may differ from your user-set planning allowance'])]
    };
  }
  function parseBrief(text) {
    const raw = String(text).slice(0, 2000), s = raw.toLowerCase(), patch = {}, warnings = [];
    const dimensions = s.match(/(\d+(?:\.\d+)?)\s*(ft|feet|m|metres?|meters?)?\s*(?:x|×|by|\*)\s*(\d+(?:\.\d+)?)\s*(ft|feet|m|metres?|meters?)?\b/);
    if (dimensions) {
      const units = [dimensions[2], dimensions[4]].filter(Boolean).map(u => u.startsWith('m') ? 'm' : 'ft');
      if (new Set(units).size > 1 || /yard|gaj|cent\b|ground\b/.test(s)) warnings.push('Mixed or regional land units need manual entry. Dimensions were not applied.');
      else {
        const unit = units[0] || 'ft', multiplier = unit === 'm' ? 1 / .3048 : 1;
        patch.width = +dimensions[1] * multiplier; patch.depth = +dimensions[3] * multiplier; patch.unit = unit;
      }
    }
    const beds = s.match(/\b(\d+)\s*(?:bhk|bedrooms?|beds?)\b/);
    if (beds) {
      if (+beds[1] >= 1 && +beds[1] <= 4) patch.bedrooms = +beds[1];
      else warnings.push('This single-floor planner supports 1–4 bedrooms. Bedroom count was not applied.');
    }
    const budget = s.match(/(?:budget(?:\s+of)?\s*[:₹]?\s*|₹\s*)(\d+(?:\.\d+)?)\s*(lakh|lac|lakhs|lacs|crore|crores)\b/);
    if (budget) patch.budget = +budget[1] * (budget[2].startsWith('crore') ? 100 : 1);
    const roads = [...s.matchAll(/\b(north|south|east|west)(?:\s*[- ]\s*(east|west))?\s*[- ]?\s*(?:facing|road|entry|entrance)\b/g)];
    if (roads.length === 1 && !roads[0][2] && !/\b(no|not|avoid|without)\b/.test(s)) patch.road = roads[0][1][0].toUpperCase() + roads[0][1].slice(1);
    else if (roads.length) warnings.push('Road direction is ambiguous or diagonal. Choose it explicitly on the plot step.');
    const city = Object.keys(cities).find(c => s.includes(c.toLowerCase()));
    if (city) { patch.city = city; patch.baseRate = cities[city].rate; }
    const style = /kerala|malabar/.test(s) ? 'kerala' : /courtyard|aangan/.test(s) ? 'courtyard' : /jaipur|jaali|rajasthan/.test(s) ? 'jaipur' : /modern|contemporary/.test(s) ? 'contemporary' : null;
    if (style) patch.style = style;
    for (const [key, pattern] of Object.entries({ parking: 'parking|car park', pooja: 'pooja|puja', utility: 'utility', stairs: 'future stairs|staircase', courtyard: 'courtyard|aangan', accessible: 'wheelchair|step.free|accessible' })) {
      if (new RegExp('\\b(?:' + pattern + ')\\b').test(s)) {
        if (/\b(no|not|avoid|without)\b/.test(s)) warnings.push(`${key}: please confirm yes/no manually; the brief contains a negative instruction.`);
        else patch[key] = true;
      }
    }
    warnings.push('Only recognised details are applied. Review every field; all other requirements belong in family notes for your architect.');
    return { patch, warnings };
  }
  function project(brief, optionId = 'family', completed = []) {
    const errors = validate(brief);
    if (errors.length) throw new Error(errors.join(' '));
    return {
      version: VERSION,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'nest-' + Date.now() + '-' + Math.random().toString(36).slice(2),
      updatedAt: new Date().toISOString(), brief: cleanBrief(brief),
      optionId: ['family', 'privacy', 'court'].includes(optionId) ? optionId : 'family',
      completed: checklist.filter(c => completed.includes(c.id)).map(c => c.id)
    };
  }
  function importProject(raw) {
    if (typeof raw !== 'string' || raw.length > 100000) throw new Error('Choose a BuildMyNest JSON file smaller than 100 KB.');
    let data;
    try { data = JSON.parse(raw); } catch { throw new Error('This is not a valid JSON project file.'); }
    if (!data || data.version !== VERSION || !data.brief || !Array.isArray(data.completed)) throw new Error('This file is not a supported BuildMyNest v2 project.');
    if (data.completed.some(id => typeof id !== 'string')) throw new Error('Invalid checklist data.');
    const result = project(data.brief, data.optionId, data.completed);
    // Never trust imported IDs, timestamps, markup, prototype keys or computed estimates.
    return result;
  }
  function money(amount, compact = false) {
    return compact ? '₹' + (amount / 100000).toFixed(1) + 'L' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  }
  function measure(feet, unit = 'ft') { return +(feet * (unit === 'm' ? .3048 : 1)).toFixed(2); }
  return { VERSION, cities, styles, defaults, checklist, constraints, validate, cleanBrief, worldPosition, compass, vastuReview, plans, estimate, parseBrief, project, importProject, money, measure };
});
