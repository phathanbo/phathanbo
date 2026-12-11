/**
 * Homepage Interactive Logic (index.js)
 * Handles: Articles rendering & filtering, Downloads, Quiz, Videos modal, Toast, Statistics
 */

// State Variables
let activeCategory = 'ทั้งหมด';
let bookmarkedIds = new Set();
let currentQuizIndex = 0;
let quizScore = 0;
let articlesData = [];

// Initialize articlesData from cache or defaults
try {
    const saved = localStorage.getItem('phathanbo_articles');
    if (saved) {
        articlesData = JSON.parse(saved);
    } else {
        articlesData = defaultArticlesData;
    }
} catch (e) {
    articlesData = defaultArticlesData;
}

// App Bootstrap on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    renderArticles();
    renderDownloads();
    loadQuizQuestion();
    setupSearchListener();
    updateLiveStats();

    // Sync with Firebase Firestore (Realtime)
    initFirestoreSync();
    initQuizFirestoreSync();
});

// Sync and listen to quizzes in Firestore
function initQuizFirestoreSync() {
    if (!db) return;

    // Check localStorage cache first
    try {
        const cached = localStorage.getItem('phathanbo_quizzes');
        if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed) && parsed.length > 0) {
                quizQuestions = parsed;
                if (currentQuizIndex === 0 && quizScore === 0) {
                    loadQuizQuestion();
                }
            }
        }
    } catch (e) {
        console.warn('LocalStorage quiz load notice:', e);
    }

    db.collection("quizzes").orderBy("createdAt", "asc").onSnapshot((snapshot) => {
        if (!snapshot.empty) {
            const cloudQuizzes = [];
            snapshot.forEach(doc => {
                cloudQuizzes.push({ id: doc.id, ...doc.data() });
            });
            quizQuestions = cloudQuizzes;
            try {
                localStorage.setItem('phathanbo_quizzes', JSON.stringify(cloudQuizzes));
            } catch (e) {}
            if (currentQuizIndex === 0 && quizScore === 0) {
                loadQuizQuestion();
            }
        }
    }, (error) => {
        console.warn("Firestore quiz sync notice (using local data):", error);
    });
}

// Sync and listen to articles in Firestore
function initFirestoreSync() {
    if (!db) {
        console.warn("Firestore db not available. Using local cache.");
        return;
    }

    db.collection("articles").orderBy("createdAt", "desc").onSnapshot(async (snapshot) => {
        if (!snapshot.empty) {
            const cloudArticles = [];
            snapshot.forEach(doc => {
                cloudArticles.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            articlesData = cloudArticles;
            saveArticlesToLocalStorage();
            renderArticles();
            updateLiveStats();
        } else {
            // Seed defaults if Firestore is totally empty
            for (const art of defaultArticlesData) {
                try {
                    const { id, ...artWithoutId } = art;
                    await db.collection("articles").doc(String(id)).set({
                        ...artWithoutId,
                        createdAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                } catch (e) {
                    console.warn("Error seeding article:", e);
                }
            }
        }
    }, (error) => {
        console.warn("Firestore snapshot error (using offline data):", error);
    });
}

// Save Articles to LocalStorage
function saveArticlesToLocalStorage() {
    try {
        localStorage.setItem('phathanbo_articles', JSON.stringify(articlesData));
    } catch (e) {
        console.warn('LocalStorage save error:', e);
    }
}

// Update Hero Statistics
function updateLiveStats() {
    const articleCountElem = document.getElementById('statArticleCountHero');
    if (articleCountElem) {
        articleCountElem.innerText = articlesData.length;
    }

    const videoCards = document.querySelectorAll('#media .aspect-video');
    const videoCountElem = document.getElementById('statVideoCountHero');
    if (videoCountElem) {
        videoCountElem.innerText = videoCards.length || 3;
    }

    const docCountElem = document.getElementById('statDocCountHero');
    if (docCountElem) {
        docCountElem.innerText = (typeof downloadsData !== 'undefined' ? downloadsData.length : 3);
    }

    const totalViewsElem = document.getElementById('statTotalViewsHero');
    if (totalViewsElem) {
        const totalViews = articlesData.reduce((sum, item) => sum + (parseInt(item.views) || 0), 0);
        totalViewsElem.innerText = totalViews > 999 ? (totalViews / 1000).toFixed(1) + 'K' : totalViews;
    }
}

// Smooth Scroll to Top
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Focus Search Bar
function focusSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Category Filter Handling
function filterCategory(categoryName) {
    activeCategory = categoryName;

    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        if (btn.innerText.trim() === categoryName) {
            btn.className = "category-btn active px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap bg-emerald-600 text-white shadow-sm transition";
        } else {
            btn.className = "category-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition";
        }
    });

    renderArticles();
}

// Search Event Listener
function setupSearchListener() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderArticles();
        });
    }
}

