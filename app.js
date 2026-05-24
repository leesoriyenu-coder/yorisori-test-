/* ==========================================================================
   요리소리(Yori Sori) Premium Javascript Application
   State Management, SPA Router, Interactive Estimator, 
   Animated Payment Simulator, Blog Dummy Data, Real-time Filters, Access Control
   ========================================================================== */

// --- 1. Global Application State ---
const state = {
  currentTab: 'home',
  currentUser: JSON.parse(localStorage.getItem('yori_current_user') || 'null'),
  get isMember() {
    return this.currentUser !== null;
  },
  set isMember(val) {
    if (val) {
      if (!this.currentUser) {
        this.currentUser = { username: 'user', name: '일반회원', role: 'member' };
        localStorage.setItem('yori_current_user', JSON.stringify(this.currentUser));
      }
    } else {
      this.currentUser = null;
      localStorage.removeItem('yori_current_user');
    }
  },
  guestCount: parseInt(JSON.parse(localStorage.getItem('yori_slider_settings') || '{"defaultVal": 30}').defaultVal || 30),  // Guest count slider state
  selectedCourse: 'premium', // sori (30,000), premium (50,000), luxury (75,000)
  selectedOptions: [], // Additional premium catering options
  eventType: JSON.parse(localStorage.getItem('yori_event_types') || '[{"code":"corporate"}]')[0].code, // Default to first event type
  blogFilter: 'all',  // all, tip, recipe, story, review
  blogSearch: '',     // Real-time blog search string
  reservations: JSON.parse(localStorage.getItem('yori_reservations') || '[]')
};

// --- 1.1 Local Storage Dynamic Databases & Schemas ---
const DEFAULT_COURSES = [
  {
    code: 'sori',
    title: '소리 코스 (Sori Course)',
    badge: '실속 한식 한 상',
    price: 30000,
    desc: '소규모 동창회, 가족 모임, 홈파티 등에 적합하며, 따뜻한 밥과 제철 찬 5종, 비법 갈비찜이 정갈하게 조화된 알찬 대표 실속 요금제입니다.',
    highlights: ["과일 연육 갈비찜", "제철 맑은 나물 국", "산지 제철 무침 5종", "가마솥 기마 찰밥"],
    image: './assets/neat_catering_setup.png',
    tag: '소형 모임 • 홈파티 최적'
  },
  {
    code: 'premium',
    title: '요리 코스 (Yori Course)',
    badge: '베스트셀러 명품 한 상',
    price: 50000,
    desc: '기업 연회, 디자인 바이어 리셉션, 하우스 돌잔치 등에서 극찬을 받는 시그니처 코스로 참나무 떡갈비와 배숙 등 정과 요리가 제공됩니다.',
    highlights: ["참나무 숯불 떡갈비", "제철 해풍 달래 두부선", "홍해삼 도라지 누름적", "수제 배숙과 한과 디저트"],
    image: './assets/neat_catering_setup.png',
    tag: '요리소리 베스트 시그니처 코스'
  },
  {
    code: 'luxury',
    title: '명품 코스 (Myeongpum)',
    badge: '최고급 VIP 전통 잔치',
    price: 75000,
    desc: '격조 높은 전통 예식, 소규모 칠순/팔순 잔치, VIP 연회에 최고의 어울림을 제공하며 자연송이 숯불 떡갈비와 전통 꽃 떡 디저트가 포함된 궁중 연찬입니다.',
    highlights: ["숯불 떡갈비와 자연송이 구이", "지리산 참두릅 밀쌈", "어수리나물 가마솥 찰밥", "백잣 소리 꽃 떡과 약식"],
    image: './assets/hero_neat_table.png',
    tag: '최고의 품격 최고급 궁중 연회'
  }
];

const DEFAULT_MENU_ITEMS = [
  { id: 'a1', title: '계절 해풍 달래 두부선', category: 'appetizer', desc: '태안 해풍을 맞고 자란 단단한 달래를 곱게 빻아, 국산 콩으로 손수 만든 온두부 위에 알싸하게 올린 전통 웰컴 전채요리입니다.', ingredients: '국산백태콩, 태안 달래, 전통 압착 참기름, 실고추, 유기농 3년 천일염 된장 소스', image: './assets/neat_dish.png' },
  { id: 'a2', title: '지리산 참두릅 밀쌈과 죽순 생채', category: 'appetizer', desc: '초봄 이슬을 머금고 채취한 지리산 참두릅을 가볍게 데쳐, 얇고 부드럽게 구운 밀전병에 감싸 고소한 겨자 즙 소스에 찍어 먹는 단아한 전채입니다.', ingredients: '참두릅, 담양 죽순, 국산 밀가루, 백잣, 유자청 겨자 소스', image: './assets/neat_dish.png' },
  { id: 'm1', title: '비법 양념 과일 연육 갈비찜', category: 'main', desc: '엄선된 일등급 소갈비를 자연 과일 즙(신고배, 부사사과) 양념에 48시간 저온 숙성하여 가마솥에서 세 번 끓여 맑게 굳힌 소기름을 완벽히 수거해 낸 요리소리 부동의 명품 시그니처 찜 요리입니다.', ingredients: '소갈비(초이스 이상), 성주 신고배, 충주 부사사과, 괴산 전통 양조간장, 국산 밤, 대추, 고명 은행', image: './assets/neat_dish.png' },
  { id: 'm2', title: '참나무 숯불 떡갈비와 자연송이 구이', category: 'main', desc: '소고기 갈빗살을 칼맛으로 곱게 다져 전통 떡갈비 양념에 버무린 뒤, 참나무 숯불에서 노릇하게 굽고 향긋한 자연송이를 얇게 저며 곁들인 최고급 육류 요리입니다.', ingredients: '국산 소갈빗살, 자연산 송이버섯, 괴산 한식 간장, 자연 꿀, 찹쌀가루', image: './assets/neat_dish.png' },
  { id: 's1', title: '어수리나물 가마솥 찰밥과 된장 조치', category: 'side', desc: '지리산 심산유곡에서 자란 영양 가득한 어수리나물을 유기농 찹쌀과 함께 가마솥에서 지어낸 향긋한 밥에 깊고 구수한 전통 3년 항아리 된장찌개를 곁들인 식사입니다.', ingredients: '지리산 야생 어수리나물, 김포 DMZ 청정 찹쌀, 괴산 옹기 된장, 청양 무', image: './assets/neat_dish.png' },
  { id: 's2', title: '홍해삼 도라지 누름적', category: 'side', desc: '신선한 서해안 홍해삼과 단단한 국산 영주 도라지, 소고기를 꼬치에 정갈하게 끼워 지진 후, 담백한 특제 한식 소스를 올려 구워낸 고급 찬류입니다.', ingredients: '서해안 해삼, 영주 소백산 백도라지, 횡성 소고기 홍두깨살, 대파, 멥쌀가루', image: './assets/neat_dish.png' },
  { id: 'd1', title: '전통 꿀 배숙과 꽃곶감 쌈', category: 'dessert', desc: '단단하고 달콤한 가을 신고배 속을 파내어 계피, 통후추, 자연 생강과 꿀을 넣고 맑게 조려낸 전통 차가운 화채와 호두를 둥글게 감싼 명품 꽃곶감 수제 한과 디저트입니다.', ingredients: '신고배, 영동 곶감, 가평 황잣, 토종 꿀, 경북 봉화 호두, 베트남 계피', image: './assets/neat_dish.png' },
  { id: 'd2', title: '백잣 소리 꽃 떡과 약식', category: 'dessert', desc: '가평 천연 잣가루를 곱게 내어 꽃 모양으로 단정하게 지져낸 전통 찹쌀 화전과 대추 즙으로 풍미를 낸 전통 약식 모둠입니다.', ingredients: '가평 백잣, 국산 찹쌀가루, 유기농 식용국화꽃, 대추 고, 참기름', image: './assets/neat_dish.png' }
];

const COURSES = [];
const ALL_MENU_ITEMS = [];

// Local Storage Uploaded Images persistent array
function getUploadedImages() {
  return JSON.parse(localStorage.getItem('yori_uploaded_images') || '[]');
}

function addUploadedImage(dataUrl) {
  const images = getUploadedImages();
  if (!images.includes(dataUrl)) {
    images.push(dataUrl);
    localStorage.setItem('yori_uploaded_images', JSON.stringify(images));
  }
}

// Reusable dynamic image selector and uploader
function renderImageSelector(containerId, inputName, selectValue) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  const presets = [
    { value: './assets/neat_dish.png', label: '정갈한 요리' },
    { value: './assets/neat_catering_setup.png', label: '기업 연회' },
    { value: './assets/hero_neat_table.png', label: '전통 한상' }
  ];
  
  const uploaded = getUploadedImages();
  
  let html = '';
  
  // 1. Fixed presets
  presets.forEach(p => {
    const isChecked = selectValue === p.value || (!selectValue && p.value === './assets/neat_dish.png') ? 'checked' : '';
    html += `
      <label class="img-option">
        <input type="radio" name="${inputName}" value="${p.value}" ${isChecked}>
        <div class="img-preview-box">
          <img src="${p.value}" alt="${p.label}">
          <span>${p.label}</span>
        </div>
      </label>
    `;
  });
  
  // 2. Custom local uploaded images
  uploaded.forEach((imgUrl, index) => {
    const isChecked = selectValue === imgUrl ? 'checked' : '';
    html += `
      <label class="img-option">
        <input type="radio" name="${inputName}" value="${imgUrl}" ${isChecked}>
        <div class="img-preview-box">
          <img src="${imgUrl}" alt="업로드 이미지 ${index + 1}">
          <span>사진 ${index + 1}</span>
        </div>
      </label>
    `;
  });
  
  // 3. '직접 입력' (🔗 Link Icon) Local photo uploader block
  html += `
    <div class="img-option upload-action-box" id="${containerId}-upload-box">
      <div class="img-preview-box">
        <div class="custom-url-icon">🔗</div>
        <span>직접 입력</span>
      </div>
    </div>
  `;
  
  container.innerHTML = html;
  
  // Bind file dialog on '직접 입력' button click
  const uploadBox = document.getElementById(`${containerId}-upload-box`);
  if (uploadBox) {
    uploadBox.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';
      fileInput.onchange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        if (file.size > 1.5 * 1024 * 1024) {
          alert('이미지 파일 크기가 지나치게 큽니다. 1.5MB 이하의 사진만 업로드 가능합니다.');
          return;
        }
        
        const reader = new FileReader();
        reader.onload = (readerEvent) => {
          const dataUrl = readerEvent.target.result;
          addUploadedImage(dataUrl);
          
          // Re-render and select new upload
          renderImageSelector(containerId, inputName, dataUrl);
        };
        reader.readAsDataURL(file);
      };
      fileInput.click();
    });
  }
}

function initCoursesDB() {
  if (!localStorage.getItem('yori_courses')) {
    localStorage.setItem('yori_courses', JSON.stringify(DEFAULT_COURSES));
  }
  let savedCourses = JSON.parse(localStorage.getItem('yori_courses'));
  
  // Auto-correct broken catering_setup path in saved courses if any
  let mutated = false;
  savedCourses = savedCourses.map(c => {
    if (c.image === './assets/catering_setup.png') {
      c.image = './assets/neat_catering_setup.png';
      mutated = true;
    }
    return c;
  });
  if (mutated) {
    localStorage.setItem('yori_courses', JSON.stringify(savedCourses));
  }
  
  COURSES.length = 0;
  COURSES.push(...savedCourses);
}

function saveCoursesToDB() {
  localStorage.setItem('yori_courses', JSON.stringify(COURSES));
}

function getCoursePrice(code) {
  const course = COURSES.find(c => c.code === code);
  return course ? course.price : 0;
}

function initMenuItemsDB() {
  if (!localStorage.getItem('yori_menu_items')) {
    localStorage.setItem('yori_menu_items', JSON.stringify(DEFAULT_MENU_ITEMS));
  }
  const savedItems = JSON.parse(localStorage.getItem('yori_menu_items'));
  ALL_MENU_ITEMS.length = 0;
  ALL_MENU_ITEMS.push(...savedItems);
}

function saveMenuItemsToDB() {
  localStorage.setItem('yori_menu_items', JSON.stringify(ALL_MENU_ITEMS));
}

function getMenuItemsByCategory(cat) {
  return ALL_MENU_ITEMS.filter(item => item.category === cat);
}

// Pricing Getters (Backwards-compatibility wrappers)
const COURSE_PRICES = {
  get sori() { return getCoursePrice('sori'); },
  get premium() { return getCoursePrice('premium'); },
  get luxury() { return getCoursePrice('luxury'); }
};

const MENU_ITEMS = {
  get appetizer() { return getMenuItemsByCategory('appetizer'); },
  get main() { return getMenuItemsByCategory('main'); },
  get side() { return getMenuItemsByCategory('side'); },
  get dessert() { return getMenuItemsByCategory('dessert'); }
};

const DEFAULT_EXTRA_OPTIONS = {
  liveChef: { id: 'liveChef', name: '현장 라이브 셰프 즉석 조리', type: 'fixed', price: 200000, desc: '베테랑 조리장이 현장에서 즉석 전과 구이를 대접합니다.' },
  traditionalWine: { id: 'traditionalWine', name: '전통주 소믈리에 페어링', type: 'perGuest', price: 8000, desc: '명품 전통주와 막걸리를 음식에 맞게 페어링합니다.' },
  flowerDeco: { id: 'flowerDeco', name: '생화 테이블 데코레이션', type: 'fixed', price: 150000, desc: '정갈한 도자기와 계절 생화로 품격 있는 식탁을 꾸밉니다.' },
  teaCeremony: { id: 'teaCeremony', name: '식후 프리미엄 다도 체험', type: 'perGuest', price: 10000, desc: '엄선된 전통 유기농 차와 한과를 식사 후 대접합니다.' }
};

const EXTRA_OPTIONS = {};

const DEFAULT_EVENT_TYPES = [
  { code: 'corporate', label: '기업 연찬회' },
  { code: 'baby', label: '가족 돌잔치' },
  { code: 'wedding', label: '하우스 웨딩' },
  { code: 'private', label: '프라이빗 홈파티' }
];

const EVENT_TYPES = [];

const DEFAULT_SLIDER_SETTINGS = { min: 10, max: 200, step: 5, defaultVal: 30 };
const SLIDER_SETTINGS = {};

const DEFAULT_BOOKING_FIELDS = [
  { id: 'name', label: '예약자명', type: 'text', placeholder: '홍길동', required: true, enabled: true, width: 'half', options: '' },
  { id: 'phone', label: '연락처', type: 'tel', placeholder: '010-0000-0000', required: true, enabled: true, width: 'half', options: '' },
  { id: 'date', label: '행사 희망 일정', type: 'date', placeholder: '', required: true, enabled: true, width: 'half', options: '' },
  { id: 'time', label: '식사 시작 시간', type: 'select', placeholder: '', required: true, enabled: true, width: 'half', options: '' },
  { id: 'address', label: '행사 장소', type: 'select', placeholder: '', required: true, enabled: true, width: 'full', options: 'yenuPlace|[공간 대여] 예누 Place,custom|[개인 출장] 직접 입력 (고객이 원하는 장소)' },
  { id: 'requests', label: '추가 특별 요청 사항 (원하는 음식 조절, 못 드시는 식재료 피드백 등)', type: 'textarea', placeholder: '참석 내빈 중 땅콩 알레르기가 있으신 분이 계십니다. 혹은 싱겁게 조리를 요청합니다.', required: false, enabled: true, width: 'full', options: '' }
];

const BOOKING_FIELDS = [];

function initEstimateDB() {
  // 1. EXTRA_OPTIONS
  if (!localStorage.getItem('yori_extra_options')) {
    localStorage.setItem('yori_extra_options', JSON.stringify(DEFAULT_EXTRA_OPTIONS));
  }
  const savedOptions = JSON.parse(localStorage.getItem('yori_extra_options'));
  Object.keys(EXTRA_OPTIONS).forEach(k => delete EXTRA_OPTIONS[k]);
  Object.assign(EXTRA_OPTIONS, savedOptions);
  
  // 2. EVENT_TYPES
  if (!localStorage.getItem('yori_event_types')) {
    localStorage.setItem('yori_event_types', JSON.stringify(DEFAULT_EVENT_TYPES));
  }
  const savedTypes = JSON.parse(localStorage.getItem('yori_event_types'));
  EVENT_TYPES.length = 0;
  EVENT_TYPES.push(...savedTypes);
  
  // 3. SLIDER_SETTINGS
  if (!localStorage.getItem('yori_slider_settings')) {
    localStorage.setItem('yori_slider_settings', JSON.stringify(DEFAULT_SLIDER_SETTINGS));
  }
  const savedSettings = JSON.parse(localStorage.getItem('yori_slider_settings'));
  Object.keys(SLIDER_SETTINGS).forEach(k => delete SLIDER_SETTINGS[k]);
  Object.assign(SLIDER_SETTINGS, savedSettings);

  // 4. BOOKING_FIELDS (Enforce sync for premium upgrades)
  if (!localStorage.getItem('yori_booking_fields')) {
    localStorage.setItem('yori_booking_fields', JSON.stringify(DEFAULT_BOOKING_FIELDS));
  }
  const savedFields = JSON.parse(localStorage.getItem('yori_booking_fields'));
  
  // Ensure schema updates apply to old saved local DB
  const dateField = savedFields.find(f => f.id === 'date');
  if (dateField) {
    dateField.label = '행사 희망 일정';
    dateField.type = 'date';
  }
  const timeField = savedFields.find(f => f.id === 'time');
  if (timeField) {
    timeField.label = '식사 시작 시간';
    timeField.type = 'select';
    timeField.options = '';
  }
  const addressField = savedFields.find(f => f.id === 'address');
  if (addressField) {
    addressField.label = '행사 장소';
    addressField.type = 'select';
    addressField.options = 'yenuPlace|[공간 대여] 예누 Place,custom|[개인 출장] 직접 입력 (고객이 원하는 장소)';
  }
  
  BOOKING_FIELDS.length = 0;
  BOOKING_FIELDS.push(...savedFields);
  localStorage.setItem('yori_booking_fields', JSON.stringify(BOOKING_FIELDS)); // Apply schema sync globally
}

function saveEstimateDB() {
  localStorage.setItem('yori_extra_options', JSON.stringify(EXTRA_OPTIONS));
  localStorage.setItem('yori_event_types', JSON.stringify(EVENT_TYPES));
  localStorage.setItem('yori_slider_settings', JSON.stringify(SLIDER_SETTINGS));
  localStorage.setItem('yori_booking_fields', JSON.stringify(BOOKING_FIELDS));
}

