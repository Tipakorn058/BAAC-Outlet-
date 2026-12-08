/* =========================================================
   BAAC OUTLET GET BOSS — Unified 2.5D Day-Cycle Game Engine
   ========================================================= */
window.Game = (function () {
  const SAVE_KEY = 'baac_outlet_boss_25d_v1';
  const D = window.GameData;
  const A = window.GameAudio;
  const S = window.GameSprites;

  const DEFAULT_STATE = {
    day: 1,
    timeLeft: 60,
    speed: 1,
    paused: false,
    money: 2500,
    rep: 60,
    green: 10,
    dailySales: 0,
    stock: 5,
    maxStock: 12,
    activeFarmerId: 'jemam',
    farmerTrust: { jemam: 1, sommai: 1, nongnon: 1, pasri: 1, naek: 1 },
    farmerHarvests: { jemam: 0, sommai: 0, nongnon: 0, pasri: 0, naek: 0 },
    farmState: 'empty', // empty | growing | ready
    farmProgress: 0,
    waterCount: 0,
    hasGap: false,
    hasIns: false,
    zeroWasteCd: 0,
    petCd: 0,
    fever: 0,
    isFever: false,
    feverTime: 0,
    flashTime: 0,
    weatherId: 'sunny',
    stormTriggeredToday: false,
    stormVisualTime: 0,
    upgrades: {
      autoStaff: false,
      solar: false,
      garden: false,
      ev: false
    },
    unlockedProducts: ['rice'],
    seenIntro: false,
    wheelSpunToday: false
  };

  let state = cloneState(DEFAULT_STATE);
  let actors = [];
  let nextActorId = 1;
  let spawnTimer = 2.0;
  let autoStaffTimer = 0;
  let newsTimer = 0;
  let activeShopTab = 'cash';
  let vnIndex = 0;
  let wheelRotation = 0;
  let lastFrame = performance.now();
  let lastCropVisualStage = '';
  let lastStockRendered = -1;

  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function $(id) {
    return document.getElementById(id);
  }

  // ---------------- PERSISTENCE ----------------
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      state = {
        ...cloneState(DEFAULT_STATE),
        ...parsed,
        upgrades: { ...DEFAULT_STATE.upgrades, ...(parsed.upgrades || {}) },
        farmerTrust: { ...DEFAULT_STATE.farmerTrust, ...(parsed.farmerTrust || {}) },
        farmerHarvests: { ...DEFAULT_STATE.farmerHarvests, ...(parsed.farmerHarvests || {}) },
        unlockedProducts: Array.isArray(parsed.unlockedProducts) && parsed.unlockedProducts.length
          ? parsed.unlockedProducts
          : ['rice']
      };
      // Guard against corrupted numbers
      ['money', 'rep', 'green', 'stock', 'maxStock', 'day'].forEach((k) => {
        if (!Number.isFinite(state[k]) || state[k] < 0) state[k] = DEFAULT_STATE[k];
      });
      state.timeLeft = 60;
      state.dailySales = 0;
      state.paused = false;
      state.stormTriggeredToday = false;
      state.stormVisualTime = 0;
    } catch (e) {
      state = cloneState(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function resetSave() {
    if (!confirm('ต้องการรีเซ็ตข้อมูลและเริ่มเล่นใหม่ตั้งแต่ Day 1 หรือไม่?')) return;
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  }

  // ---------------- HELPERS ----------------
  function getActiveFarmer() {
    return D.FARMERS.find((f) => f.id === state.activeFarmerId) || D.FARMERS[0];
  }

  function getPlantCost() {
    const base = getActiveFarmer().plantCost;
    return state.upgrades.solar ? Math.round(base * 0.85) : base;
  }

  function getRestockCost() {
    return state.upgrades.solar ? 85 : 100;
  }

  function getProductBonusTotal() {
    let total = 0;
    D.APRODUCTS.forEach((p) => {
      if (state.unlockedProducts.includes(p.id)) total += p.priceBonus;
    });
    const farmer = getActiveFarmer();
    if (farmer.priceBonus) total += farmer.priceBonus;
    return total;
  }

  function notify(msg) {
    const el = $('news-text');
    if (el) el.textContent = msg;
  }

  function triggerSquash(el) {
    if (!el) return;
    const wrap = el.querySelector('.actor-sprite-wrap') || el;
    wrap.classList.remove('squash-click');
    void wrap.offsetWidth;
    wrap.classList.add('squash-click');
  }

  // ---------------- PARTICLES & FLOATING FX ----------------
  function spawnFloatingText(xPct, yPct, text, colorClass = '') {
    const fx = $('fx-layer');
    if (!fx) return;
    const node = document.createElement('div');
    node.className = `float-pop-text ${colorClass}`;
    node.style.left = `${xPct}%`;
    node.style.top = `${yPct}%`;
    node.textContent = text;
    fx.appendChild(node);
    setTimeout(() => node.remove(), 1100);
  }

  function spawnParticles(xPct, yPct, color, count = 8) {
    const fx = $('fx-layer');
    if (!fx) return;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'particle-dot';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 22 + Math.random() * 34;
      dot.style.left = `${xPct}%`;
      dot.style.top = `${yPct}%`;
      dot.style.width = `${6 + Math.random() * 5}px`;
      dot.style.height = dot.style.width;
      dot.style.background = color;
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist - 14}px`);
      fx.appendChild(dot);
      setTimeout(() => dot.remove(), 800);
    }
  }

  function spawnCoinFly(xPct, yPct) {
    const fx = $('fx-layer');
    if (!fx) return;
    for (let i = 0; i < 3; i++) {
      const coin = document.createElement('div');
      coin.className = 'coin-fly';
      coin.style.left = `${xPct + (Math.random() * 3 - 1.5)}%`;
      coin.style.top = `${yPct}%`;
      coin.style.setProperty('--cx', `${(35 - xPct) * 6}px`);
      coin.style.setProperty('--cy', `${-yPct * 4.5}px`);
      coin.style.animationDelay = `${i * 0.06}s`;
      fx.appendChild(coin);
      setTimeout(() => coin.remove(), 850);
    }
  }

  // ---------------- FARM SYSTEM ----------------
  function renderFarmerTabs() {
    const wrap = $('farmer-tabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    D.FARMERS.forEach((f) => {
      const unlocked = state.day >= f.unlockDay;
      const btn = document.createElement('button');
      btn.className = `farmer-pill ${state.activeFarmerId === f.id ? 'active' : ''} ${!unlocked ? 'locked' : ''}`;
      btn.textContent = unlocked ? f.name : `${f.name} (วัน ${f.unlockDay})`;
      btn.title = f.perkLabel;
      btn.onclick = () => {
        if (!unlocked) {
          A.error();
          notify(`ปลดล็อก ${f.name} เมื่อเล่นถึงวันที่ ${f.unlockDay} ครับ (${f.perkLabel})`);
          return;
        }
        A.click();
        state.activeFarmerId = f.id;
        S.renderCharacter($('farmer-sprite-slot'), f.id);
        notify(`สลับพาร์ทเนอร์ฟาร์มเป็น ${f.name}: ${f.perkLabel}`);
        renderFarmerTabs();
        updateUI();
      };
      wrap.appendChild(btn);
    });
  }

  function renderCropGrid(force = false) {
    let stage = 'empty';
    if (state.farmState === 'growing') {
      stage = state.farmProgress < 45 ? 'seedling' : 'growing';
    } else if (state.farmState === 'ready') {
      stage = 'mature';
    }
    if (!force && stage === lastCropVisualStage) return;
    lastCropVisualStage = stage;
    const grid = $('crop-grid');
    if (!grid) return;
    let html = '';
    for (let i = 0; i < 8; i++) {
      const swayClass = stage === 'mature' ? 'swaying' : '';
      html += `<div class="crop-cell ${swayClass}" style="animation-delay:${(i % 4) * 0.2}s">${S.cropStageSvg(stage)}</div>`;
    }
    grid.innerHTML = html;
  }

  function handleFarmClick() {
    if (state.paused) return;
    triggerSquash($('farmer-sprite-slot'));
    const farmer = getActiveFarmer();

    if (state.farmState === 'empty') {
      const cost = getPlantCost();
      if (state.money < cost) {
        A.error();
        notify(`เงินทุนไม่พอปลูกพืช (ต้องการ ${cost} ฿)`);
        return;
      }
      state.money -= cost;
      state.farmState = 'growing';
      state.farmProgress = 0;
      state.waterCount = 0;
      state.hasGap = false;
      A.click();
      spawnParticles(16, 56, '#a3e635', 8);
      spawnFloatingText(16, 46, `-${cost} ฿`, 'text-pink');
      notify(`${farmer.name} ลงมือปลูกข้าวแล้ว! คลิกแปลงซ้ำเพื่อรดน้ำบำรุง GAP`);
    } else if (state.farmState === 'growing') {
      state.waterCount++;
      state.farmProgress = Math.min(100, state.farmProgress + 14);
      A.water();
      spawnParticles(16, 52, '#38bdf8', 10);
      if (state.waterCount >= 3 && !state.hasGap) {
        state.hasGap = true;
        spawnFloatingText(16, 40, 'GAP 100%!', 'text-green');
        notify('ยอดเยี่ยม! บำรุงอินทรีย์ครบ 3 ครั้ง ปลดล็อกป้ายทอง GAP 100%!');
      } else {
        spawnFloatingText(16, 46, 'รดน้ำ +โตไว', 'text-sky');
      }
      if (state.farmProgress >= 100) {
        state.farmState = 'ready';
        notify('ผลผลิตสุกเต็มที่แล้ว! คลิกที่แปลงเพื่อเก็บเกี่ยวเข้าคลัง BAAC OUTLET');
      }
    } else if (state.farmState === 'ready') {
      const trustLv = state.farmerTrust[farmer.id] || 1;
      const baseYield = (state.hasGap ? 4 : 3) + farmer.extraYield + (trustLv >= 4 ? 1 : 0);
      const greenGain = (state.hasGap ? 14 : 8) * farmer.greenMult;

      state.stock = Math.min(state.maxStock, state.stock + baseYield);
      state.green += greenGain;
      state.farmState = 'empty';
      state.farmProgress = 0;
      state.hasGap = false;
      state.hasIns = false;

      // Trust progression
      state.farmerHarvests[farmer.id] = (state.farmerHarvests[farmer.id] || 0) + 1;
      if (trustLv < 5 && state.farmerHarvests[farmer.id] >= trustLv * 2) {
        state.farmerTrust[farmer.id] = trustLv + 1;
        notify(`Farmer Trust ของ ${farmer.name} เลื่อนระดับเป็น Lv.${trustLv + 1}!`);
      } else {
        notify(`เก็บเกี่ยวสำเร็จ! ส่งแปรรูปเข้า Outlet +${baseYield} ชิ้น และรับ +${greenGain} Green!`);
      }

      A.coin();
      spawnParticles(16, 52, '#facc15', 12);
      spawnFloatingText(16, 42, `+${baseYield} สต็อก | +${greenGain} Green`, 'text-green');
    }

    renderCropGrid();
    updateUI();
  }

  function buyInsurance() {
    if (state.paused) return;
    if (state.hasIns) {
      notify('แปลงนี้มีประกันภัยพืชผล ธ.ก.ส. คุ้มครองอยู่แล้วครับ');
      return;
    }
    if (state.money < 50) {
      A.error();
      notify('เงินทุนไม่พอซื้อประกันภัยพืชผล (50 ฿)');
      return;
    }
    state.money -= 50;
    state.hasIns = true;
    A.bell();
    spawnParticles(16, 50, '#38bdf8', 10);
    spawnFloatingText(16, 42, 'เปิดโล่ประกัน ธ.ก.ส.!', 'text-sky');
    notify('ซื้อประกันภัยพืชผล ธ.ก.ส. สำเร็จ! เปิดโดมคุ้มครองพายุฝนแล้ว');
    updateUI();
  }

  function useZeroWaste() {
    if (state.paused) return;
    if (state.zeroWasteCd > 0) {
      A.error();
      notify(`กำลังหมักปุ๋ย Zero-Waste รออีก ${Math.ceil(state.zeroWasteCd)} วินาที`);
      return;
    }
    if (state.farmState !== 'growing') {
      A.error();
      notify('ต้องปลูกพืชก่อนจึงจะใส่ปุ๋ยหมัก Zero-Waste ได้ครับ');
      return;
    }
    state.zeroWasteCd = 25;
    state.waterCount = 3;
    state.hasGap = true;
    state.farmProgress = Math.min(100, state.farmProgress + 30);
    if (state.farmProgress >= 100) state.farmState = 'ready';
    A.water();
    spawnParticles(16, 52, '#2dd4bf', 12);
    spawnFloatingText(16, 42, 'Zero-Waste GAP 100%!', 'text-green');
    notify('ใส่ปุ๋ยหมักชีวภาพ Zero-Waste ฟรี! ได้มาตรฐาน GAP 100% ทันที');
    renderCropGrid();
    updateUI();
  }

  // ---------------- WALKING ACTORS & Y-SORTING ----------------
  function getBankQueueActors() {
    return actors.filter((a) => a.state === 'walk_to_bank' || a.state === 'wait_bank');
  }

  function getOutletQueueActors() {
    return actors.filter((a) => a.state === 'walk_to_outlet' || a.state === 'wait_outlet');
  }

  function spawnCustomer() {
    const bankQ = getBankQueueActors();
    if (bankQ.length >= 6) {
      state.rep = Math.max(0, state.rep - 2);
      spawnFloatingText(50, 62, 'คิวเต็ม! ชื่อเสียง -2%', 'text-pink');
      return;
    }

    // VIP probability
    const vipChance = state.upgrades.ev ? 0.36 : 0.16;
    let charId = `cust_${1 + Math.floor(Math.random() * 3)}`;
    let vipInfo = null;
    if (Math.random() < vipChance) {
      const keys = Object.keys(D.VIPS);
      const chosen = keys[Math.floor(Math.random() * keys.length)];
      charId = chosen;
      vipInfo = D.VIPS[chosen];
    }

    const slotIndex = bankQ.length;
    const targetPos = getBankSlotCoords(slotIndex);

    const actor = {
      id: nextActorId++,
      charId,
      vipInfo,
      x: 50 + (Math.random() * 6 - 3),
      y: 94,
      targetX: targetPos.x,
      targetY: targetPos.y,
      state: 'walk_to_bank', // walk_to_bank | wait_bank | walk_to_outlet | wait_outlet | leaving
      patience: 100,
      el: null
    };

    const el = document.createElement('div');
    el.className = `walking-actor is-walking ${vipInfo ? 'vip-actor' : ''}`;
    el.dataset.actorId = actor.id;
    el.onclick = (e) => {
      e.stopPropagation();
      handleActorClick(actor.id);
    };

    const bubbleText = vipInfo ? vipInfo.name : 'ฝาก/ถอน';
    el.innerHTML = `
      <div class="actor-bubble ${vipInfo ? 'vip-bubble' : ''}">${bubbleText}</div>
      <div class="patience-bar"><div class="patience-fill" style="width:100%"></div></div>
      <div class="actor-sprite-host"></div>
    `;
    S.renderCharacter(el.querySelector('.actor-sprite-host'), charId, { shadow: true });

    $('actors-layer').appendChild(el);
    actor.el = el;
    actors.push(actor);
    A.bell();

    if (vipInfo) {
      notify(`ลูกค้า VIP มาเยือน! ${vipInfo.name}: "${vipInfo.quote}"`);
    }
  }

  function getBankSlotCoords(idx) {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return {
      x: 41 + col * 9,
      y: 65 + row * 12
    };
  }

  function getOutletSlotCoords(idx) {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return {
      x: 74 + col * 9,
      y: 72 + row * 10
    };
  }

  function repositionQueues() {
    getBankQueueActors().forEach((a, i) => {
      const pos = getBankSlotCoords(i);
      a.targetX = pos.x;
      a.targetY = pos.y;
    });
    getOutletQueueActors().forEach((a, i) => {
      const pos = getOutletSlotCoords(i);
      a.targetX = pos.x;
      a.targetY = pos.y;
    });
  }

  function handleActorClick(actorId) {
    if (state.paused) return;
    const actor = actors.find((a) => a.id === actorId);
    if (!actor) return;
    if (actor.state === 'walk_to_bank' || actor.state === 'wait_bank') {
      serveBankActor(actor);
    } else if (actor.state === 'walk_to_outlet' || actor.state === 'wait_outlet') {
      sellOutletActor(actor);
    }
  }

  function serveFrontCustomer() {
    if (state.paused) return;
    const bankQ = getBankQueueActors();
    if (!bankQ.length) {
      A.error();
      notify('ตอนนี้ยังไม่มีลูกค้าคิวหน้าเคาน์เตอร์ครับ');
      return;
    }
    serveBankActor(bankQ[0]);
  }

  function serveBankActor(actor, isAuto = false) {
    triggerSquash($('jamsai-slot'));
    triggerSquash($('yimyaem-slot'));
    triggerSquash(actor.el);

    const vipMult = actor.vipInfo ? actor.vipInfo.tipMult : 1;
    const feverMult = state.isFever ? 2 : 1;
    const fee = Math.round(60 * vipMult * feverMult);

    state.money += fee;
    state.dailySales += fee;
    state.rep = Math.min(100, state.rep + (actor.vipInfo ? 3 : 1));
    addFever(actor.vipInfo ? 28 : 18);

    // Unlock secret item when Je Kung visits!
    if (actor.charId === 'jekung' && !state.unlockedProducts.includes('capmoo')) {
      state.unlockedProducts.push('capmoo');
      notify('อีเวนต์พิเศษ! เจ๊กุ้งกลับจากเที่ยวเหนือ ปลดล็อกไอเทมลับ "แคปหมูเชียงใหม่" (+45 ฿/ชิ้น) บนชั้น Outlet แล้ว!');
      spawnFloatingText(actor.x, actor.y - 16, 'ปลดล็อก แคปหมูเชียงใหม่!', 'text-green');
    } else if (!isAuto) {
      notify(`บริการการเงินสำเร็จ (+${fee} ฿) และป้ายยาลูกค้าเดินข้ามไปช้อปต่อที่ BAAC OUTLET!`);
    }

    A.coin();
    spawnCoinFly(actor.x, actor.y - 8);
    spawnFloatingText(actor.x, actor.y - 12, `+${fee} ฿`);

    // Physically walk actor across the stone walkway to BAAC OUTLET!
    actor.state = 'walk_to_outlet';
    actor.patience = 100;
    const bubble = actor.el.querySelector('.actor-bubble');
    if (bubble) {
      bubble.textContent = actor.vipInfo ? `${actor.vipInfo.name} ช้อป!` : 'ช้อป Outlet!';
    }
    repositionQueues();
    updateUI();
  }

  function sellFrontOutlet() {
    if (state.paused) return;
    const outletQ = getOutletQueueActors();
    if (!outletQ.length) {
      A.error();
      notify('ยังไม่มีลูกค้าในร้าน Outlet เคลียร์คิวเคาน์เตอร์เพื่อป้ายยาลูกค้ามาก่อนครับ');
      return;
    }
    sellOutletActor(outletQ[0]);
  }

  function sellOutletActor(actor) {
    const qtyWanted = actor.vipInfo ? actor.vipInfo.buyCount : 1;
    if (state.stock <= 0) {
      A.error();
      notify('สินค้าหมดชั้น! รีบเก็บเกี่ยวจากฟาร์มหรือกดปุ่ม "สั่งสต็อกด่วน"');
      return;
    }

    const soldQty = Math.min(state.stock, qtyWanted);
    state.stock -= soldQty;

    const unitBase = 150 + getProductBonusTotal();
    const flashMult = state.flashTime > 0 ? 1.5 : 1;
    const feverMult = state.isFever ? 2 : 1;
    const vipMult = actor.vipInfo ? actor.vipInfo.tipMult : 1;
    const totalEarn = Math.round(unitBase * soldQty * flashMult * feverMult * vipMult);

    state.money += totalEarn;
    state.dailySales += totalEarn;
    state.rep = Math.min(100, state.rep + (soldQty > 1 ? 3 : 2));
    addFever(soldQty * 14);

    triggerSquash($('homjung-slot'));
    A.coin();
    spawnCoinFly(actor.x, actor.y - 8);
    spawnParticles(actor.x, actor.y - 8, '#facc15', 10);
    spawnFloatingText(actor.x, actor.y - 14, `+${totalEarn} ฿${soldQty > 1 ? ` (เหมา ${soldQty} ชิ้น!)` : ''}`);
    notify(`น้องหอมจังปิดการขาย ${soldQty} ชิ้น รับกำไร +${totalEarn} ฿!`);

    // Walk away happily
    actor.state = 'leaving';
    actor.targetX = 96;
    actor.targetY = 95;
    const bubble = actor.el.querySelector('.actor-bubble');
    if (bubble) bubble.textContent = 'ถูกใจมาก!';
    repositionQueues();
    updateUI();
  }

  function addFever(amount) {
    if (state.isFever) return;
    state.fever = Math.min(100, state.fever + amount);
    if (state.fever >= 100) {
      state.isFever = true;
      state.feverTime = 15;
      A.fever();
      spawnParticles(50, 45, '#fde047', 16);
      notify('FEVER MODE ACTIVE! สปีดการทำงานและรายได้คูณสองนาน 15 วินาที!');
    }
  }

  function petNongGray() {
    if (state.paused) return;
    if (state.petCd > 0) {
      notify(`น้องเกรย์กำลังเคลิ้ม รอลูบหัวอีก ${Math.ceil(state.petCd)} วินาที`);
      return;
    }
    state.petCd = 30;
    state.rep = Math.min(100, state.rep + 3);
    getBankQueueActors().forEach((a) => {
      a.patience = Math.min(100, a.patience + 35);
    });
    triggerSquash($('nonggray-slot'));
    A.meow();
    spawnParticles(58, 76, '#fb7185', 10);
    spawnFloatingText(58, 68, 'เมี๊ยว~ ชื่อเสียง +3%', 'text-pink');
    notify('ลูบหัวน้องเกรย์! ลูกค้ายิ้มแย้มใจเย็นลง ชื่อเสียงสาขา +3%');
    updateUI();
  }

  function restockEmergency() {
    if (state.paused) return;
    const cost = getRestockCost();
    if (state.money < cost) {
      A.error();
      notify(`เงินทุนไม่พอสั่งสต็อกด่วน (${cost} ฿)`);
      return;
    }
    state.money -= cost;
    state.stock = Math.min(state.maxStock, state.stock + 3);
    A.click();
    spawnFloatingText(82, 42, '+3 สต็อก', 'text-sky');
    notify('ป้าญาช่วยสั่งสินค้าชุมชนเติมชั้นวาง +3 ชิ้นเรียบร้อย!');
    updateUI();
  }

  function startFlashSale() {
    if (state.paused) return;
    if (state.flashTime > 0) {
      notify(`กำลังจัดนาทีทองอยู่แล้ว (เหลือ ${Math.ceil(state.flashTime)} วิ)`);
      return;
    }
    if (state.money < 80) {
      A.error();
      notify('เงินทุนไม่พอจัดโปรนาทีทอง (80 ฿)');
      return;
    }
    state.money -= 80;
    state.flashTime = 15;
    A.fever();
    spawnParticles(82, 55, '#fb7185', 12);
    notify('เปิดโปรโมชันนาทีทอง (Outlet Get Bonus)! ราคาขาย x1.5 นาน 15 วินาที!');
    updateUI();
  }

  // ---------------- WEATHER & STORM ----------------
  function rollDailyWeather() {
    const pick = state.day === 1
      ? D.WEATHERS[0]
      : D.WEATHERS[Math.floor(Math.random() * D.WEATHERS.length)];
    state.weatherId = pick.id;
    state.stormTriggeredToday = false;
    state.stormVisualTime = 0;

    $('weather-icon').textContent = pick.icon;
    $('weather-label').textContent = pick.label;
    notify(`พยากรณ์อากาศวันที่ ${state.day}: ${pick.label} — ${pick.desc}`);
  }

  function triggerStormEvent() {
    state.stormTriggeredToday = true;
    state.stormVisualTime = 8;
    A.storm();
    if (state.farmState !== 'empty') {
      if (state.hasIns) {
        state.money += 40;
        spawnFloatingText(16, 40, 'ประกันคุ้มครอง +40 ฿!', 'text-sky');
        notify('พายุฝนเข้าสะเดา! โล่ประกันภัยพืชผล ธ.ก.ส. ป้องกันแปลงสำเร็จ พร้อมรับสินไหม +40 ฿!');
      } else {
        state.farmState = 'empty';
        state.farmProgress = 0;
        state.hasGap = false;
        renderCropGrid(true);
        spawnFloatingText(16, 42, 'พายุถล่มแปลงเสียหาย!', 'text-pink');
        notify('พายุฝนเข้าสะเดา! แปลงที่ไม่ได้ซื้อประกันภัยได้รับความเสียหาย ต้องเริ่มปลูกใหม่');
      }
    } else {
      notify('พายุฝนตกหนักที่สะเดา โชคดีที่แปลงว่างอยู่!');
    }
  }

  // ---------------- SHELF & ECO VISUALS ----------------
  function renderOutletShelf(force = false) {
    if (!force && state.stock === lastStockRendered) return;
    lastStockRendered = state.stock;
    const grid = $('shelf-items-grid');
    if (!grid) return;
    const displayCap = Math.min(12, state.maxStock);
    const palette = D.APRODUCTS.filter((p) => state.unlockedProducts.includes(p.id)).map((p) => p.color);
    let html = '';
    for (let i = 0; i < displayCap; i++) {
      if (i < state.stock) {
        const c = palette[i % palette.length] || '#facc15';
        html += `<div class="shelf-item-slot">${S.shelfItemSvg(c)}</div>`;
      } else {
        html += `<div class="shelf-item-slot"></div>`;
      }
    }
    grid.innerHTML = html;
  }

  function renderEcoVisuals() {
    const solar = $('prop-solar');
    const garden = $('prop-garden');
    const ev = $('prop-ev');
    solar.classList.toggle('hidden', !state.upgrades.solar);
    garden.classList.toggle('hidden', !state.upgrades.garden);
    ev.classList.toggle('hidden', !state.upgrades.ev);
    $('auto-staff-badge').classList.toggle('hidden', !state.upgrades.autoStaff);
  }

  // ---------------- END OF DAY, LUCKY WHEEL & SHOP ----------------
  function openEndOfDay() {
    state.paused = true;
    saveState();
    $('eod-title').textContent = `สรุปผลงานวันที่ ${state.day}`;
    $('eod-sales').textContent = Math.floor(state.dailySales).toLocaleString();
    $('eod-money').textContent = Math.floor(state.money).toLocaleString();
    $('eod-green').textContent = state.green;
    $('eod-next-day').textContent = state.day + 1;

    const canSpin = state.dailySales >= 500 && !state.wheelSpunToday;
    const spinBtn = $('btn-spin-wheel');
    spinBtn.disabled = !canSpin;
    if (state.wheelSpunToday) {
      $('lucky-status-text').textContent = 'รับรางวัลวงล้อ Lucky Draw ประจำวันนี้เรียบร้อยแล้ว!';
    } else if (canSpin) {
      $('lucky-status-text').textContent = 'ยินดีด้วย! ยอดขายทะลุ 500 ฿ รับสิทธิ์หมุนวงล้อฟรี 1 ครั้ง!';
    } else {
      $('lucky-status-text').textContent = `ยอดขายวันนี้ ${Math.floor(state.dailySales)}/500 ฿ (ขาดอีก ${Math.max(0, 500 - Math.floor(state.dailySales))} ฿)`;
    }

    renderShopGrid();
    $('eod-modal').classList.remove('hidden');
  }

  function spinLuckyWheel() {
    if (state.wheelSpunToday || state.dailySales < 500) return;
    state.wheelSpunToday = true;
    $('btn-spin-wheel').disabled = true;

    const rewardIdx = Math.floor(Math.random() * D.LUCKY_REWARDS.length);
    const reward = D.LUCKY_REWARDS[rewardIdx];
    wheelRotation += 1080 + rewardIdx * 90 + 45;
    $('lucky-wheel').style.transform = `rotate(${wheelRotation}deg)`;

    let ticks = 0;
    const tickIv = setInterval(() => {
      A.wheelTick();
      if (++ticks >= 12) clearInterval(tickIv);
    }, 170);

    setTimeout(() => {
      A.fever();
      if (reward.type === 'money') state.money += reward.amount;
      if (reward.type === 'stock') state.stock = Math.min(state.maxStock, state.stock + reward.amount);
      if (reward.type === 'green') state.green += reward.amount;
      if (reward.type === 'fever') state.fever = Math.min(99, state.fever + reward.amount);
      $('lucky-status-text').textContent = `ได้รับรางวัล: ${reward.label}!`;
      $('eod-money').textContent = Math.floor(state.money).toLocaleString();
      $('eod-green').textContent = state.green;
      saveState();
      updateUI();
    }, 2450);
  }

  function switchShopTab(tab) {
    activeShopTab = tab;
    document.querySelectorAll('.shop-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    renderShopGrid();
  }

  function renderShopGrid() {
    const grid = $('shop-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (activeShopTab === 'cash') {
      D.CASH_UPGRADES.forEach((item) => {
        const owned = !item.repeatable && state.upgrades[item.id];
        const card = document.createElement('div');
        card.className = `shop-item-card ${owned ? 'owned' : ''}`;
        card.innerHTML = `
          <div>
            <div class="shop-item-title">${item.name}</div>
            <div class="shop-item-desc">${item.desc}</div>
          </div>
          <button class="btn-3d btn-sm ${owned ? 'btn-dark' : 'btn-gold'}" ${owned ? 'disabled' : ''}>
            ${owned ? 'อัปเกรดแล้ว' : `ซื้อ ${item.cost} ฿`}
          </button>
        `;
        card.querySelector('button').onclick = () => {
          if (owned) return;
          if (state.money < item.cost) { A.error(); return alert('เงินทุนไม่พอครับ'); }
          state.money -= item.cost;
          if (item.id === 'shelf') state.maxStock += 4;
          else state.upgrades[item.id] = true;
          A.coin();
          saveState();
          $('eod-money').textContent = Math.floor(state.money).toLocaleString();
          renderEcoVisuals();
          renderOutletShelf(true);
          renderShopGrid();
          updateUI();
        };
        grid.appendChild(card);
      });
    } else if (activeShopTab === 'green') {
      D.GREEN_UPGRADES.forEach((item) => {
        const owned = !!state.upgrades[item.id];
        const card = document.createElement('div');
        card.className = `shop-item-card ${owned ? 'owned' : ''}`;
        card.innerHTML = `
          <div>
            <div class="shop-item-title">${item.name}</div>
            <div class="shop-item-desc">${item.desc}</div>
          </div>
          <button class="btn-3d btn-sm ${owned ? 'btn-dark' : 'btn-green'}" ${owned ? 'disabled' : ''}>
            ${owned ? 'ติดตั้งบนฉาก 2.5D แล้ว' : `แลก ${item.cost} Green`}
          </button>
        `;
        card.querySelector('button').onclick = () => {
          if (owned) return;
          if (state.green < item.cost) { A.error(); return alert('แต้ม Green Points ยังไม่พอครับ'); }
          state.green -= item.cost;
          state.upgrades[item.id] = true;
          A.fever();
          saveState();
          $('eod-green').textContent = state.green;
          renderEcoVisuals();
          renderShopGrid();
          updateUI();
        };
        grid.appendChild(card);
      });
    } else {
      D.APRODUCTS.forEach((p) => {
        const owned = state.unlockedProducts.includes(p.id);
        const card = document.createElement('div');
        card.className = `shop-item-card ${owned ? 'owned' : ''}`;
        let btnLabel = owned ? 'วางขายบนชั้นแล้ว' : p.secret ? 'พบเจ๊กุ้ง VIP เพื่อปลดล็อก' : `นำเข้า ${p.cost} ฿`;
        card.innerHTML = `
          <div>
            <div class="shop-item-title">${p.name}</div>
            <div class="shop-item-desc">${p.desc}</div>
          </div>
          <button class="btn-3d btn-sm ${owned || p.secret ? 'btn-dark' : 'btn-gold'}" ${owned || p.secret ? 'disabled' : ''}>
            ${btnLabel}
          </button>
        `;
        card.querySelector('button').onclick = () => {
          if (owned || p.secret) return;
          if (state.money < p.cost) { A.error(); return alert('เงินทุนไม่พอครับ'); }
          state.money -= p.cost;
          state.unlockedProducts.push(p.id);
          A.coin();
          saveState();
          $('eod-money').textContent = Math.floor(state.money).toLocaleString();
          renderOutletShelf(true);
          renderShopGrid();
          updateUI();
        };
        grid.appendChild(card);
      });
    }
  }

  function startNextDay() {
    A.click();
    // Clear leftover walking actors cleanly
    actors.forEach((a) => a.el && a.el.remove());
    actors = [];

    state.day += 1;
    state.timeLeft = 60;
    state.dailySales = 0;
    state.wheelSpunToday = false;
    state.paused = false;
    if (state.upgrades.garden) {
      state.rep = Math.min(100, state.rep + 2);
    }

    $('eod-modal').classList.add('hidden');
    rollDailyWeather();
    renderFarmerTabs();
    saveState();
    spawnCustomer();
    updateUI();
  }

  // ---------------- VISUAL NOVEL & CATALOG ----------------
  function openIntro() {
    vnIndex = 0;
    state.paused = true;
    renderVnSlide();
    $('vn-modal').classList.remove('hidden');
  }

  function renderVnSlide() {
    const slide = D.VN_INTRO[vnIndex];
    S.renderCharacter($('vn-portrait'), slide.speakerId, { shadow: false });
    $('vn-speaker').textContent = slide.speakerName;
    $('vn-text').textContent = slide.text;
    $('vn-next-btn').textContent = vnIndex === D.VN_INTRO.length - 1 ? 'เริ่มบริหารสาขาสะเดา!' : 'ถัดไป ▸';
  }

  function nextIntroSlide() {
    A.click();
    vnIndex++;
    if (vnIndex >= D.VN_INTRO.length) {
      closeIntro();
    } else {
      renderVnSlide();
    }
  }

  function closeIntro() {
    A.click();
    state.seenIntro = true;
    state.paused = false;
    $('vn-modal').classList.add('hidden');
    saveState();
    updateUI();
  }

  function openAProductModal() {
    A.click();
    const grid = $('catalog-grid');
    grid.innerHTML = '';
    D.APRODUCTS.forEach((p) => {
      const owned = state.unlockedProducts.includes(p.id);
      const card = document.createElement('div');
      card.className = `shop-item-card ${owned ? 'owned' : ''}`;
      card.innerHTML = `
        <div class="shop-item-title">${p.name}</div>
        <div class="shop-item-desc">${p.desc}</div>
        <div style="font-size:11px;font-weight:800;color:${owned ? '#4ade80' : '#94a3b8'}">
          ${owned ? 'สถานะ: ปลดล็อกแล้ว' : 'สถานะ: ยังไม่ปลดล็อก'}
        </div>
      `;
      grid.appendChild(card);
    });
    $('catalog-modal').classList.remove('hidden');
  }

  function closeAProductModal() {
    $('catalog-modal').classList.add('hidden');
  }

  // ---------------- CONTROLS & CAMERA PAN ----------------
  function setSpeed(s) {
    A.click();
    state.speed = s;
    state.paused = false;
    $('btn-speed-1').classList.toggle('active', s === 1);
    $('btn-speed-2').classList.toggle('active', s === 2);
    updateUI();
  }

  function togglePause() {
    A.click();
    state.paused = !state.paused;
    $('btn-pause').textContent = state.paused ? 'เล่นต่อ' : 'พัก';
    updateUI();
  }

  function toggleSound() {
    const on = A.toggle();
    $('btn-sound').textContent = on ? 'เสียง: เปิด' : 'เสียง: ปิด';
  }

  function panToZone(zoneIdx) {
    A.click();
    $('world-stage').dataset.activeZone = String(zoneIdx);
    document.querySelectorAll('.zone-tab').forEach((t) => {
      t.classList.toggle('active', Number(t.dataset.zone) === zoneIdx);
    });
  }

  // ---------------- MAIN UPDATE LOOP ----------------
  function updateActors(dt) {
    const walkSpeed = state.isFever ? 34 : 24;
    for (let i = actors.length - 1; i >= 0; i--) {
      const a = actors[i];
      const dx = a.targetX - a.x;
      const dy = a.targetY - a.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.6) {
        const step = Math.min(dist, walkSpeed * dt);
        a.x += (dx / dist) * step;
        a.y += (dy / dist) * step;
        a.el.classList.add('is-walking');
      } else {
        a.x = a.targetX;
        a.y = a.targetY;
        a.el.classList.remove('is-walking');
        if (a.state === 'walk_to_bank') a.state = 'wait_bank';
        if (a.state === 'walk_to_outlet') a.state = 'wait_outlet';
        if (a.state === 'leaving') {
          a.el.remove();
          actors.splice(i, 1);
          continue;
        }
      }

      // Patience drain while waiting
      if (a.state === 'wait_bank' || a.state === 'wait_outlet') {
        a.patience -= dt * (a.state === 'wait_bank' ? 3.8 : 2.6);
        const fill = a.el.querySelector('.patience-fill');
        if (fill) {
          fill.style.width = `${Math.max(0, a.patience)}%`;
          fill.style.background = a.patience > 45 ? '#22c55e' : a.patience > 20 ? '#facc15' : '#ef4444';
        }
        if (a.patience <= 0) {
          state.rep = Math.max(0, state.rep - 3);
          spawnFloatingText(a.x, a.y - 12, 'รอนานเกินไป! -3%', 'text-pink');
          a.state = 'leaving';
          a.targetX = 50;
          a.targetY = 98;
          repositionQueues();
        }
      }

      // Apply 2.5D Position & Real-Time Y-Sorting!
      a.el.style.left = `${a.x}%`;
      a.el.style.top = `${a.y}%`;
      a.el.style.zIndex = String(200 + Math.floor(a.y * 10));
    }
  }

  function updateUI() {
    $('hud-day-badge').textContent = `วันที่ ${state.day}`;
    $('hud-money').textContent = Math.floor(state.money).toLocaleString();
    $('hud-rep').textContent = state.rep;
    $('hud-green').textContent = state.green;
    $('hud-timer').textContent = Math.ceil(state.timeLeft);
    $('hud-daily-sales').textContent = Math.floor(state.dailySales).toLocaleString();

    const feverPct = state.isFever ? 100 : Math.floor(state.fever);
    $('hud-fever-fill').style.width = `${feverPct}%`;
    $('hud-fever-text').textContent = state.isFever ? `x2 (${Math.ceil(state.feverTime)}วิ)` : `${feverPct}%`;

    $('world-stage').classList.toggle('fever-active', state.isFever);
    $('fever-banner').classList.toggle('hidden', !state.isFever);

    const isStorming = state.stormVisualTime > 0;
    $('world-stage').classList.toggle('storm-mode', isStorming);
    $('storm-overlay').classList.toggle('hidden', !isStorming);

    // Farm HUD
    const farmer = getActiveFarmer();
    $('farm-trust-pill').textContent = `${farmer.name} • Trust Lv.${state.farmerTrust[farmer.id] || 1}`;
    $('tag-gap').classList.toggle('hidden', !state.hasGap);
    $('tag-ins').classList.toggle('hidden', !state.hasIns);
    $('farm-shield-dome').classList.toggle('hidden', !state.hasIns);
    $('btn-insurance').disabled = state.hasIns;
    $('btn-insurance').textContent = state.hasIns ? 'คุ้มครองประกันแล้ว' : 'ประกันพืชผล (50 ฿)';
    $('btn-zerowaste').textContent = state.zeroWasteCd > 0
      ? `หมักปุ๋ย (${Math.ceil(state.zeroWasteCd)} วิ)`
      : 'ปุ๋ย Zero-Waste (ฟรี)';

    const pWrap = $('farm-progress-wrap');
    if (state.farmState === 'empty') {
      pWrap.classList.add('hidden');
      $('farm-hint').textContent = `คลิกปลูกข้าว (${getPlantCost()} ฿)`;
    } else if (state.farmState === 'growing') {
      pWrap.classList.remove('hidden');
      $('farm-progress-bar').style.width = `${state.farmProgress}%`;
      $('farm-hint').textContent = `กำลังโต ${Math.floor(state.farmProgress)}% • คลิกเพื่อรดน้ำ`;
    } else {
      pWrap.classList.add('hidden');
      $('farm-hint').textContent = 'สุกแล้ว! คลิกเก็บเกี่ยวเข้า Outlet';
    }

    // Bank & Outlet HUD
    const bankCount = getBankQueueActors().length;
    const outletCount = getOutletQueueActors().length;
    $('bank-queue-pill').textContent = `คิวรอ: ${bankCount}/6`;
    $('outlet-stock-pill').textContent = `สต็อก: ${state.stock}/${state.maxStock} ชิ้น`;
    $('restock-cost-label').textContent = getRestockCost();
    $('flash-badge').classList.toggle('hidden', state.flashTime <= 0);
    $('btn-flash-sale').textContent = state.flashTime > 0
      ? `นาทีทอง (${Math.ceil(state.flashTime)} วิ)`
      : 'นาทีทอง x1.5 (80 ฿)';

    // Mobile Alert Dots
    $('dot-farm').classList.toggle('hidden', state.farmState !== 'ready');
    $('dot-bank').classList.toggle('hidden', bankCount < 2);
    $('dot-outlet').classList.toggle('hidden', outletCount === 0);

    renderOutletShelf();
  }

  function tick(now) {
    const rawDt = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;

    if (!state.paused && state.timeLeft > 0) {
      const speedMult = state.speed * (state.isFever ? 1.25 : 1);
      const dt = rawDt * speedMult;

      // Day clock runs at chosen game speed (1x / 2x)
      state.timeLeft = Math.max(0, state.timeLeft - rawDt * state.speed);

      // Customer spawning
      const repFactor = Math.max(0, (state.rep - 60) * 0.03);
      const weatherFactor = state.weatherId === 'market' ? 1.2 : 0;
      const interval = Math.max(3.6, 6.5 - repFactor - weatherFactor);
      spawnTimer += dt;
      if (spawnTimer >= interval) {
        spawnTimer = 0;
        spawnCustomer();
      }

      // Semi-Idle Auto Staff
      if (state.upgrades.autoStaff) {
        autoStaffTimer += dt;
        if (autoStaffTimer >= 10) {
          const bankQ = getBankQueueActors();
          if (bankQ.length > 0) {
            autoStaffTimer = 0;
            serveBankActor(bankQ[0], true);
          }
        }
      }

      // Crop Growth (~22s base so ~2 harvests/day)
      if (state.farmState === 'growing') {
        const farmer = getActiveFarmer();
        state.farmProgress += dt * 4.5 * farmer.growSpeed;
        if (state.farmProgress >= 100) {
          state.farmProgress = 100;
          state.farmState = 'ready';
          A.bell();
          notify('ผลผลิตในฟาร์มสุกเต็มที่แล้ว! คลิกเก็บเกี่ยวเข้า BAAC OUTLET ได้เลย');
        }
        renderCropGrid();
      }

      // Storm check mid-day on storm days
      if (state.weatherId === 'storm' && !state.stormTriggeredToday && state.timeLeft <= 32) {
        triggerStormEvent();
      }

      // Timers
      if (state.stormVisualTime > 0) state.stormVisualTime = Math.max(0, state.stormVisualTime - rawDt);
      if (state.zeroWasteCd > 0) state.zeroWasteCd = Math.max(0, state.zeroWasteCd - dt);
      if (state.petCd > 0) state.petCd = Math.max(0, state.petCd - dt);
      if (state.flashTime > 0) state.flashTime = Math.max(0, state.flashTime - rawDt * state.speed);
      if (state.isFever) {
        state.feverTime -= rawDt * state.speed;
        if (state.feverTime <= 0) {
          state.isFever = false;
          state.fever = 0;
        }
      }

      // Flavor news rotation
      newsTimer += rawDt;
      if (newsTimer >= 16) {
        newsTimer = 0;
        const idx = Math.floor(Math.random() * D.NEWS_FLAVORS.length);
        notify(D.NEWS_FLAVORS[idx]);
      }

      updateActors(dt);

      if (state.timeLeft <= 0) {
        openEndOfDay();
      }
      updateUI();
    }

    requestAnimationFrame(tick);
  }

  // ---------------- BOOTSTRAP ----------------
  function init() {
    loadState();

    // Render static character slots & optional custom PNG backgrounds
    S.renderCharacter($('hud-boss-avatar'), 'boss', { shadow: false });
    S.renderCharacter($('news-angel-avatar'), 'angel_oh', { shadow: false });
    S.renderCharacter($('farmer-sprite-slot'), state.activeFarmerId, { shadow: true });
    S.renderCharacter($('jamsai-slot'), 'jamsai', { shadow: false });
    S.renderCharacter($('yimyaem-slot'), 'yimyaem', { shadow: false });
    S.renderCharacter($('nonggray-slot'), 'nonggray', { shadow: true });
    S.renderCharacter($('homjung-slot'), 'homjung', { shadow: true });

    S.renderEcoProp($('prop-solar'), 'solar');
    S.renderEcoProp($('prop-garden'), 'garden');
    S.renderEcoProp($('prop-ev'), 'ev');

    S.tryLoadSceneBg($('bg-farm-layer'), 'bg_farm.png');
    S.tryLoadSceneBg($('bg-bank-layer'), 'bg_bank.png');
    S.tryLoadSceneBg($('bg-outlet-layer'), 'bg_outlet.png');

    renderFarmerTabs();
    renderCropGrid(true);
    renderOutletShelf(true);
    renderEcoVisuals();
    rollDailyWeather();
    spawnCustomer();
    updateUI();

    if (!state.seenIntro) {
      openIntro();
    }

    lastFrame = performance.now();
    requestAnimationFrame(tick);
  }

  window.addEventListener('DOMContentLoaded', init);

  return {
    handleFarmClick,
    buyInsurance,
    useZeroWaste,
    serveFrontCustomer,
    sellFrontOutlet,
    petNongGray,
    restockEmergency,
    startFlashSale,
    setSpeed,
    togglePause,
    toggleSound,
    panToZone,
    openIntro,
    nextIntroSlide,
    closeIntro,
    switchShopTab,
    spinLuckyWheel,
    startNextDay,
    openAProductModal,
    closeAProductModal,
    resetSave
  };
})();
