/* =========================================================
   노릇노릇 NOROOT — 사이트 데이터
   상품 · 매장 정보를 한 곳에서 관리합니다.
   (메뉴 · 상품 상세 · 장바구니 · 검색 · 예약 페이지가 함께 사용)
   ========================================================= */
window.NR_DATA = (function () {
  'use strict';

  /* ---------- 카테고리 ---------- */
  const CATEGORIES = [
    { id: 'all',    label: '전체' },
    { id: 'bread',  label: '식빵 · 바게트' },
    { id: 'pastry', label: '페이스트리' },
    { id: 'cake',   label: '케이크' },
    { id: 'baked',  label: '구움과자' },
    { id: 'gift',   label: '선물세트' },
    { id: 'season', label: '시즌 한정' },
  ];

  /* ---------- 상품 ----------
     id        : 주소에 쓰이는 고유값 (product.html?id=...)
     cats      : 속한 카테고리 (여러 개 가능)
     badge     : 카드 좌상단 뱃지 (없으면 생략)
     price     : 판매가 / orig : 정가 (할인 시) / rate : 할인율
     img       : 대표 이미지 / img2 : 두 번째 이미지 (상세 썸네일)
     newRank   : 신상품순 정렬용 (숫자가 클수록 최신)
     keywords  : 검색에만 쓰이는 추가 단어 (화면에 표시되지 않음)
  */
  const PRODUCTS = [
    {
      id: 'milk-bread', name: '우유 식빵', cats: ['bread'], badge: 'BEST',
      desc: '국산 우유로 촉촉하게 구운 결이 살아있는 식빵',
      price: 6500, img: 'images/우유식빵.png', newRank: 2,
      weight: '450g (1개)', storage: '실온 2일 · 냉동 2주',
      ingredients: '밀가루(국산), 우유, 버터, 설탕, 천연 발효종, 소금', allergy: '밀, 우유 함유',
      release: '매일 07:00 출고',
    },
    {
      id: 'chestnut-bread', name: '밤 식빵', cats: ['bread', 'season'], badge: '시즌 한정',
      desc: '달콤한 보늬밤을 듬뿍 넣은 겨울 식빵',
      price: 7500, img: 'images/밤_식빵.png', newRank: 10,
      weight: '480g (1개)', storage: '실온 2일 · 냉동 2주',
      ingredients: '밀가루(국산), 보늬밤, 우유, 버터, 설탕, 천연 발효종', allergy: '밀, 우유 함유',
      release: '매일 14:00 출고',
    },
    {
      id: 'wheat-campagne', name: '통밀 깜빠뉴', cats: ['bread'],
      desc: '천연 발효종으로 구운 고소한 시골빵',
      price: 8000, img: 'images/통밀깜빠뉴.png', img2: 'images/화덕속_깜빠뉴.png', newRank: 3,
      weight: '600g (1개)', storage: '실온 3일 · 냉동 3주',
      ingredients: '통밀가루(국산), 밀가루(국산), 천연 발효종, 소금', allergy: '밀 함유',
      release: '매일 14:00 출고',
    },
    {
      id: 'baguette', name: '전통 바게트', cats: ['bread'],
      desc: '겉은 바삭, 속은 쫄깃한 프랑스식 바게트',
      price: 4000, img: 'images/전통바게트.png', newRank: 1,
      weight: '250g (1개)', storage: '실온 1일 · 냉동 2주',
      ingredients: '밀가루(국산), 천연 발효종, 소금, 물', allergy: '밀 함유',
      release: '매일 07:00 출고',
    },
    {
      id: 'croissant', name: '버터 크루아상', cats: ['pastry'], badge: 'BEST',
      desc: '프랑스산 버터를 27겹 접어 바삭하게',
      longDesc: '프랑스산 고메 버터를 27겹으로 접어 72시간 저온 숙성했습니다. 겉은 바삭하게 부서지고 속은 촉촉한 결이 살아있는 노릇노릇의 대표 페이스트리예요.',
      price: 4200, img: 'images/버터크루아상_도마.png', img2: 'images/버터크루아상_접시.png', newRank: 5,
      weight: '90g (1개)', storage: '실온 1일 · 냉동 2주 (데울 때 180℃ 오븐 3분)',
      ingredients: '밀가루(국산), 프랑스산 버터, 우유, 설탕, 천연 발효종, 소금', allergy: '밀, 우유, 계란 함유',
      release: '매일 09:00 출고',
      detail: {
        title: '27겹, 버터가 만드는 결',
        text: '새벽 4시부터 반죽을 접고 쉬게 하기를 반복합니다.\n시간을 아끼지 않은 만큼 한 입 베어 물면 버터 향이 가득 퍼져요.',
        points: [
          ['프랑스산 고메 버터', '풍미가 진한 AOP 등급 버터만 사용해요.'],
          ['72시간 저온 숙성', '천천히 숙성해 속이 편안하고 결이 살아있어요.'],
          ['매일 오전 9시 출고', '가장 바삭한 상태로 맛볼 수 있는 시간이에요.'],
        ],
      },
    },
    {
      id: 'pain-au-chocolat', name: '뺑오쇼콜라', cats: ['pastry'], badge: 'NEW',
      desc: '진한 다크 초콜릿을 품은 페이스트리', keywords: '크루아상 반죽 초코',
      price: 4500, img: 'images/뺑오쇼콜라.png', newRank: 9,
      weight: '95g (1개)', storage: '실온 1일 · 냉동 2주',
      ingredients: '밀가루(국산), 프랑스산 버터, 다크 초콜릿, 우유, 설탕', allergy: '밀, 우유, 대두 함유',
      release: '매일 09:00 출고',
    },
    {
      id: 'salt-bread', name: '소금빵', cats: ['pastry'], badge: 'HOT',
      desc: '겉은 바삭, 속은 버터 향 가득한 스테디셀러',
      price: 3000, img: 'images/소금빵_도마.png', img2: 'images/소금빵_접시.png', newRank: 8,
      weight: '80g (1개)', storage: '실온 1일 · 냉동 2주',
      ingredients: '밀가루(국산), 버터, 우유, 게랑드 소금, 천연 발효종', allergy: '밀, 우유 함유',
      release: '매일 11:00 출고',
    },
    {
      id: 'anbutter', name: '앙버터', cats: ['pastry'],
      desc: '팥앙금과 고메 버터를 넣은 바게트',
      price: 4800, img: 'images/앙버터.png', newRank: 4,
      weight: '160g (1개)', storage: '냉장 1일',
      ingredients: '밀가루(국산), 국산 팥앙금, 고메 버터, 천연 발효종', allergy: '밀, 우유 함유',
      release: '매일 11:00 출고',
    },
    {
      id: 'basque-cheesecake', name: '바스크 치즈케이크', cats: ['cake'], badge: 'SALE',
      desc: '진하고 꾸덕한 크림치즈의 풍미',
      price: 7800, orig: 8500, rate: 8, img: 'images/바스크치즈케이크.png', newRank: 6,
      weight: '1조각 (120g)', storage: '냉장 3일',
      ingredients: '크림치즈, 생크림, 계란, 설탕, 밀가루(국산)', allergy: '밀, 우유, 계란 함유',
      release: '매일 16:00 출고',
    },
    {
      id: 'strawberry-cake', name: '딸기 생크림 케이크', cats: ['cake', 'season'], badge: '시즌 한정',
      desc: '제철 딸기를 가득 올린 홀케이크 (1호)',
      price: 38000, img: 'images/메뉴_시즌배너_딸기케이크.png', newRank: 11, reserveOnly: true,
      weight: '1호 (지름 15cm)', storage: '냉장 1일',
      ingredients: '제철 딸기, 동물성 생크림, 계란, 밀가루(국산), 설탕', allergy: '밀, 우유, 계란 함유',
      release: '3일 전 예약 주문',
    },
    {
      id: 'financier', name: '휘낭시에', cats: ['baked'],
      desc: '태운 버터로 구운 진한 구움과자',
      price: 2800, img: 'images/휘낭시에.png', newRank: 7,
      weight: '45g (1개)', storage: '실온 5일',
      ingredients: '버터, 아몬드 가루, 계란 흰자, 설탕, 밀가루(국산)', allergy: '밀, 우유, 계란, 견과류 함유',
      release: '매일 16:00 출고',
    },
    {
      id: 'gift-set', name: '구움과자 선물세트', cats: ['baked', 'gift'],
      desc: '휘낭시에·마들렌·쿠키 12구 세트',
      price: 24000, img: 'images/구움과자선물세트.png', newRank: 0,
      weight: '12구 (약 540g)', storage: '실온 7일',
      ingredients: '버터, 밀가루(국산), 계란, 설탕, 아몬드 가루', allergy: '밀, 우유, 계란, 견과류 함유',
      release: '1일 전 예약 주문',
    },
  ];

  /* ---------- 매장 ---------- */
  const STORES = [
    { id: 'main', name: '노릇노릇 본점', page: 'stores.html', hours: '화–일 08:00 – 20:00', tel: '000-0000-0000' },
    { id: 'second', name: '노릇노릇 2호점', page: 'store2.html', hours: '매일 09:00 – 21:00', tel: '000-0000-0001' },
    { id: 'third', name: '노릇노릇 3호점', page: 'store3.html', hours: '매일 10:00 – 21:00', tel: '000-0000-0002' },
  ];


  /* ---------- 공지사항 ----------
     pinned: 상단 고정 / isNew: 제목 옆 N 표시 / body: 상세 본문 (없으면 기본 문구)
  */
  const NOTICES = [
    { id: 24, pinned: true, cat: '공지', title: '12월 연말 영업시간 및 휴무 안내', date: '2026.12.08', views: 1204, img: 'images/매장_본점.png',
      body: [
        '안녕하세요, 노릇노릇입니다.\n한 해 동안 노릇노릇을 찾아주신 모든 분들께 진심으로 감사드립니다.\n연말을 맞아 아래와 같이 일부 매장의 영업시간이 변경되오니 방문에 참고 부탁드립니다.',
        { title: '변경 영업시간 (전 매장 동일)', head: ['날짜', '요일', '영업시간'], rows: [
          ['12월 24일', '목요일', '08:00 – 22:00 (연장 영업)', 'accent'],
          ['12월 25일', '금요일', '10:00 – 18:00'],
          ['12월 31일', '목요일', '08:00 – 18:00'],
          ['1월 1일', '금요일', '휴무', 'sale'],
          ['1월 2일', '토요일', '정상 영업 08:00 – 20:00'],
        ] },
        '크리스마스 케이크는 12월 20일까지 예약 주문으로만 판매되며, 현장 구매는 수량이 한정되어 있습니다.\n새해에도 매일 아침 정직하게 구운 빵으로 찾아뵙겠습니다. 감사합니다.',
      ] },
    { id: 23, pinned: true, cat: '이벤트', title: '겨울 시즌 한정 메뉴 예약 주문 10% 할인', date: '2026.12.01', views: 2381, link: 'event.html',
      summary: '버터 크루아상, 뺑오쇼콜라 등 페이스트리 메뉴도 할인 대상에 포함돼요.' },
    { id: 22, pinned: true, cat: '공지', title: '개인정보처리방침 개정 안내 (2026.12.15 시행)', date: '2026.11.20', views: 532, link: 'privacy.html' },
    { id: 21, cat: '안내', title: '3호점 그랜드 오픈 안내', date: '2026.11.15', views: 1876, isNew: true, img: 'images/매장_3호점.png' },
    { id: 20, cat: '안내', title: '크리스마스 케이크 예약 일정 안내', date: '2026.11.10', views: 2045 },
    { id: 19, cat: '이벤트', title: '인스타그램 팔로우 이벤트 당첨자 발표', date: '2026.11.03', views: 964 },
    { id: 18, cat: '안내', title: '11월 정기 휴무일 안내', date: '2026.10.28', views: 611 },
    { id: 17, cat: '메뉴', title: '신메뉴 뺑오쇼콜라 출시', date: '2026.10.20', views: 1322, img: 'images/뺑오쇼콜라.png' },
    { id: 16, cat: '안내', title: '본점 주차 이용 안내', date: '2026.10.12', views: 487 },
    { id: 15, cat: '이벤트', title: '가을 구움과자 선물세트 사전 예약', date: '2026.09.25', views: 1105, img: 'images/구움과자선물세트.png' },
    { id: 14, cat: '메뉴', title: '밤 식빵 시즌 판매 시작', date: '2026.09.15', views: 1430, img: 'images/밤_식빵.png' },
    { id: 13, cat: '안내', title: '추석 연휴 영업시간 안내', date: '2026.09.08', views: 1012 },
    { id: 12, cat: '안내', title: '2호점 리뉴얼 공사 안내', date: '2026.08.20', views: 702 },
    { id: 11, cat: '이벤트', title: '여름 베이킹 클래스 모집', date: '2026.07.28', views: 1288 },
    { id: 10, cat: '메뉴', title: '소금빵 굽는 시간 변경 안내', date: '2026.07.10', views: 845 },
    { id: 9, cat: '안내', title: '예약 주문 시스템 점검 안내', date: '2026.06.22', views: 390 },
  ];

  /* ---------- 자주 묻는 질문 ---------- */
  const FAQ_CATS = [
    { id: 'all', label: '전체' },
    { id: 'order', label: '주문 · 예약' },
    { id: 'pickup', label: '픽업' },
    { id: 'product', label: '제품 · 보관' },
    { id: 'store', label: '매장' },
    { id: 'member', label: '회원' },
  ];
  const FAQS = [
    { id: 'deadline', cat: 'order', q: '예약 주문은 언제까지 가능한가요?', a: '일반 상품은 픽업 1일 전 18:00까지, 케이크와 20개 이상 대량 주문은 픽업 3일 전까지 예약하실 수 있어요. 예약 주문 페이지에서 날짜별로 가능한 시간을 확인해 주세요.' },
    { id: 'change', cat: 'order', q: '예약 변경이나 취소는 어떻게 하나요?', a: '주문조회 페이지에서 예약 번호로 조회한 뒤 픽업 1일 전 18:00까지 직접 취소할 수 있어요. 날짜나 상품을 바꾸고 싶으시면 기존 예약을 취소하고 새로 예약해 주세요.' },
    { id: 'late', cat: 'pickup', q: '픽업 시간을 놓치면 어떻게 되나요?', a: '예약 시간으로부터 1시간까지는 매장에서 보관해 드려요. 이후에는 품질 유지를 위해 폐기될 수 있으니, 늦어지실 땐 매장으로 미리 연락 주세요.' },
    { id: 'keep', cat: 'product', q: '당일 구매한 빵은 어떻게 보관하나요?', a: '당일 드실 빵은 실온에 두시고, 그 이상 보관하실 땐 한 번 먹을 만큼 잘라 냉동해 주세요. 드시기 전 180℃ 오븐에 3~5분 데우면 갓 구운 식감이 살아나요.' },
    { id: 'allergy', cat: 'product', q: '알레르기 성분 정보는 어디서 확인하나요?', a: '모든 제품의 알레르기 유발 성분은 상품 상세 페이지의 ‘영양 · 알레르기 정보’ 탭과 매장 진열대 안내문에서 확인하실 수 있어요.' },
    { id: 'parking', cat: 'store', q: '주차가 가능한가요?', a: '본점은 매장 앞 2대, 2호점은 건물 지하 주차장(1시간 무료)을 이용하실 수 있어요. 3호점은 인근 공영주차장을 이용해 주세요.' },
    { id: 'group', cat: 'store', q: '단체 주문이나 답례품 주문도 가능한가요?', a: '20개 이상 단체 주문과 답례품 포장은 픽업 3일 전까지 예약 주문 또는 1:1 문의로 신청해 주세요. 수량에 따라 맞춤 견적을 안내해 드려요.' },
    { id: 'point', cat: 'member', q: '회원 등급과 적립 혜택이 궁금해요.', a: '회원으로 예약 주문하시면 결제 금액의 3%가 적립되고, 연간 구매 금액에 따라 등급별 생일 쿠폰과 시즌 메뉴 우선 예약 혜택을 드려요.' },
    { id: 'proxy', cat: 'pickup', q: '다른 사람이 대신 픽업해도 되나요?', a: '네, 가능해요. 매장에서 예약 번호 또는 예약자 연락처를 말씀해 주시면 대리 픽업하실 수 있어요.' },
    { id: 'cart', cat: 'order', q: '장바구니에 담은 상품은 얼마나 보관되나요?', a: '장바구니는 사용하시는 브라우저에 저장되어, 직접 비우기 전까지 그대로 남아 있어요. 다른 기기에서는 보이지 않으니 참고해 주세요.' },
    { id: 'vegan', cat: 'product', q: '우유나 버터가 들어가지 않은 빵도 있나요?', a: '전통 바게트와 통밀 깜빠뉴는 밀가루, 물, 소금, 천연 발효종만으로 만들어요. 다만 같은 공간에서 우유·버터를 사용하는 제품도 함께 만들고 있어요.' },
    { id: 'password', cat: 'member', q: '비밀번호를 잊어버렸어요.', a: '로그인 화면의 ‘비밀번호 찾기’에서 아이디와 가입한 이메일을 입력하시면 비밀번호를 다시 설정하실 수 있어요.' },
  ];

  /* ---------- 이벤트 ---------- */
  const EVENTS = [
    { id: 'winter-sale', title: '겨울 시즌 한정 메뉴 예약 주문 10% 할인', start: '2026-12-01', end: '2026-12-31', img: 'images/갤러리_딸기케이크_겨울.png', link: 'menu.html?cat=season' },
    { id: 'xmas-cake', title: '크리스마스 케이크 사전 예약', start: '2026-11-20', end: '2026-12-20', img: 'images/카테고리_케이크_선물세트.png', link: 'reservation.html?item=strawberry-cake' },
    { id: 'store3-open', title: '3호점 오픈 기념 소금빵 1+1', start: '2026-11-15', end: '2026-12-15', img: 'images/매장_3호점.png', link: 'store3.html' },
    { id: 'insta', title: '인스타그램 팔로우 & 리그램 이벤트', start: '2026-10-20', end: '2026-11-02', img: 'images/갤러리_소금빵_라떼.png' },
    { id: 'gift-early', title: '가을 구움과자 선물세트 얼리버드', start: '2026-09-20', end: '2026-10-05', img: 'images/갤러리_구움과자_플레이트.png' },
    { id: 'bread-alarm', title: '빵 나오는 시간 알림 신청 이벤트', start: '2026-09-01', end: '2026-09-30', img: 'images/카테고리_식빵_바게트.png' },
    { id: 'summer-class', title: '여름 베이킹 클래스 모집', start: '2026-07-01', end: '2026-07-25', img: 'images/베이커_반죽넣기.png' },
    { id: 'summer-drink', title: '여름 음료 세트 할인', start: '2026-06-10', end: '2026-06-30', img: 'images/갤러리_소시지빵_아이스커피.png' },
  ];

  /* html/ 폴더의 페이지에서 열리면 이미지 경로 앞에 ../ 를 붙입니다. */
  if (/\/html\/[^/]*$/.test(location.pathname)) {
    [...PRODUCTS, ...NOTICES, ...EVENTS].forEach((o) => {
      ['img', 'img2'].forEach((k) => { if (o[k]) o[k] = '../' + o[k]; });
    });
  }

  return {
    CATEGORIES,
    FAQ_CATS,
    FAQS,
    EVENTS,
    NOTICES,
    getNotice: (id) => NOTICES.find((n) => String(n.id) === String(id)),
    PRODUCTS,
    STORES,
    getProduct: (id) => PRODUCTS.find((p) => p.id === id),
    getStore: (id) => STORES.find((s) => s.id === id),
  };
})();