// --- 2. High-Quality Blog Dummy Data ---
const BLOG_POSTS = [
  {
    id: 1,
    title: "성공적인 기업 케이터링을 위한 5가지 체크리스트",
    category: "tip",
    categoryName: "케이터링 꿀팁",
    summary: "동선 배치부터 인원별 적정 수량, 현장 식기 구성까지 기업 연회 담당자가 반드시 확인해야 할 체크리스트를 공유합니다.",
    content: `
      <p>연말 연시 행사나 기업 리셉션, 창립기념일 등 대규모 연회를 준비할 때 가장 중요하면서도 실수하기 쉬운 부분이 바로 '케이터링'입니다. 정갈한 음식과 원활한 동선은 행사의 격을 높이는 핵심 요소입니다. 요리소리가 다년간의 현장 노하우를 바탕으로 완벽한 케이터링 연출을 위한 5가지 체크리스트를 전해드립니다.</p>
      
      <blockquote>"성공적인 연회는 치밀한 동선 기획과 정갈한 온도 관리에서 시작됩니다."</blockquote>
      
      <p><strong>1. 참석 인원과 예산 배분의 최적화</strong><br>
      케이터링 예약 시 가장 먼저 결정해야 하는 것은 총인원수입니다. 하지만 실제 참석 인원은 예약인원 대비 10% 내외의 오차가 발생하기 마련입니다. 요리소리에서는 슬라이더 조절 시스템과 현장 조율을 통해 탄력적으로 대응할 수 있도록 권장하고 있습니다.</p>
      
      <p><strong>2. 공간의 동선 분리 (음식 존과 테이블 존)</strong><br>
      좁은 공간에 한꺼번에 사람이 몰리면 불만이 발생할 수밖에 없습니다. 음식을 픽업하는 리셉션 테이블과 하객들이 서서 대화하거나 앉아서 식사하는 공간은 최소 2m 이상의 이격 거리를 확보해야 혼잡을 피할 수 있습니다.</p>
      
      <p><strong>3. 온도 유지가 필수적인 음식 관리</strong><br>
      한식은 온도가 맛을 결정하는 큰 요인입니다. 따뜻하게 대접해야 하는 고기류, 전유어, 국 등은 전문 워머 가열 장치가 완비되어 있는지 반드시 확인하십시오. 차갑게 먹는 생채나 식혜 등은 얼음 보관 트레이와 함께 배치해 신선도를 유지해야 합니다.</p>
      
      <p><strong>4. 다양한 식성 및 연령대 고려</strong><br>
      기업 행사에는 20대부터 60대 이상까지 다양한 연령층이 참석합니다. 자극적인 양념보다는 삼삼하고 깔끔한 맛을 베이스로 하고, 채식주의자나 외국인 내빈을 위한 배려로 매운 맛 조절이 가능한 가니시(Garnish)를 별도 배치하는 디테일이 필요합니다.</p>
      
      <p><strong>5. 철저한 사후 처리와 위생 정리</strong><br>
      식사가 모두 끝난 뒤 행사장 분위기가 어수선해지면 행사의 마무리가 아쉽게 기억됩니다. 요리소리는 전문 서빙 스태프가 파견되어 빈 접시를 즉시 수거하며, 식사 완료 후 30분 이내에 주방 구역을 완벽하게 살균 청소하여 처음과 같은 정갈한 상태로 돌려놓는 것을 철칙으로 삼고 있습니다.</p>
    `,
    isPremium: false,
    author: "요리소리 총괄 디렉터",
    date: "2026-05-15",
    image: "./assets/neat_catering_setup.png"
  },
  {
    id: 2,
    title: "요리소리 비법 양념과 슬로우 숙성법으로 차려낸 전통 갈비찜",
    category: "recipe",
    categoryName: "전통 조리 비법",
    summary: "특등급 소갈비와 비법 과일 즙 양념을 활용해 부드럽고 풍미 가득하게 쪄내는 요리소리 주방의 일급비밀 요리법입니다.",
    content: `
      <p>요리소리 케이터링의 시그니처 메뉴인 '갈비찜'은 행사 고객분들께서 가장 극찬하시는 메인 요리 중 하나입니다. 질긴 식감을 완전히 없애고 뼈가 스르륵 빠져나올 만큼 극상의 부드러움을 구현하는 요리소리 주방의 특급 숙성 비법과 레시피를 오직 회원분들에게만 전격 공개합니다.</p>
      
      <blockquote>"갈비의 핵심은 핏물을 빼는 인내심과, 인공 연육제 없이 과일 즙으로만 단맛과 부드러움을 내는 자연주의 조리법입니다."</blockquote>
      
      <p><strong>[요리소리 정갈한 갈비찜 레시피 개요]</strong></p>
      <p><strong>재료 준비:</strong> 소갈비(찜용) 2kg, 밤 10알, 대추 8알, 은행 12알, 표고버섯 5개, 당근 1개, 무 1/3개, 달걀(지단용) 1개.</p>
      <p><strong>비법 양념장:</strong> 간장 1.5컵, 배 즙(강판에 간 것) 1컵, 사과 즙 1/2컵, 양파 즙 1/2컵, 다진 마늘 3큰술, 다진 파 5큰술, 올리고당 2큰술, 매실청 2큰술, 참기름 2큰술, 통깨 1큰술, 후추 가루 약간.</p>
      
      <p><strong>1단계: 피하 핏물과 기름의 철저한 제거 (4시간의 기다림)</strong><br>
      갈비의 잡내를 잡는 첫걸음은 찬물에서 핏물을 완벽하게 빼는 것입니다. 최소 4시간 동안 찬물에 담가두되, 매 시간마다 새 물로 갈아주어야 잡내가 절대 섞이지 않습니다. 핏물이 다 빠진 갈비는 끓는 물에 청주와 통후추를 넣어 5분간 애벌 삶기 한 뒤, 찬물에 한 대씩 정성껏 씻으며 불필요한 지방 덩어리를 가위로 일일이 잘라내 줍니다.</p>
      
      <p><strong>2단계: 자연 연육을 위한 '숙성 즙' 침지 (Slow Aging)</strong><br>
      요리소리는 설탕이나 인공 연육제를 절대 사용하지 않습니다. 강판에 직접 간 신고배, 부사사과, 단양마늘과 양파를 혼합한 순수 과일 즙에 손질된 갈비를 먼저 재워 2시간 동안 저온 숙성합니다. 이 과정을 거치면 천연 과일 산 성분이 소고기의 섬유질을 마법처럼 부드럽게 연화시켜 줍니다.</p>
      
      <p><strong>3단계: 정갈한 고명 다듬기 (둥글리기)</strong><br>
      당근과 무는 갈비 크기와 맞춰 깍둑썰기한 후, 모서리를 둥글게 깎아줍니다. 모서리를 둥글게 깎아주어야 갈비가 냄비 속에서 끓으며 서로 부딪쳐 뭉개지는 것을 방지하고, 국물이 지저분하게 탁해지는 것을 막아 맑고 정갈한 갈비 국물을 유지할 수 있습니다.</p>
      
      <p><strong>4단계: 세 번 끓여 기름을 굳혀 걷어내는 인고의 조리</strong><br>
      양념장을 부은 갈비를 강불에서 20분, 중불에서 40분 푹 졸인 후 완성하기 직전 한 김 완전히 식혀 냉장고에 넣습니다. 그러면 하얗게 굳은 순수 소기름 층이 위에 뜨게 되는데, 이를 숟가락으로 전부 걷어냅니다. 이 번거로운 작업을 반드시 거쳐야 차갑게 식어도 입안에 기름기가 돌지 않는 정갈하고 깔끔한 극상의 명품 갈비찜이 탄생합니다.</p>
    `,
    isPremium: true,
    author: "요리소리 헤드 셰프",
    date: "2026-05-14",
    image: "./assets/neat_dish.png"
  },
  {
    id: 3,
    title: "자연에서 온 천연 단맛, 전통 수제 배숙과 후식의 현대적 해석",
    category: "recipe",
    categoryName: "전통 조리 비법",
    summary: "도라지와 꿀, 배, 통후추를 사용하여 목을 보호하고 연회의 품격 높은 끝맺음을 선사하는 고급 전통 디저트 제조 비법입니다.",
    content: `
      <p>고급 연회의 완성도는 첫 접시뿐만 아니라, 가장 마지막에 내어드리는 '후식'에서 결정됩니다. 자극적이고 단 디저트 대신, 은은한 계피와 배의 향이 어우러진 전통 배숙(梨熟)은 식사 후 속을 편안하게 해주고 깔끔한 입가심을 도와줍니다. 궁중 연회에서 사용되던 배숙 레시피를 요리소리 회원님들께 공개합니다.</p>
      
      <blockquote>"잘 익은 배에 통후추를 깊이 박아 알싸한 향이 단맛 속에 우러나게 하는 은은한 미학의 결정체입니다."</blockquote>
      
      <p><strong>[요리소리 명품 배숙 레시피]</strong></p>
      <p><strong>필수 재료:</strong> 크고 단 신고배 2개, 통후추 24알, 생강 50g(물 6컵용), 황설탕 4큰술, 꿀 3큰술, 잣 약간.</p>
      
      <p><strong>1. 명품 생강 맑은 밑국물 우리기</strong><br>
      껍질을 깐 신선한 생강을 얇게 편으로 썰어 찬물 6컵과 함께 냄비에 담고 약불에서 30분간 서서히 우려냅니다. 진하게 우러난 생강물은 면보에 곱게 걸러 잔가루를 없애 투명하고 정갈한 베이스 물을 완성합니다.</p>
      
      <p><strong>2. 배 다듬기와 '통후추 박기'의 기술</strong><br>
      배는 8등분하여 껍질과 씨 부분을 잘라냅니다. 둥근 겉 표면에 통후추 3알씩을 핀셋이나 젓가락 끝으로 꾹 눌러 깊이 박아줍니다. 통후추를 깊숙하게 박아야 끓일 때 후추가 빠져나와 둥둥 떠다니는 지저분한 사태를 방지하고 향이 배 속 깊이 배어듭니다.</p>
      
      <p><strong>3. 맑은 빛으로 쪄내기</strong><br>
      준비된 생강 밑국물에 황설탕과 꿀을 타서 은은한 갈색을 맞춘 후, 후추를 박은 배를 넣어 조심스럽게 졸입니다. 강하게 끓이면 배가 뭉개지므로, 배가 반투명한 노란빛으로 익어 맑은 유리 조각처럼 느껴질 때까지 아주 약한 불에서 은밀히 다스리듯 익힙니다.</p>
      
      <p><strong>4. 격조 높은 플레이팅과 전통주 연계</strong><br>
      완성된 배숙은 완전히 식힌 후 투명하고 정갈한 유리 보울이나 청자 다기에 담아 올립니다. 차게 식힌 배숙 국물을 조심스럽게 붓고, 그 위에 잣 3알을 띄워 완성합니다. 요리소리 케이터링에서는 본 코스에 맞춰 엷게 졸인 배숙을 대접하며, 전통 후과인 오미자 떡과 잣가루를 솔솔 뿌린 곶감말이를 곁들여 VIP 다도 패키지로 승화시키고 있습니다.</p>
    `,
    isPremium: true,
    author: "전통음식 연구가 강민선",
    date: "2026-05-12",
    image: "./assets/neat_dish.png"
  },
  {
    id: 4,
    title: "소규모 백일잔치부터 대규모 웨딩까지: 행사별 최적 코스 설계 요령",
    category: "tip",
    categoryName: "케이터링 꿀팁",
    summary: "손님들의 연령대와 행사 분위기에 꼭 맞춰 낭비 없이 완벽하게 만족을 이끌어내는 코스 매칭 가이드라인.",
    content: `
      <p>행사의 성격과 참석하는 내빈의 주 연령대에 따라 선호하는 메뉴 구성과 케이터링 서비스의 방식은 완전히 달라져야 합니다. 비싼 코스를 고른다고 해서 반드시 최고의 행사가 되는 것은 아닙니다. 요리소리가 행사 목적에 딱 맞는 가성비와 격식을 모두 챙긴 맞춤형 코스 매칭 노하우를 공개합니다.</p>
      
      <p><strong>1. 직계 가족 위주의 정갈한 소규모 홈파티 / 칠순 / 백일잔치</strong><br>
      가장 친밀한 친지들이 모이는 소규모 홈파티의 경우, 대규모 뷔페식보다는 차분한 <strong>'소리 코스(Standard)'</strong>나 맞춤 밥상을 권장합니다. 연령대가 높은 어르신들이 많으므로, 지나치게 트렌디한 메뉴보다는 따뜻한 국과 진지, 소화가 잘되는 정갈한 찬 중심의 한 상 차림이 극찬을 받습니다.</p>
      
      <p><strong>2. 기업 바이어 초청 리셉션 및 세미나</strong><br>
      외국인 바이어나 주요 VIP 내빈을 모시는 비즈니스 리셉션은 시각적 고급스러움과 간편함이 중요합니다. 스탠딩 대화가 수반되는 특성상, 손에 양념이 묻지 않고 한입에 쏙 들어가는 핑거푸드 스타일의 고급 전채 요리가 강화된 <strong>'요리 코스(Premium)'</strong>가 알맞습니다. 여기에 '전통주 페어링' 옵션을 추가하면, 한국적인 격조를 훌륭하게 과시할 수 있습니다.</p>
      
      <p><strong>3. 하우스 전통 웨딩 / 대규모 연회</strong><br>
      인원이 50인 이상이며 남녀노소 하객이 섞여 있는 결혼식 피로연의 경우에는 푸짐함과 다채로움이 단연 으뜸입니다. 신선한 계절 메인 요리가 대량으로 제공되고 프리미엄 잔치 국수와 떡, 한과 디저트가 화려하게 채워지는 <strong>'명품 코스(Luxury)'</strong>가 필수적입니다. 즉석에서 전을 지져내어 맛있는 소리와 냄새로 축제 분위기를 고조시키는 '현장 라이브 셰프 즉석 조리 옵션'을 더하면 하객들의 만족도를 200% 끌어올릴 수 있습니다.</p>
    `,
    isPremium: false,
    author: "요리소리 연회 연출 디렉터",
    date: "2026-05-10",
    image: "./assets/neat_catering_setup.png"
  },
  {
    id: 5,
    title: "계절을 오롯이 담아내다: 청정 지리산에서 엄선해 온 제철 식재료 산지 직송 일기",
    category: "story",
    categoryName: "식재료 이야기",
    summary: "요리소리가 추구하는 정갈한 맛의 근본은 자연에 있습니다. 봄철 청정 산지에서 직접 엄선한 식재료 공수 이야기.",
    content: `
      <p>요리소리 조리실의 아침은 전국 각지에서 갓 도착한 신선한 산지 상자들을 개봉하는 것으로 시작됩니다. 한식의 정갈함과 은은한 단맛, 깔끔한 끝 맛은 인공 조미료가 아닌 오직 자연이 준 제철 식재료 고유의 에너지에서만 나오기 때문입니다. 요리소리가 지리산 산자락과 태안 앞바다에서 엄선해 온 제철 식재료 수확 일기를 들려드립니다.</p>
      
      <blockquote>"땅에서 난 것은 제철의 흙 향을 품어야 하고, 바다에서 난 것은 푸른 바다의 청량함을 간직해야 합니다."</blockquote>
      
      <p><strong>1. 지리산 뱀사골에서 채취한 어린 참두릅과 고사리</strong><br>
      초봄, 요리소리의 대표 코스 전채를 장식하는 숙회 메뉴의 주인공은 지리산 자락에서 서리를 맞고 자라 단단하고 향이 깊은 참두릅입니다. 비닐하우스에서 물만 먹고 자라 향이 엷은 시중의 두릅과 달리, 야생의 어린 참두릅은 이른 아침 이슬 속에서 심마니가 채취해 직송해 줍니다. 쌉쌀하면서도 끝에 단맛이 도는 두릅 숙회는 손님들의 입맛을 상쾌하게 돋우어 줍니다.</p>
      
      <p><strong>2. 태안 바닷바람을 맞고 자란 해풍 달래와 봄나물</strong><br>
      무침과 소스류에 들어가는 달래는 충남 태안의 사질토에서 서해안 해풍을 정면으로 맞으며 단단하게 자란 달래만을 고집합니다. 알싸한 매운맛 뒤에 밀려오는 진한 향긋함은 마늘과 양파를 다량으로 넣은 것보다 훨씬 기품 있고 정갈한 천연 매운맛을 완성해 줍니다. 해풍 달래로 만든 간장 소스를 곁들인 두부 부침은 요리소리 찬류 중 부동의 선호도 1위입니다.</p>
      
      <p><strong>3. 충청도 명가 전통 옹기에서 3년간 숙성된 천일염 된장</strong><br>
      조미의 기본인 된장은 공장에서 대량 생산된 제품을 절대 섞지 않습니다. 충남 괴산의 전통 종가 가문에서 메주를 쓰고 천일염으로 담가 햇살 속에서 3년간 숨 쉬는 옹기 항아리에서 숙성시킨 전통 된장만을 고집해 공수해 옵니다. 맛이 과하게 짜지 않고 발효 깊은 쿰쿰함이 적어 깔끔하고 맑은 된장 배춧국을 끓여내는 데 이 이상의 명품은 존재하지 않습니다.</p>
    `,
    isPremium: false,
    author: "요리소리 식재료 바이어",
    date: "2026-05-08",
    image: "./assets/hero_neat_table.png"
  },
  {
    id: 6,
    title: "[고객 후기] 격조 높은 음식과 단정한 서비스로 극찬받은 기업 창립 기념회 후기",
    category: "review",
    categoryName: "고객 후기",
    summary: "서울 종로구 삼청동 갤러리에서 개최된 (주)크리에이티브 그룹의 100인 케이터링 파티 생생한 리얼 후기.",
    content: `
      <p>지난 5월 초, 서울 종로구 삼청동 소재의 한 고급 갤러리 미술관에서 IT 디자인 벤처기업인 (주)크리에이티브 그룹의 창립 10주년 기념 비즈니스 연회가 개최되었습니다. 행사를 기획하신 총무팀 담당자분께서 요리소리 케이터링 서비스를 이용하신 후 남겨주신 정성스러운 후기를 동의를 얻어 전해드립니다.</p>
      
      <p><strong>[총무팀 이미진 대리님의 자필 후기]</strong></p>
      <p>"저희 회사가 젊은 크리에이터들이 많고 해외 협력사 바이어 내빈들도 다수 모시는 자리라, 식사 선정에 총무팀 사활이 걸려 있었습니다. 기존의 뻔한 양식 리셉션 뷔페 대신 정갈한 한식 케이터링으로 방향을 정하고, 여러 업체를 비교한 끝에 따뜻하고 한국적인 분위기의 '요리소리'를 최종 선정하게 되었습니다.</p>
      
      <p>결과는 대성공이었습니다! 먼저 제공해주신 <strong>'요리 코스(Premium)'</strong>는 음식 하나하나가 마치 예술 작품처럼 단아한 백자 식기에 조금씩 정성껏 세팅되어 미술관 분위기와 완벽히 조화를 이루었습니다.</p>
      
      <p>특히 외국인 바이어들이 가장 신기해하고 좋아하셨던 건 <strong>'전통주 페어링'</strong> 옵션이었습니다. 소믈리에 직원분께서 한복을 단정하게 입으시고 조선 시대 명주의 역사와 어울리는 소갈비찜 안주를 매칭해 서빙해 주시는데, 단순한 식사가 아니라 하나의 고급 문화 공연을 감상하는 느낌이 들었다며 바이어분들의 극찬 메일이 행사 다음 날 쏟아졌습니다.</p>
      
      <p>음식의 맛은 말할 것도 없고, 현장에서 일해주신 전문 서버분들이 손님의 빈 잔과 냅킨을 소리 없이 빠르게 챙겨주시는 매너에 감명받았습니다. 뒤처리도 쓰레기 하나 남기지 않고 반짝반짝하게 살균 소독 정리를 마무리해 주셔서 미술관 대관처에서도 위생 매너에 크게 감동하셨더군요. 다음 20주년 파티 때도 저희는 무조건 요리소리로 낙점입니다. 정성껏 수고해주신 모든 셰프님과 팀장님께 머리 숙여 감사드립니다!"</p>
    `,
    isPremium: false,
    author: "고객 (주)크리에이티브 그룹",
    date: "2026-05-05",
    image: "./assets/neat_catering_setup.png"
  },
  {
    id: 7,
    title: "요리소리가 제안하는 전통 차와 다도(茶道) 에티켓: 소중한 분을 모시는 방법",
    category: "story",
    categoryName: "식재료 이야기",
    summary: "귀한 손님이 오셨을 때 차의 온도, 따르는 소리, 찻잔을 건네고 받는 격조 높은 다도 예절의 정수를 배웁니다.",
    content: `
      <p>식사가 모두 끝난 후, 정적을 깨는 맑은 찻물 흐르는 소리와 은은한 쑥 향은 연회의 남은 여운을 더욱 기품 있게 채워줍니다. 한식의 정점은 '차 한 잔을 내는 태도'에 숨겨져 있다고 합니다. 요리소리가 엄선된 전통 유기농 세작 녹차와 전통 다도 에티켓을 안내해 드립니다.</p>
      
      <blockquote>"차를 우리는 시간은 단순히 찻잎을 적시는 것이 아닌, 마음의 탁함을 가라앉히고 손님을 향한 예우를 정돈하는 시간입니다."</blockquote>
      
      <p><strong>1. 최적의 온도로 차 우리기</strong><br>
      발효된 깊은 향의 우전이나 세작 녹차를 우릴 때, 끓는 백도씨의 물을 찻잎에 직접 부어버리는 것은 차에 대한 예의가 아닙니다. 찻잎의 미세한 영양과 떫은맛을 내는 타닌을 다스리기 위해 끓인 물은 숙우(식힘 그릇)에 먼저 따라 70도에서 80도로 한 김 식힌 후 다관에 부어야 은은하고 단 단침이 돋는 명품 찻물이 우러납니다.</p>
      
      <p><strong>2. 세 번에 나누어 따르는 삼제(三製)의 에티켓</strong><br>
      찻잔에 차를 따를 때는 한 잔을 한 번에 다 채우지 않습니다. 손님들의 잔을 차례로 돌며 1/3씩, 다시 역순으로 돌며 1/3씩 채워 세 번에 걸쳐 나누어 따라냅니다. 이렇게 해야 모든 잔에 우러난 차의 첫 향, 중간 맛, 깊은 농도가 완벽하고 균일하게 분배되어 어느 누구의 잔도 싱겁거나 쓰지 않게 고르게 대접할 수 있습니다.</p>
      
      <p><strong>3. 찻잔을 건네고 받는 정갈한 몸가짐</strong><br>
      다관에서 우린 잔을 손님께 대접할 때, 오른손으로는 찻잔의 가를 가볍게 쥐고 왼손 끝은 찻잔 �    <!-- Home Recommended Courses Summary -->
    <section class="section-padding home-courses">
      <div class="container-inner">
        <div class="section-header">
          <span class="section-title-sub">RECOMMENDED COURSES</span>
          <h2 class="section-title font-serif">추천 요금제 & 코스 한 상</h2>
        </div>

        <div class="home-courses-grid">
          <!-- 1. 소리 코스 -->
          <div class="course-home-card">
            <img src="./assets/neat_catering_setup.png" alt="소리 코스 한 상" class="course-home-img">
            <div class="course-home-body">
              <span class="course-home-badge">실속 한식 한 상</span>
              <h3 class="course-home-title font-serif">소리 코스 (Sori Course)</h3>
              <p class="course-home-price">1인당 30,000원</p>
              <p class="course-home-desc">소규모 동창회, 가족 모임, 홈파티 등에 적합하며, 따뜻한 밥과 제철 찬 5종, 비법 갈비찜이 정갈하게 조화된 알찬 대표 실속 요금제입니다.</p>
              <button class="btn-course-explore font-serif" id="btn-explore-sori">자세히 보기 & 선택</button>
            </div>
          </div>

          <!-- 2. 요리 코스 -->
          <div class="course-home-card premium-glow" style="border: 2px solid var(--accent); box-shadow: var(--shadow-premium);">
            <img src="./assets/neat_catering_setup.png" alt="요리 코스 한 상" class="course-home-img">
            <div class="course-home-body">
              <span class="course-home-badge" style="background: rgba(166, 75, 42, 0.1); color: var(--point-red);">베스트셀러 명품 한 상</span>
              <h3 class="course-home-title font-serif">요리 코스 (Yori Course)</h3>
              <p class="course-home-price">1인당 50,000원</p>
              <p class="course-home-desc">기업 연회, 디자인 바이어 리셉션, 하우스 돌잔치 등에서 극찬을 받는 시그니처 코스로 참나무 떡갈비와 배숙 등 정과 요리가 제공됩니다.</p>
              <button class="btn-course-explore font-serif" id="btn-explore-yori" style="background: var(--accent); color: #fff;">자세히 보기 & 선택</button>
            </div>
          </div>

          <!-- 3. 명품 코스 -->
          <div class="course-home-card">
            <img src="./assets/neat_catering_setup.png" alt="명품 코스 한 상" class="course-home-img">
            <div class="course-home-body">
              <span class="course-home-badge">최고급 VIP 전통 잔치</span>
              <h3 class="course-home-title font-serif">명품 코스 (Myeongpum)</h3>
              <p class="course-home-price">1인당 75,000원</p>
              <p class="course-home-desc">격조 높은 전통 예식, 소규모 칠순/팔순 잔치, VIP 연회에 최고의 어울림을 제공하며 자연송이 숯불 떡갈비와 전통 꽃 떡 디저트가 포함된 궁중 연찬입니다.</p>
              <button class="btn-course-explore font-serif" id="btn-explore-luxury">자세히 보기 & 선택</button>
            </div>
          </div>
        </div>
      </div>
    </section>살살 녹는다며 밥 한 공기를 뚝딱 비우시는 모습에 눈시울이 붉어졌습니다.</p>
      
      <p>집에 계시던 어머니 역시 식기 설거지와 음식 찌꺼기 뒷정리를 요리소리 측에서 살균 수거 봉지 속에 깔끔하게 가져가 주셔서 손에 물 한 방울 묻히지 않고 대접만 받으셨다며 생애 최고의 생신 선물이었다고 기뻐하셨습니다. 프라이빗 소규모 잔치를 고급스럽게 준비하고 싶으신 분들께 요리소리 한식 케이터링을 진심으로 강력 추천합니다!"</p>
    `,
    isPremium: false,
    author: "고객 김영철 (분당 자택)",
    date: "2026-04-28",
    image: "./assets/neat_catering_setup.png"
  }
];

