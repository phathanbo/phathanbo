/**
 * PHATHANBO Knowledge Center - Shared Core Utilities
 * Centralized theme, dark mode persistence, and helpers
 */

// 1. Initialize Theme immediately to prevent flash
(function() {
    try {
        const savedTheme = localStorage.getItem('phathanbo_theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    } catch(e) {
        console.warn('Theme init error:', e);
    }
})();

// 2. Global Dark Mode Toggle with LocalStorage persistence
function toggleDarkMode() {
    const html = document.documentElement;
    const isDark = html.classList.toggle('dark');
    try {
        localStorage.setItem('phathanbo_theme', isDark ? 'dark' : 'light');
    } catch(e) {}
    updateThemeIcons(isDark);
}

function updateThemeIcons(isDark) {
    if (isDark === undefined) {
        isDark = document.documentElement.classList.contains('dark');
    }
    const sunIcons = document.querySelectorAll('#sunIcon, .sun-icon');
    const moonIcons = document.querySelectorAll('#moonIcon, .moon-icon');
    sunIcons.forEach(el => el.classList.toggle('hidden', !isDark));
    moonIcons.forEach(el => el.classList.toggle('hidden', isDark));
}

// 3. Global Mobile Menu Toggle
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (menu) {
        menu.classList.toggle('hidden');
    }
}

// 4. SHA-256 Hasher for client-side comparisons
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Update icons & init Global Admin Bar on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    updateThemeIcons();
    initGlobalAdminBar();
});

