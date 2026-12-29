const seedIdeas = [
  {
    id: 1,
    title: "7 thói quen buổi sáng",
    description: "Một video chill kể về những thói quen giúp mình bắt đầu ngày mới tràn đầy năng lượng.",
    category: "Lifestyle",
    status: "filming",
    favorite: true,
    created: "2026-12-27",
    cover: "#a9ac87",
    shape1: "#d8c18d",
    shape2: "#6f7d64"
  },
  {
    id: 2,
    title: "Workspace setup 2026",
    description: "Cập nhật góc làm việc tối giản: thiết bị, ánh sáng, cách sắp xếp và bí quyết tập trung.",
    category: "Công nghệ",
    status: "draft",
    favorite: false,
    created: "2026-12-26",
    cover: "#8da5ae",
    shape1: "#d5b79b",
    shape2: "#65798a"
  },
  {
    id: 3,
    title: "48 giờ ở Đà Lạt",
    description: "Lịch trình 2 ngày 1 đêm, những quán cà phê nhỏ và góc sống ảo ít người biết.",
    category: "Du lịch",
    status: "done",
    favorite: true,
    created: "2026-12-24",
    cover: "#708c78",
    shape1: "#c7a98a",
    shape2: "#9eb4a3"
  },
  {
    id: 4,
    title: "Công thức pasta 15 phút",
    description: "Nguyên liệu đơn giản, cách nấu nhanh gọn cho bữa tối sau một ngày dài.",
    category: "Ẩm thực",
    status: "draft",
    favorite: false,
    created: "2026-12-22",
    cover: "#bc8066",
    shape1: "#dfb98d",
    shape2: "#8d5c4f"
  },
  {
    id: 5,
    title: "Cách ghi nhớ nhanh",
    description: "Ba phương pháp học tập hiệu quả có thể áp dụng ngay cho bài thi hoặc công việc.",
    category: "Giáo dục",
    status: "filming",
    favorite: false,
    created: "2026-12-20",
    cover: "#7f879b",
    shape1: "#c1b89e",
    shape2: "#626d88"
  },
  {
    id: 6,
    title: "Tủ đồ capsule",
    description: "Làm chủ phong cách tối giản với 20 món đồ cơ bản và cách phối hàng tuần.",
    category: "Lifestyle",
    status: "done",
    favorite: true,
    created: "2026-12-18",
    cover: "#b39b79",
    shape1: "#ddd0b8",
    shape2: "#917f62"
  }
];

let ideas = JSON.parse(localStorage.getItem("frameIdeas")) || seedIdeas;
let activeFilter = "all";
let newestFirst = true;

const grid = document.getElementById("ideaGrid");
const searchInput = document.getElementById("searchInput");
const pageTitle = document.getElementById("pageTitle");
const modalBackdrop = document.getElementById("modalBackdrop");
const uploadBackdrop = document.getElementById("uploadBackdrop");
const playerBackdrop = document.getElementById("playerBackdrop");

let videoDb;

function openVideoDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("MaiMaiVideoLibrary", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("videos")) db.createObjectStore("videos", { keyPath: "id" });
    };
    request.onsuccess = () => { videoDb = request.result; resolve(videoDb); };
    request.onerror = () => reject(request.error);
  });
}