// Active Tab Menu Sub-category state
let activeMenuCategory = 'appetizer';

// --- 4. Main Controller Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  initEstimateDB();
  initCoursesDB();
  initMenuItemsDB();
  initUsersDB();
  initBlogPostsDB();
  initRouter();
  initMobileDrawer();
  initAuthUI();
  initAuthEvents();
  renderApp(); // Load default view (Home)
});

// --- 5. Navigation Router Logic ---
function initRouter() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-link, .logo, .cta-header, .cta-drawer, .drawer-link, .foot-link');
    if (btn) {
      e.preventDefault();
      const tab = btn.getAttribute('data-tab');
      if (tab) {
        navigateTo(tab);
      }
    }
  });
}

function navigateTo(tabName) {
  state.currentTab = tabName;
  
  // Update browser document title for SEO
  const titleMap = {
    home: '요리소리 - 정갈한 프리미엄 한식 케이터링',
    menu: '요리소리 메뉴 안내 - 정갈한 3대 구성',
    booking: '요리소리 실시간 견적 & 예약 - 정산 시뮬레이션',
    blog: '요리소리 매거진 - 푸드 매거진',
    admin: '요리소리 관리자 페이지 - 통합 운영 대시보드'
  };
  document.title = titleMap[tabName] || '요리소리';
  
  // Header styling updates
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('data-tab') === tabName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Mobile drawer state update
  document.querySelectorAll('.drawer-link').forEach(link => {
    if (link.getAttribute('data-tab') === tabName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
  closeMobileDrawer();

  // Scroll to top smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Re-render GNB tabs in case state changed
  renderGNB();

  // Re-render dynamic main container
  renderApp();
}

// --- 6. Mobile Navigation Drawer Controls ---
function initMobileDrawer() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const closeBtn = document.getElementById('drawer-close');
  const overlay = document.getElementById('drawer-overlay');
  
  toggleBtn.addEventListener('click', openMobileDrawer);
  closeBtn.addEventListener('click', closeMobileDrawer);
  overlay.addEventListener('click', closeMobileDrawer);
}

function openMobileDrawer() {
  document.getElementById('mobile-drawer').classList.add('open');
  document.getElementById('drawer-overlay').classList.add('open');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeMobileDrawer() {
  document.getElementById('mobile-drawer').classList.remove('open');
  document.getElementById('drawer-overlay').classList.remove('open');
  document.body.style.overflow = 'auto';
}

// Dynamic GNB rendering based on roles
function renderGNB() {
  const isAdmin = state.currentUser && state.currentUser.role === 'admin';
  
  const navList = document.querySelector('#yori-nav .nav-list');
  if (navList) {
    navList.innerHTML = `
      <li><button class="nav-link ${state.currentTab === 'home' ? 'active' : ''}" id="nav-home" data-tab="home">홈</button></li>
      <li><button class="nav-link ${state.currentTab === 'menu' ? 'active' : ''}" id="nav-menu" data-tab="menu">메뉴 안내</button></li>
      <li><button class="nav-link ${state.currentTab === 'blog' ? 'active' : ''}" id="nav-blog" data-tab="blog">요리소리 매거진</button></li>
      <li><button class="nav-link ${state.currentTab === 'booking' ? 'active' : ''}" id="nav-booking" data-tab="booking">실시간 견적 & 예약</button></li>
      ${isAdmin ? `<li><button class="nav-link ${state.currentTab === 'admin' ? 'active' : ''}" id="nav-admin" data-tab="admin" style="color: var(--point-red); font-weight: 600;">관리자 페이지</button></li>` : ''}
    `;
  }
  
  const drawerList = document.querySelector('.drawer-list');
  if (drawerList) {
    drawerList.innerHTML = `
      <li><button class="drawer-link ${state.currentTab === 'home' ? 'active' : ''}" id="mob-home" data-tab="home">홈</button></li>
      <li><button class="drawer-link ${state.currentTab === 'menu' ? 'active' : ''}" id="mob-menu" data-tab="menu">메뉴 안내</button></li>
      <li><button class="drawer-link ${state.currentTab === 'blog' ? 'active' : ''}" id="mob-blog" data-tab="blog">요리소리 매거진</button></li>
      <li><button class="drawer-link ${state.currentTab === 'booking' ? 'active' : ''}" id="mob-booking" data-tab="booking">실시간 견적 & 예약</button></li>
      ${isAdmin ? `<li><button class="drawer-link ${state.currentTab === 'admin' ? 'active' : ''}" id="mob-admin" data-tab="admin" style="color: var(--point-red); font-weight: 600;">관리자 페이지</button></li>` : ''}
    `;
  }
}

// --- 7. Main Rendering Engine (SPA Routing Pages) ---
function renderApp() {
  const container = document.getElementById('app-container');
  
  // Add dynamic page fade class
  container.style.opacity = 0;
  
  setTimeout(() => {
    switch (state.currentTab) {
      case 'home':
        container.innerHTML = getHomeHTML();
        bindHomeEvents();
        break;
      case 'menu':
        container.innerHTML = getMenuHTML();
        bindMenuEvents();
        break;
      case 'booking':
        container.innerHTML = getBookingHTML();
        bindBookingEvents();
        break;
      case 'blog':
        container.innerHTML = getBlogHTML();
        bindBlogEvents();
        break;
      case 'admin':
        if (state.currentUser && state.currentUser.role === 'admin') {
          container.innerHTML = getAdminHTML();
          bindAdminEvents();
        } else {
          state.currentTab = 'home';
          container.innerHTML = getHomeHTML();
          bindHomeEvents();
        }
        break;
      default:
        container.innerHTML = getHomeHTML();
        bindHomeEvents();
    }
    container.style.opacity = 1;
  }, 150);
}

// --- 8. HTML Templates & Interactive Event Binding ---

// ==================== [A] HOME VIEW ====================
function getHomeHTML() {
  return `
    <!-- Full-screen Hero Section -->
    <section class="hero-section">
      <div class="hero-slider-bg"></div>
      <div class="hero-container">
        <span class="hero-sub font-serif">요리소리 프리미엄 한식 연회</span>
        <h1 class="hero-title font-serif">눈으로 맛보고 소리로 즐기는<br>정갈한 한 상</h1>
        <p class="hero-desc">엄선한 지리산 제철 나물과 비법 3년 숙성 된장, 가마솥 가열 조리법으로 격식 있는 현대적 모임에 어울리는 최상의 한식 케이터링을 선사합니다.</p>
        <div class="hero-ctas">
          <button class="btn-hero-primary font-serif" id="btn-hero-menu">코스 구성 보기</button>
        </div>
      </div>
    </section>

    <!-- Brand Philosophy Story Section -->
    <section class="section-padding container-inner">
      <div class="story-grid">
        <div class="story-img-container">
          <img src="./assets/neat_dish.png" alt="요리소리 조리 철학" class="story-img-main">
          <div class="story-img-badge font-serif">
            <span class="story-badge-year">YoriSori</span>
            <span class="story-badge-text">정갈한 맛의 근본</span>
          </div>
        </div>
        <div class="story-content">
          <span class="section-title-sub">BRAND STORY</span>
          <h3 class="font-serif">맛을 내는 모든 요리 과정에는<br>아름다운 '소리'가 담겨 있습니다</h3>
          <p>보글보글 가마솥에서 전통 국이 조려지는 따뜻한 소리, 숯불 위에서 떡갈비가 지글지글 고소하게 구워지는 소리, 아침 햇살 속에 도마 위에서 신선한 달래가 정갈하게 썰리는 사각 소리...</p>
          <p>요리소리는 이 정직하고 아름다운 조리 소리들을 접시 위에 정성을 다해 고스란히 담아냅니다. 인공적인 조미료를 완전히 배제하고, 자연 속에서 3년간 깊게 숨 쉰 충청도 옹기 전통 된장과 서해안 해풍 달래, 지리산 참두릅 등 순수한 식재료로만 단정한 깊은 맛을 빚어냅니다.</p>
          <p>소중한 가족 모임, 중요한 바이어 초청 기업 연회, 특별한 웨딩 파티 등 격조 높은 한식이 필요한 순간, 요리소리가 향긋한 맛의 소리를 울려 퍼뜨리겠습니다.</p>
        </div>
      </div>
    </section>

    <!-- Services USP Section (Why Yori Sori) -->
    <section class="section-padding" style="background-color: #fcfaf5; border-top: 1px solid #f1ede2; border-bottom: 1px solid #f1ede2;">
      <div class="container-inner">
        <div class="section-header">
          <span class="section-title-sub">WHY YORI SORI</span>
          <h2 class="section-title font-serif">요리소리만의 단정한 고집</h2>
        </div>
        
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon-wrapper">🥬</div>
            <h4 class="font-serif">100% 제철 산지 직송</h4>
            <p>지리산 산나물, 영주 도라지 등 이슬 맞고 자란 최고의 식재료만 직송으로 공수해 당일 조리합니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon-wrapper">🏺</div>
            <h4 class="font-serif">3년 옹기 장류 베이스</h4>
            <p>공장식 고추장, 된장이 아닌 괴산 전통 가문의 3년 숙성 맑은 옹기 장류로 자극 없이 삼삼한 맛을 냅니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon-wrapper">🍽️</div>
            <h4 class="font-serif">수제 고급 식기 서빙</h4>
            <p>일회용 용기가 아닌, 정갈한 순백 무광 백자 자기 식기와 고급 러너 세팅으로 공간의 품격을 더합니다.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon-wrapper">🤵</div>
            <h4 class="font-serif">단정한 전문 케어러</h4>
            <p>위생 교육과 매너 에티켓을 엄격하게 수료한 전통 의상 차림의 전문 서버가 소리 없이 기품 있게 서빙합니다.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Home Recommended Courses Summary -->
    <section class="section-padding home-courses">
      <div class="container-inner">
        <div class="section-header">
          <span class="section-title-sub">RECOMMENDED COURSES</span>
          <h2 class="section-title font-serif">추천 요금제 & 코스 한 상</h2>
        </div>

        <div class="home-courses-grid">
          ${COURSES.map(course => {
            const isPremium = course.code === 'premium';
            const cardStyle = isPremium ? `style="border: 2px solid var(--accent); box-shadow: var(--shadow-premium);"` : '';
            const cardClass = isPremium ? 'course-home-card premium-glow' : 'course-home-card';
            const badgeStyle = isPremium ? `style="background: rgba(166, 75, 42, 0.1); color: var(--point-red);"` : '';
            const btnStyle = isPremium ? `style="background: var(--accent); color: #fff;"` : '';
            
            return `
              <div class="${cardClass}" ${cardStyle}>
                <img src="${course.image}" alt="${course.title}" class="course-home-img">
                <div class="course-home-body">
                  <span class="course-home-badge" ${badgeStyle}>${course.badge}</span>
                  <h3 class="course-home-title font-serif">${course.title}</h3>
                  <p class="course-home-price">1인당 ${course.price.toLocaleString()}원</p>
                  <p class="course-home-desc">${course.desc}</p>
                  <button class="btn-course-explore font-serif" data-course-btn="${course.code}" ${btnStyle}>자세히 보기 & 선택</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

function bindHomeEvents() {
  document.getElementById('btn-hero-menu').addEventListener('click', () => navigateTo('menu'));
  
  document.querySelectorAll('[data-course-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-course-btn');
      state.selectedCourse = code;
      navigateTo('booking');
    });
  });
}

