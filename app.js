/* ==========================================================================
   HELLAS ODYSSEY - JS Application Logic
   ========================================================================== */

// --- 1. SPA ROUTER & NAVIGATION CONTROLLER ---
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    // Tab Switching Logic
    function switchTab(targetId) {
        // Remove active class from all links and sections
        navLinks.forEach(link => {
            if (link.getAttribute('href') === `#${targetId}`) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        sections.forEach(section => {
            if (section.id === targetId) {
                section.classList.add('active-tab-content');
                if (targetId === 'home') {
                    section.style.display = 'flex';
                }
            } else {
                section.classList.remove('active-tab-content');
                section.style.display = 'none';
            }
        });

        // Scroll to top of section
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Close mobile menu if open
        navMenu.classList.remove('open');
    }

    // Nav Link Click Event
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            switchTab(targetId);
        });
    });

    // Handle internal page action buttons
    document.querySelectorAll('.btn-explore, .hero-actions a').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = btn.getAttribute('href').substring(1);
            switchTab(targetId);
        });
    });

    // Mobile Hamburger Menu Toggle
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
    });

    // Handle direct link anchors on load (optional)
    const hash = window.location.hash;
    if (hash) {
        const targetId = hash.substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            setTimeout(() => switchTab(targetId), 100);
        }
    }

    // Initialize Default States
    showTimelineEra(1);
    updateTemplePreview();
    initChatBot();
});


// --- 2. INTERACTIVE GREEK MAP DATA & LOGIC ---
const cityData = {
    athens: {
        title: "นครรัฐเอเธนส์ (Athens)",
        type: "ระบอบประชาธิปไตยทางตรง (Direct Democracy) | นครรัฐท่าเรือและการค้า",
        legacy: "รากฐานสากลของระบอบประชาธิปไตย, ปรัชญาเมธีตะวันตก, การละคร และสถาปัตยกรรมคลาสสิก",
        desc: "เอเธนส์เป็นศูนย์กลางศิลปะและสติปัญญาของกรีซโบราณ พลเมืองชายมีสิทธิ์เข้าประชุมสภาราษฎร (Ecclesia) เพื่อออกกฎหมายและขับเคลื่อนนโยบาย มีวิหารพาร์เธนอนศักดิ์สิทธิ์บนเนินอะโครโพลิส เป็นบ้านเกิดของนักปราชญ์ใหญ่ทั้งโซเครติสและเพลโต รวมทั้งนักประวัติศาสตร์คนแรกอย่างเฮโรโดตุส"
    },
    sparta: {
        title: "นครรัฐสปาร์ตา (Sparta)",
        type: "ระบอบราชาธิปไตยคู่ร่วมสภาผู้เฒ่า (Oligarchy) | นครรัฐทหารนิยม",
        legacy: "ระบบการฝึกฝนแบบสปาร์ตา (Spartan Discipline), ศิลปะการจัดรูปขบวนรบแบบฟาแลงซ์ (Phalanx)",
        desc: "สปาร์ตาเป็นนครรัฐที่มีความแข็งแกร่งทางทหารสูงที่สุดในกรีก เด็กชายทุกคนต้องเข้าค่ายฝึกทหารอย่างเข้มงวด 'Agoge' ตั้งแต่อายุ 7 ปี สังคมขับเคลื่อนโดยทหารสปาร์เทียต (Spartiates) และใช้แรงงานทาสเพอริโอกิและเฮล็อต สปาร์ตามีสิทธิ์ทางสังคมและสิทธิถือครองที่ดินให้กับสตรีค่อนข้างสูงเมื่อเทียบกับเอเธนส์"
    },
    olympia: {
        title: "เขตศักดิ์สิทธิ์โอลิมเปีย (Olympia)",
        type: "ศูนย์รวมจิตวิญญาณและศาสนาพิธีร่วมแห่งกรีก (Pan-Hellenic Sanctuary)",
        legacy: "การแข่งขันกีฬาโอลิมปิกโบราณ (Ancient Olympic Games), สัญลักษณ์ไฟโอลิมปิก",
        desc: "โอลิมเปียไม่ได้เป็นนครรัฐที่มีอำนาจทางการเมือง แต่เป็นหุบเขาศักดิ์สิทธิ์อันเป็นที่ตั้งวิหารของเทพซุส ในปี 776 ก่อนคริสตกาล ได้มีการจัดการแข่งขันทักษะทางร่างกายเพื่อบูชาองค์เทพขึ้นเป็นครั้งแรก ทุกๆ 4 ปีนครรัฐกรีกที่ขัดแย้งกันจะพักรบชั่วคราว (Sacred Truce) เพื่อเดินทางมาร่วมแข่งกรีฑา มวยปล้ำ และขี่ม้าชิงรางวัลมงกุฎใบมะกอกศักดิ์สิทธิ์"
    },
    troy: {
        title: "นครรัฐทรอย (Troy)",
        type: "นครรัฐป้อมปราการการค้าช่องแคบ (Fortified Trade City)",
        legacy: "ตำนานมหากาพย์อีเลียด (Iliad) ของโฮเมอร์, กลศึกม้าไม้เมืองทรอย (Trojan Horse)",
        desc: "ทรอย (ปัจจุบันอยู่ในประเทศตุรกี) ตั้งอยู่ในทำเลทองคำควบคุมเส้นทางเดินเรือเข้าสู่ทะเลดำ ส่งผลให้ร่ำรวยจากการเก็บภาษีเรือสินค้า ตามประวัติศาสตร์คาดว่ามีสงครามแย่งชิงความมั่งคั่งนี้เกิดขึ้นหลายระลอก ซึ่งถูกแต่งเติมเป็นมหากาพย์สงครามระหว่างสหพันธรัฐกรีกกับทรอยเป็นเวลานาน 10 ปี เพื่อช่วงชิงตัวพระนางเฮเลน"
    },
    crete: {
        title: "เกาะครีต (Crete - อารยธรรมไมนวน)",
        type: "จักรวรรดิการค้าทางทะเลระยะแรกเริ่ม (Thalassocracy)",
        legacy: "พระราชวังคนอสซัส (Knossos), อักษรภาพลิเนียร์เอ, ตำนานอสูรกายเขาวงกตมิโนทอร์",
        desc: "ครีตเป็นเกาะที่ใหญ่ที่สุดทางใต้ของกรีก เป็นจุดกำเนิดของอารยธรรมแรกในยุโรปคือ 'อารยธรรมไมนวน' (3000-1450 ปีก่อน ค.ศ.) ประชากรมีความเชี่ยวชาญการสร้างเรือรบ ล่องเรือค้าขาย และสถาปัตยกรรมพระราชวังหลายชั้นที่มีระบบประปาล้ำสมัย วัฒนธรรมไมนวนค่อนข้างรักสงบและบูชาเทพเจ้าสตรี"
    }
};

function showCityInfo(cityKey) {
    const hint = document.getElementById('city-details-box').querySelector('.select-hint');
    const content = document.getElementById('city-content');
    
    // Hide hint, show content
    hint.classList.add('hidden');
    content.classList.remove('hidden');

    const data = cityData[cityKey];
    document.getElementById('city-title').textContent = data.title;
    document.getElementById('city-type').textContent = data.type;
    document.getElementById('city-legacy').textContent = data.legacy;
    document.getElementById('city-desc').textContent = data.desc;

    // Smooth scroll inside the card details for mobile viewports
    if (window.innerWidth < 992) {
        document.getElementById('city-details-box').scrollIntoView({ behavior: 'smooth' });
    }
}


