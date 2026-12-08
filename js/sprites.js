/* =========================================================
   BAAC OUTLET GET BOSS — 2.5D Cute Chibi Sprite Pipeline
   Checks ./assets/characters/<id>.png first; seamlessly falls
   back to detailed Layered 2.5D Cute Chibi SVG Sprites (no emojis).
   ========================================================= */
window.GameSprites = (function () {
  const pngStatusCache = {};

  function createChibiBase({
    skin = '#FFE0C8',
    hairColor = '#2A1D18',
    hairStyle = 'short',
    outfitMain = '#006837',
    outfitAccent = '#D4AF37',
    hat = 'none',
    glasses = false,
    wings = false,
    aura = false,
    prop = 'none',
    smile = 'happy'
  }) {
    const auraSvg = aura
      ? `<circle cx="50" cy="54" r="42" fill="url(#goldGlow)" opacity="0.55"/>`
      : '';

    const wingsSvg = wings
      ? `<g opacity="0.92">
           <path d="M24 58 Q4 40 16 74 Q26 78 34 68 Z" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>
           <path d="M76 58 Q96 40 84 74 Q74 78 66 68 Z" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>
         </g>`
      : '';

    let hairBack = '';
    if (hairStyle === 'long') {
      hairBack = `<path d="M22 36 Q18 76 28 84 L72 84 Q82 76 78 36 Z" fill="${hairColor}"/>`;
    } else if (hairStyle === 'bob') {
      hairBack = `<path d="M23 36 Q20 62 30 66 L70 66 Q80 62 77 36 Z" fill="${hairColor}"/>`;
    } else if (hairStyle === 'bun') {
      hairBack = `<circle cx="50" cy="14" r="11" fill="${hairColor}" stroke="#1a120f" stroke-width="1.5"/>`;
    }

    let hairFront = `<path d="M24 42 C24 18, 76 18, 76 42 C70 30, 58 28, 50 32 C42 28, 30 30, 24 42 Z" fill="${hairColor}"/>`;
    if (hairStyle === 'senior') {
      hairFront = `<path d="M25 41 C26 20, 74 20, 75 41 C68 30, 57 29, 50 32 C43 29, 32 30, 25 41 Z" fill="#94A3B8"/>`;
    }

    let hatSvg = '';
    if (hat === 'straw') {
      hatSvg = `<ellipse cx="50" cy="24" rx="34" ry="8" fill="#EAB308" stroke="#A16207" stroke-width="2"/>
                <path d="M30 24 C32 9, 68 9, 70 24 Z" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
                <path d="M31 22 Q50 26 69 22" stroke="#15803D" stroke-width="3" fill="none"/>`;
    } else if (hat === 'ngob') {
      hatSvg = `<path d="M14 28 L50 8 L86 28 Q50 33 14 28 Z" fill="#D9A05B" stroke="#78350F" stroke-width="2"/>`;
    } else if (hat === 'cap') {
      hatSvg = `<path d="M26 28 C28 12, 72 12, 74 28 Z" fill="#16A34A" stroke="#065F46" stroke-width="2"/>
                <path d="M24 27 Q52 22 80 28 Q52 32 24 27 Z" fill="#15803D" stroke="#065F46" stroke-width="1.5"/>`;
    } else if (hat === 'cap-back') {
      hatSvg = `<path d="M26 28 C28 12, 72 12, 74 28 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="2"/>
                <rect x="68" y="23" width="12" height="5" rx="2.5" fill="#0284C7"/>`;
    }

    const glassesSvg = glasses
      ? `<g stroke="#1E293B" stroke-width="2.2" fill="rgba(255,255,255,0.28)">
           <rect x="30" y="42" width="16" height="12" rx="5"/>
           <rect x="54" y="42" width="16" height="12" rx="5"/>
           <line x1="46" y1="48" x2="54" y2="48"/>
         </g>`
      : '';

    let propSvg = '';
    if (prop === 'tie') {
      propSvg = `<polygon points="48,66 52,66 54,84 50,89 46,84" fill="${outfitAccent}"/>`;
    } else if (prop === 'folder') {
      propSvg = `<rect x="69" y="68" width="16" height="20" rx="3" fill="#4ADE80" stroke="#065F46" stroke-width="2"/>`;
    } else if (prop === 'mic') {
      propSvg = `<line x1="76" y1="64" x2="76" y2="82" stroke="#475569" stroke-width="3"/>
                 <circle cx="76" cy="61" r="6" fill="#FACC15" stroke="#A16207" stroke-width="1.8"/>`;
    } else if (prop === 'basket') {
      propSvg = `<path d="M66 72 L88 72 L84 89 L70 89 Z" fill="#D97706" stroke="#78350F" stroke-width="2"/>
                 <circle cx="74" cy="70" r="4.5" fill="#EF4444"/><circle cx="81" cy="70" r="4.5" fill="#FACC15"/>`;
    } else if (prop === 'drone') {
      propSvg = `<g transform="translate(74, 24)">
                   <rect x="-8" y="0" width="16" height="5" rx="2" fill="#22C55E" stroke="#065F46" stroke-width="1.5"/>
                   <line x1="-12" y1="-2" x2="-4" y2="-2" stroke="#38BDF8" stroke-width="2.5"/>
                   <line x1="4" y1="-2" x2="12" y2="-2" stroke="#38BDF8" stroke-width="2.5"/>
                 </g>`;
    } else if (prop === 'bag') {
      propSvg = `<rect x="68" y="70" width="17" height="19" rx="3" fill="#F43F5E" stroke="#881337" stroke-width="2"/>
                 <path d="M72 70 Q76.5 62 81 70" fill="none" stroke="#FDE047" stroke-width="2"/>`;
    } else if (prop === 'wrench') {
      propSvg = `<path d="M74 62 L84 82" stroke="#94A3B8" stroke-width="4.5" stroke-linecap="round"/>
                 <circle cx="73" cy="60" r="5" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>`;
    } else if (prop === 'sapling') {
      propSvg = `<rect x="71" y="78" width="13" height="11" rx="2" fill="#B45309"/>
                 <path d="M77 78 L77 65" stroke="#15803D" stroke-width="2.5"/>
                 <ellipse cx="73" cy="67" rx="5" ry="3" fill="#4ADE80"/>
                 <ellipse cx="82" cy="66" rx="5" ry="3" fill="#22C55E"/>`;
    }

    const mouthPath = smile === 'wink'
      ? `<path d="M44 57 Q50 63 56 57" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>`
      : `<path d="M45 57 Q50 62 55 57" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 100 112" class="sprite-visual" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="bodyShade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>
          </linearGradient>
        </defs>
        ${auraSvg}
        ${wingsSvg}
        ${hairBack}
        <!-- Chibi Torso & Feet -->
        <rect x="36" y="92" width="10" height="12" rx="5" fill="#334155"/>
        <rect x="54" y="92" width="10" height="12" rx="5" fill="#334155"/>
        <path d="M28 68 C28 60, 72 60, 72 68 L75 94 C75 98, 25 98, 25 94 Z" fill="${outfitMain}" stroke="#1E293B" stroke-width="2"/>
        <path d="M28 68 C28 60, 72 60, 72 68 L75 94 C75 98, 25 98, 25 94 Z" fill="url(#bodyShade)"/>
        <!-- Collar -->
        <polygon points="42,64 50,72 58,64" fill="#FFFFFF"/>
        ${propSvg}
        <!-- Chibi Head -->
        <circle cx="50" cy="43" r="24" fill="${skin}" stroke="#3B2316" stroke-width="2"/>
        <circle cx="42" cy="36" r="14" fill="#FFFFFF" opacity="0.16"/>
        <!-- Rosy Cheeks -->
        <ellipse cx="34" cy="53" rx="4.5" ry="2.6" fill="#FB7185" opacity="0.55"/>
        <ellipse cx="66" cy="53" rx="4.5" ry="2.6" fill="#FB7185" opacity="0.55"/>
        <!-- Glossy Chibi Eyes -->
        <circle cx="39" cy="47" r="4.2" fill="#1E1B18"/>
        <circle cx="37.5" cy="45.5" r="1.6" fill="#FFFFFF"/>
        <circle cx="61" cy="47" r="4.2" fill="#1E1B18"/>
        <circle cx="59.5" cy="45.5" r="1.6" fill="#FFFFFF"/>
        ${mouthPath}
        ${hairFront}
        ${glassesSvg}
        ${hatSvg}
      </svg>
    `;
  }

  function homjungSvg() {
    return `
      <svg viewBox="0 0 100 112" class="sprite-visual" xmlns="http://www.w3.org/2000/svg">
        <!-- Chubby Jasmine Rice Mascot -->
        <ellipse cx="50" cy="56" rx="31" ry="37" fill="#FFFDF7" stroke="#475569" stroke-width="2.5"/>
        <ellipse cx="40" cy="40" rx="14" ry="18" fill="#FFFFFF" opacity="0.65"/>
        <!-- Green-White Plaid Shirt -->
        <path d="M22 65 Q50 74 78 65 L75 88 Q50 96 25 88 Z" fill="#22C55E" stroke="#065F46" stroke-width="2"/>
        <line x1="36" y1="68" x2="36" y2="91" stroke="#DCFCE7" stroke-width="3" opacity="0.7"/>
        <line x1="50" y1="70" x2="50" y2="93" stroke="#DCFCE7" stroke-width="3" opacity="0.7"/>
        <line x1="64" y1="68" x2="64" y2="91" stroke="#DCFCE7" stroke-width="3" opacity="0.7"/>
        <line x1="23" y1="78" x2="77" y2="78" stroke="#15803D" stroke-width="3" opacity="0.6"/>
        <!-- Feet -->
        <ellipse cx="39" cy="97" rx="7" ry="5" fill="#15803D"/>
        <ellipse cx="61" cy="97" rx="7" ry="5" fill="#15803D"/>
        <!-- Thumbs Up Arm -->
        <circle cx="82" cy="64" r="7" fill="#FFFDF7" stroke="#475569" stroke-width="2"/>
        <rect x="80" y="52" width="5" height="9" rx="2.5" fill="#FFFDF7" stroke="#475569" stroke-width="1.8"/>
        <!-- Cute Winking Face -->
        <circle cx="38" cy="48" r="4.5" fill="#1E1B18"/>
        <circle cx="36.5" cy="46.5" r="1.7" fill="#FFFFFF"/>
        <path d="M56 48 Q62 43 68 48" fill="none" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="31" cy="54" rx="5" ry="3" fill="#FB7185" opacity="0.55"/>
        <ellipse cx="69" cy="54" rx="5" ry="3" fill="#FB7185" opacity="0.55"/>
        <path d="M43 56 Q50 64 57 56" fill="none" stroke="#9A3412" stroke-width="2.5" stroke-linecap="round"/>
        <!-- BAAC Cap -->
        <path d="M24 31 C28 12, 72 12, 76 31 Z" fill="#006837" stroke="#003D1F" stroke-width="2"/>
        <path d="M22 30 Q50 24 82 32 Q50 37 22 30 Z" fill="#16A34A" stroke="#003D1F" stroke-width="1.8"/>
        <rect x="42" y="18" width="16" height="9" rx="3" fill="#FACC15"/>
      </svg>
    `;
  }

  function nonggraySvg() {
    return `
      <svg viewBox="0 0 100 96" class="sprite-visual" xmlns="http://www.w3.org/2000/svg">
        <!-- Tail -->
        <path d="M74 72 Q92 60 84 44" fill="none" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>
        <!-- Chubby Cat Body -->
        <ellipse cx="50" cy="68" rx="25" ry="19" fill="#CBD5E1" stroke="#475569" stroke-width="2.2"/>
        <ellipse cx="50" cy="72" rx="14" ry="11" fill="#F8FAFC"/>
        <!-- Collar & Gold Bell -->
        <path d="M33 54 Q50 61 67 54" fill="none" stroke="#006837" stroke-width="5" stroke-linecap="round"/>
        <circle cx="50" cy="60" r="4.5" fill="#FACC15" stroke="#A16207" stroke-width="1.5"/>
        <!-- Ears -->
        <polygon points="28,36 33,14 46,28" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>
        <polygon points="32,32 35,20 42,28" fill="#FDA4AF"/>
        <polygon points="72,36 67,14 54,28" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>
        <polygon points="68,32 65,20 58,28" fill="#FDA4AF"/>
        <!-- Head -->
        <ellipse cx="50" cy="40" rx="23" ry="19" fill="#CBD5E1" stroke="#475569" stroke-width="2.2"/>
        <!-- Tabby Stripes -->
        <path d="M44 23 L46 30 M50 22 L50 30 M56 23 L54 30" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Big Round Eyes -->
        <circle cx="40" cy="41" r="4.3" fill="#0F172A"/>
        <circle cx="38.5" cy="39.5" r="1.6" fill="#FFFFFF"/>
        <circle cx="60" cy="41" r="4.3" fill="#0F172A"/>
        <circle cx="58.5" cy="39.5" r="1.6" fill="#FFFFFF"/>
        <ellipse cx="32" cy="46" rx="4" ry="2.2" fill="#FB7185" opacity="0.5"/>
        <ellipse cx="68" cy="46" rx="4" ry="2.2" fill="#FB7185" opacity="0.5"/>
        <polygon points="48,45 52,45 50,48" fill="#F472B6"/>
        <path d="M45 50 Q50 53 50 48 Q50 53 55 50" fill="none" stroke="#475569" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    `;
  }

  function getSvgById(id) {
    switch (id) {
      case 'boss':
        return createChibiBase({ outfitMain: '#D6C7A9', outfitAccent: '#006837', glasses: true, prop: 'tie', hairColor: '#1E1B18' });
      case 'homjung':
        return homjungSvg();
      case 'jamsai':
        return createChibiBase({ outfitMain: '#006837', outfitAccent: '#FACC15', hairStyle: 'bun', prop: 'folder' });
      case 'yimyaem':
        return createChibiBase({ outfitMain: '#006837', outfitAccent: '#FACC15', hairStyle: 'short', prop: 'tie' });
      case 'nonggray':
        return nonggraySvg();
      case 'angel_oh':
        return createChibiBase({ outfitMain: '#F8FAFC', hairStyle: 'long', wings: true, prop: 'mic', aura: true });
      case 'kati':
        return createChibiBase({ outfitMain: '#1E3A8A', outfitAccent: '#FACC15', hairStyle: 'senior', glasses: true, aura: true, prop: 'tie' });
      case 'lungkorn':
        return createChibiBase({ outfitMain: '#B48A5A', hairStyle: 'senior', glasses: true, prop: 'wrench' });
      case 'paya':
        return createChibiBase({ outfitMain: '#34D399', hairStyle: 'bun', glasses: true, prop: 'folder' });
      case 'jemam':
        return createChibiBase({ outfitMain: '#15803D', hat: 'straw', hairStyle: 'bob', prop: 'basket' });
      case 'sommai':
        return createChibiBase({ outfitMain: '#1D4ED8', hat: 'ngob', prop: 'basket' });
      case 'nongnon':
        return createChibiBase({ outfitMain: '#16A34A', hat: 'cap-back', prop: 'drone' });
      case 'pasri':
        return createChibiBase({ outfitMain: '#7C3AED', hairStyle: 'bun', prop: 'basket' });
      case 'naek':
        return createChibiBase({ outfitMain: '#65A30D', hat: 'cap', prop: 'sapling' });
      case 'jekung':
        return createChibiBase({ outfitMain: '#059669', outfitAccent: '#FACC15', hairStyle: 'bob', glasses: true, aura: true, prop: 'bag' });
      case 'jeiew':
        return createChibiBase({ outfitMain: '#EC4899', hairStyle: 'long', hairColor: '#78350F', aura: true, prop: 'bag' });
      case 'siason':
        return createChibiBase({ outfitMain: '#334155', outfitAccent: '#FACC15', aura: true, prop: 'tie' });
      case 'cust_1':
        return createChibiBase({ outfitMain: '#F59E0B', hairStyle: 'short' });
      case 'cust_2':
        return createChibiBase({ outfitMain: '#38BDF8', hairStyle: 'bob' });
      case 'cust_3':
      default:
        return createChibiBase({ outfitMain: '#A855F7', hairStyle: 'long' });
    }
  }

  function renderCharacter(container, id, opts = {}) {
    if (!container) return;
    const withShadow = opts.shadow !== false;
    const path = `./assets/characters/${id}.png`;

    container.innerHTML = `
      <div class="actor-sprite-wrap">
        ${withShadow ? '<div class="contact-shadow"></div>' : ''}
        ${getSvgById(id)}
      </div>
    `;

    // Asset-First Check: if user dropped a PNG in ./assets/characters/<id>.png, upgrade live!
    if (pngStatusCache[id] === false) return;
    const img = new Image();
    img.onload = () => {
      pngStatusCache[id] = true;
      const wrap = container.querySelector('.actor-sprite-wrap');
      if (wrap) {
        wrap.innerHTML = `${withShadow ? '<div class="contact-shadow"></div>' : ''}<img src="${path}" alt="${id}" class="sprite-visual"/>`;
      }
    };
    img.onerror = () => { pngStatusCache[id] = false; };
    img.src = path;
  }

  function cropStageSvg(stage) {
    if (stage === 'empty') {
      return `<svg viewBox="0 0 36 44" width="32" height="40"><ellipse cx="18" cy="36" rx="12" ry="4" fill="#4E2D16" opacity="0.65"/></svg>`;
    }
    if (stage === 'seedling') {
      return `<svg viewBox="0 0 36 44" width="32" height="40">
        <ellipse cx="18" cy="38" rx="10" ry="3.5" fill="#3F210D" opacity="0.6"/>
        <path d="M18 37 L18 24" stroke="#22C55E" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="13" cy="25" rx="6" ry="3.5" fill="#4ADE80" transform="rotate(-20 13 25)"/>
        <ellipse cx="23" cy="24" rx="6" ry="3.5" fill="#22C55E" transform="rotate(20 23 24)"/>
      </svg>`;
    }
    if (stage === 'growing') {
      return `<svg viewBox="0 0 36 44" width="34" height="42">
        <ellipse cx="18" cy="39" rx="11" ry="3.5" fill="#3F210D" opacity="0.6"/>
        <path d="M18 38 Q12 24 9 14" stroke="#16A34A" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M18 38 Q18 22 18 10" stroke="#22C55E" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M18 38 Q24 24 27 14" stroke="#15803D" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`;
    }
    // mature golden rice
    return `<svg viewBox="0 0 36 44" width="34" height="44">
      <ellipse cx="18" cy="40" rx="12" ry="3.5" fill="#3F210D" opacity="0.6"/>
      <path d="M18 39 Q12 24 10 12" stroke="#CA8A04" stroke-width="2.6" fill="none"/>
      <path d="M18 39 Q18 20 19 8" stroke="#EAB308" stroke-width="2.8" fill="none"/>
      <path d="M18 39 Q24 24 27 13" stroke="#CA8A04" stroke-width="2.6" fill="none"/>
      <ellipse cx="10" cy="11" rx="3.5" ry="6" fill="#FDE047" transform="rotate(-22 10 11)"/>
      <ellipse cx="19" cy="8" rx="3.8" ry="6.5" fill="#FACC15" transform="rotate(5 19 8)"/>
      <ellipse cx="27" cy="12" rx="3.5" ry="6" fill="#FDE047" transform="rotate(25 27 12)"/>
    </svg>`;
  }

  function shelfItemSvg(color) {
    return `<svg viewBox="0 0 28 28" width="24" height="24">
      <rect x="4" y="6" width="20" height="20" rx="4" fill="${color}" stroke="#451A03" stroke-width="1.8"/>
      <rect x="8" y="2" width="12" height="5" rx="2" fill="#FEF08A" stroke="#451A03" stroke-width="1.4"/>
      <circle cx="14" cy="16" r="4" fill="#FFFFFF" opacity="0.7"/>
    </svg>`;
  }

  function ecoPropSvg(type) {
    if (type === 'solar') {
      return `<svg viewBox="0 0 70 50" class="sprite-visual">
        <polygon points="10,12 58,6 64,34 16,40" fill="#0284C7" stroke="#E2E8F0" stroke-width="2.5"/>
        <line x1="26" y1="10" x2="32" y2="38" stroke="#BAE6FD" stroke-width="1.6"/>
        <line x1="42" y1="8" x2="48" y2="36" stroke="#BAE6FD" stroke-width="1.6"/>
        <line x1="13" y1="26" x2="61" y2="20" stroke="#BAE6FD" stroke-width="1.6"/>
      </svg>`;
    }
    if (type === 'garden') {
      return `<svg viewBox="0 0 70 54" class="sprite-visual">
        <ellipse cx="35" cy="40" rx="28" ry="10" fill="#15803D" stroke="#064E3B" stroke-width="2"/>
        <circle cx="22" cy="30" r="10" fill="#22C55E"/>
        <circle cx="38" cy="26" r="12" fill="#4ADE80"/>
        <circle cx="50" cy="32" r="9" fill="#16A34A"/>
        <circle cx="24" cy="28" r="3" fill="#FDE047"/>
        <circle cx="40" cy="24" r="3.5" fill="#FB7185"/>
        <circle cx="50" cy="31" r="2.8" fill="#FEF08A"/>
      </svg>`;
    }
    // ev charger
    return `<svg viewBox="0 0 54 70" class="sprite-visual">
      <rect x="12" y="10" width="28" height="48" rx="6" fill="#F8FAFC" stroke="#006837" stroke-width="3"/>
      <rect x="17" y="17" width="18" height="14" rx="3" fill="#22C55E"/>
      <path d="M27 19 L23 25 L26 25 L25 30 L30 23 L27 23 Z" fill="#FEF08A"/>
      <path d="M40 34 Q50 38 44 52" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
      <rect x="8" y="56" width="36" height="8" rx="3" fill="#006837"/>
    </svg>`;
  }

  function tryLoadSceneBg(el, filename) {
    if (!el) return;
    const path = `./assets/scenes/${filename}`;
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url('${path}')`;
      el.classList.add('has-image');
    };
    img.src = path;
  }

  function renderEcoProp(el, type) {
    if (!el) return;
    const filename = type === 'solar' ? 'eco_solar.png' : type === 'ev' ? 'eco_ev.png' : 'eco_garden.png';
    el.innerHTML = ecoPropSvg(type);
    const img = new Image();
    img.onload = () => {
      el.innerHTML = `<img src="./assets/props/${filename}" alt="${type}" class="sprite-visual"/>`;
    };
    img.src = `./assets/props/${filename}`;
  }

  return {
    renderCharacter,
    cropStageSvg,
    shelfItemSvg,
    renderEcoProp,
    tryLoadSceneBg
  };
})();
