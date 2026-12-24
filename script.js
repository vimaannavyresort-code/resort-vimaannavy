// 1. ตั้งค่าจำนวนห้องว่าง (แก้ไขตัวเลขตรงนี้เพื่ออัปเดตหน้าเว็บได้ทันที)
const roomAvailability = {
  standard: 4,
  deluxe: 2,
  family: 0
};

function updateRoomStatusDisplay() {
  const badges = document.querySelectorAll('#room-status-list .badge');
  badges.forEach(badge => {
    const roomType = badge.getAttribute('data-room');
    const count = roomAvailability[roomType];

    if (count > 0) {
      badge.textContent = `ว่าง ${count} ห้อง`;
      badge.className = 'badge available';
    } else {
      badge.textContent = 'เต็มแล้ว (0 ห้อง)';
      badge.className = 'badge full';
    }
  });
}









// 2. ระบบคอมเมนต์เชื่อมต่อ Google Sheets (ผ่าน Google Apps Script Web App)
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyp8yXAa5VdSWPet_c6r3GmFrJ1IJ6cboT56ezmLPzI5_wTIgctZWUrYauEdFYFhzGM/exec";
const commentForm = document.getElementById('comment-form');
const commentList = document.getElementById('comment-list');
const starButtons = document.querySelectorAll('#star-picker .star-btn');
const ratingInput = document.getElementById('guest-rating');

let selectedRating = 5;

function clampRating(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return 1;
  if (num > 5) return 5;
  return Math.round(num);
}

function paintStars(value) {
  const safe = clampRating(value);
  starButtons.forEach(btn => {
    const v = Number(btn.dataset.value);
    btn.classList.toggle('active', v <= safe);
  });
}

function formatStars(rating) {
  const safe = clampRating(rating);
  return '★'.repeat(safe) + '☆'.repeat(5 - safe);
}

starButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    selectedRating = clampRating(btn.dataset.value);
    if (ratingInput) ratingInput.value = String(selectedRating);
    paintStars(selectedRating);
  });
});

function renderComment(name, message, date, rating = 5) {
  if (!commentList) return;

  const safeRating = clampRating(rating);

  const div = document.createElement('div');
  div.className = 'comment-item';

  const header = document.createElement('div');
  header.className = 'comment-header';

  const strong = document.createElement('strong');
  strong.textContent = name;

  const span = document.createElement('span');
  span.textContent = date;

  const ratingEl = document.createElement('div');
  ratingEl.className = 'comment-rating';
  ratingEl.textContent = formatStars(safeRating);
  ratingEl.setAttribute('aria-label', `${safeRating} จาก 5 ดาว`);

  const p = document.createElement('p');
  p.textContent = message;

  header.appendChild(strong);
  header.appendChild(span);
  div.appendChild(header);
  div.appendChild(ratingEl);
  div.appendChild(p);

  commentList.prepend(div);
}

// โหลดคอมเมนต์ทั้งหมดจาก Google Sheets มาแสดงบนหน้าเว็บ
async function loadSavedComments() {
  if (!commentList || !SCRIPT_URL) return;

  commentList.innerHTML = '<p class="comment-loading">กำลังโหลดความคิดเห็น...</p>';

  try {
    const response = await fetch(SCRIPT_URL);
    const comments = await response.json();

    commentList.innerHTML = '';
    if (!Array.isArray(comments) || comments.length === 0) {
      commentList.innerHTML = '<p class="comment-empty">ยังไม่มีความคิดเห็น เป็นคนแรกที่รีวิวได้เลยครับ</p>';
      return;
    }

    // เรียงตามลำดับจากตาราง เพื่อให้ prepend แสดงคอมเมนต์ล่าสุดไว้ด้านบนสุด
    comments.forEach(item => {
      renderComment(
        item.name || 'ผู้เข้าพัก',
        item.comment || '',
        item.timestamp || '',
        item.rating || 5
      );
    });
  } catch (error) {
    commentList.innerHTML = '<p class="comment-error">ไม่สามารถโหลดความคิดเห็นได้ในขณะนี้</p>';
  }
}

if (commentForm) {
  commentForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const nameInput = document.getElementById('guest-name');
    const messageInput = document.getElementById('guest-message');
    const submitBtn = commentForm.querySelector('button[type="submit"]');

    const name = nameInput ? nameInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';
    if (!name || !message) return;

    const ratingToSend = clampRating(ratingInput ? ratingInput.value : selectedRating);

    const now = new Date();
    const dateStr = now.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.dataset.originalText = submitBtn.textContent;
      submitBtn.textContent = 'กำลังส่ง...';
    }

    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, comment: message, rating: ratingToSend })
      });

      // แสดงผลทันทีบนหน้าเว็บ พร้อมล้างช่องกรอกข้อมูลและรีเซ็ตดาวกลับเป็น 5
      renderComment(name, message, dateStr, ratingToSend);
      if (nameInput) nameInput.value = '';
      if (messageInput) messageInput.value = '';
      selectedRating = 5;
      if (ratingInput) ratingInput.value = '5';
      paintStars(5);
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการส่งข้อความ กรุณาลองใหม่อีกครั้งครับ');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = submitBtn.dataset.originalText || 'ส่งความคิดเห็น';
      }
    }
  });
}

paintStars(selectedRating);
loadSavedComments();













// 3. ระบบตัวการ์ตูนพูดวนซ้ำเมื่อคลิก
const mascotBtn = document.getElementById('mascot-btn');
const mascotBubble = document.getElementById('mascot-bubble');

const mascotMessages = [
  "!!!ยินดีต้อนรับทุกท่านสู่ วิมานนาวีรีสอร์ท ครับ(Welcome)!!! 🌴",
  "ผมนายกฤตวัฒน์ วีระจิตต์(Mr.Kittawat veerajit) เป็น Developer และนักศึกษาชั้นปีที่ 3(3th year student)ครับ",
  "ใกล้ถนนสุขุมวิท บ้านฉาง เดินทางสะดวก มีที่จอดรถพร้อม (So convinient!!!)🚗",
  "เลื่อนดูห้องว่างและเบอร์โทรจองด้านล่างได้เลยนะครับ 📞...",
  "ถ้าหากมีข้อผิดพลาดประการใดขออภัยอย่างสูงและจะนำไปพัฒนาต่อไป ขอบคุณทุกๆการสนับสนุนครับ(Thank you for supporting us krub)!!!"
];

let mascotIndex = 0;
let mascotTimer = null;

if (mascotBtn && mascotBubble) {
  mascotBtn.addEventListener('click', () => {
    mascotBubble.textContent = mascotMessages[mascotIndex];
    mascotBubble.classList.add('show');

    // วนไปประโยคถัดไป และกลับไปเริ่มประโยคแรกเมื่อครบ
    mascotIndex = (mascotIndex + 1) % mascotMessages.length;

    // รีเซ็ตเวลานับถอยหลังหากกดซ้ำต่อเนื่อง
    clearTimeout(mascotTimer);

    // หายไปเองเมื่อครบ 3.5 วินาที (3500 มิลลิวินาที)
    mascotTimer = setTimeout(() => {
      mascotBubble.classList.remove('show');
    }, 4500);
  });
}

// เริ่มทำงานเมื่อเปิดหน้าเว็บ
updateRoomStatusDisplay();
loadSavedComments();