// ==================== [B] MENU & COURSE VIEW ====================
function getMenuHTML() {
  return `
    <section class="section-padding container-inner">
      <div class="section-header">
        <span class="section-title-sub">YORISORI SIGNATURES</span>
        <h2 class="section-title font-serif">품격 높은 3대 코스 구성</h2>
      </div>

      <div class="courses-container">
        ${COURSES.map((course, idx) => {
          const isReverse = idx % 2 === 1;
          const reverseClass = isReverse ? 'reverse' : '';
          const cardStyle = course.code === 'premium' ? `style="border-color: var(--accent); box-shadow: var(--shadow-premium);"` : '';
          const tagStyle = course.code === 'premium' ? `style="color: var(--point-red);"` : '';
          const btnStyle = course.code === 'premium' ? `style="background: var(--accent);"` : '';
          
          return `
            <div class="course-hero-card ${reverseClass}" ${cardStyle}>
              <img src="${course.image}" alt="${course.title} 디테일" class="course-hero-img">
              <div class="course-hero-details">
                <span class="course-hero-tag font-serif" ${tagStyle}>${course.badge}</span>
                <h3 class="course-hero-title font-serif">${course.title}</h3>
                <div class="course-hero-price-line">
                  <span class="course-hero-price">${course.price.toLocaleString()}원 <span style="font-size: 1rem; color: var(--text-muted);">/ 1인 기준</span></span>
                  <span class="course-hero-min">(최소 보증 10인 이상)</span>
                </div>
                <p class="course-hero-description">${course.desc}</p>
                <div class="course-highlights">
                  ${course.highlights.map(hl => `
                    <div class="highlight-item"><span class="highlight-icon">✓</span> ${hl}</div>
                  `).join('')}
                </div>
                <button class="btn-course-select font-serif" data-course-select="${course.code}" ${btnStyle}>이 코스 선택하여 예약하기</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Category Menu explorer -->
      <div class="menu-explorer">
        <div class="section-header" style="margin-bottom: 3rem;">
          <span class="section-title-sub">COOKING DETAIL GALLERY</span>
          <h3 class="font-serif" style="font-size: 2rem;">정갈하게 빚어낸 개별 메뉴</h3>
          <p style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.95rem;">카테고리를 클릭하면 대표 한식 요리 구성을 보실 수 있습니다. 각 카드를 클릭하면 상세 조리 재료와 철학을 공유해 드립니다.</p>
        </div>

        <div class="menu-tabs-container">
          <button class="menu-tab-btn ${activeMenuCategory === 'appetizer' ? 'active' : ''}" data-cat="appetizer">전채 요리 (Appetizers)</button>
          <button class="menu-tab-btn ${activeMenuCategory === 'main' ? 'active' : ''}" data-cat="main">메인 고기 요리 (Mains)</button>
          <button class="menu-tab-btn ${activeMenuCategory === 'side' ? 'active' : ''}" data-cat="side">정찬 & 반찬류 (Sides)</button>
          <button class="menu-tab-btn ${activeMenuCategory === 'dessert' ? 'active' : ''}" data-cat="dessert">전통 다도 후식 (Desserts)</button>
        </div>

        <div class="menu-grid" id="menu-cards-grid">
          <!-- Dynamic Menu cards rendered here -->
        </div>
      </div>
    </section>
  `;
}

function renderMenuGrid() {
  const grid = document.getElementById('menu-cards-grid');
  if (!grid) return;
  
  const items = MENU_ITEMS[activeMenuCategory] || [];
  grid.innerHTML = items.map(item => `
    <div class="menu-card" data-item-id="${item.id}">
      <div class="menu-img-wrap">
        <img src="${item.image}" alt="${item.title}" class="menu-card-img">
        <span class="menu-card-badge">${activeMenuCategory === 'appetizer' ? '전채' : activeMenuCategory === 'main' ? '메인' : activeMenuCategory === 'side' ? '식사' : '후식'}</span>
      </div>
      <div class="menu-card-info">
        <h4 class="menu-card-title font-serif">${item.title}</h4>
        <p class="menu-card-desc">${item.desc}</p>
      </div>
    </div>
  `).join('');
  
  // Bind clicks on individual menu cards to show details
  grid.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-item-id');
      showMenuDetailModal(id);
    });
  });
}

function bindMenuEvents() {
  // Course selection
  document.querySelectorAll('[data-course-select]').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-course-select');
      state.selectedCourse = code;
      navigateTo('booking');
    });
  });

  // Tab switching
  document.querySelectorAll('.menu-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.menu-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeMenuCategory = btn.getAttribute('data-cat');
      renderMenuGrid();
    });
  });

  // Initial draw
  renderMenuGrid();
}

function showMenuDetailModal(itemId) {
  let found = null;
  // Find in all categories
  for (const cat in MENU_ITEMS) {
    const item = MENU_ITEMS[cat].find(i => i.id === itemId);
    if (item) {
      found = item;
      break;
    }
  }
  if (!found) return;

  const modal = document.getElementById('menu-detail-modal');
  const body = document.getElementById('menu-modal-body');
  
  body.innerHTML = `
    <div class="menu-modal-flex">
      <img src="${found.image}" alt="${found.title}" class="menu-modal-img">
      <div class="menu-modal-info">
        <span class="menu-modal-tag font-serif">${found.category === 'appetizer' ? '입맛을 돋우는 전채' : found.category === 'main' ? '정성을 담은 메인' : found.category === 'side' ? '정갈한 진지와 반찬' : '품격 있는 수제 디저트'}</span>
        <h3 class="menu-modal-title font-serif">${found.title}</h3>
        <p class="menu-modal-desc">${found.desc}</p>
        <div class="menu-modal-ingredients">
          <h4 class="ingredients-title font-serif">원천 재료 및 산지 안내:</h4>
          <p class="ingredients-list">${found.ingredients}</p>
        </div>
      </div>
    </div>
  `;
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}


function renderSingleFieldHTML(f, layoutWidth) {
  const requiredAttr = f.required ? 'required' : '';
  const halfClass = layoutWidth === 'half' ? 'half' : '';
  const requiredStar = f.required ? ' <span style="color: var(--point-red);">*</span>' : '';
  
  let inputHTML = '';
  if (f.type === 'textarea') {
    inputHTML = `<textarea id="book-${f.id}" rows="4" placeholder="${f.placeholder || ''}" ${requiredAttr}></textarea>`;
  } else if (f.id === 'time') {
    // Generate streamlined 10:00 AM - 8:00 PM custom selector options (every 30 mins)
    let customOptionsHTML = '<option value="">-- 원하는 시간 직접 선택 --</option>';
    for (let h = 10; h <= 20; h++) {
      const padHour = String(h).padStart(2, '0');
      const ampm = h < 12 ? '오전' : '오후';
      const displayHour = h <= 12 ? h : h - 12;
      
      customOptionsHTML += `<option value="${padHour}:00">${ampm} ${displayHour}시 00분</option>`;
      if (h < 20) {
        customOptionsHTML += `<option value="${padHour}:30">${ampm} ${displayHour}시 30분</option>`;
      }
    }
    customOptionsHTML += `<option value="custom">[그 외 원하는 시간] 직접 입력</option>`;
    
    inputHTML = `
      <input type="hidden" id="book-time" value="" ${requiredAttr}>
      <div class="custom-time-picker-wrapper" style="width: 100%;">
        <select id="book-time-custom" class="time-custom-select">
          ${customOptionsHTML}
        </select>
      </div>
      <div class="time-detail-container" id="time-detail-wrap" style="display: none; margin-top: 0.8rem; width: 100%;">
        <input type="text" id="book-time-detail" class="time-detail-input" placeholder="예: 오전 9시 30분, 밤 9시 등 원하는 시간 입력">
      </div>
    `;
  } else if (f.id === 'address') {
    // Condition-based drop-down address builder
    const optList = (f.options || '').split(',').map(o => {
      const parts = o.split('|');
      const val = parts[0];
      const lbl = parts[1] || parts[0];
      return `<option value="${val}">${lbl}</option>`;
    }).join('');
    
    inputHTML = `
      <select id="book-address" ${requiredAttr}>
        ${optList}
      </select>
      <div class="address-detail-container" id="address-detail-wrap" style="display: none;">
        <input type="text" id="book-address-detail" class="address-detail-input" placeholder="예: 경남 진주시 개양로 112 줌테라스 2층 214호 성장홀">
      </div>
    `;
  } else if (f.type === 'select') {
    const optList = (f.options || '').split(',').map(o => {
      const parts = o.split('|');
      const val = parts[0];
      const lbl = parts[1] || parts[0];
      return `<option value="${val}">${lbl}</option>`;
    }).join('');
    inputHTML = `
      <select id="book-${f.id}" ${requiredAttr}>
        ${optList}
      </select>
    `;
  } else if (f.type === 'date') {
    const todayStr = new Date().toISOString().substring(0, 10);
    inputHTML = `<input type="date" id="book-${f.id}" min="${todayStr}" ${requiredAttr}>`;
  } else {
    inputHTML = `<input type="${f.type}" id="book-${f.id}" placeholder="${f.placeholder || ''}" ${requiredAttr}>`;
  }
  
  return `
    <div class="form-group ${halfClass}" style="margin-bottom: 0; width: 100%;">
      <label for="book-${f.id}">${f.label}${requiredStar}</label>
      ${inputHTML}
    </div>
  `;
}

// ==================== [C] ESTIMATE & BOOKING VIEW ====================
function getBookingHTML() {
  // Ensure state.eventType matches a valid code in EVENT_TYPES
  if (!EVENT_TYPES.some(t => t.code === state.eventType) && EVENT_TYPES.length > 0) {
    state.eventType = EVENT_TYPES[0].code;
  }

  // Option item templates
  const optionListHTML = Object.values(EXTRA_OPTIONS).map(opt => {
    const isChecked = state.selectedOptions.includes(opt.id) ? 'checked-active' : '';
    const checkedAttr = state.selectedOptions.includes(opt.id) ? 'checked' : '';
    const formattedPrice = opt.type === 'perGuest' ? `1인당 ${opt.price.toLocaleString()}원` : `회당 ${opt.price.toLocaleString()}원`;
    
    return `
      <label class="option-checkbox-label ${isChecked}" id="lbl-${opt.id}">
        <input type="checkbox" class="option-checkbox-input" id="opt-${opt.id}" data-id="${opt.id}" ${checkedAttr}>
        <div class="option-custom-box"></div>
        <div class="option-label-wrap">
          <span class="option-name font-serif">${opt.name}</span>
          <span class="option-price">${formattedPrice}</span>
          <span style="font-size:0.75rem; color: var(--text-muted); display:block; margin-top:0.2rem; font-weight:normal;">${opt.desc}</span>
        </div>
      </label>
    `;
  }).join('');

  // Event types templates
  const eventTypesHTML = EVENT_TYPES.map(type => {
    const isActive = state.eventType === type.code ? 'active' : '';
    return `<button type="button" class="event-type-btn ${isActive}" data-type="${type.code}">${type.label}</button>`;
  }).join('');

  // Slider settings
  const minGuests = SLIDER_SETTINGS.min || 10;
  const maxGuests = SLIDER_SETTINGS.max || 200;
  const stepGuests = SLIDER_SETTINGS.step || 5;
  if (state.guestCount < minGuests) state.guestCount = minGuests;
  if (state.guestCount > maxGuests) state.guestCount = maxGuests;

  // Dynamic fields compiler
  const enabledFields = BOOKING_FIELDS.filter(f => f.enabled);
  let fieldsHTML = '';
  
  let i = 0;
  while (i < enabledFields.length) {
    const f1 = enabledFields[i];
    
    if (f1.width === 'half' && i + 1 < enabledFields.length && enabledFields[i + 1].width === 'half') {
      const f2 = enabledFields[i + 1];
      fieldsHTML += `
        <div class="form-group-row">
          ${renderSingleFieldHTML(f1, 'half')}
          ${renderSingleFieldHTML(f2, 'half')}
        </div>
      `;
      i += 2;
    } else {
      fieldsHTML += `
        <div class="form-group">
          ${renderSingleFieldHTML(f1, 'full')}
        </div>
      `;
      i += 1;
    }
  }

  return `
    <section class="section-padding container-inner">
      <div class="section-header">
        <span class="section-title-sub">REALTIME ESTIMATE & RESERVATION</span>
        <h2 class="section-title font-serif">실시간 견적 계산 및 예약 신청</h2>
      </div>
 
      <div class="booking-layout">
        <!-- Left Side: Interactive Estimate Inputs & Booking Form -->
        <div class="booking-form-panel">
          <div class="booking-steps-section">
            
            <!-- Step 1: Event Details & slider -->
            <div>
              <h3 class="booking-sub-title font-serif">01. 행사 유형 및 참석 인원 설정</h3>
              
              <div class="form-group" style="margin-bottom: 2.5rem;">
                <label>행사의 성격</label>
                <div class="event-type-grid">
                  ${eventTypesHTML}
                </div>
              </div>
 
              <div class="form-group slider-group">
                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                  <label for="booking-guests">참석 보증 인원</label>
                  <div class="slider-count-bubble" id="slider-val-bubble">${state.guestCount}명</div>
                </div>
                <input type="range" class="guest-range-slider" id="booking-guests" min="${minGuests}" max="${maxGuests}" step="${stepGuests}" value="${state.guestCount}">
                <div class="slider-labels">
                  <span>최소 ${minGuests}명</span>
                  <span>${Math.floor((minGuests + maxGuests) / 2)}명</span>
                  <span>최대 ${maxGuests}명</span>
                </div>
              </div>
            </div>
 
            <!-- Step 2: Course Selection -->
            <div>
              <h3 class="booking-sub-title font-serif">02. 요금제 및 코스 메뉴 선택</h3>
              <div class="course-choice-grid">
                ${COURSES.map(course => {
                  const isActive = state.selectedCourse === course.code ? 'active' : '';
                  return `
                    <button type="button" class="course-choice-btn ${isActive}" data-course="${course.code}">
                      <span class="choice-title font-serif">${course.title.split(' (')[0]}</span>
                      <span class="choice-price">인당 ${course.price.toLocaleString()}원</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
 
            <!-- Step 3: Additional Custom Options -->
            <div>
              <h3 class="booking-sub-title font-serif">03. 요리소리 명품 옵션 추가</h3>
              <div class="options-checklist">
                ${optionListHTML}
              </div>
            </div>
 
            <!-- Step 4: User Info Reservation Form -->
            <div>
              <h3 class="booking-sub-title font-serif">04. 예약 신청자 인적 사항</h3>
              <form id="yori-booking-form">
                ${fieldsHTML}
              </form>
            </div>
 
          </div>
        </div>
 
        <!-- Right Side: Real-time Invoice sticky summary panel -->
        <div class="invoice-panel" id="booking-invoice-panel">
          <!-- Dynamic invoice breakdown populated by JS -->
        </div>
      </div>
    </section>
  `;
}

function updateInvoice() {
  const panel = document.getElementById('booking-invoice-panel');
  if (!panel) return;

  const guests = state.guestCount;
  const courseCode = state.selectedCourse;
  const courseName = courseCode === 'sori' ? '소리 코스(Standard)' : courseCode === 'premium' ? '요리 코스(Premium)' : '명품 코스(Luxury)';
  const courseUnitPrice = COURSE_PRICES[courseCode];
  const totalCoursePrice = courseUnitPrice * guests;

  // Additional options pricing
  let totalOptionsPrice = 0;
  const optionBreakdowns = [];

  state.selectedOptions.forEach(optId => {
    const optObj = EXTRA_OPTIONS[optId];
    if (optObj) {
      let price = 0;
      if (optObj.type === 'perGuest') {
        price = optObj.price * guests;
      } else {
        price = optObj.price;
      }
      totalOptionsPrice += price;
      optionBreakdowns.push({
        name: optObj.name,
        price: price
      });
    }
  });

  const totalBeforeVat = totalCoursePrice + totalOptionsPrice;
  const vat = Math.floor(totalBeforeVat * 0.1);
  const grandTotal = totalBeforeVat + vat;

  const activeEvent = EVENT_TYPES.find(t => t.code === state.eventType);
  const eventLabel = activeEvent ? activeEvent.label : state.eventType;
  const format = (num) => num.toLocaleString() + '원';

  panel.innerHTML = `
    <h3 class="invoice-title font-serif">요리소리 실시간 정산 명세서</h3>
    <div class="invoice-rows">
      <div class="invoice-row">
        <span>행사 구분:</span>
        <span class="invoice-row-val">${eventLabel}</span>
      </div>
      <div class="invoice-row">
        <span>참석 인원:</span>
        <span class="invoice-row-val" style="color: var(--accent);">${guests}인</span>
      </div>
      <div class="invoice-row">
        <span>코스선택:</span>
        <span class="invoice-row-val">${courseName}</span>
      </div>
      <div class="invoice-row indented">
        <span>기본 식대 단가:</span>
        <span>${format(courseUnitPrice)}</span>
      </div>
      <div class="invoice-row indented">
        <span>기본 식대 합계:</span>
        <span>${format(totalCoursePrice)}</span>
      </div>

      ${optionBreakdowns.length > 0 ? `<div class="invoice-row" style="margin-top:0.5rem; font-weight:600;"><span>추가 선택 옵션:</span></div>` : ''}
      ${optionBreakdowns.map(opt => `
        <div class="invoice-row indented">
          <span>${opt.name}:</span>
          <span>${format(opt.price)}</span>
        </div>
      `).join('')}

      <div class="invoice-row" style="margin-top:1rem; border-top:1px dashed var(--primary-light); padding-top:1rem;">
        <span>공급 가액:</span>
        <span>${format(totalBeforeVat)}</span>
      </div>
      <div class="invoice-row">
        <span>부가가치세 (10%):</span>
        <span>${format(vat)}</span>
      </div>
      
      <div class="invoice-row total">
        <span class="font-serif">예상 결제 금액</span>
        <span class="invoice-row-val">${format(grandTotal)}</span>
      </div>
    </div>

    <button type="button" class="btn-invoice-submit font-serif" id="btn-submit-booking-invoice">예약 신청 및 결제하기</button>
    <p class="invoice-notice">예약하기를 클릭하시면 모의 안전 결제창이 팝업되며 카드 결제 후 즉시 예약이 확정됩니다.</p>
  `;

  // Bind booking submit
  document.getElementById('btn-submit-booking-invoice').addEventListener('click', triggerPaymentSimulator);
}

function bindBookingEvents() {
  // Slider guestCount update
  const slider = document.getElementById('booking-guests');
  const bubble = document.getElementById('slider-val-bubble');
  
  slider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    state.guestCount = val;
    bubble.textContent = `${val}명`;
    updateInvoice();
  });

  // Event Type switching
  document.querySelectorAll('.event-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.event-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.eventType = btn.getAttribute('data-type');
      updateInvoice();
    });
  });

  // Course selecting
  document.querySelectorAll('.course-choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.course-choice-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedCourse = btn.getAttribute('data-course');
      updateInvoice();
    });
  });

  // Extras options checkboxes
  document.querySelectorAll('.option-checkbox-input').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      const optId = checkbox.getAttribute('data-id');
      const label = document.getElementById(`lbl-${optId}`);
      if (checkbox.checked) {
        if (!state.selectedOptions.includes(optId)) {
          state.selectedOptions.push(optId);
        }
        label.classList.add('checked-active');
      } else {
        state.selectedOptions = state.selectedOptions.filter(id => id !== optId);
        label.classList.remove('checked-active');
      }
      updateInvoice();
    });
  });

  // Address Select change detection & Detail toggle
  const addressSelect = document.getElementById('book-address');
  if (addressSelect) {
    const detailContainer = document.getElementById('address-detail-wrap');
    
    // Auto status initialization
    if (detailContainer) {
      detailContainer.style.display = addressSelect.value === 'custom' ? 'block' : 'none';
      const detailInput = document.getElementById('book-address-detail');
      if (detailInput) {
        detailInput.required = addressSelect.value === 'custom';
      }
    }
    
    addressSelect.addEventListener('change', (e) => {
      if (detailContainer) {
        detailContainer.style.display = e.target.value === 'custom' ? 'block' : 'none';
        const detailInput = document.getElementById('book-address-detail');
        if (detailInput) {
          detailInput.required = e.target.value === 'custom';
          if (e.target.value === 'custom') {
            detailInput.focus();
          }
        }
      }
    });
  }

  // Time selector value synchronizer
  const customTimeSelect = document.getElementById('book-time-custom');
  const customTimeDetailWrap = document.getElementById('time-detail-wrap');
  const customTimeDetailInput = document.getElementById('book-time-detail');

  if (customTimeSelect) {
    customTimeSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      const timeInput = document.getElementById('book-time');
      
      if (val === 'custom') {
        if (customTimeDetailWrap) {
          customTimeDetailWrap.style.display = 'block';
        }
        if (customTimeDetailInput) {
          customTimeDetailInput.required = true;
          customTimeDetailInput.focus();
          if (timeInput) {
            timeInput.value = customTimeDetailInput.value;
          }
        }
      } else {
        if (customTimeDetailWrap) {
          customTimeDetailWrap.style.display = 'none';
        }
        if (customTimeDetailInput) {
          customTimeDetailInput.value = '';
          customTimeDetailInput.required = false;
        }
        if (timeInput) {
          timeInput.value = val;
        }
      }
    });
  }

  if (customTimeDetailInput) {
    customTimeDetailInput.addEventListener('input', (e) => {
      const timeInput = document.getElementById('book-time');
      if (timeInput) {
        timeInput.value = e.target.value.trim();
      }
    });
  }

  // Initialize invoice render
  updateInvoice();
}