// Render Articles Grid
function renderArticles() {
    const grid = document.getElementById('articlesGrid');
    const emptyState = document.getElementById('emptyArticlesState');
    const badge = document.getElementById('articleCountBadge');
    const viewAllWrapper = document.getElementById('viewAllArticlesWrapper');
    const searchInput = document.getElementById('searchInput');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    if (!grid) return;

    // Filter logic
    const filtered = articlesData.filter(item => {
        const matchesCategory = (activeCategory === 'ทั้งหมด') || (item.category === activeCategory);
        const matchesSearch = (item.title || '').toLowerCase().includes(query) || 
                              (item.summary || '').toLowerCase().includes(query) ||
                              (item.category || '').toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    const displayedArticles = filtered.slice(0, 3);
    if (badge) badge.innerText = `แสดง 3 บทความล่าสุด`;

    if (filtered.length === 0) {
        grid.innerHTML = '';
        if (emptyState) emptyState.classList.remove('hidden');
        if (viewAllWrapper) viewAllWrapper.classList.add('hidden');
        return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (viewAllWrapper) viewAllWrapper.classList.remove('hidden');

    grid.innerHTML = displayedArticles.map(article => {
        const articleIdStr = String(article.id);
        const isBookmarked = bookmarkedIds.has(articleIdStr);
        return `
            <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
                <a href="article.html?id=${articleIdStr}" class="relative h-48 overflow-hidden block">
                    <img loading="lazy" src="${escapeHtml(normalizeDriveImageUrl(article.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80'))}" alt="${escapeHtml(article.title)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <span class="absolute top-3 left-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-emerald-400 text-xs rounded-full font-medium">
                        ${escapeHtml(article.category || 'ทั่วไป')}
                    </span>
                </a>
                <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between text-xs text-slate-400">
                            <span class="flex items-center gap-1"><i data-lucide="calendar" class="w-3.5 h-3.5"></i> ${escapeHtml(article.date || '-')}</span>
                            <span class="flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5"></i> ${escapeHtml(article.readTime || 'อ่าน 5 นาที')}</span>
                        </div>
                        <a href="article.html?id=${encodeURIComponent(articleIdStr)}">
                            <h3 class="text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition line-clamp-2 mt-1">
                                ${escapeHtml(article.title)}
                            </h3>
                        </a>
                        <p class="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-3">
                            ${escapeHtml(article.summary || '')}
                        </p>
                    </div>

                    <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span class="text-xs text-slate-400 flex items-center gap-1">
                            <i data-lucide="eye" class="w-3.5 h-3.5"></i> ${article.views || 0} เข้าชม
                        </span>
                        <div class="flex items-center space-x-2">
                            <button onclick="toggleBookmark('${articleIdStr}')" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-gold-500 transition" title="บันทึกไว้ดูภายหลัง">
                                <i data-lucide="bookmark" class="w-4 h-4 ${isBookmarked ? 'fill-gold-500 text-gold-500' : ''}"></i>
                            </button>
                            <a href="article.html?id=${articleIdStr}" class="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-medium text-xs rounded-lg hover:bg-emerald-600 hover:text-white transition flex items-center space-x-1">
                                <span>อ่านต่อ</span>
                                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Bookmark Toggle
function toggleBookmark(id) {
    const strId = String(id);
    if (bookmarkedIds.has(strId)) {
        bookmarkedIds.delete(strId);
        showToast('ยกเลิกการบันทึกบทความ');
    } else {
        bookmarkedIds.add(strId);
        showToast('บันทึกบทความเรียบร้อย');
    }
    renderArticles();
}

// Render Downloads Hub
function renderDownloads() {
    const list = document.getElementById('downloadsList');
    if (!list || typeof downloadsData === 'undefined') return;

    list.innerHTML = downloadsData.map((doc, index) => `
        <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-emerald-500/50 transition">
            <div class="flex items-start space-x-4">
                <div class="w-12 h-12 rounded-xl bg-gold-500/10 text-gold-500 flex items-center justify-center flex-shrink-0">
                    <i data-lucide="file-text" class="w-6 h-6"></i>
                </div>
                <div>
                    <span class="text-xs font-medium text-emerald-600 dark:text-emerald-400">${escapeHtml(doc.category)} • ${escapeHtml(doc.format)} (${escapeHtml(doc.size)})</span>
                    <h4 class="text-base font-semibold text-slate-900 dark:text-white mt-0.5">${escapeHtml(doc.title)}</h4>
                    <p class="text-xs text-slate-400 mt-1">ดาวน์โหลดแล้ว <span id="dl-count-${index}">${doc.downloads}</span> ครั้ง</p>
                </div>
            </div>
            <button onclick="triggerDownload(${index})" class="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition flex-shrink-0">
                <i data-lucide="download" class="w-4 h-4"></i>
                <span>ดาวน์โหลดฟรี</span>
            </button>
        </div>
    `).join('');

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Trigger Download Action
function triggerDownload(index) {
    if (typeof downloadsData === 'undefined' || !downloadsData[index]) return;
    const item = downloadsData[index];
    const fileUrl = item.fileUrl || item.url;

    if (!fileUrl) {
        showToast('ยังไม่มีไฟล์สำหรับดาวน์โหลดในขณะนี้');
        return;
    }

    item.downloads += 1;
    const countElem = document.getElementById(`dl-count-${index}`);
    if (countElem) countElem.innerText = item.downloads;

    showToast(`เริ่มการดาวน์โหลด: ${item.title}`);
    window.open(fileUrl, '_blank', 'noopener,noreferrer');
}

// Video Modal Controls
function openVideoModal(url, title) {
    const modalTitle = document.getElementById('videoModalTitle');
    const iframe = document.getElementById('videoIframe');
    const modal = document.getElementById('videoModal');
    if (modalTitle) modalTitle.innerText = title;
    if (iframe) iframe.src = url;
    if (modal) modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const iframe = document.getElementById('videoIframe');
    const modal = document.getElementById('videoModal');
    if (iframe) iframe.src = '';
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// Random Quote Generator
function getRandomQuote() {
    const quoteElem = document.getElementById('dailyQuoteText');
    if (!quoteElem || typeof quotesList === 'undefined') return;
    const random = quotesList[Math.floor(Math.random() * quotesList.length)];
    quoteElem.style.opacity = '0';
    setTimeout(() => {
        quoteElem.innerText = `"${random}"`;
        quoteElem.style.opacity = '1';
    }, 200);
}

// Quiz Logic
function loadQuizQuestion() {
    const quizContainer = document.getElementById('quizContainer');
    const quizResult = document.getElementById('quizResult');
    const scoreText = document.getElementById('quizScoreText');
    const questionElem = document.getElementById('quizQuestion');
    const optionsElem = document.getElementById('quizOptions');

    if (!quizContainer || typeof quizQuestions === 'undefined') return;

    if (currentQuizIndex >= quizQuestions.length) {
        quizContainer.classList.add('hidden');
        if (quizResult) quizResult.classList.remove('hidden');
        const report = document.getElementById('quizScoreResult');
        if (report) report.innerText = `คุณทำคะแนนได้ ${quizScore} จาก ${quizQuestions.length} คะแนน`;
        return;
    }

    quizContainer.classList.remove('hidden');
    if (quizResult) quizResult.classList.add('hidden');

    const current = quizQuestions[currentQuizIndex];
    if (scoreText) scoreText.innerText = `คำถามข้อที่ ${currentQuizIndex + 1} / ${quizQuestions.length}`;
    if (questionElem) questionElem.innerText = current.question;

    if (optionsElem) {
        optionsElem.innerHTML = current.options.map((opt, idx) => `
            <button onclick="checkQuizAnswer(${idx})" class="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-slate-800 text-xs sm:text-sm transition flex items-center justify-between">
                <span>${opt}</span>
                <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
            </button>
        `).join('');
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function checkQuizAnswer(selectedIndex) {
    if (typeof quizQuestions === 'undefined') return;
    const current = quizQuestions[currentQuizIndex];
    if (selectedIndex === current.correct) {
        quizScore += 1;
        showToast('ถูกต้องครับ! +1 คะแนน');
    } else {
        showToast('ยังไม่ถูกต้องครับ ลองข้อต่อไปดูนะ');
    }

    currentQuizIndex += 1;
    loadQuizQuestion();
}

function resetQuiz() {
    currentQuizIndex = 0;
    quizScore = 0;
    loadQuizQuestion();
}

// Subscription Form Handling (Save to Firestore if available)
async function handleSubscribe(e) {
    e.preventDefault();
    const emailInput = e.target.querySelector('input[type="email"]');
    const email = emailInput ? emailInput.value.trim() : '';
    if (!email) return;

    if (typeof db !== 'undefined' && db) {
        try {
            await db.collection('subscribers').add({
                email,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (err) {
            console.warn('Subscribe save warning:', err);
        }
    }

    showToast('ขอบคุณสำหรับการติดตามรับข่าวสาร!');
    e.target.reset();
}

// Toast Notification
function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');
    if (!toast) return;
    if (toastMsg) toastMsg.innerText = msg;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
