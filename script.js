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

// 2. ระบบเพิ่มคอมเมนต์และบันทึกลง LocalStorage ของเบราว์เซอร์
const commentForm = document.getElementById('comment-form');
const commentList = document.getElementById('comment-list');

// โหลดคอมเมนต์ที่เคยบันทึกไว้ในเครื่อง (ถ้ามี)
function loadSavedComments() {
  const saved = JSON.parse(localStorage.getItem('resort_comments')) || [];
  saved.forEach(item => renderComment(item.name, item.message, item.date));
}

function renderComment(name, message, date) {
  const div = document.createElement('div');
  div.className = 'comment-item';
  
  const header = document.createElement('div');
  header.className = 'comment-header';
  
  const strong = document.createElement('strong');
  strong.textContent = name;
  
  const span = document.createElement('span');
  span.textContent = date;
  
  const p = document.createElement('p');
  p.textContent = message;

  header.appendChild(strong);
  header.appendChild(span);
  div.appendChild(header);
  div.appendChild(p);
  
  commentList.prepend(div);
}

commentForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const nameInput = document.getElementById('guest-name');
  const messageInput = document.getElementById('guest-message');

  const name = nameInput.value.trim();
  const message = messageInput.value.trim();
  if (!name || !message) return;

  const now = new Date();
  const dateStr = now.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // แสดงผลบนหน้าเว็บ
  renderComment(name, message, dateStr);

  // บันทึกลง LocalStorage
  const saved = JSON.parse(localStorage.getItem('resort_comments')) || [];
  saved.push({ name, message, date: dateStr });
  localStorage.setItem('resort_comments', JSON.stringify(saved));

  // ล้างช่องกรอกข้อมูล
  nameInput.value = '';
  messageInput.value = '';
});

// เริ่มทำงานเมื่อเปิดหน้าเว็บ
updateRoomStatusDisplay();
loadSavedComments();