// ==================== [D] BLOG / MAGAZINE VIEW ====================
function getBlogHTML() {
  return `
    <section class="section-padding container-inner">
      <div class="section-header">
        <span class="section-title-sub">YORISORI FOOD MAGAZINE</span>
        <h2 class="section-title font-serif">요리소리 정갈한 매거진</h2>
      </div>

      <!-- Blog search, filters & Simulated Member State Switcher -->
      <div class="blog-controls">
        <div class="blog-controls-main">
          
          <div class="blog-controls-left">
            <!-- Blog category tabs -->
            <div class="blog-tabs">
              <button class="blog-tab-btn ${state.blogFilter === 'all' ? 'active' : ''}" data-filter="all">전체보기</button>
              <button class="blog-tab-btn ${state.blogFilter === 'tip' ? 'active' : ''}" data-filter="tip">케이터링 꿀팁</button>
              <button class="blog-tab-btn ${state.blogFilter === 'recipe' ? 'active' : ''}" data-filter="recipe">전통 조리 비법</button>
              <button class="blog-tab-btn ${state.blogFilter === 'story' ? 'active' : ''}" data-filter="story">식재료 이야기</button>
              <button class="blog-tab-btn ${state.blogFilter === 'review' ? 'active' : ''}" data-filter="review">고객 리얼 후기</button>
            </div>

            <!-- Realtime keyword search input -->
            <div class="blog-search-wrap">
              <svg class="blog-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="text" class="blog-search-input" id="blog-search-bar" placeholder="글 제목, 내용 키워드 검색..." value="${state.blogSearch}">
            </div>
          </div>

          <div class="blog-controls-right">
            <!-- Premium Dynamic Blog Account Card -->
            <div id="blog-account-card-wrapper"></div>
          </div>

        </div>
      </div>

      <!-- Admin Actions Panel (Visible only to Admin Role) -->
      <div id="blog-admin-panel" class="admin-action-bar" style="display: none;">
        <button class="btn-admin-new-post font-serif" id="btn-admin-create-post">
          <span class="admin-btn-icon">✍️</span> 새 매거진 작성하기
        </button>
      </div>

      <!-- Blog grid wrapper -->
      <div class="blog-grid" id="blog-posts-grid">
        <!-- Rendered dynamically -->
      </div>
    </section>
  `;
}