async function saveVideoBlob(id, blob) {
  const db = await (videoDb ? Promise.resolve(videoDb) : openVideoDb());
  return new Promise((resolve, reject) => {
    const tx = db.transaction("videos", "readwrite");
    tx.objectStore("videos").put({ id, blob });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function getVideoBlob(id) {
  const db = await (videoDb ? Promise.resolve(videoDb) : openVideoDb());
  return new Promise((resolve, reject) => {
    const tx = db.transaction("videos", "readonly");
    const request = tx.objectStore("videos").get(id);
    request.onsuccess = () => resolve(request.result?.blob || null);
    request.onerror = () => reject(request.error);
  });
}

async function deleteVideoBlob(id) {
  const db = await (videoDb ? Promise.resolve(videoDb) : openVideoDb());
  return new Promise((resolve, reject) => {
    const tx = db.transaction("videos", "readwrite");
    tx.objectStore("videos").delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

function save() {
  localStorage.setItem("frameIdeas", JSON.stringify(ideas));
}

function statusLabel(status) {
  return { draft: "Bản nháp", filming: "Đang quay", done: "Hoàn thành" }[status];
}

function formatDate(date) {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(`${date}T12:00:00`));
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  let shown = ideas.filter((idea) => {
    if (activeFilter === "videos" && !idea.isVideo) return false;
    if (activeFilter !== "videos" && activeFilter !== "all" && activeFilter !== "favorites" && idea.isVideo) return false;
    if (activeFilter === "favorites" && !idea.favorite) return false;
    if (["draft", "filming", "done"].includes(activeFilter) && idea.status !== activeFilter) return false;
    if (query && !`${idea.title} ${idea.description} ${idea.category}`.toLowerCase().includes(query)) return false;
    return true;
  });

  shown.sort((a, b) => newestFirst ? b.created.localeCompare(a.created) : a.created.localeCompare(b.created));

  document.getElementById("allCount").textContent = ideas.length;
  document.getElementById("videoCount").textContent = ideas.filter(i => i.isVideo).length;
  document.getElementById("favoriteCount").textContent = ideas.filter(i => i.favorite).length;
  document.getElementById("draftCount").textContent = ideas.filter(i => i.status === "draft").length;
  document.getElementById("filmingCount").textContent = ideas.filter(i => i.status === "filming").length;
  document.getElementById("doneCount").textContent = ideas.filter(i => i.status === "done").length;

  if (!shown.length) {
    grid.innerHTML = `<div class="empty-state"><div><strong>Chưa có ý tưởng nào</strong><p>Hãy tạo ý tưởng video đầu tiên của bạn.</p></div></div>`;
    return;
  }

  grid.innerHTML = shown.map((idea) => `
    <article class="idea-card" data-id="${idea.id}">
      <div class="card-cover" style="--cover:${idea.cover};--shape1:${idea.shape1};--shape2:${idea.shape2}">
        ${idea.isVideo
          ? `<video class="video-thumb" data-video-id="${idea.id}" muted preload="metadata"></video>`
          : `<span class="cover-text">${escapeHtml(idea.title)}</span>`}
        <button class="favorite-button ${idea.favorite ? "active" : ""}" data-action="favorite" aria-label="Yêu thích">
          <svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>
        </button>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="category">${escapeHtml(idea.category)}</span>
          <span class="status ${idea.status}">${statusLabel(idea.status)}</span>
        </div>
        <h3>${escapeHtml(idea.title)}</h3>
        <p>${escapeHtml(idea.description || "Chưa có mô tả.")}</p>
        <div class="card-footer">
          <span>Cập nhật ${formatDate(idea.created)}</span>
          <div class="card-actions">
            <button data-action="edit" aria-label="${idea.isVideo ? "Phát" : "Sửa"}" title="${idea.isVideo ? "Phát" : "Sửa"}">${idea.isVideo ? "▶" : "✎"}</button>
            <button data-action="delete" aria-label="Xóa" title="Xóa">×</button>
          </div>
        </div>
      </div>
    </article>
  `).join("");
  grid.querySelectorAll("video[data-video-id]").forEach(async (video) => {
    const blob = await getVideoBlob(Number(video.dataset.videoId));
    if (blob) video.src = URL.createObjectURL(blob);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

document.querySelectorAll(".nav-item[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-filter]").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    const titles = { all: "Bài viết mới nhất", videos: "Video AI", favorites: "Yêu thích", draft: "Bản nháp", filming: "Đang làm", done: "Đã hoàn thành" };
    pageTitle.textContent = titles[activeFilter];
    document.querySelector(".sidebar").classList.remove("open");
    render();
  });
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const card = button.closest(".idea-card");
  const idea = ideas.find(item => item.id === Number(card.dataset.id));
  if (!idea) return;

  if (button.dataset.action === "favorite") {
    idea.favorite = !idea.favorite;
  } else if (button.dataset.action === "delete") {
    if (confirm(`Xóa "${idea.title}"?`)) {
      ideas = ideas.filter(item => item.id !== idea.id);
      if (idea.isVideo) deleteVideoBlob(idea.id);
    }
  } else if (button.dataset.action === "edit") {
    if (idea.isVideo) openPlayer(idea);
    else openModal(idea);
  }
  save();
  render();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    grid.classList.toggle("list-view", button.dataset.view === "list");
  });
});

function openModal(idea = null) {
  const form = document.getElementById("ideaForm");
  form.dataset.editing = idea ? String(idea.id) : "";
  form.elements.title.value = idea?.title || "";
  form.elements.description.value = idea?.description || "";
  form.elements.status.value = idea?.status || "draft";
  form.elements.category.value = idea?.category || "Lifestyle";
  document.getElementById("modalTitle").textContent = idea ? "Chỉnh sửa ý tưởng" : "Tạo ý tưởng video";
  modalBackdrop.hidden = false;
  form.elements.title.focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.getElementById("ideaForm").reset();
}

document.getElementById("openModal").addEventListener("click", () => openModal());
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => { if (event.target === modalBackdrop) closeModal(); });

document.getElementById("ideaForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const editingId = form.dataset.editing ? Number(form.dataset.editing) : null;
  const existing = ideas.find(item => item.id === editingId);
  const palette = {
    Lifestyle: ["#b39b79", "#ddd0b8", "#917f62"],
    "Công nghệ": ["#8da5ae", "#d5b79b", "#65798a"],
    "Du lịch": ["#708c78", "#c7a98a", "#9eb4a3"],
    "Ẩm thực": ["#bc8066", "#dfb98d", "#8d5c4f"],
    "Giáo dục": ["#7f879b", "#c1b89e", "#626d88"]
  }[data.get("category")];

  if (existing) {
    Object.assign(existing, {
      title: data.get("title").trim(),
      description: data.get("description").trim(),
      status: data.get("status"),
      category: data.get("category")
    });
  } else {
    ideas.unshift({
      id: Date.now(),
      title: data.get("title").trim(),
      description: data.get("description").trim(),
      status: data.get("status"),
      category: data.get("category"),
      favorite: false,
      created: new Date().toISOString().slice(0, 10),
      cover: palette[0],
      shape1: palette[1],
      shape2: palette[2]
    });
  }
  save();
  closeModal();
  render();
});

