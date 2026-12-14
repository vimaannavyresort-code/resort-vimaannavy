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






const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyp8yXAa5VdSWPet_c6r3GmFrJ1IJ6cboT56ezmLPzI5_wTIgctZWUrYauEdFYFhzGM/exec";

const commentForm = document.getElementById('comment-form');
const commentList = document.getElementById('comment-list');

async function loadComments() {
  if (!commentList) return;
  commentList.innerHTML = "<p>กำลังโหลดความคิดเห็น...</p>";

  try {
    const response = await fetch(SCRIPT_URL);
    const comments = await response.json();

    commentList.innerHTML = "";
    if (comments.length === 0) {
      commentList.innerHTML = "<p>ยังไม่มีความคิดเห็น เป็นคนแรกที่รีวิวได้เลยครับ!</p>";
      return;
    }

    comments.reverse().forEach(item => {
      const div = document.createElement('div');
      div.className = 'comment-item';
      div.innerHTML = `
        <strong>${escapeHTML(item.name)}</strong> <small style="color:#666;">(${escapeHTML(item.timestamp)})</small>
        <p style="margin-top:4px;">${escapeHTML(item.comment)}</p>
      `;
      commentList.appendChild(div);
    });
  } catch (error) {
    commentList.innerHTML = "<p>ไม่สามารถโหลดความคิดเห็นได้ในขณะนี้</p>";
  }
}

if (commentForm) {
  commentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('comment-name') || commentForm.querySelector('input');
    const textInput = document.getElementById('comment-text') || commentForm.querySelector('textarea');
    const submitBtn = commentForm.querySelector('button[type="submit"]');

    const name = nameInput.value.trim();
    const comment = textInput.value.trim();
    if (!name || !comment) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "กำลังส่ง...";

    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, comment })
      });

      nameInput.value = "";
      textInput.value = "";

      setTimeout(() => {
        loadComments();
        submitBtn.disabled = false;
        submitBtn.textContent = "ส่งความคิดเห็น";
      }, 1500);
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการส่งข้อความ กรุณาลองใหม่ครับ");
      submitBtn.disabled = false;
      submitBtn.textContent = "ส่งความคิดเห็น";
    }
  });
}

function escapeHTML(str) {
  return String(str).replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag]));
}

loadComments();