function renderBlogPosts() {
  const grid = document.getElementById('blog-posts-grid');
  if (!grid) return;

  // Filter dummy posts based on category and search keywords
  const filtered = BLOG_POSTS.filter(post => {
    // Category check
    const matchesCat = state.blogFilter === 'all' || post.category === state.blogFilter;
    
    // Keyword search check (case insensitive)
    const query = state.blogSearch.toLowerCase().trim();
    const matchesQuery = query === '' || 
                         post.title.toLowerCase().includes(query) || 
                         post.summary.toLowerCase().includes(query) ||
                         post.content.toLowerCase().includes(query);
    
    return matchesCat && matchesQuery;
  });

  // Render Admin Action Panel at top
  const adminPanel = document.getElementById('blog-admin-panel');
  if (adminPanel) {
    if (state.currentUser && state.currentUser.role === 'admin') {
      adminPanel.style.display = 'flex';
    } else {
      adminPanel.style.display = 'none';
    }
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 5rem 0; background: var(--card-bg); border-radius: 12px; border: 1px dashed #e2dbca;">
        <span style="font-size: 2.5rem;">🍃</span>
        <h4 class="font-serif" style="font-size: 1.3rem; color: var(--primary); margin-top: 1rem;">일치하는 매거진 글을 찾을 수 없습니다.</h4>
        <p style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.9rem;">다른 검색 키워드를 입력해 보세요.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(post => {
    // If post isPremium but state.currentUser is null, we apply blur lockout styles!
    const isRestricted = post.isPremium && !state.currentUser;
    const blurClass = isRestricted ? 'restricted-blur' : '';
    const badgeHTML = post.isPremium 
      ? `<span class="blog-card-badge premium-badge font-serif">회원 전용 (Premium)</span>` 
      : `<span class="blog-card-badge font-serif">${post.categoryName}</span>`;

    // Render Admin control overlays if current user is admin
    const isAdmin = state.currentUser && state.currentUser.role === 'admin';
    const adminControlsHTML = isAdmin ? `
      <div class="admin-card-controls" data-post-id="${post.id}">
        <button class="btn-admin-card-edit" data-id="${post.id}">수정</button>
        <button class="btn-admin-card-delete" data-id="${post.id}">삭제</button>
      </div>
    ` : '';

    return `
      <div class="blog-card ${blurClass}" data-post-id="${post.id}" style="position: relative;">
        ${adminControlsHTML}
        ${badgeHTML}
        
        <!-- Frosted Glass Lock overlay for restricted non-members -->
        ${isRestricted ? `
          <div class="blog-card-lock-overlay modal-trigger-lock" data-post-id="${post.id}">
            <div class="lock-badge-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M12,17A2,2,0,1,0,14,19,2,2,0,0,0,12,17Zm6-9H17V6A5,5,0,0,0,7,6V8H6a3,3,0,0,0-3,3V21a3,3,0,0,0,3,3H18a3,3,0,0,0,3-3V11A3,3,0,0,0,18,8ZM9,6a3,3,0,0,1,6,0V8H9Z"/>
              </svg>
            </div>
            <span class="lock-overlay-title font-serif">회원 전용 비법 가이드</span>
            <span class="lock-overlay-desc">클릭하여 잠금을 해제해 보세요</span>
          </div>
        ` : ''}

        <div class="blog-img-wrap">
          <img src="${post.image}" alt="${post.title}" class="blog-card-img">
        </div>
        
        <div class="blog-card-body">
          <div class="blog-card-meta">
            <span>By ${post.author}</span>
            <span>•</span>
            <span>${post.date}</span>
          </div>
          <h3 class="blog-card-title font-serif">${post.title}</h3>
          <p class="blog-card-summary">${post.summary}</p>
          <button class="btn-blog-read font-serif" data-post-id="${post.id}">
            더 읽어보기 
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Bind read click events & admin buttons
  grid.querySelectorAll('.blog-card').forEach(card => {
    const postId = parseInt(card.getAttribute('data-post-id'));
    const isRestricted = BLOG_POSTS.find(p => p.id === postId).isPremium && !state.currentUser;

    if (isRestricted) {
      card.querySelector('.blog-card-lock-overlay').addEventListener('click', (e) => {
        e.stopPropagation();
        openPremiumLockModal(postId);
      });
    } else {
      card.addEventListener('click', (e) => {
        // Prevent opening reader modal when clicking on admin edit/delete controls
        if (e.target.closest('.admin-card-controls')) return;
        openBlogPostModal(postId);
      });
      card.querySelector('.btn-blog-read').addEventListener('click', (e) => {
        e.stopPropagation();
        openBlogPostModal(postId);
      });
    }
  });

  // Bind Admin Card control buttons
  if (state.currentUser && state.currentUser.role === 'admin') {
    grid.querySelectorAll('.btn-admin-card-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(btn.getAttribute('data-id'));
        openBlogEditorModal(id);
      });
    });

    grid.querySelectorAll('.btn-admin-card-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(btn.getAttribute('data-id'));
        if (confirm('이 매거진 글을 정말 삭제하시겠습니까?')) {
          deleteBlogPost(id);
        }
      });
    });
  }
}

function renderBlogAccountCard() {
  const wrapper = document.getElementById('blog-account-card-wrapper');
  if (!wrapper) return;

  const isGuest = !state.currentUser;
  const statusMessage = isGuest 
    ? '비회원은 프리미엄 레시피 열람이 제한됩니다.' 
    : `<strong>${state.currentUser.name}</strong> 님 로그인 상태입니다.`;

  wrapper.innerHTML = `
    <div class="blog-account-card">
      <div class="blog-account-header font-serif">
        🔑 멤버십 혜택 안내
      </div>
      <div class="blog-account-info-box">
        <span class="blog-account-name" style="font-size:0.9rem; color:var(--text-muted); line-height: 1.4;">${statusMessage}</span>
        <div class="membership-toggle-group">
          <button type="button" class="btn-membership-toggle ${isGuest ? 'active' : ''}" id="btn-toggle-guest">비회원</button>
          <button type="button" class="btn-membership-toggle ${!isGuest ? 'active' : ''}" id="btn-toggle-member">회원</button>
        </div>
      </div>
    </div>
  `;

  // Bind toggle events
  document.getElementById('btn-toggle-guest').addEventListener('click', () => {
    if (state.currentUser) {
      logout();
    }
  });

  document.getElementById('btn-toggle-member').addEventListener('click', () => {
    if (!state.currentUser) {
      // Automatic Login as standard test member user/1234
      login('user', '1234');
    }
  });
}

function bindBlogEvents() {
  // Render and Bind Account Card Info
  renderBlogAccountCard();

  // Search input real-time keyup filter
  const searchInput = document.getElementById('blog-search-bar');
  searchInput.addEventListener('input', (e) => {
    state.blogSearch = e.target.value;
    renderBlogPosts();
  });

  // Category tags filter buttons
  document.querySelectorAll('.blog-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.blog-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.blogFilter = btn.getAttribute('data-filter');
      renderBlogPosts();
    });
  });

  // Admin New Post trigger button
  const adminCreateBtn = document.getElementById('btn-admin-create-post');
  if (adminCreateBtn) {
    adminCreateBtn.addEventListener('click', () => {
      openBlogEditorModal(); // Call editor in Create mode
    });
  }

  // Initial render
  renderBlogPosts();
}

function openPremiumLockModal(postId) {
  const modal = document.getElementById('blog-premium-modal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // 1. Bind [로그인 및 가입하기] to switch to login modal
  const loginBtn = document.getElementById('btn-lock-login');
  const newLoginBtn = loginBtn.cloneNode(true);
  loginBtn.parentNode.replaceChild(newLoginBtn, loginBtn);
  newLoginBtn.addEventListener('click', () => {
    closeAllModals();
    setTimeout(() => {
      openAuthModal('login');
    }, 250);
  });

  // 2. Bind [1초 간편 로그인 (테스트용)] to instantly log in as user and open the post!
  const quickLoginBtn = document.getElementById('btn-lock-quick-login');
  const newQuickLoginBtn = quickLoginBtn.cloneNode(true);
  quickLoginBtn.parentNode.replaceChild(newQuickLoginBtn, quickLoginBtn);
  newQuickLoginBtn.addEventListener('click', () => {
    // 1초 간편 로그인 실행
    const users = JSON.parse(localStorage.getItem('yori_users') || '[]');
    const userAcc = users.find(u => u.username === 'user');
    if (userAcc) {
      state.currentUser = { username: userAcc.username, name: userAcc.name, role: userAcc.role };
      localStorage.setItem('yori_current_user', JSON.stringify(state.currentUser));
      updateAuthUI();
      
      // 블로그 다시 로드하고 포스트 즉시 오픈!
      renderBlogPosts();
      closeAllModals();
      setTimeout(() => {
        openBlogPostModal(postId);
      }, 300);
    }
  });
}

function openBlogPostModal(postId) {
  const post = BLOG_POSTS.find(p => p.id === postId);
  if (!post) return;

  const modal = document.getElementById('blog-detail-modal');
  const body = document.getElementById('blog-reader-body');

  const isAdmin = state.currentUser && state.currentUser.role === 'admin';
  const adminControlsHTML = isAdmin ? `
    <div class="blog-reader-admin-bar">
      <button class="btn-reader-edit" data-id="${post.id}">수정</button>
      <button class="btn-reader-delete" data-id="${post.id}">삭제</button>
    </div>
  ` : '';

  body.innerHTML = `
    <img src="${post.image}" alt="${post.title}" class="blog-reader-img">
    <div class="blog-reader-content-wrap">
      ${adminControlsHTML}
      <div class="blog-reader-meta">${post.categoryName.toUpperCase()} ARTICLE</div>
      <h2 class="blog-reader-title font-serif">${post.title}</h2>
      
      <div class="blog-reader-author-info">
        <div class="author-avatar">${post.author[0]}</div>
        <div class="author-details">
          <span class="author-name">${post.author}</span>
          <span class="post-publish-date">발행일: ${post.date} | 요리소리 공식 푸드 매거진</span>
        </div>
      </div>

      <div class="blog-reader-main-text">
        ${post.content}
      </div>
    </div>
  `;

  // Bind actions inside reader modal
  if (isAdmin) {
    body.querySelector('.btn-reader-edit').addEventListener('click', () => {
      closeAllModals();
      setTimeout(() => {
        openBlogEditorModal(post.id);
      }, 300);
    });

    body.querySelector('.btn-reader-delete').addEventListener('click', () => {
      if (confirm('이 매거진 글을 정말 삭제하시겠습니까?')) {
        closeAllModals();
        deleteBlogPost(post.id);
      }
    });
  }

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}


// ==================== [E] INTERACTIVE PAYMENT SIMULATOR ====================
let cardInputFormatListener = null;

function triggerPaymentSimulator(e) {
  e.preventDefault();

  // Validate dynamic form fields prior to checkout popup
  const enabledFields = BOOKING_FIELDS.filter(f => f.enabled);
  const customData = {};
  let missingField = null;
  
  for (const f of enabledFields) {
    const el = document.getElementById(`book-${f.id}`);
    if (el) {
      let val = el.value.trim();
      
      // Special address builder and validation
      if (f.id === 'address') {
        if (val === 'yenuPlace') {
          val = '[공간 대여] 예누 Place';
        } else if (val === 'custom') {
          const detailEl = document.getElementById('book-address-detail');
          const detailVal = detailEl ? detailEl.value.trim() : '';
          if (!detailVal) {
            missingField = { id: 'address-detail', label: '상세 출장 장소 주소', required: true };
            break;
          }
          val = `[개인 출장] ${detailVal}`;
        }
      }
      
      // Special time builder and validation
      if (f.id === 'time') {
        const customTimeSelect = document.getElementById('book-time-custom');
        if (customTimeSelect && customTimeSelect.value === 'custom') {
          const detailEl = document.getElementById('book-time-detail');
          const detailVal = detailEl ? detailEl.value.trim() : '';
          if (!detailVal) {
            missingField = { id: 'time-detail', label: '상세 식사 시작 시간', required: true };
            break;
          }
          val = detailVal;
        }
      }
      
      if (f.required && !val) {
        missingField = f;
        break;
      }
      customData[f.id] = val;
    }
  }
  
  if (missingField) {
    alert(`필수 입력 항목인 [${missingField.label}] 칸을 작성해 주세요.`);
    document.getElementById('yori-booking-form').scrollIntoView({ behavior: 'smooth' });
    let focusId = `book-${missingField.id}`;
    if (missingField.id === 'address-detail') {
      focusId = 'book-address-detail';
    } else if (missingField.id === 'time-detail') {
      focusId = 'book-time-detail';
    }
    const el = document.getElementById(focusId);
    if (el) el.focus();
    return;
  }

  // Open modal
  const modal = document.getElementById('payment-modal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Setup payment form pricing
  const guests = state.guestCount;
  const courseCode = state.selectedCourse;
  const courseUnitPrice = COURSE_PRICES[courseCode];
  const totalCoursePrice = courseUnitPrice * guests;
  
  let totalOptionsPrice = 0;
  state.selectedOptions.forEach(optId => {
    const optObj = EXTRA_OPTIONS[optId];
    if (optObj) {
      totalOptionsPrice += optObj.type === 'perGuest' ? optObj.price * guests : optObj.price;
    }
  });

  const totalBeforeVat = totalCoursePrice + totalOptionsPrice;
  const grandTotal = totalBeforeVat + Math.floor(totalBeforeVat * 0.1);

  document.getElementById('pay-final-amount').textContent = grandTotal.toLocaleString() + '원';

  // Reset payment UI states
  document.getElementById('payment-form').style.display = 'block';
  document.getElementById('payment-success-screen').style.display = 'none';
  document.getElementById('payment-steps').style.display = 'none';
  document.getElementById('btn-pay-submit').disabled = false;
  document.getElementById('btn-pay-submit').textContent = '안전 결제 승인';
  
  document.getElementById('card-display-number').textContent = '•••• •••• •••• ••••';
  document.getElementById('card-display-name').textContent = 'YORI SORI GUEST';
  document.getElementById('card-display-expiry').textContent = 'MM/YY';

  // Reset forms inputs
  document.getElementById('pay-card-number').value = '';
  document.getElementById('pay-card-expiry').value = '';
  document.getElementById('pay-card-name').value = '';
  document.getElementById('pay-card-cvc').value = '';

  // Setup Live Card Updates Bindings
  setupLiveCardInputBindings();
}

function setupLiveCardInputBindings() {
  const numInput = document.getElementById('pay-card-number');
  const expInput = document.getElementById('pay-card-expiry');
  const nameInput = document.getElementById('pay-card-name');
  
  const displayNum = document.getElementById('card-display-number');
  const displayExp = document.getElementById('card-display-expiry');
  const displayName = document.getElementById('card-display-name');

  // Format Card Number (4 digit spacing: 1234 - 5678 - ...)
  numInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, ''); // Numbers only
    if (val.length > 16) val = val.substring(0, 16);
    
    // Spaced array grouping
    const matches = val.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i=0, len=match.length; i<len; i+=4) {
      parts.push(match.substring(i, i+4));
    }

    if (parts.length > 0) {
      e.target.value = parts.join(' - ');
    } else {
      e.target.value = val;
    }

    // Display sync
    let fill = e.target.value;
    if (fill === '') fill = '•••• •••• •••• ••••';
    displayNum.textContent = fill;
  });

  // Format Expiry date (MM/YY with Auto Slash)
  expInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.substring(0, 4);
    
    if (val.length >= 2) {
      e.target.value = val.substring(0, 2) + '/' + val.substring(2);
    } else {
      e.target.value = val;
    }

    let fill = e.target.value;
    if (fill === '') fill = 'MM/YY';
    displayExp.textContent = fill;
  });

  // Name updates
  nameInput.addEventListener('input', (e) => {
    let val = e.target.value.toUpperCase();
    if (val === '') val = 'YORI SORI GUEST';
    displayName.textContent = val;
  });

  // Bind Submit click to run animated progress steps
  const payForm = document.getElementById('payment-form');
  
  // Clone to avoid duplicate bindings
  const newForm = payForm.cloneNode(true);
  payForm.parentNode.replaceChild(newForm, payForm);

  newForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runPaymentAnimationFlow();
  });

  // Cancel Button Close
  document.getElementById('btn-pay-cancel').addEventListener('click', closeAllModals);
}

function runPaymentAnimationFlow() {
  const form = document.getElementById('payment-form');
  const steps = document.getElementById('payment-steps');
  const submitBtn = document.getElementById('btn-pay-submit');
  
  form.querySelectorAll('input').forEach(i => i.disabled = true);
  submitBtn.disabled = true;
  submitBtn.textContent = '모의 결제 처리 중...';

  // Open Step indicator
  steps.style.display = 'flex';
  
  const stepBar = document.getElementById('step-bar');
  const node1 = document.getElementById('step-node-1');
  const node2 = document.getElementById('step-node-2');
  const node3 = document.getElementById('step-node-3');

  // Reset steps
  node1.className = 'step-node active';
  node2.className = 'step-node';
  node3.className = 'step-node';
  stepBar.style.width = '0%';

  // Step 1: Checking Limits (1000ms delay)
  setTimeout(() => {
    node1.className = 'step-node complete';
    node2.className = 'step-node active';
    stepBar.style.width = '50%';
    submitBtn.textContent = '신용카드 한도 정보 조회 중...';

    // Step 2: Signature Validation (1200ms delay)
    setTimeout(() => {
      node2.className = 'step-node complete';
      node3.className = 'step-node active';
      stepBar.style.width = '100%';
      submitBtn.textContent = '보안 서명 해시 키 검증 중...';

      // Step 3: Authorization (1000ms delay)
      setTimeout(() => {
        node3.className = 'step-node complete';
        submitBtn.textContent = '결제 승인 완료!';

        // Finish Animation -> Transition to success screen receipt!
        setTimeout(() => {
          showReceiptScreen();
        }, 500);

      }, 1000);
    }, 1200);
  }, 1000);
}

function showReceiptScreen() {
  document.getElementById('payment-form').style.display = 'none';
  document.getElementById('payment-steps').style.display = 'none';
  document.getElementById('payment-success-screen').style.display = 'block';

  // Grab values to compile a beautiful authentic invoice
  const enabledFields = BOOKING_FIELDS.filter(f => f.enabled);
  const customData = {};
  enabledFields.forEach(f => {
    const el = document.getElementById(`book-${f.id}`);
    if (el) {
      let val = el.value.trim();
      if (f.id === 'address') {
        if (val === 'yenuPlace') {
          val = '[공간 대여] 예누 Place';
        } else if (val === 'custom') {
          const detailEl = document.getElementById('book-address-detail');
          val = detailEl ? `[개인 출장] ${detailEl.value.trim()}` : '[개인 출장]';
        }
      }
      customData[f.id] = val;
    }
  });

  const name = customData.name || '';
  const phone = customData.phone || '';
  const date = customData.date || '';
  const time = customData.time || '';
  const address = customData.address || '';
  const requests = customData.requests || '없음';

  // Calculate pricing values
  const guests = state.guestCount;
  const courseCode = state.selectedCourse;
  const courseUnitPrice = COURSE_PRICES[courseCode];
  const totalCoursePrice = courseUnitPrice * guests;
  
  let totalOptionsPrice = 0;
  const optionsArr = [];
  state.selectedOptions.forEach(optId => {
    const optObj = EXTRA_OPTIONS[optId];
    if (optObj) {
      const price = optObj.type === 'perGuest' ? optObj.price * guests : optObj.price;
      totalOptionsPrice += price;
      optionsArr.push(optObj.name);
    }
  });

  const totalBeforeVat = totalCoursePrice + totalOptionsPrice;
  const vat = Math.floor(totalBeforeVat * 0.1);
  const grandTotal = totalBeforeVat + vat;

  // Generate unique mock Transaction ID
  const txId = 'YS-' + Math.floor(Math.random() * 900000 + 100000);
  const timestamp = new Date().toLocaleString('ko-KR');

  // Push reservation item to localStorage mock DB
  const reservationItem = {
    txId,
    name,
    phone,
    date,
    time,
    address,
    requests,
    guests,
    course: courseCode,
    options: optionsArr,
    paidAmount: grandTotal,
    timestamp,
    customData // Save all dynamic fields for maximum flexibility!
  };
  state.reservations.push(reservationItem);
  localStorage.setItem('yori_reservations', JSON.stringify(state.reservations));

  // Render dynamic fields receipt details
  let dynamicFieldsReceiptHTML = '';
  enabledFields.forEach(f => {
    const val = customData[f.id];
    if (val) {
      if (f.id === 'name') {
        const phoneVal = customData.phone ? ` (${customData.phone})` : '';
        dynamicFieldsReceiptHTML += `
          <div class="receipt-row">
            <span>${f.label}:</span>
            <span style="font-weight: 600;">${val}님${phoneVal}</span>
          </div>
        `;
      } else if (f.id === 'phone') {
        // Skip phone since it's grouped with name
        if (!enabledFields.some(field => field.id === 'name')) {
          dynamicFieldsReceiptHTML += `
            <div class="receipt-row">
              <span>${f.label}:</span>
              <span style="font-weight: 600;">${val}</span>
            </div>
          `;
        }
      } else if (f.id === 'date') {
        const timeVal = customData.time ? ` | ${customData.time}` : '';
        dynamicFieldsReceiptHTML += `
          <div class="receipt-row">
            <span>${f.label}:</span>
            <span style="font-weight: 600; color: var(--point-green);">${val}${timeVal}</span>
          </div>
        `;
      } else if (f.id === 'time') {
        // Skip time since it's grouped with date
        if (!enabledFields.some(field => field.id === 'date')) {
          dynamicFieldsReceiptHTML += `
            <div class="receipt-row">
              <span>${f.label}:</span>
              <span style="font-weight: 600; color: var(--point-green);">${val}</span>
            </div>
          `;
        }
      } else {
        dynamicFieldsReceiptHTML += `
          <div class="receipt-row">
            <span>${f.label}:</span>
            <span style="font-weight: 600; text-align:right; max-width:230px;">${val}</span>
          </div>
        `;
      }
    }
  });

  // Render receipt layout
  const receipt = document.getElementById('payment-receipt');
  receipt.innerHTML = `
    <div class="receipt-row" style="font-weight: 700; color: var(--primary); border-bottom:1px solid #ebdcb7;">
      <span>주문번호: ${txId}</span>
      <span>${timestamp}</span>
    </div>
    ${dynamicFieldsReceiptHTML}
    <div class="receipt-row">
      <span>주문코스:</span>
      <span style="font-weight: 600;">${(COURSES.find(c => c.code === courseCode) || {}).title || courseCode} (${guests}인)</span>
    </div>
    ${optionsArr.length > 0 ? `
      <div class="receipt-row">
        <span>추가옵션:</span>
        <span style="font-weight: 600; text-align:right; max-width:230px;">${optionsArr.join(', ')}</span>
      </div>
    ` : ''}
    <div class="receipt-row receipt-total">
      <span>최종 승인 금액:</span>
      <span>${grandTotal.toLocaleString()}원 (VAT 포함)</span>
    </div>
  `;

  // Bind confirm exit button
  const confirmBtn = document.getElementById('btn-receipt-confirm');
  confirmBtn.addEventListener('click', () => {
    closeAllModals();
    
    // Clear booking inputs and reset estimator
    document.getElementById('yori-booking-form').reset();
    state.selectedOptions = [];
    state.guestCount = 30;
    
    // Route back to home page
    navigateTo('home');
  });
}


// ==================== [F] REUSABLE OVERLAYS & MODALS LOGIC ====================
// Close all overlay popups triggers
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-close-trigger')) {
    closeAllModals();
  }
});

function closeAllModals() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('active');
  });
  document.body.style.overflow = 'auto'; // Restore scroll
}


// ==================== [G] MEMBER SIGNUP/LOGIN & ADMIN CRUD INTEGRATION ====================

// 1. Local Database Initialization
function initUsersDB() {
  if (!localStorage.getItem('yori_users')) {
    const initialUsers = [
      { username: 'user', password: '1234', name: '일반회원', role: 'member' },
      { username: 'admin', password: '1234', name: '관리자', role: 'admin' }
    ];
    localStorage.setItem('yori_users', JSON.stringify(initialUsers));
  }
}

function initBlogPostsDB() {
  if (!localStorage.getItem('yori_blog_posts')) {
    localStorage.setItem('yori_blog_posts', JSON.stringify(BLOG_POSTS));
  }
  // Load and sync posts from localStorage
  const savedPosts = JSON.parse(localStorage.getItem('yori_blog_posts'));
  BLOG_POSTS.length = 0;
  BLOG_POSTS.push(...savedPosts);
}

function saveBlogPostsToDB() {
  localStorage.setItem('yori_blog_posts', JSON.stringify(BLOG_POSTS));
}

// 2. Authentication UI & Session Sync
function initAuthUI() {
  const headerAuth = document.getElementById('header-auth-wrapper');
  const drawerAuth = document.getElementById('drawer-auth-wrapper');
  
  if (state.currentUser) {
    const roleName = state.currentUser.role === 'admin' ? '관리자' : '일반회원';
    const roleClass = state.currentUser.role === 'admin' ? 'role-admin' : 'role-member';
    
    // Desktop Header auth view
    if (headerAuth) {
      headerAuth.innerHTML = `
        <div class="user-profile-header">
          <span class="user-name-label font-serif">
            👤 ${state.currentUser.name}
            <span class="user-role-badge ${roleClass}">${roleName}</span>
          </span>
          <button class="btn-nav-logout font-serif" id="btn-header-logout">로그아웃</button>
        </div>
      `;
      document.getElementById('btn-header-logout').addEventListener('click', logout);
    }
    
    // Mobile Drawer auth view
    if (drawerAuth) {
      drawerAuth.innerHTML = `
        <div class="drawer-auth-box">
          <div class="drawer-profile-info">
            <span class="drawer-username">👤 ${state.currentUser.name} 님</span>
            <span class="user-role-badge ${roleClass}">${roleName}</span>
          </div>
          <button class="btn-drawer-auth-action btn-drawer-logout font-serif" id="btn-drawer-logout">로그아웃</button>
        </div>
      `;
      document.getElementById('btn-drawer-logout').addEventListener('click', logout);
    }
  } else {
    // Desktop Header non-logged in view
    if (headerAuth) {
      headerAuth.innerHTML = `
        <div class="auth-nav-links font-serif">
          <button class="btn-nav-login" id="btn-header-login">로그인</button>
          <button class="btn-nav-signup" id="btn-header-signup">회원가입</button>
        </div>
      `;
      document.getElementById('btn-header-login').addEventListener('click', () => openAuthModal('login'));
      document.getElementById('btn-header-signup').addEventListener('click', () => openAuthModal('signup'));
    }
    
    // Mobile Drawer non-logged in view
    if (drawerAuth) {
      drawerAuth.innerHTML = `
        <div class="drawer-auth-box">
          <button class="btn-drawer-auth-action btn-drawer-login font-serif" id="btn-drawer-login">로그인</button>
          <button class="btn-drawer-auth-action btn-drawer-signup font-serif" id="btn-drawer-signup">회원가입</button>
        </div>
      `;
      document.getElementById('btn-drawer-login').addEventListener('click', () => { closeMobileDrawer(); openAuthModal('login'); });
      document.getElementById('btn-drawer-signup').addEventListener('click', () => { closeMobileDrawer(); openAuthModal('signup'); });
    }
  }
  
  // Update GNB navigation dynamically
  renderGNB();
}

function openAuthModal(type) {
  closeAllModals();
  if (type === 'login') {
    document.getElementById('login-modal').classList.add('active');
  } else if (type === 'signup') {
    document.getElementById('signup-modal').classList.add('active');
  }
  document.body.style.overflow = 'hidden';
}

function initAuthEvents() {
  // Test Quick 로그인 buttons
  const userQuickBtn = document.getElementById('btn-quick-login-user');
  if (userQuickBtn) {
    userQuickBtn.addEventListener('click', () => {
      login('user', '1234');
    });
  }
  
  const adminQuickBtn = document.getElementById('btn-quick-login-admin');
  if (adminQuickBtn) {
    adminQuickBtn.addEventListener('click', () => {
      login('admin', '1234');
    });
  }
  
  // Switch auth form links inside modal footers
  const goSignupBtn = document.getElementById('btn-go-signup');
  if (goSignupBtn) {
    goSignupBtn.addEventListener('click', () => openAuthModal('signup'));
  }
  
  const goLoginBtn = document.getElementById('btn-go-login');
  if (goLoginBtn) {
    goLoginBtn.addEventListener('click', () => openAuthModal('login'));
  }
  
  // Login form submit handling
  const loginForm = document.getElementById('yori-login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('login-username').value.trim();
      const passwordInput = document.getElementById('login-password').value;
      login(usernameInput, passwordInput);
    });
  }
  
  // Signup form submit handling
  const signupForm = document.getElementById('yori-signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('signup-username').value.trim();
      const nameInput = document.getElementById('signup-name').value.trim();
      const passwordInput = document.getElementById('signup-password').value;
      const confirmInput = document.getElementById('signup-password-confirm').value;
      const roleInput = document.querySelector('input[name="signup-role"]:checked').value;
      
      if (passwordInput !== confirmInput) {
        alert('비밀번호가 서로 일치하지 않습니다. 다시 입력해 주세요.');
        return;
      }
      
      signup(usernameInput, nameInput, passwordInput, roleInput);
    });
  }
}

// 3. Auth Core Methods
function login(username, password) {
  const users = JSON.parse(localStorage.getItem('yori_users') || '[]');
  const match = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  
  if (match) {
    state.currentUser = { username: match.username, name: match.name, role: match.role };
    localStorage.setItem('yori_current_user', JSON.stringify(state.currentUser));
    
    initAuthUI();
    closeAllModals();
    alert(`${match.name} 님, 정갈한 요리소리에 오신 것을 환영합니다!`);
    
    // Clear forms
    const loginForm = document.getElementById('yori-login-form');
    if (loginForm) loginForm.reset();
    
    // Auto populate booking fields if active tab is booking
    if (state.currentTab === 'booking') {
      const nameField = document.getElementById('book-name');
      if (nameField) nameField.value = state.currentUser.name;
    }
    
    // Re-render blog tab elements dynamically if currently viewing blog
    if (state.currentTab === 'blog') {
      renderBlogPosts();
      renderBlogAccountCard();
    }
  } else {
    alert('입력하신 아이디 또는 비밀번호가 등록되어 있지 않거나 잘못되었습니다.');
  }
}

function signup(username, name, password, role) {
  const users = JSON.parse(localStorage.getItem('yori_users') || '[]');
  
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    alert('이미 가입된 아이디입니다. 다른 아이디를 사용해 주세요.');
    return;
  }
  
  const newUser = { username, password, name, role };
  users.push(newUser);
  localStorage.setItem('yori_users', JSON.stringify(users));
  
  alert('성공적으로 요리소리 회원이 되셨습니다! 로그인 상태로 즉시 전환됩니다.');
  
  // Auto Session Login
  state.currentUser = { username, name, role };
  localStorage.setItem('yori_current_user', JSON.stringify(state.currentUser));
  
  initAuthUI();
  closeAllModals();
  
  // Reset sign up form
  const signupForm = document.getElementById('yori-signup-form');
  if (signupForm) signupForm.reset();
  
  if (state.currentTab === 'blog') {
    renderBlogPosts();
    renderBlogAccountCard();
  }
}

function logout() {
  state.currentUser = null;
  localStorage.removeItem('yori_current_user');
  
  initAuthUI();
  alert('로그아웃되었습니다. 방문해 주셔서 감사합니다.');
  
  if (state.currentTab === 'blog') {
    renderBlogPosts();
    renderBlogAccountCard();
  }
}

// 4. Admin Blog CRUD Handlers
function openBlogEditorModal(postId = null) {
  const modal = document.getElementById('blog-editor-modal');
  const form = document.getElementById('yori-blog-form');
  const titleEl = document.getElementById('editor-modal-title');
  const submitBtn = document.getElementById('btn-editor-submit');
  
  form.reset();
  document.getElementById('edit-post-id').value = '';
  document.getElementById('custom-image-url-group').style.display = 'none';
  document.getElementById('post-custom-image-url').value = '';
  
  let selectedImage = './assets/neat_dish.png';
  
  if (postId) {
    // EDIT MODE
    const post = BLOG_POSTS.find(p => p.id === postId);
    if (!post) return;
    
    titleEl.textContent = '매거진 글 수정 (관리자)';
    submitBtn.textContent = '수정 완료';
    
    document.getElementById('edit-post-id').value = post.id;
    document.getElementById('post-title').value = post.title;
    document.getElementById('post-category').value = post.category;
    document.getElementById('post-author').value = post.author;
    document.getElementById('post-summary').value = post.summary;
    document.getElementById('post-content').value = post.content;
    document.getElementById('post-is-premium').checked = post.isPremium;
    
    selectedImage = post.image;
  } else {
    // CREATE MODE
    titleEl.textContent = '새 매거진 글 작성 (관리자)';
    submitBtn.textContent = '매거진 등록';
    document.getElementById('post-author').value = state.currentUser ? state.currentUser.name : '요리소리 에디터';
  }
  
  // Bind save blog post
  const newForm = form.cloneNode(true);
  form.parentNode.replaceChild(newForm, form);
  newForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveBlogPost();
  });
  
  // Render Dynamic Image Selector
  renderImageSelector('post-image-selector-grid', 'post-image-select', selectedImage);
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function saveBlogPost() {
  const editIdVal = document.getElementById('edit-post-id').value;
  const title = document.getElementById('post-title').value.trim();
  const category = document.getElementById('post-category').value;
  const author = document.getElementById('post-author').value.trim();
  const summary = document.getElementById('post-summary').value.trim();
  const content = document.getElementById('post-content').value.trim();
  const isPremium = document.getElementById('post-is-premium').checked;
  
  // Resolve Image এset path
  let image = '';
  const selectedImg = document.querySelector('input[name="post-image-select"]:checked').value;
  if (selectedImg === 'custom') {
    image = document.getElementById('post-custom-image-url').value.trim() || './assets/neat_dish.png';
  } else {
    image = selectedImg;
  }
  
  const categoryMap = {
    tip: '케이터링 꿀팁',
    recipe: '전통 조리 비법',
    story: '식재료 이야기',
    review: '고객 리얼 후기'
  };
  const categoryName = categoryMap[category] || '전통 푸드 매거진';
  
  if (editIdVal) {
    // EDIT
    const id = parseInt(editIdVal);
    const index = BLOG_POSTS.findIndex(p => p.id === id);
    if (index !== -1) {
      BLOG_POSTS[index] = {
        ...BLOG_POSTS[index],
        title,
        category,
        categoryName,
        author,
        summary,
        content,
        isPremium,
        image
      };
      saveBlogPostsToDB();
      alert('매거진 콘텐츠를 완벽히 수정하였습니다.');
    }
  } else {
    // CREATE
    const newId = BLOG_POSTS.length > 0 ? Math.max(...BLOG_POSTS.map(p => p.id)) + 1 : 1;
    const date = new Date().toISOString().substring(0, 10);
    
    const newPost = {
      id: newId,
      title,
      category,
      categoryName,
      author,
      summary,
      content,
      isPremium,
      date,
      image
    };
    
    BLOG_POSTS.unshift(newPost); // Add new post at top of list
    saveBlogPostsToDB();
    alert('새로운 한식 매거진 콘텐츠가 성공적으로 등록되었습니다.');
  }
  
  closeAllModals();
  renderBlogPosts();
}

function deleteBlogPost(id) {
  const index = BLOG_POSTS.findIndex(p => p.id === id);
  if (index !== -1) {
    BLOG_POSTS.splice(index, 1);
    saveBlogPostsToDB();
    alert('해당 매거진 콘텐츠를 성공적으로 삭제하였습니다.');
    renderBlogPosts();
  }
}


// ==================== [H] ADMIN PAGE & DASHBOARD CRUD CONTROLLERS ====================

function getAdminHTML() {
  const currentTab = state.adminSubTab || 'courses';
  
  // Calculate Statistics
  const reservations = JSON.parse(localStorage.getItem('yori_reservations') || '[]');
  const totalBookings = reservations.length;
  const totalRevenue = reservations.reduce((sum, res) => sum + (res.paidAmount || 0), 0);
  
  return `
    <section class="section-padding container-inner">
      <div class="section-header">
        <span class="section-title-sub">YORISORI MANAGEMENT CENTER</span>
        <h2 class="section-title font-serif">요리소리 통합 관리자 대시보드</h2>
        <p style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.95rem;">코스 가격, 개별 메뉴, 고객 예약 로그 및 실시간 매출 정보를 총괄 관리합니다.</p>
      </div>

      <!-- Overview Stats Cards -->
      <div class="admin-stats-container">
        <div class="admin-stat-card">
          <div class="stat-icon-wrap">📅</div>
          <div class="stat-info">
            <span class="stat-label">총 누적 예약 건수</span>
            <h4 class="stat-value font-serif">${totalBookings} 건</h4>
          </div>
        </div>
        <div class="admin-stat-card">
          <div class="stat-icon-wrap" style="background: rgba(197, 168, 128, 0.1); color: var(--accent);">💰</div>
          <div class="stat-info">
            <span class="stat-label">총 누적 매출 정산</span>
            <h4 class="stat-value font-serif" style="color: var(--accent);">${totalRevenue.toLocaleString()} 원</h4>
          </div>
        </div>
      </div>

      <!-- Admin Tab Navigation -->
      <div class="admin-tab-nav font-serif">
        <button class="admin-tab-btn ${currentTab === 'courses' ? 'active' : ''}" data-admin-tab="courses">✨ 추천 코스 관리</button>
        <button class="admin-tab-btn ${currentTab === 'menus' ? 'active' : ''}" data-admin-tab="menus">🥬 개별 메뉴 관리</button>
        <button class="admin-tab-btn ${currentTab === 'reservations' ? 'active' : ''}" data-admin-tab="reservations">📜 고객 예약 및 정산 관리</button>
        <button class="admin-tab-btn ${currentTab === 'estimate' ? 'active' : ''}" data-admin-tab="estimate">📊 실시간 견적 및 옵션 설정</button>
      </div>

      <!-- Dynamic Tab Panels -->
      <div class="admin-panel-content" id="admin-panel-container">
        <!-- Rendered dynamically -->
      </div>
    </section>
  `;
}

function renderAdminDashboardPanel() {
  const container = document.getElementById('admin-panel-container');
  if (!container) return;
  
  const tab = state.adminSubTab || 'courses';
  
  if (tab === 'courses') {
    container.innerHTML = getAdminCoursesHTML();
    bindAdminCoursesEvents();
  } else if (tab === 'menus') {
    container.innerHTML = getAdminMenusHTML();
    bindAdminMenusEvents();
  } else if (tab === 'reservations') {
    container.innerHTML = getAdminReservationsHTML();
    bindAdminReservationsEvents();
  } else if (tab === 'estimate') {
    container.innerHTML = getAdminEstimateHTML();
    bindAdminEstimateEvents();
  }
}

// --- TAB 1: Admin Courses ---
function getAdminCoursesHTML() {
  return `
    <div class="admin-courses-section">
      <div class="admin-sub-header">
        <h3 class="font-serif">추천 코스 리스트</h3>
        <p>홈 화면 및 코스 안내 페이지의 3대 코스 정보를 편집합니다.</p>
      </div>
      <div class="admin-courses-grid">
        ${COURSES.map(course => `
          <div class="admin-course-row-card">
            <img src="${course.image}" alt="${course.title}" class="admin-course-img">
            <div class="admin-course-details">
              <span class="admin-course-badge">${course.badge}</span>
              <h4 class="font-serif">${course.title}</h4>
              <p class="admin-course-price">1인당 ${course.price.toLocaleString()}원</p>
              <p class="admin-course-desc">${course.desc}</p>
              <div class="admin-course-highlights">
                <strong>핵심 특징:</strong> ${course.highlights.join(', ')}
              </div>
              <button class="btn-admin-course-edit font-serif" data-course-code="${course.code}">✍️ 코스 정보 수정</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function bindAdminCoursesEvents() {
  document.querySelectorAll('.btn-admin-course-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-course-code');
      openCourseEditorModal(code);
    });
  });
}

function openCourseEditorModal(code) {
  const course = COURSES.find(c => c.code === code);
  if (!course) return;
  
  const modal = document.getElementById('course-editor-modal');
  const form = document.getElementById('yori-course-form');
  
  form.reset();
  document.getElementById('edit-course-code').value = course.code;
  document.getElementById('course-title').value = course.title;
  document.getElementById('course-badge').value = course.badge;
  document.getElementById('course-price').value = course.price;
  document.getElementById('course-desc').value = course.desc;
  document.getElementById('course-highlights').value = course.highlights.join('\n');
  document.getElementById('course-custom-image-url-group').style.display = 'none';
  document.getElementById('course-custom-image-url').value = '';
  
  // Re-bind submit to form (cloned to prevent multiple submits)
  const newForm = form.cloneNode(true);
  form.parentNode.replaceChild(newForm, form);
  
  newForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveCourseEdit();
  });
  
  // Render Dynamic Image Selector
  renderImageSelector('course-image-selector-grid', 'course-image-select', course.image);
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function saveCourseEdit() {
  const code = document.getElementById('edit-course-code').value;
  const title = document.getElementById('course-title').value.trim();
  const badge = document.getElementById('course-badge').value.trim();
  const price = parseInt(document.getElementById('course-price').value);
  const desc = document.getElementById('course-desc').value.trim();
  const highlights = document.getElementById('course-highlights').value.split('\n').map(h => h.trim()).filter(h => h !== '');
  
  let image = '';
  const selectedImg = document.querySelector('input[name="course-image-select"]:checked').value;
  if (selectedImg === 'custom') {
    image = document.getElementById('course-custom-image-url').value.trim() || './assets/neat_catering_setup.png';
  } else {
    image = selectedImg;
  }
  
  const idx = COURSES.findIndex(c => c.code === code);
  if (idx !== -1) {
    COURSES[idx] = {
      ...COURSES[idx],
      title,
      badge,
      price,
      desc,
      highlights,
      image
    };
    saveCoursesToDB();
    alert('추천 코스 정보가 실시간으로 성공적으로 반영되었습니다.');
    closeAllModals();
    
    // Dynamic refresh admin and pages
    renderAdminDashboardPanel();
  }
}


// --- TAB 2: Admin Menus ---
let activeAdminMenuCat = 'appetizer';

function getAdminMenusHTML() {
  return `
    <div class="admin-menus-section">
      <div class="admin-sub-header-row">
        <div class="admin-sub-header">
          <h3 class="font-serif">개별 메뉴 단품 관리</h3>
          <p>카테고리별 개별 한식 요리를 조회하고 추가/수정/삭제합니다.</p>
        </div>
        <button class="btn-admin-add-menu font-serif" id="btn-admin-add-menu-item">➕ 새 요리 추가</button>
      </div>

      <!-- Categories Sub-tabs -->
      <div class="admin-menu-tabs font-serif">
        <button class="admin-menu-tab-btn ${activeAdminMenuCat === 'appetizer' ? 'active' : ''}" data-admin-cat="appetizer">전채 요리</button>
        <button class="admin-menu-tab-btn ${activeAdminMenuCat === 'main' ? 'active' : ''}" data-admin-cat="main">메인 요리</button>
        <button class="admin-menu-tab-btn ${activeAdminMenuCat === 'side' ? 'active' : ''}" data-admin-cat="side">정찬 & 식사</button>
        <button class="admin-menu-tab-btn ${activeAdminMenuCat === 'dessert' ? 'active' : ''}" data-admin-cat="dessert">전통 디저트</button>
      </div>

      <!-- Menus Item Grid -->
      <div class="admin-menus-grid">
        ${(MENU_ITEMS[activeAdminMenuCat] || []).length === 0 ? `
          <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 0; border: 1px dashed #ebdcb7; background: #fffcf8; border-radius: 12px;">
            <span style="font-size: 2.5rem;">🥬</span>
            <h4 class="font-serif" style="margin-top: 1rem; color: var(--primary);">등록된 요리가 없습니다.</h4>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-top:0.3rem;">오른쪽 위의 [새 요리 추가] 버튼을 눌러보세요.</p>
          </div>
        ` : (MENU_ITEMS[activeAdminMenuCat] || []).map(item => `
          <div class="admin-menu-card-item">
            <img src="${item.image}" alt="${item.title}" class="admin-menu-card-img">
            <div class="admin-menu-card-body">
              <h4 class="font-serif">${item.title}</h4>
              <p class="admin-menu-item-desc">${item.desc}</p>
              <div class="admin-menu-item-ingredients">
                <strong>원재료:</strong> ${item.ingredients}
              </div>
              <div class="admin-menu-card-actions">
                <button class="btn-admin-menu-item-edit" data-item-id="${item.id}">수정</button>
                <button class="btn-admin-menu-item-delete" data-item-id="${item.id}">삭제</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function bindAdminMenusEvents() {
  // Category switching
  document.querySelectorAll('.admin-menu-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeAdminMenuCat = btn.getAttribute('data-admin-cat');
      const container = document.getElementById('admin-panel-container');
      if (container) {
        container.innerHTML = getAdminMenusHTML();
        bindAdminMenusEvents();
      }
    });
  });

  // Add Item trigger
  document.getElementById('btn-admin-add-menu-item').addEventListener('click', () => {
    openMenuItemEditorModal();
  });

  // Edit Item trigger
  document.querySelectorAll('.btn-admin-menu-item-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-item-id');
      openMenuItemEditorModal(id);
    });
  });

  // Delete Item trigger
  document.querySelectorAll('.btn-admin-menu-item-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-item-id');
      if (confirm('이 개별 요리를 갤러리에서 영구히 삭제하시겠습니까?')) {
        deleteMenuItem(id);
      }
    });
  });
}

function openMenuItemEditorModal(itemId = null) {
  const modal = document.getElementById('menu-item-editor-modal');
  const form = document.getElementById('yori-menu-item-form');
  const titleEl = document.getElementById('menu-item-modal-title');
  const submitBtn = document.getElementById('btn-menu-item-submit');
  
  form.reset();
  document.getElementById('edit-menu-item-id').value = '';
  document.getElementById('menu-item-custom-image-url-group').style.display = 'none';
  document.getElementById('menu-item-custom-image-url').value = '';
  
  let selectedImage = './assets/neat_dish.png';
  
  if (itemId) {
    // EDIT MODE
    const item = ALL_MENU_ITEMS.find(i => i.id === itemId);
    if (!item) return;
    
    titleEl.textContent = '개별 상세 메뉴 수정 (관리자)';
    submitBtn.textContent = '메뉴 수정 완료';
    
    document.getElementById('edit-menu-item-id').value = item.id;
    document.getElementById('menu-item-title').value = item.title;
    document.getElementById('menu-item-category').value = item.category;
    document.getElementById('menu-item-desc').value = item.desc;
    document.getElementById('menu-item-ingredients').value = item.ingredients;
    
    selectedImage = item.image;
  } else {
    // CREATE MODE
    titleEl.textContent = '개별 상세 메뉴 등록 (관리자)';
    submitBtn.textContent = '메뉴 신규 저장';
    document.getElementById('menu-item-category').value = activeAdminMenuCat;
  }
  
  // Clone to avoid multiple binds
  const newForm = form.cloneNode(true);
  form.parentNode.replaceChild(newForm, form);
  
  newForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveMenuItem();
  });
  
  // Render Dynamic Image Selector
  renderImageSelector('menu-item-image-selector-grid', 'menu-item-image-select', selectedImage);
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function saveMenuItem() {
  const editIdVal = document.getElementById('edit-menu-item-id').value;
  const title = document.getElementById('menu-item-title').value.trim();
  const category = document.getElementById('menu-item-category').value;
  const desc = document.getElementById('menu-item-desc').value.trim();
  const ingredients = document.getElementById('menu-item-ingredients').value.trim();
  
  let image = '';
  const selectedImg = document.querySelector('input[name="menu-item-image-select"]:checked').value;
  if (selectedImg === 'custom') {
    image = document.getElementById('menu-item-custom-image-url').value.trim() || './assets/neat_dish.png';
  } else {
    image = selectedImg;
  }
  
  if (editIdVal) {
    // EDIT
    const index = ALL_MENU_ITEMS.findIndex(i => i.id === editIdVal);
    if (index !== -1) {
      ALL_MENU_ITEMS[index] = {
        ...ALL_MENU_ITEMS[index],
        title,
        category,
        desc,
        ingredients,
        image
      };
      saveMenuItemsToDB();
      alert('해당 개별 단품 요리가 성공적으로 수정되었습니다.');
    }
  } else {
    // CREATE
    const prefix = category === 'appetizer' ? 'a' : category === 'main' ? 'm' : category === 'side' ? 's' : 'd';
    const catItems = ALL_MENU_ITEMS.filter(i => i.id.startsWith(prefix));
    const ids = catItems.map(i => parseInt(i.id.substring(1))).filter(Number.isInteger);
    const maxVal = ids.length > 0 ? Math.max(...ids) : 0;
    const newId = prefix + (maxVal + 1);
    
    const newItem = {
      id: newId,
      title,
      category,
      desc,
      ingredients,
      image
    };
    
    ALL_MENU_ITEMS.push(newItem);
    saveMenuItemsToDB();
    alert('새로운 개별 요리가 갤러리에 정상 등록되었습니다.');
  }
  
  closeAllModals();
  activeAdminMenuCat = category; // Switch active tab to saved category
  renderAdminDashboardPanel();
}

function deleteMenuItem(id) {
  const index = ALL_MENU_ITEMS.findIndex(i => i.id === id);
  if (index !== -1) {
    ALL_MENU_ITEMS.splice(index, 1);
    saveMenuItemsToDB();
    alert('요리가 성공적으로 삭제되었습니다.');
    renderAdminDashboardPanel();
  }
}


// --- TAB 3: Admin Reservations ---
function getAdminReservationsHTML() {
  const reservations = JSON.parse(localStorage.getItem('yori_reservations') || '[]');
  
  return `
    <div class="admin-reservations-section">
      <div class="admin-sub-header">
        <h3 class="font-serif">고객 예약 및 정산 정보 일람</h3>
        <p>실시간 모의결제 시뮬레이터를 통과한 예약 데이터베이스의 내역을 모니터링합니다.</p>
      </div>

      ${reservations.length === 0 ? `
        <div style="text-align: center; padding: 5rem 0; border: 1px dashed #ebdcb7; background: #fffcf8; border-radius: 12px;">
          <span style="font-size: 2.5rem;">🍃</span>
          <h4 class="font-serif" style="margin-top: 1rem; color: var(--primary);">누적 적재된 고객 예약이 없습니다.</h4>
          <p style="color: var(--text-muted); font-size: 0.85rem; margin-top:0.3rem;">[실시간 견적 • 예약] 탭에서 가상 3D 결제를 1회 완료하고 돌아와 보세요.</p>
        </div>
      ` : `
        <div class="admin-table-wrapper">
          <table class="admin-reservations-table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>예약자명 (연락처)</th>
                <th>행사 희망일시</th>
                <th>배송 장소</th>
                <th>주문 코스 요금제</th>
                <th>선택 옵션</th>
                <th>결제 금액 (VAT)</th>
                <th>특이사항</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              ${reservations.map(res => {
                const courseObj = COURSES.find(c => c.code === res.course);
                const courseTitle = courseObj ? courseObj.title.split(' (')[0] : res.course;
                
                // Compile custom dynamic fields description
                let customFieldsSummary = '';
                if (res.customData) {
                  customFieldsSummary = Object.keys(res.customData).map(k => {
                    const fieldObj = BOOKING_FIELDS.find(f => f.id === k);
                    const label = fieldObj ? fieldObj.label : k;
                    const val = res.customData[k];
                    if (val) {
                      return `• ${label}: ${val}`;
                    }
                    return '';
                  }).filter(line => line !== '').join('<br>');
                } else {
                  customFieldsSummary = `• 특이사항: ${res.requests || '없음'}`;
                }
                
                return `
                  <tr data-tx-id="${res.txId}">
                    <td><span class="tx-id-badge font-serif">${res.txId}</span></td>
                    <td><strong>${res.name}</strong><br><span style="font-size:0.75rem; color:#888;">${res.phone}</span></td>
                    <td style="color: var(--point-green); font-weight:600;">${res.date}<br><span style="font-size:0.75rem; font-weight:normal;">${res.time}</span></td>
                    <td><div class="table-text-cell truncate" title="${res.address}">${res.address}</div></td>
                    <td><strong>${courseTitle}</strong><br><span style="font-size:0.8rem; color:#555;">${res.guests}인 기준</span></td>
                    <td><div class="table-text-cell" style="font-size:0.75rem; color:#666;">${res.options.length > 0 ? res.options.join(', ') : '없음'}</div></td>
                    <td><span class="table-paid-price font-serif">${res.paidAmount.toLocaleString()}원</span></td>
                    <td><div class="table-text-cell note" style="max-height: 80px; overflow-y: auto; font-size:0.75rem; color:#555; white-space:normal; line-height:1.4;" title="${customFieldsSummary.replace(/<br>/g, '\n')}">${customFieldsSummary || '• 내역 없음'}</div></td>
                    <td>
                      <button class="btn-admin-cancel-reservation font-serif" data-tx-id="${res.txId}">예약 취소</button>
                    </td>
                  </tr>
                `;
              }).reverse().join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function bindAdminReservationsEvents() {
  document.querySelectorAll('.btn-admin-cancel-reservation').forEach(btn => {
    btn.addEventListener('click', () => {
      const txId = btn.getAttribute('data-tx-id');
      if (confirm(`경고: 주문번호 ${txId} 고객의 예약을 완전히 취소하고 환불 처리하시겠습니까?`)) {
        cancelReservation(txId);
      }
    });
  });
}

function cancelReservation(txId) {
  let reservations = JSON.parse(localStorage.getItem('yori_reservations') || '[]');
  const idx = reservations.findIndex(r => r.txId === txId);
  if (idx !== -1) {
    reservations.splice(idx, 1);
    localStorage.setItem('yori_reservations', JSON.stringify(reservations));
    state.reservations = reservations; // State sync
    alert('해당 고객의 예약이 완전히 취소 및 정산 제외 처리되었습니다.');
    
    // Re-render admin view to refresh stats and tables
    navigateTo('admin');
  }
}

// --- TAB 4: Admin Estimate Range & Options ---
function getAdminEstimateHTML() {
  const slider = SLIDER_SETTINGS;
  
  return `
    <div class="admin-estimate-section">
      <!-- Section 1: Range Slider Bounds -->
      <div class="admin-sub-card">
        <div class="admin-sub-header">
          <h3 class="font-serif">👥 고객 인원수 슬라이더 범위 설정</h3>
          <p>실시간 견적 계산기에서 하객이 조절할 수 있는 인원수 슬라이더의 범위를 직접 구성합니다.</p>
        </div>
        <form id="slider-settings-form" class="editor-form" style="margin-top: 1.5rem;">
          <div class="form-group-row">
            <div class="form-group-quarter">
              <label for="slider-min" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); display: block; margin-bottom: 0.4rem;">최소 인원 (명)</label>
              <input type="number" id="slider-min" value="${slider.min || 10}" min="1" required style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid #ebdcb7; background: #fff;">
            </div>
            <div class="form-group-quarter">
              <label for="slider-max" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); display: block; margin-bottom: 0.4rem;">최대 인원 (명)</label>
              <input type="number" id="slider-max" value="${slider.max || 200}" min="1" required style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid #ebdcb7; background: #fff;">
            </div>
            <div class="form-group-quarter">
              <label for="slider-step" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); display: block; margin-bottom: 0.4rem;">조절 단위 (명)</label>
              <input type="number" id="slider-step" value="${slider.step || 5}" min="1" required style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid #ebdcb7; background: #fff;">
            </div>
            <div class="form-group-quarter">
              <label for="slider-default" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); display: block; margin-bottom: 0.4rem;">기본값 인원수 (명)</label>
              <input type="number" id="slider-default" value="${slider.defaultVal || 30}" min="1" required style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid #ebdcb7; background: #fff;">
            </div>
          </div>
          <div style="text-align: right; margin-top: 1.5rem;">
            <button type="submit" class="btn-admin-save font-serif">💾 슬라이더 범위 저장</button>
          </div>
        </form>
      </div>

      <!-- Section 2: Event Types CRUD -->
      <div class="admin-sub-card">
        <div class="admin-sub-header">
          <h3 class="font-serif">🎉 행사 유형 카테고리 관리</h3>
          <p>실시간 견적 페이지에서 고객이 선택하는 행사 카테고리(예: 하우스 웨딩, 기업 연찬회 등)를 구성합니다.</p>
        </div>
        <div class="event-types-management">
          <div class="event-types-list-grid">
            ${EVENT_TYPES.map((et, idx) => `
              <div class="event-type-edit-card" data-index="${idx}">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <span style="font-size:0.75rem; color:var(--text-muted); font-family: monospace; font-weight: 600;">코드: ${et.code}</span>
                  <button type="button" class="btn-et-delete" data-code="${et.code}" style="background: none; border: none; color: #d9534f; cursor: pointer; font-size: 1.1rem; padding: 0;" title="행사유형 삭제">🗑️</button>
                </div>
                <input type="text" class="input-et-label" data-code="${et.code}" value="${et.label}" placeholder="행사명 입력" required>
              </div>
            `).join('')}
          </div>

          <!-- Form to add new Event Type -->
          <form id="add-event-type-form" class="editor-form" style="margin-top: 2rem; padding: 1.5rem; background: #fffdfb; border: 1px solid #ebdcb7; border-radius: 8px;">
            <h4 class="font-serif" style="margin-bottom: 1rem; color: var(--primary); font-size: 1rem; font-weight: 600;">➕ 새 행사 유형 카테고리 추가</h4>
            <div class="form-group-row" style="margin-bottom: 0; align-items: flex-end; display: flex; gap: 1rem; flex-wrap: wrap;">
              <div class="form-group half" style="margin-bottom: 0; flex: 1; min-width: 200px;">
                <label for="new-et-code" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); display: block; margin-bottom: 0.4rem;">고유 영문 코드</label>
                <input type="text" id="new-et-code" placeholder="예: seminar" required style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid #ebdcb7; background: #fff;">
              </div>
              <div class="form-group half" style="margin-bottom: 0; flex: 1; min-width: 200px;">
                <label for="new-et-label" style="font-size: 0.85rem; font-weight: 600; color: var(--primary); display: block; margin-bottom: 0.4rem;">행사 유형 이름</label>
                <input type="text" id="new-et-label" placeholder="예: 임원 세미나 리셉션" required style="width: 100%; padding: 0.8rem; border-radius: 8px; border: 1px solid #ebdcb7; background: #fff;">
              </div>
              <button type="submit" class="btn-admin-save font-serif" style="height: 44px; padding: 0 1.8rem; border-radius: 8px;">추가하기</button>
            </div>
          </form>
          <div style="text-align: right; margin-top: 1.5rem;">
            <button type="button" id="btn-save-event-types" class="btn-admin-save font-serif">💾 행사 유형 명칭 수정사항 저장</button>
          </div>
        </div>
      </div>

      <!-- Section 3: Premium Options CRUD -->
      <div class="admin-sub-card">
        <div class="admin-sub-header-row" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div class="admin-sub-header">
            <h3 class="font-serif">🍷 추가 명품 옵션 서비스 관리</h3>
            <p>견적서에서 고객이 체크할 수 있는 현장 추가 셰프 서비스, 전통주 페어링 등의 고급 항목을 관리합니다.</p>
          </div>
          <button type="button" class="btn-admin-add-option font-serif" id="btn-admin-add-option">➕ 새 옵션 추가</button>
        </div>
        
        <div class="admin-table-wrapper" style="margin-top: 1.5rem; overflow-x: auto;">
          <table class="admin-reservations-table">
            <thead>
              <tr>
                <th>코드</th>
                <th>옵션명</th>
                <th>가격 모델</th>
                <th>단가</th>
                <th>설명</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              ${Object.values(EXTRA_OPTIONS).length === 0 ? `
                <tr>
                  <td colspan="6" style="text-align:center; padding: 3rem 0; color:var(--text-muted);">등록된 명품 옵션이 없습니다.</td>
                </tr>
              ` : Object.values(EXTRA_OPTIONS).map(opt => `
                <tr>
                  <td><span class="tx-id-badge font-serif" style="background:#f4f0e6; color:var(--primary); border: 1px solid #ebdcb7;">${opt.id}</span></td>
                  <td><strong>${opt.name}</strong></td>
                  <td>
                    <span class="badge-role ${opt.type === 'fixed' ? 'role-admin' : 'role-member'}" style="font-size:0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; display: inline-block;">
                      ${opt.type === 'fixed' ? 'Fixed (회당 고정)' : 'Per-Guest (1인당)'}
                    </span>
                  </td>
                  <td><strong style="color:var(--point-red); font-size: 0.95rem;">${opt.price.toLocaleString()}원</strong></td>
                  <td><div class="table-text-cell" style="max-width: 250px; font-size:0.8rem; color:#666; white-space: normal; line-height: 1.4;" title="${opt.desc}">${opt.desc}</div></td>
                  <td>
                    <div style="display: flex; gap: 0.4rem;">
                      <button type="button" class="btn-admin-opt-edit" data-opt-id="${opt.id}">수정</button>
                      <button type="button" class="btn-admin-opt-delete" data-opt-id="${opt.id}" style="padding: 0.3rem 0.6rem; font-size: 0.75rem; background: #d9534f; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 600;">삭제</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Section 4: Booking Form Fields CRUD -->
      <div class="admin-sub-card" style="margin-top: 2rem;">
        <div class="admin-sub-header-row" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div class="admin-sub-header">
            <h3 class="font-serif">📋 예약 신청자 인적 사항 입력 항목 설정</h3>
            <p>실시간 예약 신청 시 고객에게 요청할 입력 양식 필드(예약자명, 연락처, 회사명 등)를 직접 커스텀 수정하고 관리합니다.</p>
          </div>
          <button type="button" class="btn-admin-add-option font-serif" id="btn-admin-add-field" style="background: var(--accent);">➕ 새 입력 항목 추가</button>
        </div>
        
        <div class="admin-table-wrapper" style="margin-top: 1.5rem; overflow-x: auto;">
          <table class="admin-reservations-table">
            <thead>
              <tr>
                <th>코드 (ID)</th>
                <th>항목 명칭 (Label)</th>
                <th>유형</th>
                <th>너비</th>
                <th>필수 여부</th>
                <th>노출 상태</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              ${BOOKING_FIELDS.map(f => `
                <tr>
                  <td><span class="tx-id-badge font-serif" style="background:#f4f0e6; color:var(--primary); border: 1px solid #ebdcb7;">${f.id}</span></td>
                  <td><strong>${f.label}</strong></td>
                  <td><span style="font-family: monospace; font-size: 0.85rem; font-weight: 600; color:#555;">${f.type}</span></td>
                  <td><span style="font-size:0.85rem; color:#666;">${f.width === 'half' ? 'Half (2열 배치)' : 'Full (1열 배치)'}</span></td>
                  <td>
                    <span style="font-size:0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; display: inline-block; background: ${f.required ? 'rgba(217, 83, 79, 0.1); color: #d9534f;' : '#f5f5f5; color: #777;'}">
                      ${f.required ? '필수 입력' : '선택 입력'}
                    </span>
                  </td>
                  <td>
                    <span style="font-size:0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; display: inline-block; background: ${f.enabled ? 'rgba(91, 112, 101, 0.1); color: var(--point-green);' : '#f5f5f5; color: #777;'}">
                      ${f.enabled ? '👀 예약창 노출' : '❌ 숨김 상태'}
                    </span>
                  </td>
                  <td>
                    <div style="display: flex; gap: 0.4rem;">
                      <button type="button" class="btn-admin-field-edit" data-field-id="${f.id}" style="padding: 0.3rem 0.6rem; font-size: 0.75rem; background: #fcfaf5; border: 1px solid var(--accent); color: var(--accent-dark); border-radius: 4px; cursor: pointer; font-weight: 600;">수정</button>
                      <button type="button" class="btn-admin-field-delete" data-field-id="${f.id}" style="padding: 0.3rem 0.6rem; font-size: 0.75rem; background: #d9534f; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 600;">삭제</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function bindAdminEstimateEvents() {
  // 1. Save slider settings
  const sliderForm = document.getElementById('slider-settings-form');
  if (sliderForm) {
    sliderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const min = parseInt(document.getElementById('slider-min').value);
      const max = parseInt(document.getElementById('slider-max').value);
      const step = parseInt(document.getElementById('slider-step').value);
      const defaultVal = parseInt(document.getElementById('slider-default').value);
      
      if (min >= max) {
        alert('최소 인원이 최대 인원보다 크거나 같을 수 없습니다.');
        return;
      }
      if (defaultVal < min || defaultVal > max) {
        alert('기본 인원값은 최소인원과 최대인원 범위 내여야 합니다.');
        return;
      }
      
      SLIDER_SETTINGS.min = min;
      SLIDER_SETTINGS.max = max;
      SLIDER_SETTINGS.step = step;
      SLIDER_SETTINGS.defaultVal = defaultVal;
      
      saveEstimateDB();
      alert('참석 인원수 슬라이더 범위 설정이 성공적으로 저장되었습니다.');
      renderAdminDashboardPanel();
    });
  }

  // 2. Add event type
  const addEtForm = document.getElementById('add-event-type-form');
  if (addEtForm) {
    addEtForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('new-et-code').value.trim().toLowerCase();
      const label = document.getElementById('new-et-label').value.trim();
      
      if (!code || !label) return;
      
      if (EVENT_TYPES.some(t => t.code === code)) {
        alert('이미 존재하는 고유 영문 코드입니다.');
        return;
      }
      
      EVENT_TYPES.push({ code, label });
      saveEstimateDB();
      alert('새로운 행사 유형 카테고리가 정상 등록되었습니다.');
      renderAdminDashboardPanel();
    });
  }

  // 3. Save event types label edits
  const saveEtBtn = document.getElementById('btn-save-event-types');
  if (saveEtBtn) {
    saveEtBtn.addEventListener('click', () => {
      let updated = false;
      document.querySelectorAll('.input-et-label').forEach(input => {
        const code = input.getAttribute('data-code');
        const label = input.value.trim();
        if (code && label) {
          const type = EVENT_TYPES.find(t => t.code === code);
          if (type && type.label !== label) {
            type.label = label;
            updated = true;
          }
        }
      });
      
      if (updated) {
        saveEstimateDB();
        alert('행사 유형 명칭이 성공적으로 수정 저장되었습니다.');
      } else {
        alert('변경 사항이 없습니다.');
      }
      renderAdminDashboardPanel();
    });
  }

  // 4. Delete event type
  document.querySelectorAll('.btn-et-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      if (confirm(`이 행사 유형('${code}')을 삭제하시겠습니까?`)) {
        const idx = EVENT_TYPES.findIndex(t => t.code === code);
        if (idx !== -1) {
          EVENT_TYPES.splice(idx, 1);
          saveEstimateDB();
          alert('행사 유형이 성공적으로 삭제되었습니다.');
          renderAdminDashboardPanel();
        }
      }
    });
  });

  // 5. Add new premium option
  const addOptBtn = document.getElementById('btn-admin-add-option');
  if (addOptBtn) {
    addOptBtn.addEventListener('click', () => {
      openOptionEditorModal();
    });
  }

  // 6. Edit premium option
  document.querySelectorAll('.btn-admin-opt-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const optId = btn.getAttribute('data-opt-id');
      openOptionEditorModal(optId);
    });
  });

  // 7. Delete premium option
  document.querySelectorAll('.btn-admin-opt-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const optId = btn.getAttribute('data-opt-id');
      if (confirm(`이 추가 옵션('${optId}') 서비스를 영구히 삭제하시겠습니까?`)) {
        deleteOptionItem(optId);
      }
    });
  });

  // 8. Add new booking field
  const addFieldBtn = document.getElementById('btn-admin-add-field');
  if (addFieldBtn) {
    addFieldBtn.addEventListener('click', () => {
      openFieldEditorModal();
    });
  }

  // 9. Edit booking field
  document.querySelectorAll('.btn-admin-field-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const fieldId = btn.getAttribute('data-field-id');
      openFieldEditorModal(fieldId);
    });
  });

  // 10. Delete booking field
  document.querySelectorAll('.btn-admin-field-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const fieldId = btn.getAttribute('data-field-id');
      deleteFieldItem(fieldId);
    });
  });
}