// --- 3. TIMELINE ERAS DATA & LOGIC ---
const timelineData = {
    1: {
        years: "3000 - 1100 ปีก่อน ค.ศ.",
        title: "อารยธรรมแรกเริ่ม: ไมนวนและไมซีนี",
        desc: "กำเนิดบนเกาะครีต (ไมนวน) รุ่งเรืองด้านการค้าทางเรือและสุนทรียศิลป์ วังคนอสซัสไม่มีป้อมปราการแสดงถึงความสงบ ต่อมาอารยธรรมไมซีนีบนแผ่นดินใหญ่กรีกที่รบเก่งและมีป้อมปราการหนาแน่นได้แผ่อิทธิพลครอบงำแทน เกิดสงครามกับเมืองทรอยตามมหากาพย์โฮเมอร์ก่อนล่มสลายลง",
        highlights: [
            "กำเนิดพระราชวังคนอสซัสและการค้าสีครามบนเกาะครีต",
            "การประดิษฐ์อักษรลิเนียร์เอ (ไมนวน) และลิเนียร์บี (ไมซีนี ซึ่งพัฒนาเป็นภาษากรีก)",
            "สงครามเมืองทรอย (Trojan War) และการล่มสลายจากผู้รุกรานชาวดอเรียน"
        ]
    },
    2: {
        years: "1100 - 750 ปีก่อน ค.ศ.",
        title: "ยุคมืดของกรีซ (Greek Dark Ages)",
        desc: "หลังการล่มสลายของไมซีนี นครรัฐถูกเผาทำลาย วิทยาการและตัวอักษรสูญหายไปเป็นเวลากว่า 300 ปี ประชากรหดตัวและกระจายตัวทำเกษตรกรรมยังชีพ แต่อีกมุมหนึ่งคือยุคที่มีการกระจายตัวของชาวกรีกอพยพข้ามทะเลอีเจียนไปปักหลักตั้งรกรากในเอเชียไมเนอร์",
        highlights: [
            "การหยุดชะงักของการค้าขายระยะไกลและอารยธรรมเมืองล่มสลาย",
            "การอพยพย้ายถิ่นครั้งใหญ่ของตระกูลภาษาไอโอเนียน ดอเรียน และเอโอเลียน",
            "การเล่าขานตํานานเทวปกรณัมและมหากาพย์วีรบุรุษผ่านมุขปาฐะ (การเล่าปากเปล่า)"
        ]
    },
    3: {
        years: "750 - 500 ปีก่อน ค.ศ.",
        title: "ยุคอาร์เคอิก: การกำเนิดนครรัฐ (Archaic Period)",
        desc: "กรีซเริ่มฟื้นตัวจากยุคมืด เกิดการรวมตัวของชุมชนชนบทขึ้นเป็นหน่วยการเมืองใหม่เรียกว่า 'โพลิส' (Polis) หรือนครรัฐ ชาวกรีกประยุกต์ใช้อักษรฟินิเชียนมาสร้างอักษรกรีก มีการเขียนบันทึกเรื่องราวของโฮเมอร์ และขยายดินแดนไปตั้งอาณานิคมการค้ารอบทะเลเมดิเตอร์เรเนียนและทะเลดำ",
        highlights: [
            "การก่อตั้งระเบียบการปกครองของนครรัฐเอเธนส์ สปาร์ตา โครินท์ และคัลซิส",
            "การสร้างตัวอักษรกรีกโบราณและการจารึกมหากาพย์ 'อีเลียด' และ 'โอดิสซีย์'",
            "การแข่งขันกีฬาโอลิมปิกครั้งแรก (776 ปีก่อน ค.ศ.) และสถาปัตยกรรมวิหารหินอ่อนยุคแรก"
        ]
    },
    4: {
        years: "500 - 336 ปีก่อน ค.ศ.",
        title: "ยุคคลาสสิก: ยุคทองของกรีซ (Classical Period)",
        desc: "เป็นยุคที่อารยธรรมกรีกเจริญรุ่งเรืองถึงขีดสุด เริ่มต้นด้วยสงครามเปอร์เซียที่นครรัฐกรีกร่วมมือกันจนสามารถชนะจักรวรรดิเปอร์เซียผู้ยิ่งใหญ่ได้ นำไปสู่ยุคทองปัญญาในเอเธนส์ แต่เกิดการแย่งอำนาจกันเองระหว่างฝ่ายพันธมิตรเดเลียน (เอเธนส์) และเพโลพอนนีเซียน (สปาร์ตา) จนกรีกอ่อนแอลง",
        highlights: [
            "ศึกสงครามเปอร์เซีย (ศึกมาราธอน, ศึกช่องแคบสปาร์ตา 300 นายที่เทอร์มอพิลี, ศึกซาลามิส)",
            "การปกครองของเพริคลีสในเอเธนส์ การก่อสร้างวิหารพาร์เธนอนและผลงานปรัชญาของโสกราตีส",
            "สงครามเพโลพอนนีเซียน (Peloponnesian War) ที่ลงเอยด้วยสปาร์ตาเอาชนะเอเธนส์ได้สำเร็จ"
        ]
    },
    5: {
        years: "336 - 146 ปีก่อน ค.ศ.",
        title: "ยุคเฮลเลนิสติก: กรีกครองโลก (Hellenistic Period)",
        desc: "พระเจ้าฟิลิปที่ 2 และพระราชโอรสพระเจ้าอเล็กซานเดอร์มหาราชแห่งมาซิโดเนีย รวบรวมนครรัฐกรีกและยกทัพบุกโค่นล้มจักรวรรดิเปอร์เซีย แผ่ดินแดนไปถึงอียิปต์และอินเดีย วัฒนธรรมกรีก (Hellenic) ผสมผสานกับวัฒนธรรมตะวันออก (Hellenistic) จนกระทั่งมาซิโดเนียและกรีกพ่ายให้กับกองทัพโรมัน",
        highlights: [
            "การพิชิตตะวันออกของพระเจ้าอเล็กซานเดอร์มหาราช (แผ่ขยายดินแดนกว้างขวางที่สุด)",
            "ความรุ่งเรืองของเมืองอเล็กซานเดรียในอียิปต์ หอสมุดหลวง และประภาคารฟาโรส",
            "ความเจริญด้านวิทยาศาสตร์คณิตศาสตร์ของอาร์คิมิดีส, ยูคลิด และดาราศาสตร์เอราทอสเทนีส"
        ]
    }
};

