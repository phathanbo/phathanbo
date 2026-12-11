// SHA-256 hash ของรหัสผ่านผู้ดูแลระบบ
        let articlesList = [];
        let quizzesList = [];

        // Fallback default quizzes
        const defaultQuizzes = [
            {
                question: "1. คติพจน์ประจำใจสำคัญของ 'ประธานโบ้' ในการบริหารงานและพัฒนาตนเองคือข้อใด?",
                options: [
                    "ก) ทำงานหนักเพื่อผลประโยชน์ส่วนตนสูงสุด",
                    "ข) ผู้นำที่แท้จริง ไม่ได้สร้างแค่ผู้ตาม แต่สร้างผู้นำรุ่นต่อไป",
                    "ค) การศึกษาจบลงเมื่อสำเร็จการศึกษาระดับปริญญา",
                    "ง) ความสำเร็จวัดจากจำนวนทรัพย์สินเงินทองเท่านั้น"
                ],
                correct: 1
            },
            {
                question: "2. การพัฒนาการศึกษาและยกระดับศักยภาพมนุษย์ควรเริ่มต้นจากสิ่งใดเป็นสำคัญที่สุด?",
                options: [
                    "ก) การจัดซื้ออุปกรณ์เทคโนโลยีราคาแพง",
                    "ข) การบังคับให้ท่องจำตำราเรียนให้ได้มากที่สุด",
                    "ค) การปลูกฝังกรอบความคิดแบบเติบโต (Growth Mindset) และวินัยตนเอง",
                    "ง) การลงโทษผู้ที่ทำข้อสอบไม่ผ่านเกณฑ์มาตรฐาน"
                ],
                correct: 2
            },
            {
                question: "3. คุณลักษณะของผู้นำยุคใหม่ (Modern Leader) ตามแนวคิดของศูนย์การเรียนรู้คือข้อใด?",
                options: [
                    "ก) ออกคำสั่งอย่างเดียวโดยไม่รับฟังความคิดเห็นของทีม",
                    "ข) หลีกเลี่ยงการใช้เทคโนโลยีและนวัตกรรมใหม่ๆ",
                    "ค) ทำงานคนเดียวทุกอย่างเพื่อความรวดเร็วและป้องกันข้อผิดพลาด",
                    "ง) ความเข้าอกเข้าใจ (Empathy) และการสร้างผู้นำรุ่นต่อไปขึ้นมาทดแทน"
                ],
                correct: 3
            },
            {
                question: "4. ปรัชญาการดำเนินงานของ 'ศูนย์การเรียนรู้ประธานโบ้' คืออะไร?",
                options: [
                    "ก) แบ่งปันความรู้ สร้างพลังปัญญา เพื่อขับเคลื่อนสังคมสู่ความยั่งยืน",
                    "ข) มุ่งเน้นการจำหน่ายคอร์สเรียนราคาแพงเพื่อกำไรสูงสุด",
                    "ค) จัดตั้งขึ้นเพื่อแข่งขันกับมหาวิทยาลัยและสถาบันกวดวิชา",
                    "ง) การสงวนลิขสิทธิ์ข้อมูลห้ามผู้ใดนำไปเผยแพร่หรือศึกษา"
                ],
                correct: 0
            }
        ];

        document.addEventListener('DOMContentLoaded', () => {
            lucide.createIcons();
            if (typeof auth !== 'undefined' && auth) {
                auth.onAuthStateChanged((user) => {
                    if (user) {
                        showDashboard();
                    } else {
                        document.getElementById('dashboardView').classList.add('hidden');
                        document.getElementById('logoutBtn').classList.add('hidden');
                        document.getElementById('loginCard').classList.remove('hidden');
                    }
                });
            }
        });

        // Tab Switching
        function switchAdminTab(tab) {
            const tabs = {
                articles: { btn: document.getElementById('tabArticlesBtn'), content: document.getElementById('tabArticlesContent'), activeCls: 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-emerald-600 text-white shadow-lg shadow-emerald-900/40' },
                videos: { btn: document.getElementById('tabVideosBtn'), content: document.getElementById('tabVideosContent'), activeCls: 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-sky-600 text-white shadow-lg shadow-sky-900/40' },
                downloads: { btn: document.getElementById('tabDownloadsBtn'), content: document.getElementById('tabDownloadsContent'), activeCls: 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-violet-600 text-white shadow-lg shadow-violet-900/40' },
                quiz: { btn: document.getElementById('tabQuizBtn'), content: document.getElementById('tabQuizContent'), activeCls: 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-gold-500 text-slate-950 font-bold shadow-lg shadow-gold-500/20' },
                subscribers: { btn: document.getElementById('tabSubscribersBtn'), content: document.getElementById('tabSubscribersContent'), activeCls: 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-rose-600 text-white shadow-lg shadow-rose-900/40' },
                about: { btn: document.getElementById('tabAboutBtn'), content: document.getElementById('tabAboutContent'), activeCls: 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-teal-600 text-white shadow-lg shadow-teal-900/40' }
            };
            const inactiveCls = 'flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800';

            Object.keys(tabs).forEach(key => {
                if (key === tab) {
                    tabs[key].btn.className = tabs[key].activeCls;
                    tabs[key].content.classList.remove('hidden');
                } else {
                    tabs[key].btn.className = inactiveCls;
                    tabs[key].content.classList.add('hidden');
                }
            });
            lucide.createIcons();
        }

        async function resetAllViews() {
            if (!confirm('คุณแน่ใจหรือไม่ที่จะรีเซ็ตยอดเข้าชมบทความทั้งหมดเป็น 0? การดำเนินการนี้ไม่สามารถย้อนกลับได้')) return;
            try {
                const snapshot = await db.collection("articles").get();
                if (snapshot.empty) {
                    showToast('ไม่พบบทความในระบบ');
                    return;
                }
                const batch = db.batch();
                snapshot.forEach(doc => {
                    batch.update(doc.ref, { views: 0 });
                });
                await batch.commit();
                showToast('รีเซ็ตยอดเข้าชมบทความทั้งหมดเป็น 0 เรียบร้อยแล้ว');
            } catch (err) {
                console.error("Reset views error:", err);
                alert("เกิดข้อผิดพลาดในการรีเซ็ตยอดเข้าชม: " + err.message);
            }
        }

        async function handleLogin(e) {
            e.preventDefault();
            if (typeof auth === 'undefined' || !auth) {
                alert('ไม่สามารถเชื่อมต่อ Firebase Auth ได้');
                return;
            }
            const email = document.getElementById('adminEmailInput').value.trim();
            const password = document.getElementById('adminPasswordInput').value;
            const btn = document.getElementById('loginSubmitBtn');
            const origText = btn.textContent;
            btn.disabled = true;
            btn.textContent = 'กำลังตรวจสอบ...';

            try {
                await auth.signInWithEmailAndPassword(email, password);
                showToast('เข้าสู่ระบบผู้ดูแลสำเร็จ');
            } catch (err) {
                console.error('Login error:', err);
                alert('เข้าสู่ระบบไม่สำเร็จ: ' + (err.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'));
            } finally {
                btn.disabled = false;
                btn.textContent = origText;
            }
        }

        async function handleLogout() {
            if (typeof auth !== 'undefined' && auth) {
                await auth.signOut();
            }
            showToast('ออกจากระบบเรียบร้อย');
        }

        function showDashboard() {
            document.getElementById('loginCard').classList.add('hidden');
            document.getElementById('dashboardView').classList.remove('hidden');
            document.getElementById('logoutBtn').classList.remove('hidden');
            loadArticlesRealtime();
            loadVideosRealtime();
            loadDownloadsRealtime();
            loadQuizzesRealtime();
            loadSubscribersRealtime();
            loadAboutSettings();
        }

        // --- VIDEOS CRUD ---
        let videosList = [];
        function loadVideosRealtime() {
            db.collection("videos").orderBy("createdAt", "desc").onSnapshot(snapshot => {
                videosList = [];
                snapshot.forEach(doc => videosList.push({ id: doc.id, ...doc.data() }));
                document.getElementById('videoBadgeCount').innerText = videosList.length;
                const tbody = document.getElementById('adminVideosTable');
                if (videosList.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-slate-500">ยังไม่มีวิดีโอในฐานข้อมูล</td></tr>';
                    return;
                }
                tbody.innerHTML = videosList.map(v => `
                    <tr class="hover:bg-slate-900/50 transition">
                        <td class="p-4 font-medium text-white">${v.title}</td>
                        <td class="p-4 text-slate-400">${v.category || '-'}</td>
                        <td class="p-4 text-center text-slate-300">${v.duration || '-'}</td>
                        <td class="p-4 text-right space-x-2">
                            <button onclick="openVideoModal('${v.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-400">แก้ไข</button>
                            <button onclick="deleteVideo('${v.id}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-400">ลบ</button>
                        </td>
                    </tr>
                `).join('');
            });
        }

        function normalizeYouTubeUrl(url) {
            const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
            if (ytMatch) return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`;
            return url;
        }

        function openVideoModal(id = null) {
            const modal = document.getElementById('videoModal');
            document.getElementById('editingVideoId').value = id || '';
            if (id) {
                const v = videosList.find(x => x.id === id);
                if (v) {
                    document.getElementById('videoModalTitle').innerText = 'แก้ไขวิดีโอ';
                    document.getElementById('videoTitle').value = v.title || '';
                    document.getElementById('videoCategory').value = v.category || 'การบริหารจัดการ';
                    document.getElementById('videoDuration').value = v.duration || '10:00';
                    document.getElementById('videoUrlInput').value = v.videoUrl || '';
                    document.getElementById('videoImage').value = v.image || '';
                    document.getElementById('videoDesc').value = v.desc || '';
                }
            } else {
                document.getElementById('videoModalTitle').innerText = 'เพิ่มวิดีโอใหม่';
                document.getElementById('videoTitle').value = '';
                document.getElementById('videoDuration').value = '10:00';
                document.getElementById('videoUrlInput').value = '';
                document.getElementById('videoImage').value = '';
                document.getElementById('videoDesc').value = '';
            }
            modal.classList.remove('hidden');
        }
        function closeVideoModal() { document.getElementById('videoModal').classList.add('hidden'); }

        async function saveVideo(e) {
            e.preventDefault();
            const id = document.getElementById('editingVideoId').value;
            const payload = {
                title: document.getElementById('videoTitle').value.trim(),
                category: document.getElementById('videoCategory').value,
                duration: document.getElementById('videoDuration').value.trim() || '10:00',
                videoUrl: normalizeYouTubeUrl(document.getElementById('videoUrlInput').value.trim()),
                image: document.getElementById('videoImage').value.trim() || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
                desc: document.getElementById('videoDesc').value.trim()
            };
            try {
                if (id) {
                    await db.collection("videos").doc(id).update(payload);
                    showToast('อัปเดตวิดีโอสำเร็จ');
                } else {
                    payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                    await db.collection("videos").add(payload);
                    showToast('เพิ่มวิดีโอใหม่สำเร็จ');
                }
                closeVideoModal();
            } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
        }

        async function deleteVideo(id) {
            if (!confirm('ต้องการลบวิดีโอนี้ใช่หรือไม่?')) return;
            await db.collection("videos").doc(id).delete();
            showToast('ลบวิดีโอเรียบร้อยแล้ว');
        }

        // --- DOWNLOADS CRUD ---
        let downloadsList = [];
        function loadDownloadsRealtime() {
            db.collection("downloads").onSnapshot(snapshot => {
                downloadsList = [];
                snapshot.forEach(doc => downloadsList.push({ id: doc.id, ...doc.data() }));
                document.getElementById('downloadBadgeCount').innerText = downloadsList.length;
                const tbody = document.getElementById('adminDownloadsTable');
                if (downloadsList.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-slate-500">ยังไม่มีเอกสารในฐานข้อมูล</td></tr>';
                    return;
                }
                tbody.innerHTML = downloadsList.map(d => `
                    <tr class="hover:bg-slate-900/50 transition">
                        <td class="p-4 font-medium text-white">${d.title}</td>
                        <td class="p-4 text-slate-400">${d.category || '-'}</td>
                        <td class="p-4 text-center text-slate-300">${d.format || 'PDF'} • ${d.size || '-'}</td>
                        <td class="p-4 text-right space-x-2">
                            <button onclick="openDownloadModal('${d.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-violet-400">แก้ไข</button>
                            <button onclick="deleteDownload('${d.id}')" class="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-400">ลบ</button>
                        </td>
                    </tr>
                `).join('');
            });
        }

        function openDownloadModal(id = null) {
            const modal = document.getElementById('downloadModal');
            document.getElementById('editingDownloadId').value = id || '';
            if (id) {
                const d = downloadsList.find(x => x.id === id);
                if (d) {
                    document.getElementById('downloadModalTitle').innerText = 'แก้ไขเอกสาร';
                    document.getElementById('downloadTitle').value = d.title || '';
                    document.getElementById('downloadCategory').value = d.category || 'คู่มือวิชาการ';
                    document.getElementById('downloadFormat').value = d.format || 'PDF';
                    document.getElementById('downloadSize').value = d.size || '2.5 MB';
                    document.getElementById('downloadFileUrl').value = d.fileUrl || '';
                }
            } else {
                document.getElementById('downloadModalTitle').innerText = 'เพิ่มเอกสารใหม่';
                document.getElementById('downloadTitle').value = '';
                document.getElementById('downloadFormat').value = 'PDF';
                document.getElementById('downloadSize').value = '2.5 MB';
                document.getElementById('downloadFileUrl').value = '';
            }
            modal.classList.remove('hidden');
        }
        function closeDownloadModal() { document.getElementById('downloadModal').classList.add('hidden'); }

        async function saveDownload(e) {
            e.preventDefault();
            const id = document.getElementById('editingDownloadId').value;
            const payload = {
                title: document.getElementById('downloadTitle').value.trim(),
                category: document.getElementById('downloadCategory').value,
                format: document.getElementById('downloadFormat').value.trim() || 'PDF',
                size: document.getElementById('downloadSize').value.trim() || '-',
                fileUrl: document.getElementById('downloadFileUrl').value.trim()
            };
            try {
                if (id) {
                    await db.collection("downloads").doc(id).update(payload);
                    showToast('อัปเดตเอกสารสำเร็จ');
                } else {
                    payload.downloads = 0;
                    await db.collection("downloads").add(payload);
                    showToast('เพิ่มเอกสารใหม่สำเร็จ');
                }
                closeDownloadModal();
            } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
        }

        async function deleteDownload(id) {
            if (!confirm('ต้องการลบเอกสารนี้ใช่หรือไม่?')) return;
            await db.collection("downloads").doc(id).delete();
            showToast('ลบเอกสารเรียบร้อยแล้ว');
        }

        function loadArticlesRealtime() {
            db.collection("articles").orderBy("createdAt", "desc").onSnapshot(snapshot => {
                articlesList = [];
                let viewsSum = 0;
                snapshot.forEach(doc => {
                    const data = doc.data();
                    articlesList.push({ id: doc.id, ...data });
                    viewsSum += (data.views || 0);
                });

                document.getElementById('statArticleCount').innerText = articlesList.length;
                document.getElementById('statTotalViews').innerText = viewsSum.toLocaleString();
                renderTable();
            });
        }

        function renderTable() {
            const tbody = document.getElementById('articlesTableBody');
            const empty = document.getElementById('tableEmpty');
            const query = (document.getElementById('tableSearch')?.value || '').toLowerCase();

            const filtered = articlesList.filter(a => 
                (a.title || '').toLowerCase().includes(query) ||
                (a.category || '').toLowerCase().includes(query)
            );

            if (filtered.length === 0) {
                tbody.innerHTML = '';
                empty.classList.remove('hidden');
                return;
            }

            empty.classList.add('hidden');
            tbody.innerHTML = filtered.map(a => `
                <tr class="hover:bg-slate-900/60 transition">
                    <td class="p-4">
                        <img src="${a.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80'}" class="w-12 h-10 object-cover rounded-lg border border-slate-700">
                    </td>
                    <td class="p-4 font-medium text-white max-w-xs truncate">
                        <a href="article.html?id=${a.id}" target="_blank" class="hover:text-emerald-400 transition">
                            ${a.title}
                        </a>
                    </td>
                    <td class="p-4">
                        <span class="px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 text-[11px]">
                            ${a.category || '-'}
                        </span>
                    </td>
                    <td class="p-4 text-slate-400">${a.date || '-'}</td>
                    <td class="p-4 text-center font-bold text-gold-400">${a.views || 0}</td>
                    <td class="p-4 text-right space-x-2">
                        <a href="article.html?id=${a.id}" target="_blank" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 inline-block" title="ดูหน้าเว็บ">
                            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                        </a>
                        <button onclick="openEditorModal('${a.id}')" class="p-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 transition" title="แก้ไข">
                            <i data-lucide="edit" class="w-3.5 h-3.5"></i>
                        </button>
                        <button onclick="deleteArticle('${a.id}')" class="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 transition" title="ลบ">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </td>
                </tr>
            `).join('');

            lucide.createIcons();
        }

        let quillEditor = null;
        function getQuillEditor() {
            if (!quillEditor) {
                quillEditor = new Quill('#articleEditor', {
                    theme: 'snow',
                    placeholder: 'พิมพ์หรือวางเนื้อหาบทความที่นี่ แล้วใช้แถบเครื่องมือด้านบนจัดรูปแบบได้เลย...',
                    modules: {
                        toolbar: [
                            [{ 'header': [2, 3, false] }],
                            ['bold', 'italic', 'underline', 'strike'],
                            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                            ['blockquote', 'link'],
                            ['clean']
                        ]
                    }
                });
            }
            return quillEditor;
        }

        function openEditorModal(id = null) {
            const modal = document.getElementById('editorModal');
            const titleElem = document.getElementById('modalTitle');
            const editingId = document.getElementById('editingId');
            const editor = getQuillEditor();

            if (id) {
                const item = articlesList.find(a => String(a.id) === String(id));
                if (item) {
                    titleElem.innerText = 'แก้ไขบทความ: ' + item.title;
                    editingId.value = item.id;
                    document.getElementById('articleTitle').value = item.title;
                    document.getElementById('articleCategory').value = item.category || 'การบริหารจัดการ';
                    document.getElementById('articleReadTime').value = item.readTime || 'อ่าน 5 นาที';
                    document.getElementById('articleImage').value = item.image || '';
                    document.getElementById('articleSummary').value = item.summary || '';
                    editor.root.innerHTML = item.content || '';
                }
            } else {
                titleElem.innerText = 'เพิ่มบทความใหม่';
                editingId.value = '';
                document.getElementById('articleTitle').value = '';
                document.getElementById('articleCategory').value = 'การบริหารจัดการ';
                document.getElementById('articleReadTime').value = 'อ่าน 5 นาที';
                document.getElementById('articleImage').value = '';
                document.getElementById('articleSummary').value = '';
                editor.setContents([]);
            }

            modal.classList.remove('hidden');
        }

        function closeEditorModal() {
            document.getElementById('editorModal').classList.add('hidden');
        }

        async function handleSaveArticle(e) {
            e.preventDefault();
            const id = document.getElementById('editingId').value;
            const title = document.getElementById('articleTitle').value.trim();
            const category = document.getElementById('articleCategory').value;
            const readTime = document.getElementById('articleReadTime').value.trim();
            let image = document.getElementById('articleImage').value.trim();
            const summary = document.getElementById('articleSummary').value.trim();
            const editor = getQuillEditor();
            if (editor.getText().trim().length === 0) {
                alert('กรุณากรอกเนื้อหาบทความฉบับเต็ม');
                return;
            }
            const content = editor.root.innerHTML;

            if (!image) {
                image = 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80';
            }

            const today = new Date();
            const thaiMonths = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
            const dateStr = `${today.getDate()} ${thaiMonths[today.getMonth()]} ${today.getFullYear() + 543}`;

            const payload = {
                title, category, readTime, image, summary, content,
                date: dateStr,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            try {
                showToast('กำลังบันทึกลงคลาวด์...');
                if (id) {
                    await db.collection("articles").doc(String(id)).update(payload);
                    showToast('อัปเดตบทความสำเร็จ');
                } else {
                    payload.views = 1;
                    payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                    await db.collection("articles").add(payload);
                    showToast('เผยแพร่บทความใหม่สำเร็จ');
                }
                closeEditorModal();
            } catch (err) {
                console.error("Save error:", err);
                alert('เกิดข้อผิดพลาดในการบันทึก: ' + err.message);
            }
        }

        async function deleteArticle(id) {
            if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบบทความนี้ออกจากระบบ Cloud?')) {
                try {
                    await db.collection("articles").doc(String(id)).delete();
                    showToast('ลบบทความเรียบร้อยแล้ว');
                } catch (err) {
                    alert('ลบไม่สำเร็จ: ' + err.message);
                }
            }
        }

        // ================= QUIZ MANAGEMENT FUNCTIONS =================

        function loadQuizzesRealtime() {
            // Check local storage cache first
            try {
                const saved = localStorage.getItem('phathanbo_quizzes');
                if (saved) {
                    quizzesList = JSON.parse(saved);
                    renderQuizTable();
                }
            } catch (e) {
                console.warn('LocalStorage load error:', e);
            }

            db.collection("quizzes").orderBy("createdAt", "asc").onSnapshot(async snapshot => {
                if (!snapshot.empty) {
                    quizzesList = [];
                    snapshot.forEach(doc => {
                        quizzesList.push({ id: doc.id, ...doc.data() });
                    });
                    localStorage.setItem('phathanbo_quizzes', JSON.stringify(quizzesList));
                    renderQuizTable();
                } else if (quizzesList.length === 0) {
                    // Seed initial default questions to Firestore
                    quizzesList = [...defaultQuizzes];
                    renderQuizTable();
                    for (const q of defaultQuizzes) {
                        try {
                            await db.collection("quizzes").add({
                                ...q,
                                createdAt: firebase.firestore.FieldValue.serverTimestamp()
                            });
                        } catch (e) {
                            console.warn("Error seeding quiz to Firestore:", e);
                        }
                    }
                }
            }, err => {
                console.warn("Firestore quiz access notice (using local data):", err);
                if (quizzesList.length === 0) {
                    quizzesList = [...defaultQuizzes];
                    renderQuizTable();
                }
            });
        }

        function renderQuizTable() {
            const container = document.getElementById('quizListContainer');
            const empty = document.getElementById('quizEmptyState');
            const statCount = document.getElementById('statQuizCount');

            if (statCount) statCount.innerText = quizzesList.length;

            if (quizzesList.length === 0) {
                container.innerHTML = '';
                empty.classList.remove('hidden');
                return;
            }

            empty.classList.add('hidden');
            const optPrefixes = ['ก', 'ข', 'ค', 'ง'];

            container.innerHTML = quizzesList.map((q, idx) => {
                const optionsHtml = (q.options || []).map((opt, oIdx) => {
                    const isCorrect = oIdx === Number(q.correct);
                    return `
                        <div class="p-2.5 rounded-xl text-xs sm:text-sm flex items-center space-x-2.5 border ${
                            isCorrect 
                                ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200' 
                                : 'bg-slate-900/60 border-slate-800/80 text-slate-300'
                        }">
                            <span class="w-6 h-6 rounded-lg ${isCorrect ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'} flex items-center justify-center text-xs flex-shrink-0">
                                ${optPrefixes[oIdx] || oIdx + 1}
                            </span>
                            <span class="flex-1">${opt}</span>
                            ${isCorrect ? '<span class="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">คำตอบที่ถูกต้อง</span>' : ''}
                        </div>
                    `;
                }).join('');

                const quizIdStr = q.id ? `'${q.id}'` : idx;

                return `
                    <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800/80 hover:border-slate-700 transition space-y-3.5">
                        <div class="flex items-start justify-between gap-4">
                            <div class="flex items-start space-x-3">
                                <span class="px-2.5 py-1 rounded-lg bg-gold-500/20 text-gold-400 text-xs font-bold border border-gold-500/30 flex-shrink-0 mt-0.5">
                                    ข้อที่ ${idx + 1}
                                </span>
                                <h4 class="text-sm sm:text-base font-semibold text-white leading-relaxed">
                                    ${q.question}
                                </h4>
                            </div>
                            <div class="flex items-center space-x-2 flex-shrink-0">
                                <button onclick="openQuizEditorModal(${quizIdStr})" title="แก้ไขคำถาม" class="p-2 rounded-lg bg-slate-800 hover:bg-gold-500 hover:text-slate-950 text-slate-300 transition">
                                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                                </button>
                                <button onclick="deleteQuiz(${quizIdStr})" title="ลบคำถาม" class="p-2 rounded-lg bg-slate-800 hover:bg-rose-500 hover:text-white text-slate-300 transition">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            ${optionsHtml}
                        </div>
                    </div>
                `;
            }).join('');

            lucide.createIcons();
        }

        function openQuizEditorModal(id) {
            const modal = document.getElementById('quizEditorModal');
            const titleElem = document.getElementById('quizModalTitle');

            if (id !== undefined && id !== null) {
                titleElem.innerText = 'แก้ไขคำถามแบบทดสอบ';
                document.getElementById('editingQuizId').value = id;
                const item = quizzesList.find(q => String(q.id) === String(id)) || quizzesList[id];
                if (item) {
                    document.getElementById('quizQuestionInput').value = item.question || '';
                    document.getElementById('quizOpt0').value = (item.options && item.options[0]) || '';
                    document.getElementById('quizOpt1').value = (item.options && item.options[1]) || '';
                    document.getElementById('quizOpt2').value = (item.options && item.options[2]) || '';
                    document.getElementById('quizOpt3').value = (item.options && item.options[3]) || '';
                    document.getElementById('quizCorrectInput').value = String(item.correct ?? 0);
                }
            } else {
                titleElem.innerText = 'เพิ่มคำถามแบบทดสอบใหม่';
                document.getElementById('editingQuizId').value = '';
                document.getElementById('quizQuestionInput').value = '';
                document.getElementById('quizOpt0').value = '';
                document.getElementById('quizOpt1').value = '';
                document.getElementById('quizOpt2').value = '';
                document.getElementById('quizOpt3').value = '';
                document.getElementById('quizCorrectInput').value = '0';
            }

            modal.classList.remove('hidden');
        }

        function closeQuizEditorModal() {
            document.getElementById('quizEditorModal').classList.add('hidden');
        }

        async function handleSaveQuiz(e) {
            e.preventDefault();
            const id = document.getElementById('editingQuizId').value;
            const question = document.getElementById('quizQuestionInput').value.trim();
            const opt0 = document.getElementById('quizOpt0').value.trim();
            const opt1 = document.getElementById('quizOpt1').value.trim();
            const opt2 = document.getElementById('quizOpt2').value.trim();
            const opt3 = document.getElementById('quizOpt3').value.trim();
            const correct = parseInt(document.getElementById('quizCorrectInput').value, 10);

            const payload = {
                question,
                options: [opt0, opt1, opt2, opt3],
                correct,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            try {
                showToast('กำลังบันทึกคำถาม...');
                if (id && isNaN(Number(id))) {
                    // It's a Firestore doc id string
                    await db.collection("quizzes").doc(String(id)).update(payload);
                    const idx = quizzesList.findIndex(q => String(q.id) === String(id));
                    if (idx > -1) quizzesList[idx] = { ...quizzesList[idx], ...payload, id };
                    showToast('อัปเดตคำถามสำเร็จ');
                } else if (id !== '') {
                    // Numeric index (local fallback mode)
                    quizzesList[Number(id)] = { ...quizzesList[Number(id)], ...payload };
                    showToast('อัปเดตคำถามสำเร็จ');
                } else {
                    // Create new
                    payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                    try {
                        const newDoc = await db.collection("quizzes").add(payload);
                        payload.id = newDoc.id;
                    } catch (dbErr) {
                        console.warn("Could not save to Firestore directly, cached locally:", dbErr);
                        payload.id = 'local_' + Date.now();
                    }
                    quizzesList.push(payload);
                    showToast('เพิ่มคำถามใหม่สำเร็จ');
                }

                localStorage.setItem('phathanbo_quizzes', JSON.stringify(quizzesList));
                renderQuizTable();
                closeQuizEditorModal();
            } catch (err) {
                console.error("Save quiz error:", err);
                alert('เกิดข้อผิดพลาดในการบันทึกคำถาม: ' + err.message);
            }
        }

        async function deleteQuiz(id) {
            if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบคำถามข้อนี้?')) {
                try {
                    if (id && isNaN(Number(id)) && !String(id).startsWith('local_')) {
                        await db.collection("quizzes").doc(String(id)).delete();
                    }
                    quizzesList = quizzesList.filter((q, idx) => {
                        if (q.id) return String(q.id) !== String(id);
                        return idx !== Number(id);
                    });
                    localStorage.setItem('phathanbo_quizzes', JSON.stringify(quizzesList));
                    renderQuizTable();
                    showToast('ลบคำถามเรียบร้อยแล้ว');
                } catch (err) {
                    alert('ลบไม่สำเร็จ: ' + err.message);
                }
            }
        }

        function showToast(msg) {
            const toast = document.getElementById('toast');
            document.getElementById('toastMsg').innerText = msg;
            toast.classList.remove('hidden');
            setTimeout(() => { toast.classList.add('hidden'); }, 3000);
        }


        // --- SUBSCRIBERS MANAGEMENT ---
        let subscribersList = [];
        function loadSubscribersRealtime() {
            if (!db) return;
            db.collection('subscribers').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
                subscribersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const badge = document.getElementById('subscriberBadgeCount');
                if (badge) badge.textContent = subscribersList.length;

                const tbody = document.getElementById('subscribersTableBody');
                const emptyState = document.getElementById('subscribersEmptyState');
                if (!tbody || !emptyState) return;

                if (subscribersList.length === 0) {
                    tbody.innerHTML = '';
                    emptyState.classList.remove('hidden');
                    return;
                }
                emptyState.classList.add('hidden');
                tbody.innerHTML = subscribersList.map(sub => {
                    const dateStr = sub.createdAt && sub.createdAt.toDate
                        ? sub.createdAt.toDate().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
                        : '-';
                    return `
                        <tr class="hover:bg-slate-900/50 transition">
                            <td class="px-5 py-3.5 font-medium text-white">${typeof escapeHtml === 'function' ? escapeHtml(sub.email) : sub.email}</td>
                            <td class="px-5 py-3.5 text-slate-400">${dateStr}</td>
                            <td class="px-5 py-3.5 text-right">
                                <button onclick="deleteSubscriber('${sub.id}')" class="p-2 rounded-lg bg-slate-900 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 transition" title="ลบอีเมล">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </td>
                        </tr>
                    `;
                }).join('');
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }, (err) => {
                console.warn('Subscribers load warning:', err);
            });
        }

        async function deleteSubscriber(id) {
            if (!db || !confirm('ต้องการลบอีเมลนี้ออกจากรายชื่อผู้รับข่าวสารหรือไม่?')) return;
            try {
                await db.collection('subscribers').doc(id).delete();
                showToast('ลบอีเมลเรียบร้อยแล้ว');
            } catch (err) {
                alert('เกิดข้อผิดพลาด: ' + err.message);
            }
        }

        function exportSubscribersCsv() {
            if (subscribersList.length === 0) {
                showToast('ไม่มีข้อมูลสำหรับส่งออก');
                return;
            }
            const rows = [['Email', 'SubscribedAt']];
            subscribersList.forEach(sub => {
                const dateStr = sub.createdAt && sub.createdAt.toDate ? sub.createdAt.toDate().toISOString() : '';
                rows.push([`"${(sub.email || '').replace(/"/g, '""')}"`, `"${dateStr}"`]);
            });
            const csv = '\uFEFF' + rows.map(r => r.join(',')).join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'phathanbo-subscribers.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }


        // --- ABOUT PAGE SETTINGS ---
        async function loadAboutSettings() {
            if (!db) return;
            try {
                const doc = await db.collection('settings').doc('about').get();
                if (!doc.exists) return;
                const d = doc.data();
                if (d.name) document.getElementById('aboutNameInput').value = d.name;
                if (d.role) document.getElementById('aboutRoleInput').value = d.role;
                if (d.image) document.getElementById('aboutImageInput').value = d.image;
                if (d.quote) document.getElementById('aboutQuoteInput').value = d.quote;
                if (d.bio) document.getElementById('aboutBioInput').value = d.bio;
                if (d.imgStyle) {
                    if (d.imgStyle.fit) document.getElementById('aboutImgFitInput').value = d.imgStyle.fit;
                    if (d.imgStyle.pos) document.getElementById('aboutImgPosInput').value = d.imgStyle.pos;
                    if (d.imgStyle.shape) document.getElementById('aboutImgShapeInput').value = d.imgStyle.shape;
                }
            } catch (err) {
                console.warn('Load about settings warning:', err);
            }
        }

        async function saveAboutSettings(e) {
            e.preventDefault();
            if (!db) return;
            const payload = {
                name: document.getElementById('aboutNameInput').value.trim(),
                role: document.getElementById('aboutRoleInput').value.trim(),
                image: document.getElementById('aboutImageInput').value.trim(),
                quote: document.getElementById('aboutQuoteInput').value.trim(),
                bio: document.getElementById('aboutBioInput').value.trim(),
                imgStyle: {
                    fit: document.getElementById('aboutImgFitInput').value,
                    pos: document.getElementById('aboutImgPosInput').value,
                    shape: document.getElementById('aboutImgShapeInput').value
                },
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            try {
                await db.collection('settings').doc('about').set(payload, { merge: true });
                showToast('บันทึกข้อมูลหน้าเกี่ยวกับศูนย์เรียบร้อยแล้ว');
            } catch (err) {
                alert('เกิดข้อผิดพลาด: ' + err.message);
            }
        }