function openFieldEditorModal(fieldId = null) {
  const modal = document.getElementById('field-editor-modal');
  const form = document.getElementById('yori-field-form');
  const titleEl = document.getElementById('field-modal-title');
  const submitBtn = document.getElementById('btn-field-submit');
  
  form.reset();
  document.getElementById('edit-field-id-key').value = '';
  document.getElementById('field-id').disabled = false;
  document.getElementById('field-options-group').style.display = 'none';
  
  const isDefaultField = fieldId && ['name', 'phone', 'date', 'time', 'address', 'requests'].includes(fieldId);
  
  if (fieldId) {
    // EDIT MODE
    const f = BOOKING_FIELDS.find(item => item.id === fieldId);
    if (!f) return;
    
    titleEl.textContent = '예약 입력 항목 수정 (관리자)';
    submitBtn.textContent = '입력 항목 수정 완료';
    
    document.getElementById('edit-field-id-key').value = f.id;
    document.getElementById('field-id').value = f.id;
    
    if (isDefaultField) {
      document.getElementById('field-id').disabled = true; // Block ID editing for default fields
    }
    
    document.getElementById('field-label').value = f.label;
    document.getElementById('field-type').value = f.type;
    document.getElementById('field-width').value = f.width;
    document.getElementById('field-placeholder').value = f.placeholder || '';
    document.getElementById('field-required').checked = f.required;
    document.getElementById('field-enabled').checked = f.enabled;
    
    if (f.type === 'select') {
      document.getElementById('field-options-group').style.display = 'block';
      document.getElementById('field-options').value = f.options || '';
    }
  } else {
    // CREATE MODE
    titleEl.textContent = '예약 입력 항목 등록 (관리자)';
    submitBtn.textContent = '입력 항목 신규 저장';
  }
  
  // Clone form to clear event listeners
  const newForm = form.cloneNode(true);
  form.parentNode.replaceChild(newForm, form);
  
  // Setup type toggle listener on new form elements
  const typeSelect = newForm.querySelector('#field-type');
  const optionsGroup = newForm.querySelector('#field-options-group');
  typeSelect.addEventListener('change', (e) => {
    if (e.target.value === 'select') {
      optionsGroup.style.display = 'block';
    } else {
      optionsGroup.style.display = 'none';
    }
  });
  
  newForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveFieldItem();
  });
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function saveFieldItem() {
  const editIdVal = document.getElementById('edit-field-id-key').value;
  const id = document.getElementById('field-id').value.trim();
  const label = document.getElementById('field-label').value.trim();
  const type = document.getElementById('field-type').value;
  const width = document.getElementById('field-width').value;
  const placeholder = document.getElementById('field-placeholder').value.trim();
  const required = document.getElementById('field-required').checked;
  const enabled = document.getElementById('field-enabled').checked;
  const options = document.getElementById('field-options').value.trim();
  
  if (!id || !label) {
    alert('모든 필수 항목을 입력해주세요.');
    return;
  }
  
  if (type === 'select' && !options) {
    alert('드롭다운(select) 유형은 선택지 목록을 최소 1개 이상 입력하셔야 합니다.');
    return;
  }
  
  if (editIdVal) {
    // EDIT
    const index = BOOKING_FIELDS.findIndex(item => item.id === editIdVal);
    if (index !== -1) {
      BOOKING_FIELDS[index] = {
        ...BOOKING_FIELDS[index],
        label,
        type,
        width,
        placeholder,
        required,
        enabled,
        options: type === 'select' ? options : ''
      };
      saveEstimateDB();
      alert('예약 입력 항목이 성공적으로 수정되었습니다.');
    }
  } else {
    // CREATE
    if (BOOKING_FIELDS.some(item => item.id === id)) {
      alert('이미 존재하는 입력 필드 고유 키입니다. 다른 영문 ID를 입력해주세요.');
      return;
    }
    
    const newField = {
      id,
      label,
      type,
      width,
      placeholder,
      required,
      enabled,
      options: type === 'select' ? options : ''
    };
    BOOKING_FIELDS.push(newField);
    saveEstimateDB();
    alert('새로운 예약 입력 항목이 성공적으로 등록되었습니다.');
  }
  
  closeAllModals();
  renderAdminDashboardPanel();
}

