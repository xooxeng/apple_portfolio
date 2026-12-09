/* ===== 설정 ===== */
const LOADING_TIME = 1800;   // CSS의 load-progress 애니메이션(1.8s)과 같게 유지

const wrap = document.getElementById('wrap');
const mainScreen = document.getElementById('main');
const cards = [...document.querySelectorAll('.project-card')];
const projectTitle = document.querySelector('.project-title');

let loadingTimer;
let screenTransitionTimer;
let currentIndex = 0;        // 처음에 가운데 오는 카드 (ORB LENS)

/* ===== 1920x1080 화면 크기에 맞춰 스케일 ===== */
function fitScreen() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  wrap.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

/* ===== 화면 전환 ===== */
function showScreen(id) {
  const nextScreen = document.getElementById(id);
  if (!nextScreen) return;

  const currentScreen = document.querySelector('.screen.active');
  if (currentScreen === nextScreen) return;

  clearTimeout(screenTransitionTimer);
  document.querySelectorAll('.screen.is-leaving').forEach(screen => {
    screen.classList.remove('is-leaving');
  });

  nextScreen.classList.remove('is-leaving');
  nextScreen.classList.add('active');

  if (!currentScreen) return;

  currentScreen.classList.remove('active');
  currentScreen.classList.add('is-leaving');

  screenTransitionTimer = setTimeout(() => {
    currentScreen.classList.remove('is-leaving');
  }, 500);
}

/* ===== 메인 메뉴: 로딩 후 이동 ===== */
function startLoading(targetId) {
  if (mainScreen.classList.contains('is-loading')) return;   // 중복 클릭 방지

  mainScreen.classList.add('is-loading');

  clearTimeout(loadingTimer);
  loadingTimer = setTimeout(() => {
    mainScreen.classList.remove('is-loading');   // 메인으로 돌아와도 메뉴가 보이도록 초기화
    showScreen(targetId);
  }, LOADING_TIME);
}

/* ===== 프로젝트 카드 캐러셀 ===== */
function updateCarousel() {
  const positions = ['is-active', 'is-next', 'is-far', 'is-prev'];

  cards.forEach((card, index) => {
    const offset = (index - currentIndex + cards.length) % cards.length;
    card.classList.remove(...positions);
    card.classList.add(positions[offset]);
  });

  projectTitle.textContent = cards[currentIndex].dataset.title;
}

function moveProject(direction) {
  currentIndex = (currentIndex + direction + cards.length) % cards.length;
  updateCarousel();
}

/* ===== 이벤트 ===== */
window.addEventListener('resize', fitScreen);

// 메인 메뉴 (로딩 후 이동)
document.querySelectorAll('.main-menu a').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    startLoading(link.dataset.goto);
  });
});

// 프로젝트 카드: 옆 카드는 가운데로, 가운데 카드는 상세 화면으로
cards.forEach((card, index) => {
  card.addEventListener('click', () => {
    if (index === currentIndex) {
      showScreen(card.dataset.goto);
    } else {
      currentIndex = index;
      updateCarousel();
    }
  });
});

// 이전 / 다음 화살표
document.querySelectorAll('[data-move]').forEach(button => {
  button.addEventListener('click', () => moveProject(Number(button.dataset.move)));
});

// 그 외 화면 이동 버튼 (next-btn, back-btn)
document.querySelectorAll('.next-btn, .back-btn, .detail-next-btn').forEach(button => {
  button.addEventListener('click', () => showScreen(button.dataset.goto));
});

/* ===== 시작 ===== */
fitScreen();
updateCarousel();

/* ===== 커서 링 ===== */
const cursorRing = document.querySelector('.cursor-ring');

let mouseX = 0, mouseY = 0;   // 실제 마우스 위치
let ringX = 0, ringY = 0;     // 링 위치 (천천히 따라옴)
let firstMove = true;         // 첫 움직임 확인용

window.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  if (firstMove) {            // 처음 한 번만 링을 마우스 위치로 바로 이동
    ringX = mouseX;
    ringY = mouseY;
    firstMove = false;
  }
  cursorRing.style.opacity = 1;
});

// 창 밖으로 나가면 숨김
document.addEventListener('mouseleave', () => { cursorRing.style.opacity = 0; });

// 버튼 / 링크 위에서 커지기
document.addEventListener('mouseover', e => {
  cursorRing.classList.toggle('is-hover', !!e.target.closest('a, button'));
});

// 클릭 효과
window.addEventListener('mousedown', () => cursorRing.classList.add('is-down'));
window.addEventListener('mouseup',   () => cursorRing.classList.remove('is-down'));

// 부드럽게 따라오기 (0.2 = 따라오는 속도, 클수록 빠름)
function animateRing() {
  ringX += (mouseX - ringX) * 0.2;
  ringY += (mouseY - ringY) * 0.2;
  cursorRing.style.transform =
    `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
  requestAnimationFrame(animateRing);
}
animateRing();
