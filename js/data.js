/* =========================================================
   BAAC OUTLET GET BOSS — Game Data & Cast Specification
   ========================================================= */
window.GameData = {
  CHARACTERS: {
    boss: { id: 'boss', name: 'Boss (ผู้จัดการสาขาสะเดา)', role: 'ผู้จัดการสาขา' },
    homjung: { id: 'homjung', name: 'น้องหอมจัง Forever Young', role: 'มาสคอต BAAC OUTLET' },
    jamsai: { id: 'jamsai', name: 'พี่แจ่มใส', role: 'พนักงานการเงิน' },
    yimyaem: { id: 'yimyaem', name: 'พี่ยิ้มแย้ม', role: 'พนักงานการเงิน' },
    nonggray: { id: 'nonggray', name: 'น้องเกรย์', role: 'แมวนำโชคประจำสาขา' },
    angel_oh: { id: 'angel_oh', name: 'นางฟ้าโอ๋', role: 'นางฟ้าผู้ประกาศข่าว' },
    kati: { id: 'kati', name: 'ผู้การกะทิ', role: 'ผู้บริหารระดับสูง' },
    lungkorn: { id: 'lungkorn', name: 'ลุงกร', role: 'พ่อบ้านช่างประจำสาขา' },
    paya: { id: 'paya', name: 'ป้าญา', role: 'ที่ปรึกษา BAAC OUTLET' },
    jemam: { id: 'jemam', name: 'เจ๊แหม่ม', role: 'ชาวสวนเครือข่าย' },
    sommai: { id: 'sommai', name: 'ลุงสมหมาย', role: 'ชาวนาอินทรีย์' },
    nongnon: { id: 'nongnon', name: 'น้องนนท์', role: 'Young Smart Farmer' },
    pasri: { id: 'pasri', name: 'ป้าศรี', role: 'ประธานวิสาหกิจชุมชน' },
    naek: { id: 'naek', name: 'น้าเอก', role: 'เกษตรผสมผสาน BCG' },
    jekung: { id: 'jekung', name: 'เจ๊กุ้ง (VIP)', role: 'นักช้อปสายหรู' },
    jeiew: { id: 'jeiew', name: 'เจ๊อิ๋ว (VIP)', role: 'สายเหมาสินค้าชุมชน' },
    siason: { id: 'siason', name: 'เสี่ยสน (VIP)', role: 'นักธุรกิจชายแดนสะเดา' }
  },

  FARMERS: [
    {
      id: 'jemam',
      name: 'เจ๊แหม่ม',
      unlockDay: 1,
      perkLabel: 'เพิ่มโอกาสโบนัสสินค้าพรีเมียม A-Product (+20 ฿/ชิ้น)',
      plantCost: 50,
      growSpeed: 1.0,
      extraYield: 0,
      greenMult: 1,
      priceBonus: 20
    },
    {
      id: 'sommai',
      name: 'ลุงสมหมาย',
      unlockDay: 2,
      perkLabel: 'ลดต้นทุนเพาะปลูกเหลือ 35 ฿',
      plantCost: 35,
      growSpeed: 1.0,
      extraYield: 0,
      greenMult: 1,
      priceBonus: 0
    },
    {
      id: 'nongnon',
      name: 'น้องนนท์',
      unlockDay: 3,
      perkLabel: 'โดรนเกษตรเร่งพืชโตไว +30%',
      plantCost: 50,
      growSpeed: 1.3,
      extraYield: 0,
      greenMult: 1,
      priceBonus: 0
    },
    {
      id: 'pasri',
      name: 'ป้าศรี',
      unlockDay: 4,
      perkLabel: 'แปรรูปเก่ง เก็บเกี่ยวได้สต็อกเพิ่ม +1 ชิ้น',
      plantCost: 50,
      growSpeed: 1.0,
      extraYield: 1,
      greenMult: 1,
      priceBonus: 0
    },
    {
      id: 'naek',
      name: 'น้าเอก',
      unlockDay: 5,
      perkLabel: 'เกษตรสีเขียว รับแต้ม Green Points x2',
      plantCost: 50,
      growSpeed: 1.0,
      extraYield: 0,
      greenMult: 2,
      priceBonus: 0
    }
  ],

  VIPS: {
    jekung: {
      id: 'jekung',
      name: 'เจ๊กุ้ง VIP',
      tipMult: 1.3,
      buyCount: 1,
      quote: 'ฝากแคปหมูเชียงใหม่ด้วยนะ Boss!'
    },
    jeiew: {
      id: 'jeiew',
      name: 'เจ๊อิ๋ว VIP',
      tipMult: 1.15,
      buyCount: 3,
      quote: 'เหมายกชั้นเลยค่ะ น้องหอมจัง!'
    },
    siason: {
      id: 'siason',
      name: 'เสี่ยสน VIP',
      tipMult: 1.5,
      buyCount: 1,
      quote: 'ของดีสะเดา จัดไปเลยน้อง!'
    }
  },

  APRODUCTS: [
    {
      id: 'rice',
      name: 'ข้าวหอมมะลิจัสมิน GAP',
      desc: 'ผลผลิตต้นน้ำเกรดพรีเมียมมาตรฐาน GAP ประจำสาขาสะเดา',
      cost: 0,
      priceBonus: 0,
      unlockedByDefault: true,
      color: '#facc15'
    },
    {
      id: 'coffee',
      name: 'กาแฟดอยช้างพรีเมียม',
      desc: 'เมล็ดกาแฟคั่วหอมกรุ่น เพิ่มราคาขาย Outlet ถาวร +20 ฿/ชิ้น',
      cost: 280,
      priceBonus: 20,
      unlockedByDefault: false,
      color: '#92400e'
    },
    {
      id: 'banana',
      name: 'กล้วยเส้นสมุนไพรกรอบ',
      desc: 'ของฝากยอดฮิตหน้าด่านสะเดา เพิ่มราคาขาย Outlet ถาวร +25 ฿/ชิ้น',
      cost: 360,
      priceBonus: 25,
      unlockedByDefault: false,
      color: '#eab308'
    },
    {
      id: 'bag',
      name: 'กระเป๋าสานกระจูดชุมชน',
      desc: 'งานฝีมือปักษ์ใต้สุดประณีต เพิ่มราคาขาย Outlet ถาวร +35 ฿/ชิ้น',
      cost: 480,
      priceBonus: 35,
      unlockedByDefault: false,
      color: '#d97706'
    },
    {
      id: 'capmoo',
      name: 'แคปหมูเชียงใหม่ (ไอเทมลับเจ๊กุ้ง)',
      desc: 'ปลดล็อกอัตโนมัติเมื่อต้อนรับ "เจ๊กุ้ง VIP" กลับจากเที่ยวเหนือ! เพิ่มราคาขาย +45 ฿/ชิ้น',
      cost: 0,
      priceBonus: 45,
      secret: true,
      unlockedByDefault: false,
      color: '#f97316'
    }
  ],

  CASH_UPGRADES: [
    {
      id: 'shelf',
      name: 'ขยายชั้นวางสินค้า (+4 ช่อง)',
      desc: 'เพิ่มความจุสต็อก BAAC OUTLET ซื้อซ้ำได้เรื่อยๆ',
      cost: 300,
      repeatable: true
    },
    {
      id: 'autoStaff',
      name: 'เทรนนิ่งพี่แจ่มใส & พี่ยิ้มแย้ม',
      desc: 'ระบบกึ่งอัตโนมัติ (Semi-Idle): ช่วยบริการลูกค้าเคาน์เตอร์เอง 1 คน ทุกๆ 10 วินาที',
      cost: 550,
      repeatable: false
    }
  ],

  GREEN_UPGRADES: [
    {
      id: 'solar',
      name: 'แผงโซลาร์เซลล์บนหลังคาสาขา',
      desc: 'แสดงบนฉาก 2.5D จริง! ลดต้นทุนปลูกและสั่งสต็อกด่วน 15% ถาวร',
      cost: 30
    },
    {
      id: 'garden',
      name: 'สวนหย่อมสีเขียวน้องหอมจัง',
      desc: 'แสดงบนฉาก 2.5D จริง! เพิ่มชื่อเสียงสาขาอัตโนมัติ +2% ทุกเช้า',
      cost: 50
    },
    {
      id: 'ev',
      name: 'จุดชาร์จรถยนต์ไฟฟ้า EV Charger',
      desc: 'แสดงบนฉาก 2.5D จริง! เพิ่มโอกาสลูกค้า VIP (เจ๊กุ้ง/เจ๊อิ๋ว/เสี่ยสน) +20%',
      cost: 80
    }
  ],

  WEATHERS: [
    { id: 'sunny', icon: '☀', label: 'อากาศแจ่มใส', stormRisk: false, desc: 'เหมาะแก่การเพาะปลูกและต้อนรับลูกค้าหน้าด่านสะเดา!' },
    { id: 'market', icon: '★', label: 'ตลาดนัดคึกคัก', stormRisk: false, desc: 'นักท่องเที่ยวคึกคัก! ลูกค้าเข้าร้านไวขึ้นและช้อปสนุก!' },
    { id: 'storm', icon: '☂', label: 'เตือนพายุฝนเข้า', stormRisk: true, desc: 'ระวังพายุฝนภาคใต้! รีบซื้อประกันภัยพืชผล ธ.ก.ส. ป้องกันแปลงด่วน!' }
  ],

  NEWS_FLAVORS: [
    'ธ.ก.ส. สาขาสะเดา เดินหน้าโมเดลเกษตรกรรม BCG เชื่อมโยงต้นน้ำถึงมือผู้บริโภค!',
    'นักท่องเที่ยวข้ามด่านสะเดาแห่อุดหนุนของดีชุมชนที่ร้าน BAAC OUTLET คึกคัก!',
    'อย่าลืมบำรุงปุ๋ยอินทรีย์หรือใช้ปุ๋ย Zero-Waste ฟรี เพื่อรับตราการันตี GAP 100%!',
    'ลูบหัวน้องเกรย์หน้าเคาน์เตอร์ ช่วยให้ลูกค้าอารมณ์ดีและเพิ่มชื่อเสียงสาขาได้นะ!',
    'ทำยอดขายทะลุ 500 บาทวันนี้ ปลดล็อกสิทธิ์หมุนวงล้อ Lucky Draw ฟรีตอนจบวัน!'
  ],

  VN_INTRO: [
    {
      speakerId: 'kati',
      speakerName: 'ผู้การกะทิ',
      text: 'ยินดีต้อนรับสู่ภารกิจสำคัญที่ ธ.ก.ส. สาขาสะเดา ครับ Boss! เราต้องเชื่อมฟาร์มเกษตรกร เคาน์เตอร์การเงิน และร้าน BAAC OUTLET ให้เติบโตไปด้วยกันอย่างยั่งยืน'
    },
    {
      speakerId: 'boss',
      speakerName: 'Boss (ผู้จัดการสาขาสะเดา)',
      text: 'รับทราบครับท่าน! ผมพร้อมนำทีมปั้นยอดขาย Outlet Get Bonus และดูแลเกษตรกรเครือข่ายให้ครบวงจรตั้งแต่ต้นน้ำยันปลายน้ำครับ!'
    },
    {
      speakerId: 'angel_oh',
      speakerName: 'นางฟ้าโอ๋',
      text: 'โอ๋จะคอยรายงานข่าวด่วนและพยากรณ์อากาศให้ทุกเช้าค่ะ! ถ้าวันไหนมีเตือนพายุฝน อย่าลืมซื้อ "ประกันภัยพืชผล ธ.ก.ส." คุ้มครองแปลงให้เจ๊แหม่มด้วยนะคะ'
    },
    {
      speakerId: 'jamsai',
      speakerName: 'พี่แจ่มใส & พี่ยิ้มแย้ม',
      text: 'หน้าเคาน์เตอร์ปล่อยให้พวกเราช่วยดูแลค่ะ Boss! คลิกบริการลูกค้าแล้วพวกเราจะช่วยป้ายยาให้ลูกค้าเดินข้ามไปช้อปต่อที่ BAAC OUTLET ทันที แถมมีน้องเกรย์คอยอ้อนลูกค้าด้วยนะ!'
    },
    {
      speakerId: 'homjung',
      speakerName: 'น้องหอมจัง Forever Young',
      text: 'ป้าญากับลุงกรเตรียมชั้นวางพร้อมแล้วฮับ! มีเวลาวันละ 60 วินาที ปั้นยอดขายทะลุ 500 บาทเพื่อหมุนวงล้อ Lucky Draw และสะสมแต้ม Green แต่งสาขาสีเขียวกันเลย!'
    }
  ],

  LUCKY_REWARDS: [
    { label: 'เงินโบนัส +250 ฿', type: 'money', amount: 250 },
    { label: 'สต็อกชุมชนฟรี +4 ชิ้น', type: 'stock', amount: 4 },
    { label: 'แต้ม Green +20 แต้ม', type: 'green', amount: 20 },
    { label: 'เริ่มวันใหม่พร้อม Fever 80%!', type: 'fever', amount: 80 }
  ]
};