searchInput.addEventListener("input", render);
document.getElementById("sortButton").addEventListener("click", () => {
  newestFirst = !newestFirst;
  document.querySelector("#sortButton span").textContent = newestFirst ? "Mới nhất" : "Cũ nhất";
  render();
});
document.getElementById("menuButton").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("open"));
document.getElementById("exploreIdeas").addEventListener("click", () => {
  document.getElementById("pageTitle").scrollIntoView({ behavior: "smooth", block: "center" });
});
const uploadForm = document.getElementById("uploadForm");
const videoFile = document.getElementById("videoFile");
const dropzone = document.getElementById("dropzone");
const filePreview = document.getElementById("filePreview");
const previewVideo = document.getElementById("previewVideo");

function openUpload() {
  uploadBackdrop.hidden = false;
  uploadForm.reset();
  filePreview.hidden = true;
  dropzone.hidden = false;
  document.getElementById("uploadProgress").hidden = true;
  document.getElementById("progressBar").style.width = "10%";
}

function closeUpload() {
  uploadBackdrop.hidden = true;
  if (previewVideo.src) URL.revokeObjectURL(previewVideo.src);
  previewVideo.removeAttribute("src");
  uploadForm.reset();
}

function previewSelectedFile(file) {
  if (!file || !file.type.startsWith("video/")) {
    alert("Vui lòng chọn một file video.");
    return;
  }
  if (previewVideo.src) URL.revokeObjectURL(previewVideo.src);
  previewVideo.src = URL.createObjectURL(file);
  document.getElementById("fileName").textContent = file.name;
  document.getElementById("fileInfo").textContent = `${formatBytes(file.size)} • ${file.type || "video"}`;
  dropzone.hidden = true;
  filePreview.hidden = false;
  if (!uploadForm.elements.title.value) {
    uploadForm.elements.title.value = file.name.replace(/\.[^/.]+$/, "");
  }
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

videoFile.addEventListener("change", () => previewSelectedFile(videoFile.files[0]));
["dragenter", "dragover"].forEach(name => dropzone.addEventListener(name, (event) => {
  event.preventEventDefault();
  dropzone.classList.add("dragging");
}));
["dragleave", "drop"].forEach(name => dropzone.addEventListener(name, (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
}));
dropzone.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files[0];
  if (file) {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    videoFile.files = transfer.files;
    previewSelectedFile(file);
  }
});

document.getElementById("openUpload").addEventListener("click", openUpload);
document.getElementById("closeUpload").addEventListener("click", closeUpload);
document.getElementById("cancelUpload").addEventListener("click", closeUpload);
uploadBackdrop.addEventListener("click", (event) => { if (event.target === uploadBackdrop) closeUpload(); });

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = videoFile.files[0];
  if (!file) return;
  const data = new FormData(uploadForm);
  const progress = document.getElementById("uploadProgress");
  const progressBar = document.getElementById("progressBar");
  progress.hidden = false;
  progressBar.style.width = "70%";

  const id = Date.now();
  await saveVideoBlob(id, file);
  progressBar.style.width = "100%";

  ideas.unshift({
    id,
    isVideo: true,
    title: data.get("title").trim(),
    description: data.get("description").trim(),
    category: data.get("category"),
    ratio: data.get("ratio"),
    status: "done",
    favorite: false,
    created: new Date().toISOString().slice(0, 10),
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    cover: "#4f5549",
    shape1: "#9c9b7e",
    shape2: "#6e7563"
  });
  save();
  closeUpload();
  activeFilter = "videos";
  document.querySelectorAll(".nav-item[data-filter]").forEach(b => b.classList.toggle("active", b.dataset.filter === "videos"));
  pageTitle.textContent = "Video AI";
  render();
});

async function openPlayer(idea) {
  const blob = await getVideoBlob(idea.id);
  if (!blob) {
    alert("Không tìm thấy file video đã lưu.");
    return;
  }
  const player = document.getElementById("player");
  if (player.src) URL.revokeObjectURL(player.src);
  player.src = URL.createObjectURL(blob);
  document.getElementById("playerTitle").textContent = idea.title;
  document.getElementById("playerDescription").textContent = `${idea.description || "Video AI"} • ${formatBytes(idea.fileSize)} • ${idea.ratio || "Tự động"}`;
  playerBackdrop.hidden = false;
}

function closePlayer() {
  const player = document.getElementById("player");
  player.pause();
  if (player.src) URL.revokeObjectURL(player.src);
  player.removeAttribute("src");
  playerBackdrop.hidden = true;
}
document.getElementById("closePlayer").addEventListener("click", closePlayer);
playerBackdrop.addEventListener("click", (event) => { if (event.target === playerBackdrop) closePlayer(); });

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") closeModal();
});

render();