function showTimelineEra(eraNum) {
    // Update active tab button style
    const buttons = document.querySelectorAll('.t-nav-btn');
    buttons.forEach((btn, index) => {
        if (index + 1 === eraNum) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const data = timelineData[eraNum];
    document.getElementById('era-years').textContent = data.years;
    document.getElementById('era-title').textContent = data.title;
    document.getElementById('era-desc').textContent = data.desc;

    // Update list
    const listContainer = document.getElementById('era-highlights-list').querySelector('ul');
    listContainer.innerHTML = '';
    data.highlights.forEach(hl => {
        const li = document.createElement('li');
        li.textContent = hl;
        listContainer.appendChild(li);
    });
}


// --- 4. GREEK GODS MODAL CONTROLLER ---
const godDetails = {
    zeus: {
        titleTh: "มหาเทพซุส (Zeus)",
        titleEn: "KING OF THE OLYMPIANS",
        role: "ประมุขแห่งสวรรค์และทวยเทพ ผู้ควบคุมพายุ ท้องฟ้า และสายฟ้า",
        symbols: "สายฟ้า (Thunderbolt), นกอินทรี, คทาราชา, ต้นโอ๊กศักดิ์สิทธิ์",
        temples: "วิหารซุสแห่งโอลิมเปีย (วิหารประดิษฐานรูปปั้นซุสทองคำ 1 ใน 7 สิ่งมหัศจรรย์), วิหารโอลิมเปียนซุสในเอเธนส์",
        story: "ซุสเป็นโอรสคนสุดท้องของโครนอสและรีอา พระองค์สามารถช่วยชีวิตพี่ๆ และนำทัพล้มยักษ์ไททันส์ลงได้ สำเร็จศึกแล้วได้ปกครองสวรรค์ ในแง่ประวัติศาสตร์ ซุสสะท้อนถึงการรวมกลุ่มอำนาจและการปกปักษ์ระเบียบสังคมกรีกโบราณรวมถึงกฎเกณฑ์ 'เซเนีย' (การต้อนรับคนแปลกหน้า) กีฬาโอลิมปิกจัดขึ้นเพื่อถวายพระเกียรติยศแก่พระองค์"
    },
    poseidon: {
        titleTh: "เทพโพไซดอน (Poseidon)",
        titleEn: "LORD OF THE SEAS",
        role: "เทพเจ้าแห่งมหาสมุทร แผ่นดินไหว พายุ และม้าศึก",
        symbols: "ตรีศูลสามง่าม (Trident), ม้า, โลมา, กระทิง",
        temples: "วิหารโพไซดอนที่แหลมซูเนียน (Cape Sounion) ตั้งตระหง่านท้าคลื่นลมบนยอดผาปลายแหลมแคว้นแอตติกา",
        story: "โพไซดอนเป็นพี่ชายของซุส ได้รับสิทธิ์ปกครองผืนน้ำทั่วพิภพ พระองค์มีบทบาทสำคัญในการคุ้มครองความปลอดภัยของกะลาสีเรือ ซึ่งเป็นอาชีพหลักของชาวกรีกโบราณที่อาศัยทะเลในการทำมาค้าขายและสงคราม ตำนานเล่าว่าพระองค์เคยแข่งสร้างสิ่งมีชีวิตเพื่อครองเมืองเอเธนส์กับอะธีนา โดยโพไซดอนเสกม้าศึกขึ้นมา แต่แพ้ผลมะกอกของอะธีนา"
    },
    athena: {
        titleTh: "เทพีอะธีนา (Athena)",
        titleEn: "GODDESS OF WISDOM",
        role: "เทพีแห่งสติปัญญา สงครามยุทธวิธี งานฝีมือ และการปกป้องเมือง",
        symbols: "นกฮูกปัญญา, ต้นมะกอก, โล่เอจิส (Aegis) หัวเมดูซ่า, ชุดเกราะทหารเสนาธิการ",
        temples: "วิหารพาร์เธนอน (Parthenon) และวิหารเอเร็กเทียม (Erechtheion) บนเนินอะโครโพลิสในนครรัฐเอเธนส์",
        story: "อะธีนาถือกำเนิดขึ้นจากพระเศียรของซุสโดยสวมเกราะสีทองพร้อมรบทันที พระองค์ไม่ได้โปรดปรานความป่าเถื่อนไร้เหตุผลของสงคราม (แบบที่แอรีสทำ) แต่ทรงอุปถัมภ์สงครามที่สู้ด้วยกลยุทธ์ ปัญญา และสิทธิ์อันชอบธรรม พระนางคือผู้มีพระคุณสูงสุดของชาวเอเธนส์ ทรงมอบมะกอกซึ่งเป็นแหล่งอาหารและน้ำมันอันมีค่าเพื่ออารยธรรม"
    },
    apollo: {
        titleTh: "เทพอพอลโล (Apollo)",
        titleEn: "GOD OF LIGHT & ART",
        role: "เทพแห่งแสงอาทิตย์ ดนตรี สัจธรรม การแพทย์ และการทำนายอนาคต",
        symbols: "พิณไลรา (Lyre), ช่อมะกอกลอเรล (Laurel Wreath), ธนูทองคำ, พระอาทิตย์",
        temples: "วิหารอพอลโลแห่งเดลฟี (Delphi) แหล่งพยากรณ์ชะตาชีวิตและนโยบายบ้านเมืองที่สำคัญที่สุดในโลกยุคโบราณ",
        story: "อพอลโลเป็นบุตรของซุสกับนางลีโต มีพี่สาวฝาแฝดคืออาร์เทมิส พระองค์ทรงขับรถม้าทองคำขนส่งดวงอาทิตย์ข้ามฟากฟ้า และทรงเป็นผู้ปราบงูยักษ์ไพธอนที่เดลฟี คำทำนายของเทพผ่านร่างทรงหญิงสาว 'ไพเธีย' ที่วิหารเดลฟีมีอิทธิพลต่อความเชื่อของกษัตริย์และพลเมืองกรีกอย่างล้นหลาม เช่น การตัดสินใจทำศึกสงครามเปอร์เซีย"
    },
    artemis: {
        titleTh: "เทพีอาร์เทมิส (Artemis)",
        titleEn: "GODDESS OF THE HUNT",
        role: "เทพีแห่งการล่าสัตว์ ป่าเขา สัตว์ป่า พระจันทร์ และผู้อุปถัมภ์สตรีมีครรภ์",
        symbols: "คันศรและลูกธนูสีเงิน, กวางตัวเมีย, ดวงจันทร์เสี้ยว",
        temples: "วิหารอาร์เทมิสแห่งเอเฟซัส (Artemision of Ephesus) 1 ใน 7 สิ่งมหัศจรรย์ของโลกยุคโบราณ",
        story: "อาร์เทมิสทรงถือพรหมจรรย์และใช้ชีวิตส่วนใหญ่อยู่ในป่าร่วมกับเหล่านางไม้ ทรงเชี่ยวชาญการยิงธนูและอารักขาสัตว์ป่าอย่างสูง ในทางประวัติศาสตร์ วัฒนธรรมกรีกสร้างเทพีองค์นี้เพื่อแสดงถึงความเคารพเกรงใจในพลังอันดิบเถื่อนของป่าธรรมชาติและการปกปักษ์ช่วงหัวเลี้ยวหัวต่อของวัยสาวจนถึงการเป็นมารดา"
    },
    ares: {
        titleTh: "เทพแอรีส (Ares)",
        titleEn: "GOD OF BRUTAL WARFARE",
        role: "เทพเจ้าแห่งสงคราม ความดุเดือดป่าเถื่อน และความกล้าหาญทางกำลังกาย",
        symbols: "หอกยาว, โล่ทหาร, เกราะศึก, สุนัขสงคราม, นกแร้ง",
        temples: "เทวาลัยแอรีสในนครรัฐเอเธนส์ และชาวสปาร์ตาบูชาพระองค์ก่อนออกศึกสงคราม",
        story: "แอรีสเป็นโอรสของซุสกับเฮรา เป็นตัวแทนของสงครามด้านมืดที่มีแต่ความนองเลือด ป่าเถื่อน และการทำลายล้างที่ควบคุมไม่ได้ ต่างจากอะธีนาที่ใช้สมองและจริยธรรม นครรัฐกรีกส่วนใหญ่จึงมองแอรีสด้วยความยำเกรงปนหวาดระแวง แต่สำหรับสปาร์ตานั้นบูชาแอรีสในฐานะความแข็งแกร่งของนักรบที่จะไม่ยอมพ่ายแพ้ในศึก"
    },
    aphrodite: {
        titleTh: "เทพีอโฟรไดท์ (Aphrodite)",
        titleEn: "GODDESS OF LOVE & BEAUTY",
        role: "เทพีแห่งความรัก ความเสน่หา ความงาม และความอุดมสมบูรณ์",
        symbols: "กระจกเงาทองคำ, นกพิราบขาว, เปลือกหอยแมลงภู่, ดอกกุหลาบ",
        temples: "วิหารอโฟรไดท์ที่ตั้งตระหง่านอยู่บนยอดเขานครรัฐคอร์นท์ (Acrocorinth)",
        story: "อโฟรไดท์กำเนิดจากฟองคลื่นแห่งท้องทะเลหลังจากโครนอสตัดอวัยวะสืบพันธุ์ของยูเรนัสตกน้ำ ความงามอันเป็นเลิศของพระนางครอบงำทั้งทวยเทพและมนุษย์ เป็นผู้ที่จุดชนวนความขัดแย้งอัญมณีสีทองกับเทพีเฮราและอะธีนา นำไปสู่การตัดสินของปารีสและการอุบัติขึ้นของสงครามเมืองทรอยอันยาวนาน 10 ปี"
    },
    hades: {
        titleTh: "เทพเฮดีส (Hades)",
        titleEn: "LORD OF THE UNDERWORLD",
        role: "ผู้ปกครองยมโลก แดนคนตาย และความมั่งคั่งจากใต้พื้นพิภพ",
        symbols: "สุนัขสามหัวเซอร์เบอรัส (Cerberus), หมวกล่องหน, คทาสองง่าม, ผลทับทิม",
        temples: "เทวสถานเนโครแมนเทียน (Necromanteion) ณ แม่น้ำอะเครอน (แคว้นเอพิรุส)",
        story: "เฮดีสเป็นโอรสคนโตของโครนอส มีหน้าที่ดูแลแดนคนตายใต้พิภพหลังความตาย พระองค์ค่อนข้างรักความสันโดษและไม่ชอบยุ่งเกี่ยวกับสวรรค์โอลิมปัส สะท้อนถึงทัศนคติของชาวกรีกที่มีต่อความตาย ว่าความตายเป็นสิ่งเที่ยงธรรมที่ไม่หลีกเลี่ยงได้ และยมโลกเป็นสถานที่กักเก็บวิญญาณ ไม่ใช่เตาเผาลงทัณฑ์แบบนรกยุคหลัง"
    }
};

function openGodModal(godId) {
    const data = godDetails[godId];
    if (!data) return;

    // Fill content
    document.getElementById('modal-god-title-th').textContent = data.titleTh;
    document.getElementById('modal-god-title-en').textContent = data.titleEn;
    document.getElementById('modal-god-role').textContent = data.role;
    document.getElementById('modal-god-symbols').textContent = data.symbols;
    document.getElementById('modal-god-temples').textContent = data.temples;
    document.getElementById('modal-god-story').textContent = data.story;

    // Assign dynamic icon avatar
    const avatars = { zeus: "⚡", poseidon: "🔱", athena: "🦉", apollo: "☀️", artemis: "🏹", ares: "🛡️", aphrodite: "🌹", hades: "💀" };
    document.getElementById('modal-god-icon').textContent = avatars[godId] || "◈";

    // Set colors of background modal sidebar
    const colors = {
        zeus: "linear-gradient(135deg, #2A3E5C, #061229)",
        poseidon: "linear-gradient(135deg, #1D4ED8, #061229)",
        athena: "linear-gradient(135deg, #C5A059, #061229)",
        apollo: "linear-gradient(135deg, #F59E0B, #061229)",
        artemis: "linear-gradient(135deg, #10B981, #061229)",
        ares: "linear-gradient(135deg, #DC2626, #061229)",
        aphrodite: "linear-gradient(135deg, #EC4899, #061229)",
        hades: "linear-gradient(135deg, #4B5563, #061229)"
    };
    document.getElementById('modal-sidebar-theme').style.background = colors[godId] || "#061229";

    // Show modal
    document.getElementById('god-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Lock background scroll
}

// Modal Close triggers
document.getElementById('modal-close-btn').addEventListener('click', closeGodModal);
document.getElementById('god-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('god-modal')) {
        closeGodModal();
    }
});

function closeGodModal() {
    document.getElementById('god-modal').classList.add('hidden');
    document.body.style.overflow = 'auto'; // Unlock scroll
}


// --- 5. VIRTUAL AGORA PHILOSOPHER CHATBOT ---
let currentPhilosopher = 'socrates';

const philosopherProfiles = {
    socrates: {
        name: "โซเครติส (Socrates)",
        avatar: "S",
        status: "พร้อมตั้งคำถามเค้นหาความจริง",
        initMessage: "ยินดีต้อนรับคนแปลกหน้าเอ๋ย... ชีวิตที่ไม่ได้ผ่านการตรวจสอบนั้น ไม่คุ้มค่าที่จะอยู่ เจ้ามีสิ่งใดในใจที่อยากให้เรามาร่วมกันตั้งคำถามเค้นหาความจริงหรือไม่?",
        suggested: ["ความสุขที่แท้จริงคืออะไร?", "ความยุติธรรมคืออะไร?", "ประชาธิปไตยแบบเอเธนส์ดียังไง?"]
    },
    plato: {
        name: "เพลโต (Plato)",
        avatar: "P",
        status: "กำลังวิเคราะห์สังคมอุดมรัฐ",
        initMessage: "สวัสดีสหายผู้ไฝ่เรียนรู้... ทุกสิ่งในโลกวัตถุนี้เป็นเพียงเงาที่ฉายจากแบบ (Forms) อันสมบูรณ์แบบบนสวรรค์ เจ้าประสงค์จะคุยเรื่อง 'อุดมรัฐ' หรือ 'สัจธรรมเบื้องหลังวัตถุ' เล่า?",
        suggested: ["โลกแห่งแบบคืออะไร?", "ผู้ปกครองรัฐในอุดมคติควรเป็นใคร?", "ทำไมระบอบประชาธิปไตยอาจมีช่องโหว่?"]
    },
    aristotle: {
        name: "อริสโตเติล (Aristotle)",
        avatar: "A",
        status: "พร้อมจำแนกตรรกะและวิทยาศาสตร์",
        initMessage: "ยินดีต้อนรับนักค้นคว้าผู้มีสติปัญญา... ความรู้สูงสุดเกิดขึ้นได้จากการจดบันทึก สังเกตธรรมชาติอย่างเป็นระบบ และวิเคราะห์ตามตรรกศาสตร์ เจ้ามีคำถามเชิงประจักษ์ใดอยากพิจารณาร่วมกันหรือไหม?",
        suggested: ["ความดีคืออะไร?", "ทำไมต้องเดินสายกลาง?", "มนุษย์ต่างจากสัตว์ชนิดอื่นอย่างไร?"]
    }
};

function selectPhilosopher(philoKey) {
    currentPhilosopher = philoKey;

    // Toggle active class on option elements
    document.querySelectorAll('.philo-option').forEach(opt => {
        if (opt.getAttribute('data-philo') === philoKey) {
            opt.classList.add('active');
        } else {
            opt.classList.remove('active');
        }
    });

    // Update Chat UI details
    const profile = philosopherProfiles[philoKey];
    document.getElementById('active-philo-name').textContent = profile.name;
    document.getElementById('active-philo-avatar').textContent = profile.avatar;
    document.getElementById('active-philo-avatar').style.background = 
        philoKey === 'socrates' ? 'linear-gradient(135deg, #D4AF37, #AA7C11)' :
        philoKey === 'plato' ? 'linear-gradient(135deg, #1D4ED8, #001F54)' :
        'linear-gradient(135deg, #10B981, #064E3B)';

    // Reset Chat message block and put welcome message
    clearChat();
}

function clearChat() {
    const chatContainer = document.getElementById('chat-messages-container');
    const profile = philosopherProfiles[currentPhilosopher];

    chatContainer.innerHTML = `
        <div class="message system">
            <p>คุณก้าวเข้าสู่ "อะโกรา" (ลานกลางเมือง) และพบกับ ${profile.name} กำลังล้อมวงคุยปรัชญา เขายินดีที่จะตอบประเด็นปัญหากับคุณ</p>
        </div>
        <div class="message philosopher">
            <p class="sender-name">${profile.name.split(' ')[0]}</p>
            <div class="bubble">
                ${profile.initMessage}
            </div>
        </div>
    `;

    // Load suggested questions chips
    const chipsContainer = document.getElementById('suggested-chips-container');
    chipsContainer.innerHTML = '';
    profile.suggested.forEach(q => {
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.textContent = q;
        btn.onclick = () => askPresetQuestion(q);
        chipsContainer.appendChild(btn);
    });
}

function initChatBot() {
    selectPhilosopher('socrates');
}

function askPresetQuestion(questionText) {
    document.getElementById('chat-user-input').value = questionText;
    document.getElementById('chat-input-form').dispatchEvent(new Event('submit'));
}

function handleChatSubmit(event) {
    event.preventDefault();
    const inputElement = document.getElementById('chat-user-input');
    const userText = inputElement.value.trim();
    if (!userText) return;

    // Append User Message to box
    appendMessage('user', 'คุณ', userText);
    inputElement.value = '';

    // Generate response with typewriter effect
    setTimeout(() => {
        const responseText = getPhilosopherResponse(currentPhilosopher, userText);
        appendMessage('philosopher', philosopherProfiles[currentPhilosopher].name.split(' ')[0], responseText);
    }, 600);
}

function appendMessage(senderType, senderName, text) {
    const chatContainer = document.getElementById('chat-messages-container');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${senderType}`;
    
    msgDiv.innerHTML = `
        <p class="sender-name">${senderName}</p>
        <div class="bubble">${text}</div>
    `;
    
    chatContainer.appendChild(msgDiv);
    
    // Auto Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// SMART KEYWORD RULE-BASED RESPONSE MATRIX FOR DIALOGUE SIMULATION
function getPhilosopherResponse(philosopher, query) {
    const q = query.toLowerCase();

    // 1. Socrates Response logic (Socratic dialogue style)
    if (philosopher === 'socrates') {
        if (q.includes('ความสุข')) {
            return "เจ้ากะเกณฑ์ว่าความสุขเกิดจากการหาความสนุกสนานและลาภยศงั้นรึ? สำหรับเรา ความสุขที่แท้จริงเกิดจากการดูแลและพัฒนาวิญญาณให้มีคุณธรรม (Virtue) เจ้าคิดว่าคนที่มีเงินทองเต็มคลังแต่ทำชั่วจะมีจิตใจที่สงบและเป็นสุขได้หรือ?";
        }
        if (q.includes('ความยุติธรรม')) {
            return "คำว่า 'ความยุติธรรม' ช่างยิ่งใหญ่นัก สหายเอ๋ย... เจ้าคิดว่าการส่งคืนทรัพย์สินให้แก่คนบ้าที่เป็นเจ้าของเดิมนั้นเรียกว่าความยุติธรรมหรือไม่? หรือความยุติธรรมคือการให้สิ่งที่เหมาะสมแก่คนแต่ละคนตามควร? เจ้าลองตอบข้ามาดูสิ";
        }
        if (q.includes('ประชาธิปไตย')) {
            return "การที่ทุกคนโหวตอย่างเท่าเทียมกันนั้นดูยุติธรรมดี... แต่ถ้าเจ้าออกเรือไปเผชิญพายุกลางทะเล เจ้าจะเลือกคนเรือทั้งหมดโหวตนำทาง หรือเจ้าจะยอมมอบอำนาจให้กะลาสีที่มีความรู้ชำนาญการเดินเรือตัดสินใจล่ะ? ความเห็นของเสียงส่วนใหญ่ไม่ได้หมายถึงความถูกต้องเสมอไปหากขาดสติปัญญา";
        }
        if (q.includes('ความตาย') || q.includes('กลัวตาย')) {
            return "ความตายอาจไม่ใช่สิ่งชั่วร้าย... เพราะไม่มีผู้ใดรู้เลยว่าหลังความตายเป็นเช่นไร มันอาจเป็นแค่การนอนหลับชั่วนิรันดร์ หรือเป็นสถานที่ที่เราจะได้พบปัญญาชนคนอื่น สิ่งเดียวที่น่ากลัวกว่าความตายคือการมีชีวิตอยู่โดยประพฤติชั่ว";
        }
        if (q.includes('พระเจ้า') || q.includes('เทพเจ้า')) {
            return "ทวยเทพแห่งโอลิมปัสมีจริงหรือไม่? หรือเป็นเพียงการสะท้อนความกลัวของมนุษย์? ข้าเชื่อว่าเบื้องหลังจักรวาลมีสิ่งดีงามสูงสุดที่เรียกว่า 'ไดมอน' (Daimon) จิตสำนึกแห่งความดีคอยชี้นำพวกเรา เจ้าล่ะเคยเงี่ยหูฟังเสียงข้างในตัวเองบ้างไหม?";
        }
        // Fallback
        return `คำถามของเจ้าเรื่อง "${query}" ช่างน่าคิด... แต่ก่อนที่เราจะหาข้อสรุป เจ้าต้องนิยามให้ข้าฟังสอนสิว่า รากฐานหรือความหมายของคำคำนั้นในทัศนะของเจ้าคืออะไรกันแน่? เพื่อเราจะได้เริ่มต้นตรวจสอบความจริงร่วมกันได้`;
    }

    // 2. Plato Response logic (Forms and ideal Republic)
    if (philosopher === 'plato') {
        if (q.includes('โลกแห่งแบบ') || q.includes('แบบคืออะไร') || q.includes('forms')) {
            return "แบบ (Forms/Ideas) คือความจริงสากลที่แท้จริงและเป็นนิรันดร์ ยกตัวอย่างเช่น วงกลมที่เราวาดบนดินทรายมันไม่มีวันกลมอย่างสมบูรณ์แบบ แต่มันเป็นเพียงเงาจำลองของ 'แบบวงกลม' ที่สมบูรณ์แบบในโลกแห่งคติธรรม จิตวิญญาณของเราคุ้นเคยกับโลกแห่งแบบนี้มาก่อนที่จะมาจุติในร่าง";
        }
        if (q.includes('ผู้ปกครอง') || q.includes('ราชา') || q.includes('ปกครองรัฐ')) {
            return "รัฐที่ดีจะอุบัติขึ้นได้ต่อเมื่อ 'ราชาหันมาศึกษาปรัชญา หรือนักปราชญ์ได้รับมอบหมายให้ปกครองรัฐ' (Philosopher King) เพราะผู้ที่รักความรู้ย่อมไม่เห็นแก่อำนาจและเงินทอง และมองเห็นสัจธรรมแห่งความยุติธรรมอันแท้จริงมาใช้นำทางสังคม";
        }
        if (q.includes('ประชาธิปไตย')) {
            return "ประชาธิปไตยคือระเบียบสังคมที่เอื้อต่อเสรีภาพอย่างไร้ขีดจำกัด พลเมืองทำตามความต้องการของอารมณ์โดยปราศจากระเบียบวินัย เอเธนส์เคยประหารโซเครติสอาจารย์ของข้าด้วยการโหวตจากเสียงข้างมากที่ไร้ความรู้ ประชาธิปไตยที่เสื่อมทรามมักลื่นไถลไปสู่ระบอบทรราชย์ในที่สุด";
        }
        if (q.includes('ถ้ำ') || q.includes('อุปมา')) {
            return "อุปมานิทัศน์เรื่องถ้ำ (Allegory of the Cave) แสดงถึงมนุษย์เราที่ถูกมัดโซ่ไว้ในถ้ำมืด มองเห็นเพียงเงาของหุ่นกระบอกฉายบนกำแพงแล้วทึกทักเอาว่าเงานั้นคือโลกจริง จนกระทั่งมีคนหนึ่งพังโซ่หนีออกไปเจอแสงอาทิตย์ข้างนอกถ้ำ นั่นคือนักปราชญ์ที่พบสัจธรรมและมีหน้าที่ต้องกลับไปช่วยดึงผู้อื่นในถ้ำให้ออกมาเรียนรู้";
        }
        // Fallback
        return `ประเด็นเกี่ยวกับ "${query}" นี้ หากมองในโลกแห่งวัตถุที่มีการผุพังคงมิอาจพบสาระแท้จริง ข้าขอเสนอให้เราพิจารณาสิ่งนี้ผ่านเลนส์ของเหตุผลทางสติปัญญา เพื่อขุดค้นลึกเข้าไปถึง 'แบบในอุดมคติ' ของสิ่งนั้นสิว่าควรเป็นเช่นไร`;
    }

    // 3. Aristotle Response logic (Logic, observation and golden mean)
    if (philosopher === 'aristotle') {
        if (q.includes('ความสุข') || q.includes('eudaimonia')) {
            return "ความสุขที่แท้คือ 'ยูไดโมเนีย' (Eudaimonia) หรือการเจริญงอกงามทางปัญญา มันไม่ใช่ความสุขชั่วครู่จากการเสพสุข แต่คือการดำเนินชีวิตที่ฝึกใช้ปัญญาและประพฤติตนอย่างถูกต้องตลอดชีวิตอย่างมีเป้าหมายสูงสุด (Telos)";
        }
        if (q.includes('สายกลาง') || q.includes('ทางสายกลาง') || q.includes('golden mean')) {
            return "คุณธรรมทุกอย่างอยู่ตรงกลางระหว่างความสุดโต่งสองข้างเสมอ ตัวอย่างเช่น ความกล้าหาญ (Courage) อยู่ตรงกลางระหว่างความขลาดกลัว (Cowardice) และความบ้าบิ่นไร้สติ (Rashness) จงฝึกตนให้พบจุดสมดุลเพื่อสร้างชีวิตที่ดีงาม";
        }
        if (q.includes('ตรรกศาสตร์') || q.includes('ตรรกะ')) {
            return "ข้าได้คิดค้นการให้เหตุผลแบบนิรนัย (Syllogism) เช่น: 'มนุษย์ทุกคนต้องตาย, โซเครติสเป็นมนุษย์, ดังนั้น โซเครติสต้องตาย' การคิดวิเคราะห์ต้องตั้งอยู่บนสมมติฐานและหลักฐานเชิงประจักษ์เพื่อพิสูจน์ข้อสรุป";
        }
        if (q.includes('ประชาธิปไตย') || q.includes('การปกครอง')) {
            return "ข้าได้รวบรวมศึกษาธรรมนูญนครรัฐกว่า 158 แห่ง ระบอบการปกครองที่ดีต้องคำนึงถึงประโยชน์สุขพลเมืองส่วนใหญ่ ไม่ใช่เพื่อตนเอง รัฐที่พึ่งพากลุ่มชนชั้นกลาง (Politeia) มักมั่นคงและเสถียรที่สุด เพราะทางสายกลางหลีกเลี่ยงความขัดแย้งของคนรวยและคนจนสุดโต่งได้";
        }
        // Fallback
        return `ในการศึกษาเรื่อง "${query}" ทางสายวิชาการคือเราต้องเริ่มต้นจำแนกองค์ประกอบออกเป็นประเภท วิเคราะห์สาเหตุทั้งสี่ประการ (Four Causes) และสังเกตข้อเท็จจริงตามธรรมชาติเพื่อประมวลผลตามตรรกะที่เป็นระบบ`;
    }
}


// --- 6. GREEK COLUMN BUILDER INTERACTIVE LOGIC ---
let marbleTheme = 'white';

const columnFacts = {
    doric: {
        title: "เสาแบบดอริก (Doric Order)",
        desc: "หัวเสาไม่มีลวดลายตกแต่ง เป็นเพียงแผ่นหินกลมรองรับแผ่นสี่เหลี่ยม ดูเรียบง่าย บึกบึนและทรงพลัง ดั่งโครงสร้างร่างกายของบุรุษเพศ ตัวเสาตั้งตรงลงบนพื้นวิหาร (Stylobate) โดยตรงไม่มีฐานรองรับ มีร่องแกนเว้าตื้นตลอดแนว นิยมใช้ในกรีกแผ่นดินใหญ่ เช่น วิหารพาร์เธนอน (Parthenon)"
    },
    ionic: {
        title: "เสาแบบไอโอนิก (Ionic Order)",
        desc: "หัวเสาม้วนย้อยลงมาคล้ายก้นหอยสองข้าง ดูอ่อนช้อย งดงามดั่งสรีระสตรีเพศ ลำเสาเรียวกว่าดอริก มีฐานวงกลมซ้อนลดหลั่นรองรับปลายเสา นิยมใช้ตามหมู่เกาะฝั่งทะเลอีเจียนและเอเชียไมเนอร์ มรดกโด่งดังคือวิหารเอเร็กเทียมที่มีรูปสลักสาวพรหมจารี (Caryatids) ค้ำเสา"
    },
    corinthian: {
        title: "เสาแบบคอรินท์ (Corinthian Order)",
        desc: "หัวเสามีการสลักตกแต่งอย่างประณีตวิจิตรพิสดาร เลียนแบบใบไม้ฝรั่ง (Acanthus Leaves) ซ้อนชั้นสะท้อนความหรูหรา โอ่อ่า ฟุ่มเฟือย มีฐานรองรับด้านล่าง เสาแบบนี้มีน้ำหนักเบาแต่วิจิตรตระการตามาก นิยมพัฒนาสูงสุดในกรีกยุคหลังและถูกส่งต่อให้จักรวรรดิโรมันใช้อย่างแพร่หลาย"
    }
};

function updateTemplePreview() {
    const selectedStyle = document.querySelector('input[name="column-style"]:checked').value;
    const capitalG = document.getElementById('svg-capital');
    const baseG = document.getElementById('svg-base');
    const shaftPath = document.getElementById('svg-shaft').querySelector('path:last-child');

    // 1. Update Marble Color Theme Gradients
    const gradientUrl = `url(#column-gradient-${marbleTheme})`;
    shaftPath.setAttribute('fill', gradientUrl);
    document.getElementById('svg-entablature').setAttribute('fill', marbleTheme === 'white' ? '#E2E8F0' : marbleTheme === 'cream' ? '#DCD4C4' : '#E5C158');
    document.getElementById('svg-pediment').setAttribute('fill', marbleTheme === 'white' ? '#E2E8F0' : marbleTheme === 'cream' ? '#DCD4C4' : '#E5C158');

    // 2. Update Capital Head & Base Design SVGs
    if (selectedStyle === 'doric') {
        // Doric: Simple geometric trapezoid
        capitalG.innerHTML = `
            <path d="M 90,90 L 210,90 L 230,65 L 70,65 Z" fill="${getMarbleColor()}" stroke="#94A3B8" stroke-width="2"/>
            <rect x="95" y="90" width="110" height="15" fill="${getMarbleDarkColor()}" stroke="#94A3B8" stroke-width="1.5" rx="1"/>
        `;
        // Doric has no base
        baseG.innerHTML = '';
        
        // Update Details Box
        document.getElementById('column-info-title').textContent = columnFacts.doric.title;
        document.getElementById('column-info-desc').textContent = columnFacts.doric.desc;
    } 
    else if (selectedStyle === 'ionic') {
        // Ionic: Scrolls (volutes)
        capitalG.innerHTML = `
            <!-- Scroll Volutes Left -->
            <path d="M 90,75 C 60,75 60,95 75,95 C 90,95 90,85 80,85 C 75,85 75,90 78,90" fill="none" stroke="#94A3B8" stroke-width="2.5"/>
            <!-- Scroll Volutes Right -->
            <path d="M 210,75 C 240,75 240,95 225,95 C 210,95 210,85 220,85 C 225,85 225,90 222,90" fill="none" stroke="#94A3B8" stroke-width="2.5"/>
            <!-- Center cushion -->
            <rect x="85" y="70" width="130" height="15" fill="${getMarbleColor()}" stroke="#94A3B8" stroke-width="2" rx="4"/>
            <path d="M 90,85 L 210,85 C 200,90 100,90 90,85 Z" fill="${getMarbleDarkColor()}" stroke="#94A3B8" stroke-width="1.5"/>
        `;
        // Ionic base
        baseG.innerHTML = `
            <ellipse cx="150" cy="380" rx="55" ry="8" fill="${getMarbleColor()}" stroke="#94A3B8" stroke-width="1.5"/>
            <ellipse cx="150" cy="383" rx="58" ry="8" fill="${getMarbleDarkColor()}" stroke="#94A3B8" stroke-width="1.5"/>
        `;

        // Update Details Box
        document.getElementById('column-info-title').textContent = columnFacts.ionic.title;
        document.getElementById('column-info-desc').textContent = columnFacts.ionic.desc;
    } 
    else if (selectedStyle === 'corinthian') {
        // Corinthian: Fancy acanthus leaves
        capitalG.innerHTML = `
            <!-- Leaf silhouette trapezoid background -->
            <path d="M 95,90 L 205,90 L 225,65 L 75,65 Z" fill="${getMarbleColor()}" stroke="#94A3B8" stroke-width="1.5"/>
            <!-- Ornate carvings details (leaf paths) -->
            <path d="M 85,90 C 85,75 95,70 100,75 C 105,70 115,75 115,90" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
            <path d="M 185,90 C 185,75 195,70 200,75 C 205,70 215,75 215,90" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
            <path d="M 120,90 C 120,70 135,65 150,72 C 165,65 180,70 180,90" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
            <path d="M 130,90 C 130,78 140,75 150,80 C 160,75 170,78 170,90" fill="none" stroke="#94A3B8" stroke-width="1.5"/>
            <!-- Top abacus platter -->
            <path d="M 70,65 L 230,65 C 220,60 180,58 150,58 C 120,58 80,60 70,65 Z" fill="${getMarbleDarkColor()}" stroke="#94A3B8" stroke-width="2"/>
        `;
        // Corinthian base
        baseG.innerHTML = `
            <ellipse cx="150" cy="380" rx="55" ry="8" fill="${getMarbleColor()}" stroke="#94A3B8" stroke-width="1.5"/>
            <ellipse cx="150" cy="383" rx="58" ry="8" fill="${getMarbleDarkColor()}" stroke="#94A3B8" stroke-width="1.5"/>
        `;

        // Update Details Box
        document.getElementById('column-info-title').textContent = columnFacts.corinthian.title;
        document.getElementById('column-info-desc').textContent = columnFacts.corinthian.desc;
    }
}

function setMarbleType(type, btnElement) {
    marbleTheme = type;

    // Manage active state of buttons
    document.querySelectorAll('.marble-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    btnElement.classList.add('active');

    // Update label text
    const label = document.getElementById('marble-name-label');
    if (type === 'white') label.textContent = "หินอ่อนเพนเทลิกสีขาวสะอาด (Pentelic Marble)";
    else if (type === 'cream') label.textContent = "หินอ่อนสีครีมโบราณ (Parian Marble)";
    else if (type === 'gold') label.textContent = "หินอ่อนขลิบประดับทองคำ (Chrysotile Temple Trim)";

    updateTemplePreview();
}

// Helper colors for drawing headers and bases matching the marble selection
function getMarbleColor() {
    if (marbleTheme === 'white') return '#E2E8F0';
    if (marbleTheme === 'cream') return '#DCD4C4';
    return '#E5C158'; // gold
}

function getMarbleDarkColor() {
    if (marbleTheme === 'white') return '#CBD5E1';
    if (marbleTheme === 'cream') return '#B2A997';
    return '#B39343'; // dark gold
}


// --- 7. QUIZ SYSTEM INTERACTIVE GAME ---
const quizQuestions = [
    {
        question: "1. ลักษณะภูมิประเทศข้อใดที่ส่งผลให้ชาวกรีกโบราณไม่สามารถรวมเป็นจักรวรรดิขนาดใหญ่ แต่แยกเป็น 'นครรัฐอิสระ' (Polis) กระจัดกระจายได้?",
        options: [
            "ก. แผ่นดินมีพายุทะเลทรายและแม่น้ำขนาดใหญ่พาดผ่านหลายสาย",
            "ข. ภูเขาสูงกั้นสลับพื้นที่ราบแคบ และฝั่งทะเลมีอ่าวเว้าแหว่งจำนวนมาก",
            "ค. ที่ราบสูงทุ่งหญ้ากว้างใหญ่ไพศาลเอื้อต่อการทำฟาร์มปศุสัตว์เลี้ยงสัตว์",
            "ง. ดินแดนเป็นหนองน้ำขนาดใหญ่ทำให้นครรัฐตัดขาดเพราะน้ำท่วมสูงทุกปี"
        ],
        correct: 1, // index of option B
        explanation: "คำอธิบาย: สภาพภูมิศาสตร์ของกรีซเต็มไปด้วยทิวเขาสูงสลับซับซ้อน แบ่งแยกพื้นที่ราบชายฝั่งแคบๆ ออกจากกัน เป็นอุปสรรคต่อการตั้งรัฐบาลกลางรวมศูนย์ แต่อำนวยให้แต่ละเมืองมีอิสรภาพปกครองตนเอง เกิดเป็นนครรัฐย่อยๆ"
    },
    {
        question: "2. อารยธรรมกรีกยุคแรกสุดที่เจริญรุ่งเรืองบน 'เกาะครีต' มีพระราชวังคนอสซัส มีจิตรกรรมประณีต และค่อนข้างรักสงบคืออารยธรรมใด?",
        options: [
            "ก. อารยธรรมไมซีนี (Mycenaean)",
            "ข. อารยธรรมดอเรียน (Dorians)",
            "ค. อารยธรรมไมนวน (Minoan)",
            "ง. อารยธรรมเฮลเลนิสติก (Hellenistic)"
        ],
        correct: 2, // index C
        explanation: "คำอธิบาย: อารยธรรมไมนวน (Minoan Civilization) รุ่งเรืองราว 3000-1450 ปีก่อน ค.ศ. บนเกาะครีต มีวิถีชีวิตเชื่อมโยงกับทะเล ค้าขายเจริญมั่งคั่งและเสื่อมลงเนื่องจากภูเขาไฟระเบิดและคลื่นสึนามิพัดทำลาย"
    },
    {
        question: "3. ระบบการศึกษาฝึกฝนพลเมืองที่เด็กชายจะถูกส่งเข้าค่ายทหารตั้งแต่อายุ 7 ปีเพื่อฝึกความโหดร้าย อดทน และพร้อมออกศึก เป็นวิถีชีวิตของนครรัฐใด?",
        options: [
            "ก. นครรัฐเอเธนส์",
            "ข. นครรัฐสปาร์ตา",
            "ค. นครรัฐคอร์นท์",
            "ง. นครรัฐธีบส์"
        ],
        correct: 1, // index B
        explanation: "คำอธิบาย: นครรัฐสปาร์ตามีระบบการศึกษาและค่ายทหารอย่างเป็นรูปธรรมที่เรียกว่า 'Agoge' เพื่อหล่อหลอมเด็กชายทุกคนให้กลายเป็นทหารฟาแลงซ์ที่ไม่มีวันทิ้งขบวนและสู้จนตัวตาย"
    },
    {
        question: "4. การที่พลเมืองชายทุกคนของเอเธนส์ สามารถลงคะแนนเสียงโหวตผ่าน 'สภาราษฎร' (Ecclesia) โดยตรงได้สะท้อนถึงสิ่งใด?",
        options: [
            "ก. ระบอบประชาธิปไตยทางตรง (Direct Democracy)",
            "ข. ระบอบคณาธิปไตยทหารค้ำจุนราชบัลลังก์",
            "ค. ระบอบราชาธิปไตยแบบสมบูรณาญาสิทธิราชย์",
            "ง. ระบอบเผด็จการทหารโดยกัปตันเรือใหญ่"
        ],
        correct: 0, // index A
        explanation: "คำอธิบาย: เอเธนส์ยุคคลาสสิกใช้ระบอบประชาธิปไตยทางตรง (Direct Democracy) พลเมืองชายที่เป็นอิสระทุกคน (ไม่รวมสตรีและทาส) ได้สิทธิ์เสนอความเห็นและยกมือโหวตตัดสินนโยบายรัฐโดยไม่ต้องผ่านผู้แทนราษฎร"
    },
    {
        question: "5. คำทำนายผ่านร่างทรงพระเจ้า 'โอราเคิลแห่งเดลฟี' (Oracle of Delphi) ที่สามารถชี้ชะตานครรัฐก่อนทำสงคราม เป็นการขอทำนายถวายแด่องค์เทพเจ้าองค์ใด?",
        options: [
            "ก. เทพโพไซดอน",
            "ข. เทพแอรีส",
            "ค. มหาเทพซุส",
            "ง. เทพอพอลโล"
        ],
        correct: 3, // index D
        explanation: "คำอธิบาย: วิหารเดลฟี (Delphi) ประดิษฐานขึ้นเพื่อเป็นเทวสถานศักดิ์สิทธิ์แด่เทพอพอลโล (Apollo) เทพแห่งแสงสว่างและการทำนายคำพยากรณ์ผ่านร่างทรง 'ไพเธีย' ถือเป็นคำแนะนำสูงสุดของสังคมกรีกโบราณ"
    },
    {
        question: "6. สงครามใดที่เป็นเหตุให้พันธมิตรนครรัฐกรีก รวมน้ำหนึ่งใจเดียวกันเพื่อร่วมรบจนขัดขวางการบุกรุกของจักรวรรดิยักษ์จากเอเชียตะวันออกกลางสำเร็จ?",
        options: [
            "ก. สงครามเพโลพอนนีเซียน",
            "ข. สงครามเปอร์เซีย",
            "ค. สงครามพิชิตตะวันออกของมาซิโดเนีย",
            "ง. สงครามพิวนิก"
        ],
        correct: 1, // index B
        explanation: "คำอธิบาย: สงครามเปอร์เซีย (Persian Wars) เกิดขึ้นเมื่อจักรวรรดิเปอร์เซียกรีฑาทัพบุกยึดกรีซ ส่งผลให้เอเธนส์และสปาร์ตาที่เคยปีนเกลียวกันต้องร่วมรบเคียงบ่าเคียงไหล่ เช่น ยุทธการเทอร์มอพิลี (300 นายสปาร์ตา) และชนะเด็ดขาดในศึกซาลามิส"
    },
    {
        question: "7. นักปราชญ์เอเธนส์ท่านใดที่ปฏิเสธการจดตำรา แต่เน้นการเดินถามคำถามคนในนครเพื่อสลัดความงมงายและพิสูจน์ความรู้ จนถูกตัดสินประหารชีวิตให้ดื่มยาพิษเฮมล็อก?",
        options: [
            "ก. เพลโต",
            "ข. อริสโตเติล",
            "ค. โซเครติส",
            "ง. พิธากอรัส"
        ],
        correct: 2, // index C
        explanation: "คำอธิบาย: โซเครติส (Socrates) เน้นสั่งสอนวิเคราะห์ด้วยวิธีการซักถามตั้งคำถามไล่เลียงความจริงไปเรื่อยๆ (Socratic Method) เขาถูกกล่าวหาว่าบ่อนทำลายศาสนาและชักจูงเยาวชนให้ออกนอกลู่นอกทาง ท้ายสุดถูกโหวตตัดสินประหารชีวิต"
    },
    {
        question: "8. 'อุปมานิทัศน์เรื่องถ้ำ' (Allegory of the Cave) ที่ชี้ว่าสิ่งที่มนุษย์เห็นเป็นเพียงภาพลวงตาและต้องสติปัญญาค้นหาสัจธรรมเบื้องหลัง เป็นแนวคิดที่โด่งดังของใคร?",
        options: [
            "ก. โซเครติส",
            "ข. เพลโต",
            "ค. อริสโตเติล",
            "ง. เฮโรโดตุส"
        ],
        correct: 1, // index B
        explanation: "คำอธิบาย: เพลโต (Plato) เขียนหนังสือ 'อุดมรัฐ' (The Republic) ซึ่งระบุอุปมานิทัศน์เรื่องถ้ำนี้ เพื่อชี้ให้เห็นถึงความสำคัญของ 'โลกแห่งแบบ' (Forms) ว่าโลกที่สัมผัสได้ด้วยตาเป็นเพียงเงาลวงตาในถ้ำ ส่วนสัจธรรมแท้จริงต้องขบคิดด้วยปัญญาญาณ"
    },
    {
        question: "9. เสากรีกที่มีลักษณะเด่นคือ 'หัวเสาม้วนย้อยเป็นรูปก้นหอยสองข้าง' มีความอ่อนช้อย งามสง่าเปรียบดั่งความนุ่มนวลของอิสตรีคือเสาแบบใด?",
        options: [
            "ก. เสาแบบดอริก",
            "ข. เสาแบบคอรินท์",
            "ค. เสาแบบไอโอนิก",
            "ง. เสาแบบทัสกัน"
        ],
        correct: 2, // index C
        explanation: "คำอธิบาย: เสาแบบไอโอนิก (Ionic Order) มีหัวเสาแกะสลักโค้งมนก้นหอยสองฝั่ง ตัวเสาดูบางเบาและมักมีฐานทรงกลมรองรับ ซึ่งต่างจากเสาดอริกที่เรียบตรงไม่มีฐานและเสาคอรินท์ที่ประดับลายใบไม้อย่างอู้ฟู่"
    },
    {
        question: "10. เหตุการณ์ใดที่ถือเป็นจุดสิ้นสุดยุคอิสระและยุคทองของนครรัฐกรีก โดยกรีกและพันธมิตรตกอยู่ภายใต้การรวบรวมของราชอาณาจักรมาซิโดเนีย?",
        options: [
            "ก. ชัยชนะของสปาร์ตาในสงครามเพโลพอนนีเซียน",
            "ข. การก้าวขึ้นสู่อำนาจของพระเจ้าฟิลิปที่ 2 และการพิชิตของพระเจ้าอเล็กซานเดอร์มหาราช",
            "ค. การก่อสร้างวิหารหลวงอเล็กซานเดรียในแดนอียิปต์",
            "ง. การบุกขึ้นฝั่งของนักรบโจรสลัดไวกิ้งจากแผ่นดินเหนือ"
        ],
        correct: 1, // index B
        explanation: "คำอธิบาย: นครรัฐกรีกอ่อนแอลงอย่างมากหลังสงครามกลางเมืองเพโลพอนนีเซียน ส่งผลให้พระเจ้าฟิลิปที่ 2 แห่งมาซิโดเนียยกทัพบุกพิชิตกรีกได้เกือบทั้งหมด และส่งต่อมรดกให้พระเจ้าอเล็กซานเดอร์มหาราชเดินหน้าขยายอาณาจักรยิ่งใหญ่"
    }
];

let currentQuestionIndex = 0;
let userScore = 0;

function startQuiz() {
    currentQuestionIndex = 0;
    userScore = 0;
    
    // Hide start screen, show question screen
    document.getElementById('quiz-start-screen').classList.add('hidden');
    document.getElementById('quiz-question-screen').classList.remove('hidden');
    document.getElementById('quiz-result-screen').classList.add('hidden');
    
    loadQuestion();
}

function loadQuestion() {
    // Hide feedback box
    document.getElementById('quiz-feedback-box').classList.add('hidden');
    
    // Enable all option buttons and remove status classes
    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach(btn => {
        btn.disabled = false;
        btn.classList.remove('correct', 'incorrect');
    });

    const currentQ = quizQuestions[currentQuestionIndex];
    
    // Update question counters and progress
    document.getElementById('q-counter').textContent = `ข้อที่ ${currentQuestionIndex + 1} จาก 10`;
    document.getElementById('score-counter').textContent = `คะแนนปัจจุบัน: ${userScore}`;
    document.getElementById('quiz-progress-bar').style.width = `${(currentQuestionIndex + 1) * 10}%`;
    document.getElementById('question-text').textContent = currentQ.question;
    
    // Load option texts
    optionButtons.forEach((btn, index) => {
        btn.textContent = currentQ.options[index];
    });
}

function submitAnswer(selectedIndex) {
    const currentQ = quizQuestions[currentQuestionIndex];
    const optionButtons = document.querySelectorAll('.option-btn');
    
    // Disable all options so they can't change answer
    optionButtons.forEach(btn => btn.disabled = true);

    const feedbackBox = document.getElementById('quiz-feedback-box');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackIcon = document.getElementById('feedback-icon');
    const explanationText = document.getElementById('explanation-text');

    if (selectedIndex === currentQ.correct) {
        // Correct Answer
        userScore++;
        document.getElementById('score-counter').textContent = `คะแนนปัจจุบัน: ${userScore}`;
        optionButtons[selectedIndex].classList.add('correct');
        
        feedbackBox.className = "quiz-explanation-box correct-feedback";
        feedbackTitle.textContent = "คำตอบถูกต้อง!";
        feedbackIcon.textContent = "check_circle";
    } else {
        // Incorrect Answer
        optionButtons[selectedIndex].classList.add('incorrect');
        optionButtons[currentQ.correct].classList.add('correct'); // Highlight correct answer
        
        feedbackBox.className = "quiz-explanation-box incorrect-feedback";
        feedbackTitle.textContent = "คำตอบที่เลือกไม่ถูกต้อง!";
        feedbackIcon.textContent = "cancel";
    }

    explanationText.textContent = currentQ.explanation;
    feedbackBox.classList.remove('hidden');
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
        loadQuestion();
    } else {
        showQuizResults();
    }
}

function showQuizResults() {
    document.getElementById('quiz-question-screen').classList.add('hidden');
    document.getElementById('quiz-result-screen').classList.remove('hidden');

    document.getElementById('final-score').textContent = userScore;

    // Define Rank badges based on score
    const rankTitle = document.getElementById('rank-badge-name');
    const rankDesc = document.getElementById('rank-description');
    const medalEl = document.getElementById('result-medal');

    if (userScore >= 9) {
        medalEl.textContent = "🏆";
        rankTitle.textContent = "มหาปราชญ์ผู้รอบรู้แห่งวิหารเอเธนส์ (Grand Philosopher)";
        rankDesc.textContent = "สุดยอดความรู้! คุณทำคะแนนได้เกือบสมบูรณ์แบบ มีปัญญากว้างไกลดั่งอริสโตเติล สมควรได้รับการประกาศเกียรติยศลงบนหินอ่อนจารึก ณ อะโกรา!";
    } else if (userScore >= 7) {
        medalEl.textContent = "🥈";
        rankTitle.textContent = "สมาชิกสภาสูงแห่งนครรัฐเอเธนส์ (Boule Councilor)";
        rankDesc.textContent = "ความรู้ยอดเยี่ยม! คุณเข้าใจอารยธรรมกรีกได้ดีเยี่ยม สามารถบริหารจัดการถกเถียงประเด็นบ้านเมืองในสภาได้อย่างชาญฉลาด";
    } else if (userScore >= 5) {
        medalEl.textContent = "🥉";
        rankTitle.textContent = "นักรบฟาแลงซ์กล้าหาญแห่งสปาร์ตา (Hoplite Warrior)";
        rankDesc.textContent = "ผ่านการประเมิน! คุณมีพื้นฐานความรู้แน่นหนาและพร้อมรบ คอยปกป้องดินแดนโพลิสด้วยทักษะอันแข็งแกร่ง";
    } else {
        medalEl.textContent = "🏺";
        rankTitle.textContent = "พลเมืองฝึกหัด / ทาสกสิกรรมติดที่ดิน (Helot In-Training)";
        rankDesc.textContent = "คะแนนอยู่ในระดับเริ่มต้น... อย่าท้อถอย! ลองเดินทางศึกษาตามแผนที่ ยุคสมัย และสนทนากับนักปราชญ์โซเครติสอีกครั้งเพื่อเพิ่มพูนความรู้ของคุณ";
    }
}

function restartQuiz() {
    startQuiz();
}


// --- 8. AUDIO AMBIENT CONTROL LOGIC ---
const bgMusic = document.getElementById('bg-music');
const audioToggleBtn = document.getElementById('audio-toggle-btn');
const audioStatusText = document.getElementById('audio-control').querySelector('.audio-status');
let isMusicPlaying = false;

audioToggleBtn.addEventListener('click', () => {
    if (isMusicPlaying) {
        bgMusic.pause();
        audioToggleBtn.querySelector('span').textContent = 'music_off';
        audioStatusText.textContent = 'ปิดเสียงบรรยากาศ';
        audioStatusText.style.color = '#94A3B8';
        isMusicPlaying = false;
    } else {
        bgMusic.play()
            .then(() => {
                audioToggleBtn.querySelector('span').textContent = 'music_note';
                audioStatusText.textContent = 'พิณโบราณกำลังเล่น';
                audioStatusText.style.color = '#D4AF37';
                isMusicPlaying = true;
            })
            .catch(err => {
                console.error("Music play blocked by browser policies: ", err);
                alert("กรุณาคลิกเพื่ออนุญาตการเล่นเสียงบรรยากาศ (พิณโบราณ)");
            });
    }
});