// 5. Global Floating Admin Bar & Quick Add Modals
function initGlobalAdminBar() {
    const isAdmin = localStorage.getItem('phathanbo_admin_auth') === 'true' || sessionStorage.getItem('phathanbo_admin_auth') === 'true';
    const isAdminPage = window.location.pathname.toLowerCase().includes('admin.html');
    if (!isAdmin || isAdminPage) return;

    // Show contextual add boxes on articles, videos, downloads pages
    ['adminAddArticleBox', 'adminAddVideoBox', 'adminAddDownloadBox'].forEach(id => {
        document.getElementById(id)?.classList.remove('hidden');
    });

    // Avoid overlapping with article.html inline bar if present
    const hasInlineBar = !!document.getElementById('adminInlineBar');
    const bottomPos = hasInlineBar ? 'bottom-20' : 'bottom-5';

    const bar = document.createElement('div');
    bar.id = 'globalAdminBar';
    bar.className = `fixed ${bottomPos} left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-md border border-slate-700 text-white px-4 py-2 rounded-2xl shadow-2xl flex flex-wrap items-center justify-center gap-2 max-w-[95vw] text-xs`;
    bar.innerHTML = `
        <span class="font-bold text-emerald-400 flex items-center gap-1 pr-1">🛡️ โหมดแอดมิน</span>
        <span class="h-4 w-px bg-slate-700 hidden sm:inline"></span>
        <a href="admin.html" class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition">⚙️ จัดการหลังบ้าน</a>
        <button onclick="globalAdminLogout()" class="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition">ออกจากระบบ</button>
    `;
    document.body.appendChild(bar);

    // Inject Quick Add Modals
    const modalsContainer = document.createElement('div');
    modalsContainer.innerHTML = `
        <!-- Quick Add Article Modal -->
        <div id="quickArticleModal" class="fixed inset-0 z-50 hidden bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div class="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-white">
                <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 class="font-bold text-base">เพิ่มบทความด่วน</h3>
                    <button onclick="closeQuickModal('quickArticleModal')" class="text-slate-400 hover:text-white text-lg">&times;</button>
                </div>
                <form onsubmit="submitQuickArticle(event)" class="space-y-3 text-sm">
                    <input type="text" id="qaTitle" required placeholder="หัวข้อบทความ *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <div class="grid grid-cols-2 gap-3">
                        <select id="qaCategory" class="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                            <option value="การบริหารจัดการ">การบริหารจัดการ</option>
                            <option value="เทคโนโลยี">เทคโนโลยี</option>
                            <option value="การพัฒนาตนเอง">การพัฒนาตนเอง</option>
                            <option value="ชุมชนและสิ่งแวดล้อม">ชุมชนและสิ่งแวดล้อม</option>
                            <option value="เศรษฐกิจและสังคม">เศรษฐกิจและสังคม</option>
                        </select>
                        <input type="text" id="qaReadTime" value="อ่าน 5 นาที" placeholder="เวลาอ่าน" class="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                    </div>
                    <input type="url" id="qaImage" placeholder="ลิงก์ภาพหน้าปก (ถ้ามี)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                    <textarea id="qaSummary" rows="2" required placeholder="คำสรุปสั้น *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white"></textarea>
                    <textarea id="qaContent" rows="4" required placeholder="เนื้อหาบทความ *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white"></textarea>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" onclick="closeQuickModal('quickArticleModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">ยกเลิก</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-medium">เผยแพร่</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Quick Add Video Modal -->
        <div id="quickVideoModal" class="fixed inset-0 z-50 hidden bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div class="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-white">
                <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 class="font-bold text-base">เพิ่มวิดีโอด่วน</h3>
                    <button onclick="closeQuickModal('quickVideoModal')" class="text-slate-400 hover:text-white text-lg">&times;</button>
                </div>
                <form onsubmit="submitQuickVideo(event)" class="space-y-3 text-sm">
                    <input type="text" id="qvTitle" required placeholder="ชื่อวิดีโอ *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-sky-500">
                    <div class="grid grid-cols-2 gap-3">
                        <select id="qvCategory" class="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                            <option value="การบริหารจัดการ">การบริหารจัดการ</option>
                            <option value="เทคโนโลยี">เทคโนโลยี</option>
                            <option value="การพัฒนาตนเอง">การพัฒนาตนเอง</option>
                            <option value="ชุมชนและสิ่งแวดล้อม">ชุมชนและสิ่งแวดล้อม</option>
                            <option value="เศรษฐกิจและสังคม">เศรษฐกิจและสังคม</option>
                        </select>
                        <input type="text" id="qvDuration" value="10:00" placeholder="ความยาว (เช่น 12:30)" class="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                    </div>
                    <input type="url" id="qvUrl" required placeholder="ลิงก์ YouTube (วางลิงก์ปกติได้เลย) *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                    <textarea id="qvDesc" rows="2" placeholder="คำอธิบายสั้น" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white"></textarea>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" onclick="closeQuickModal('quickVideoModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">ยกเลิก</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 font-medium">บันทึกวิดีโอ</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Quick Add Download Modal -->
        <div id="quickDownloadModal" class="fixed inset-0 z-50 hidden bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div class="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-white">
                <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 class="font-bold text-base">เพิ่มเอกสารด่วน</h3>
                    <button onclick="closeQuickModal('quickDownloadModal')" class="text-slate-400 hover:text-white text-lg">&times;</button>
                </div>
                <form onsubmit="submitQuickDownload(event)" class="space-y-3 text-sm">
                    <input type="text" id="qdTitle" required placeholder="ชื่อเอกสาร *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                    <div class="grid grid-cols-3 gap-2">
                        <select id="qdCategory" class="w-full px-2.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white text-xs">
                            <option value="คู่มือวิชาการ">คู่มือวิชาการ</option>
                            <option value="รายงานวิจัย">รายงานวิจัย</option>
                            <option value="หนังสืออิเล็กทรอนิกส์">หนังสืออิเล็กทรอนิกส์</option>
                            <option value="แบบฟอร์ม & เทมเพลต">แบบฟอร์ม & เทมเพลต</option>
                        </select>
                        <input type="text" id="qdFormat" value="PDF" placeholder="PDF" class="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                        <input type="text" id="qdSize" value="2.5 MB" placeholder="ขนาด" class="w-full px-3 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                    </div>
                    <input type="url" id="qdUrl" required placeholder="ลิงก์ไฟล์ (เช่น Google Drive) *" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white">
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" onclick="closeQuickModal('quickDownloadModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">ยกเลิก</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 font-medium">บันทึกเอกสาร</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(modalsContainer);
}

function openQuickModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeQuickModal(id) { document.getElementById(id)?.classList.add('hidden'); }

function globalAdminLogout() {
    localStorage.removeItem('phathanbo_admin_auth');
    sessionStorage.removeItem('phathanbo_admin_auth');
    window.location.reload();
}

function getQuickDb() {
    if (typeof firebase === 'undefined' || !firebase.firestore) {
        alert('หน้านี้ยังไม่ได้เชื่อมต่อ Firebase กรุณาเพิ่มผ่านหน้าจัดการหลังบ้าน');
        return null;
    }
    return firebase.firestore();
}

async function submitQuickArticle(e) {
    e.preventDefault();
    const dbRef = getQuickDb();
    if (!dbRef) return;
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const now = new Date();
    const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    const rawContent = document.getElementById('qaContent').value.trim();
    const htmlContent = rawContent.split('\n').filter(Boolean).map(p => `<p>${p}</p>`).join('');
    try {
        await dbRef.collection('articles').add({
            title: document.getElementById('qaTitle').value.trim(),
            category: document.getElementById('qaCategory').value,
            readTime: document.getElementById('qaReadTime').value.trim() || 'อ่าน 5 นาที',
            image: document.getElementById('qaImage').value.trim() || 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
            summary: document.getElementById('qaSummary').value.trim(),
            content: htmlContent,
            date: dateStr,
            views: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        closeQuickModal('quickArticleModal');
        alert('เผยแพร่บทความเรียบร้อยแล้ว!');
    } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
}

async function submitQuickVideo(e) {
    e.preventDefault();
    const dbRef = getQuickDb();
    if (!dbRef) return;
    let url = document.getElementById('qvUrl').value.trim();
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) url = `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`;
    try {
        await dbRef.collection('videos').add({
            title: document.getElementById('qvTitle').value.trim(),
            category: document.getElementById('qvCategory').value,
            duration: document.getElementById('qvDuration').value.trim() || '10:00',
            videoUrl: url,
            image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
            desc: document.getElementById('qvDesc').value.trim(),
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        closeQuickModal('quickVideoModal');
        alert('เพิ่มวิดีโอเรียบร้อยแล้ว!');
    } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
}

async function submitQuickDownload(e) {
    e.preventDefault();
    const dbRef = getQuickDb();
    if (!dbRef) return;
    try {
        await dbRef.collection('downloads').add({
            title: document.getElementById('qdTitle').value.trim(),
            category: document.getElementById('qdCategory').value,
            format: document.getElementById('qdFormat').value.trim() || 'PDF',
            size: document.getElementById('qdSize').value.trim() || '-',
            fileUrl: document.getElementById('qdUrl').value.trim(),
            downloads: 0
        });
        closeQuickModal('quickDownloadModal');
        alert('เพิ่มเอกสารเรียบร้อยแล้ว!');
    } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
}