function deleteFieldItem(fieldId) {
  const isDefaultField = ['name', 'phone', 'date', 'time', 'address', 'requests'].includes(fieldId);
  if (isDefaultField) {
    alert('기본 시스템 입력 필드는 삭제가 불가능합니다. 예약 창에서 안 보이게 하려면 [수정]을 누르신 뒤 [예약 신청 화면에 노출] 체크를 해제해 주세요.');
    return;
  }
  
  if (confirm(`정말로 이 입력 항목('${fieldId}')을 삭제하시겠습니까? 관련 데이터 유지가 안전하지 않을 수 있습니다.`)) {
    const idx = BOOKING_FIELDS.findIndex(item => item.id === fieldId);
    if (idx !== -1) {
      BOOKING_FIELDS.splice(idx, 1);
      saveEstimateDB();
      alert('입력 항목이 성공적으로 삭제되었습니다.');
      renderAdminDashboardPanel();
    }
  }
}

function openOptionEditorModal(optionId = null) {
  const modal = document.getElementById('option-editor-modal');
  const form = document.getElementById('yori-option-form');
  const titleEl = document.getElementById('option-modal-title');
  const submitBtn = document.getElementById('btn-option-submit');
  
  form.reset();
  document.getElementById('edit-option-id').value = '';
  document.getElementById('option-code').disabled = false;
  
  if (optionId) {
    // EDIT MODE
    const opt = EXTRA_OPTIONS[optionId];
    if (!opt) return;
    
    titleEl.textContent = '추가 명품 옵션 수정 (관리자)';
    submitBtn.textContent = '옵션 수정 완료';
    
    document.getElementById('edit-option-id').value = opt.id;
    document.getElementById('option-code').value = opt.id;
    document.getElementById('option-code').disabled = true; // primary key code lock
    document.getElementById('option-name').value = opt.name;
    document.getElementById('option-type').value = opt.type;
    document.getElementById('option-price').value = opt.price;
    document.getElementById('option-desc').value = opt.desc;
  } else {
    // CREATE MODE
    titleEl.textContent = '추가 명품 옵션 등록 (관리자)';
    submitBtn.textContent = '옵션 신규 저장';
  }
  
  // Clone form to clear event listeners
  const newForm = form.cloneNode(true);
  form.parentNode.replaceChild(newForm, form);
  
  newForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveOptionItem();
  });
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function saveOptionItem() {
  const editIdVal = document.getElementById('edit-option-id').value;
  const code = document.getElementById('option-code').value.trim();
  const name = document.getElementById('option-name').value.trim();
  const type = document.getElementById('option-type').value;
  const price = parseInt(document.getElementById('option-price').value);
  const desc = document.getElementById('option-desc').value.trim();
  
  if (!code || !name || isNaN(price)) {
    alert('모든 값을 정확히 입력해주세요.');
    return;
  }
  
  if (editIdVal) {
    // EDIT
    if (EXTRA_OPTIONS[editIdVal]) {
      EXTRA_OPTIONS[editIdVal] = {
        id: editIdVal,
        name,
        type,
        price,
        desc
      };
      saveEstimateDB();
      alert('명품 옵션이 성공적으로 수정되었습니다.');
    }
  } else {
    // CREATE
    if (EXTRA_OPTIONS[code]) {
      alert('이미 존재하는 고유 코드입니다. 다른 코드를 사용하세요.');
      return;
    }
    EXTRA_OPTIONS[code] = {
      id: code,
      name,
      type,
      price,
      desc
    };
    saveEstimateDB();
    alert('새로운 명품 옵션이 정상 등록되었습니다.');
  }
  
  closeAllModals();
  renderAdminDashboardPanel();
}

function deleteOptionItem(optionId) {
  if (EXTRA_OPTIONS[optionId]) {
    delete EXTRA_OPTIONS[optionId];
    saveEstimateDB();
    alert('해당 명품 옵션이 정상 삭제되었습니다.');
    renderAdminDashboardPanel();
  }
}

function bindAdminEvents() {
  // Tab switching
  document.querySelectorAll('[data-admin-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab-nav button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.adminSubTab = btn.getAttribute('data-admin-tab');
      renderAdminDashboardPanel();
    });
  });

  // Initial draw
  renderAdminDashboardPanel();
}
