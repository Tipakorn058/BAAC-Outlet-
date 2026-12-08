# BAAC OUTLET GET BOSS (2.5D Cozy Chibi Tycoon)

เกมบริหารฟาร์มเครือข่ายเกษตรกร เคาน์เตอร์การเงิน ธ.ก.ส. สาขาสะเดา และร้าน **BAAC OUTLET** ในมุมมอง **2.5D Cozy Chibi** พร้อมระบบ Day-Cycle รอบละ 60 วินาที

## วิธีนำขึ้น GitHub Pages (วิธีที่ 1)
1. แตกไฟล์ ZIP นี้ออกมา แล้วเปิดเข้าไปข้างในโฟลเดอร์
2. เลือกไฟล์และโฟลเดอร์ทั้งหมด (`index.html`, `css/`, `js/`, `assets/`, `README.md`, `GAME_SPEC.md`) แล้วลากวางในหน้า **Add file -> Upload files** บน Repository ของคุณบน GitHub
3. กด **Commit changes**
4. ไปที่ **Settings -> Pages** เลือก **Deploy from a branch -> `main` -> `/ (root)`** แล้วกด **Save**
5. รอ 1-2 นาที จะได้ลิงก์เล่นเกมฟรีทันที

## วิธีเปลี่ยนเป็นรูปตัวละคร / ฉาก PNG ของคุณเอง
ตัวเกมมีระบบ **Asset-First with 2.5D Chibi SVG Fallback** หากนำไฟล์ `.png` พื้นใสมาวางตามชื่อด้านล่าง เกมจะสลับไปใช้ภาพจริงให้อัตโนมัติโดยไม่ต้องแก้โค้ด:
- `assets/characters/`: `boss.png`, `homjung.png`, `jamsai.png`, `yimyaem.png`, `nonggray.png`, `angel_oh.png`, `kati.png`, `lungkorn.png`, `paya.png`, `jemam.png`, `sommai.png`, `nongnon.png`, `pasri.png`, `naek.png`, `jekung.png`, `jeiew.png`, `siason.png`
- `assets/scenes/`: `bg_farm.png`, `bg_bank.png`, `bg_outlet.png`
- `assets/props/`: `eco_solar.png`, `eco_garden.png`, `eco_ev.png`
