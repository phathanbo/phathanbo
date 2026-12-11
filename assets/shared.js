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
    const isAdminPage = window.location.pathname.toLowerCase().includes('admin.html');
    if (isAdminPage || typeof auth === 'undefined' || !auth) return;

    auth.onAuthStateChanged((user) => {
        if (!user) {
            document.getElementById('globalAdminBar')?.remove();
            return;
        }
        if (document.getElementById('globalAdminBar')) return;
        renderGlobalAdminBar();
    });
}

function renderGlobalAdminBar() {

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


// 6. Shared Header & Footer Renderer
function renderSharedLayout() {
    const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const navItems = [
        { href: 'index.html', label: 'หน้าแรก' },
        { href: 'articles.html', label: 'คลังบทความ' },
        { href: 'videos.html', label: 'วิดีโอเรียนรู้' },
        { href: 'downloads.html', label: 'ดาวน์โหลดเอกสาร' },
        { href: 'quotes-quiz.html', label: 'ข้อคิด & ควิซ' },
        { href: 'about.html', label: 'เกี่ยวกับศูนย์' }
    ];

    const desktopLinks = navItems.map(item => {
        const isActive = currentPage === item.href || (currentPage === 'article.html' && item.href === 'articles.html');
        const cls = isActive
            ? 'text-emerald-600 dark:text-emerald-400 font-semibold transition-colors'
            : 'hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors';
        return `<a href="${item.href}" class="${cls}">${item.label}</a>`;
    }).join('\n                    ');

    const mobileLinks = navItems.map(item => {
        const isActive = currentPage === item.href || (currentPage === 'article.html' && item.href === 'articles.html');
        const cls = isActive
            ? 'block px-3 py-2 rounded-md text-base font-medium text-emerald-600 dark:text-emerald-400 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800'
            : 'block px-3 py-2 rounded-md text-base font-medium hover:bg-slate-100 dark:hover:bg-slate-800';
        return `<a href="${item.href}" onclick="toggleMobileMenu()" class="${cls}">${item.label}</a>`;
    }).join('\n            ');

    const headerEl = document.getElementById('shared-header');
    if (headerEl) {
        const showSearch = typeof focusSearch === 'function';
        headerEl.className = 'sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors';
        headerEl.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-20">
                <a href="index.html" class="flex items-center space-x-3 cursor-pointer">
                    <div class="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-800 flex items-center justify-center text-gold-400 font-bold text-2xl shadow-md shadow-emerald-900/20">
                        <i data-lucide="graduation-cap" class="w-7 h-7 text-gold-400"></i>
                    </div>
                    <div>
                        <span class="text-xl font-bold bg-gradient-to-r from-emerald-700 via-teal-600 to-gold-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-gold-400">
                            ศูนย์การเรียนรู้ประธานโบ้
                        </span>
                        <p class="text-xs text-slate-500 dark:text-slate-400 font-light">PHATHANBO Knowledge & Learning Center</p>
                    </div>
                </a>

                <nav class="hidden lg:flex items-center space-x-6 text-sm font-medium">
                    ${desktopLinks}
                </nav>

                <div class="flex items-center space-x-3">
                    ${showSearch ? `<button onclick="focusSearch()" class="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors" title="ค้นหาบทความ">
                        <i data-lucide="search" class="w-5 h-5"></i>
                    </button>` : ''}

                    <button id="themeToggleBtn" onclick="toggleDarkMode()" class="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors" title="สลับโหมดการแสดงผล">
                        <i id="sunIcon" data-lucide="sun" class="w-5 h-5 hidden"></i>
                        <i id="moonIcon" data-lucide="moon" class="w-5 h-5"></i>
                    </button>

                    <button onclick="toggleMobileMenu()" class="lg:hidden p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        <i data-lucide="menu" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>
        </div>

        <div id="mobileMenu" class="hidden lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-4 space-y-2">
            ${mobileLinks}
        </div>`;
    }

    const footerEl = document.getElementById('shared-footer');
    if (footerEl) {
        footerEl.className = 'bg-slate-900 text-slate-400 border-t border-slate-800 text-sm';
        footerEl.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div class="space-y-4">
                    <div class="flex items-center space-x-2">
                        <div class="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-gold-400">
                            <i data-lucide="graduation-cap" class="w-5 h-5"></i>
                        </div>
                        <span class="text-lg font-bold text-white">ศูนย์การเรียนรู้ประธานโบ้</span>
                    </div>
                    <p class="text-xs text-slate-400 leading-relaxed">
                        คลังปัญญาออนไลน์เพื่อการเรียนรู้ไร้ขีดจำกัด ยกระดับศักยภาพด้วยความรู้และนวัตกรรม
                    </p>
                    <div class="flex space-x-3 text-slate-400">
                        <a href="#" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition" title="Facebook">
                            <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                        </a>
                        <a href="#" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition" title="YouTube">
                            <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                        </a>
                        <a href="mailto:phathanbo@gmail.com" class="w-8 h-8 rounded-full bg-slate-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition" title="Email"><i data-lucide="mail" class="w-4 h-4"></i></a>
                    </div>
                </div>

                <div>
                    <h4 class="text-white font-semibold mb-4">ลิงก์รวดเร็ว</h4>
                    <ul class="space-y-2 text-xs">
                        <li><a href="articles.html" class="hover:text-emerald-400 transition">คลังบทความความรู้</a></li>
                        <li><a href="videos.html" class="hover:text-emerald-400 transition">วิดีโอสื่อการเรียนรู้</a></li>
                        <li><a href="downloads.html" class="hover:text-emerald-400 transition">ดาวน์โหลดเอกสารวิชาการ</a></li>
                        <li><a href="quotes-quiz.html" class="hover:text-emerald-400 transition">ควิซทดสอบความรู้ประจำวัน</a></li>
                        <li><a href="about.html" class="hover:text-emerald-400 transition">ประวัติศูนย์การเรียนรู้</a></li>
                    </ul>
                </div>

                <div>
                    <h4 class="text-white font-semibold mb-4">การติดต่อเรา</h4>
                    <ul class="space-y-2 text-xs">
                        <li class="flex items-start space-x-2">
                            <i data-lucide="map-pin" class="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5"></i>
                            <span>ศูนย์เรียนรู้ประธานโบ้ เลขที่ 113/82 ม.2 ต.พยุหะ อ.พยุหะคีรี จ.นครสวรรค์ 60130</span>
                        </li>
                        <li class="flex items-center space-x-2">
                            <i data-lucide="phone" class="w-4 h-4 text-emerald-400 flex-shrink-0"></i>
                            <span>094-392-6453</span>
                        </li>
                        <li class="flex items-center space-x-2">
                            <i data-lucide="mail" class="w-4 h-4 text-emerald-400 flex-shrink-0"></i>
                            <span>phathanbo@gmail.com</span>
                        </li>
                    </ul>
                </div>

                <div>
                    <h4 class="text-white font-semibold mb-4">รับข่าวสารและบทความใหม่</h4>
                    <p class="text-xs mb-3">สมัครรับจดหมายข่าวเพื่อไม่ให้พลาดบทความสำคัญ</p>
                    <form onsubmit="handleSubscribe && handleSubscribe(event)" class="space-y-2">
                        <input type="email" required placeholder="ใส่อีเมลของคุณ..." class="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        <button type="submit" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-xs transition">
                            สมัครรับข่าวสาร
                        </button>
                    </form>
                </div>
            </div>

            <div class="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
                <p>© 2026 ศูนย์การเรียนรู้ประธานโบ้ (President Bo Learning Center). สงวนลิขสิทธิ์ทุกประการ</p>
                <div class="flex items-center space-x-3">
                    <a href="admin.html" class="flex items-center space-x-1.5 text-slate-400 hover:text-emerald-400 transition-colors py-1.5 px-3 rounded-xl border border-slate-800 hover:border-emerald-500/50 bg-slate-900/60">
                        <i data-lucide="shield-check" class="w-3.5 h-3.5 text-emerald-400"></i>
                        <span>ระบบจัดการหลังบ้าน (Admin Portal)</span>
                    </a>
                </div>
            </div>
        </div>`;
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    updateThemeIcons();
}

document.addEventListener('DOMContentLoaded', renderSharedLayout);


// 7. HTML Escaping Helper (XSS Prevention)
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}


// 8. Global Escape Key Handler for Modals
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (typeof closeVideoModal === 'function') {
        const vm = document.getElementById('videoModal');
        if (vm && !vm.classList.contains('hidden')) closeVideoModal();
    }
    ['quickArticleModal', 'quickVideoModal', 'quickDownloadModal'].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden') && typeof closeQuickModal === 'function') {
            closeQuickModal(id);
        }
    });
});


// 9. Google Drive Image URL Normalizer
function normalizeDriveImageUrl(url) {
    if (!url || typeof url !== 'string') return url;
    const match = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^#]*id=|thumbnail\?id=)([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://lh3.googleusercontent.com/d/${match[1]}=w1200`;
    }
    return url;
}
