// ---------- 全局数据 ----------
let crops = [], growthRecords = [], reminders = [], favorites = [];
let currentCropId = null, tempImageBase64 = null;
let currentUser = { nickname: null, avatar: null };
let currentPage = 'home';

function genId() { return Date.now() + '-' + Math.random().toString(36).substr(2, 8); }

function loadData() {
    crops = JSON.parse(localStorage.getItem('crops') || '[]');
    growthRecords = JSON.parse(localStorage.getItem('growthRecords') || '[]');
    reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const savedUser = localStorage.getItem('userInfo');
    if (savedUser) currentUser = JSON.parse(savedUser);
    if (crops.length === 0) {
        const demoId = genId();
        crops.push({ id: demoId, name: '番茄', variety: '樱桃番茄', plantingDate: '2025-04-01', expectedHarvestDate: '2025-06-20', notes: '喜光' });
        growthRecords.push({ id: genId(), cropId: demoId, date: '2025-04-20', stage: '幼苗期', height: 12, leafCount: 4, healthStatus: '健康', notes: '', imageBase64: null });
        reminders.push({ id: genId(), cropId: demoId, date: '2025-05-10', message: '追施磷钾肥', completed: false });
        saveAllData();
    }
}
function saveAllData() {
    localStorage.setItem('crops', JSON.stringify(crops));
    localStorage.setItem('growthRecords', JSON.stringify(growthRecords));
    localStorage.setItem('reminders', JSON.stringify(reminders));
    localStorage.setItem('favorites', JSON.stringify(favorites));
    localStorage.setItem('userInfo', JSON.stringify(currentUser));
}

// ==================== 蔬菜分类数据 ====================
const vegetableCategories = {
   食用器官分类: {
       根菜类: { 直根类: ['🥕 萝卜', '芜菁', '🥕 胡萝卜', '根用甜菜'], 块根类: ['🍠 甘薯'] },
       茎菜类: { 肉质茎: ['莴笋', '茭白', '莴用芥菜', '球茎甘蓝'], 嫩茎类: ['🎋 竹笋'], 块茎类: ['🥔 马铃薯'], 根茎类: ['姜', '莲藕'], 球茎类: ['芋头'], 鳞茎类: ['🧄 大蒜', '🧅 洋葱', '百合'] },
       叶菜类: { 普通叶菜类: ['🥬 小白菜', '叶用芥菜', '菠菜', '莴苣'], 结球叶菜类: ['大白菜', '结球甘蓝', '结球莴苣', '包心芥菜'], 香辛叶菜类: ['葱', '韭菜', '芫荽', '茴香'] },
       花菜类: { 花椰菜类: ['🥦 花椰菜', '菜薹'], 花枝类: ['金针菜'] },
       果蔬类: { 瓠果类: ['🎃 南瓜', '黄瓜', '冬瓜', '丝瓜', '苦瓜', '瓠瓜'], 浆果类: ['🍆 茄子', '🍅 番茄', '🌶️ 辣椒'], 荚果类: ['菜豆', '豇豆', '蚕豆', '豌豆', '毛豆', '刀豆'], 杂果类: ['🌽 甜玉米', '黄秋葵'] }
    },
    农业生物学分类: {
       白菜类: ['🥬 小白菜', '大白菜', '甘蓝', '🥦 花椰菜', '球茎甘蓝', '芥菜', '雪里红'],
       根菜类: ['🥕 萝卜', '🥕 胡萝卜'],
       绿叶菜类: ['莴苣', '芹菜', '菠菜', '苋菜', '茼蒿', '空心菜'],
       葱蒜类: ['🧄 大蒜', '🧅 洋葱', '大葱', '韭菜'],
       茄果类: ['🍆 茄子', '🍅 番茄', '🌶️ 辣椒'],
       瓜类: ['🥒 黄瓜', '冬瓜', '🎃 南瓜', '丝瓜', '瓠瓜', '苦瓜', '佛手瓜'],
       豆类: ['菜豆', '豇豆', '豌豆', '扁豆', '毛豆', '花生'],
       薯芋类: ['🥔 马铃薯', '生姜', '芋头'],
       水生蔬菜: ['莲藕', '慈姑', '茭白', '荸荠'],
       多年生蔬菜: ['金针菜', '🎋 竹笋', '香椿'],
       食用菌类: ['🍄 蘑菇', '香菇', '木耳'],
       其他蔬菜: ['🌽 甜玉米', '秋葵']
    }
};

// 蔬菜详细说明
const vegDetails = {
    '🥕 萝卜': { origin: '原产中国', planting: '春秋季播种，生长期50-70天', nutrition: '富含维生素C、膳食纤维', harvest: '肉质根膨大后及时采收，过晚易空心', pest: '注意防治蚜虫、菜青虫' },
    '🍅 番茄': { origin: '南美洲', planting: '春季育苗，气温稳定在15℃以上定植', nutrition: '番茄红素丰富，维生素C含量高', harvest: '定植后60-80天可采收', pest: '注意防治早疫病、晚疫病、棉铃虫' },
    '🥔 马铃薯': { origin: '秘鲁', planting: '春季播种，切块催芽', nutrition: '淀粉含量高，含钾丰富', harvest: '茎叶枯黄后采收', pest: '注意防治晚疫病、蚜虫' },
    '🥬 小白菜': { origin: '中国', planting: '全年可种，生长期30-50天', nutrition: '钙含量高，维生素丰富', harvest: '未抽薹前采收', pest: '注意防治跳甲、菜青虫' },
    '🥦 花椰菜': { origin: '地中海', planting: '秋季种植，育苗移栽', nutrition: '抗癌物质丰富，维生素C高', harvest: '花球紧实时采收', pest: '注意防治黑腐病、菜青虫' },
    '🧄 大蒜': { origin: '中亚', planting: '秋季播种，春季收获', nutrition: '杀菌消炎，含大蒜素', harvest: '叶片枯黄时采收', pest: '注意防治根蛆、叶枯病' },
    '🧅 洋葱': { origin: '中亚', planting: '春季种植，秋季收获', nutrition: '降血脂，含槲皮素', harvest: '茎叶倒伏时采收', pest: '注意防治蓟马、霜霉病' },
    '🌶️ 辣椒': { origin: '墨西哥', planting: '春季育苗，地温稳定后定植', nutrition: '维生素C之王，辣椒素助代谢', harvest: '果实质硬光亮时采收', pest: '注意防治炭疽病、蚜虫' },
    '🍆 茄子': { origin: '印度', planting: '春季种植，喜高温', nutrition: '清热活血，含花青素', harvest: '果皮光亮时采收', pest: '注意防治红蜘蛛、绵疫病' },
    '🎃 南瓜': { origin: '美洲', planting: '春季播种，喜温暖', nutrition: 'β-胡萝卜素丰富，膳食纤维高', harvest: '果皮硬化后采收', pest: '注意防治白粉病、瓜实蝇' }
};

// 备注功能函数
function getVegNote(name) {
    const notes = JSON.parse(localStorage.getItem('vegNotes') || '{}');
    return notes[name] || '';
}
function saveVegNote(name, note) {
    const notes = JSON.parse(localStorage.getItem('vegNotes') || '{}');
    notes[name] = note;
    localStorage.setItem('vegNotes', JSON.stringify(notes));
}

// 生成蔬菜详情 HTML（含备注功能）
function getVegDetailHtml(name) {
    let detail = vegDetails[name];
    const savedNote = getVegNote(name);
    
    let detailHtml = '';
    if (detail) {
        detailHtml = `
            <div style="margin-bottom: 20px;">
                <p><strong>🌍 原产地：</strong> ${detail.origin}</p>
                <p><strong>🌱 种植建议：</strong> ${detail.planting}</p>
                <p><strong>🥗 营养价值：</strong> ${detail.nutrition}</p>
                <p><strong>✂️ 采收时间：</strong> ${detail.harvest}</p>
                <p><strong>🐛 病虫害防治：</strong> ${detail.pest}</p>
            </div>
        `;
    } else {
        detailHtml = `<p>关于 ${name} 的详细种植资料正在整理中，欢迎贡献内容。</p>`;
    }
    
    const noteHtml = `
        <div style="margin-top: 30px; padding-top: 20px; border-top: 2px dashed #e0e0e0;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                <i class="fas fa-pen-alt" style="color: #ff9800;"></i>
                <strong style="font-size: 1.1rem;">我的备注</strong>
                <span style="font-size: 0.7rem; color: #999;">（可记录种植心得、观察笔记等）</span>
            </div>
            <textarea id="vegNoteTextarea" rows="5" style="width: 100%; padding: 12px; border-radius: 16px; border: 1px solid #ddd; font-family: inherit; font-size: 0.9rem; resize: vertical;" placeholder="记录您的种植心得、观察笔记、问题记录...">${escapeHtml(savedNote)}</textarea>
            <div style="display: flex; gap: 12px; margin-top: 12px;">
                <button id="saveVegNoteBtn" style="background: #4caf50;">保存备注</button>
                <button id="clearVegNoteBtn" style="background: #ff9800;">清空备注</button>
            </div>
            <div id="noteSaveMsg" style="margin-top: 8px; font-size: 0.8rem; color: #4caf50;"></div>
        </div>
    `;
    return detailHtml + noteHtml;
}

// 显示全屏蔬菜详情页
function showVegDetail(name) {
    const vegFullPage = document.getElementById('vegFullPage');
    const vegFullTitle = document.getElementById('vegFullTitle');
    const vegFullContent = document.getElementById('vegFullContent');
    
    vegFullTitle.innerHTML = name;
    vegFullContent.innerHTML = getVegDetailHtml(name);
    vegFullPage.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// 渲染首页蔬菜分类
function renderHome() {
    const container = document.getElementById('pageContent');
    let html = `<div class="card"><div class="card-title"><i class="fas fa-book-open"></i> 蔬菜百科</div>`;
    // 食用器官分类
    html += `<div class="veg-category"><div class="category-header">📚 食用器官分类</div>`;
    for (let [cat, subCats] of Object.entries(vegetableCategories.食用器官分类)) {
        html += `<div class="sub-category"><div class="sub-title">${cat}</div><div class="veg-grid">`;
        for (let [sub, items] of Object.entries(subCats)) {
            html += items.map(item => `<span class="veg-item-badge" onclick="showVegDetail('${item.replace(/'/g, "\\'")}')">${item}</span>`).join('');
        }
        html += `</div></div>`;
    }
    html += `</div><div class="veg-category"><div class="category-header">🌾 农业生物学分类</div>`;
    for (let [cat, items] of Object.entries(vegetableCategories.农业生物学分类)) {
        html += `<div class="sub-category"><div class="sub-title">${cat}</div><div class="veg-grid">${items.map(item => `<span class="veg-item-badge" onclick="showVegDetail('${item.replace(/'/g, "\\'")}')">${item}</span>`).join('')}</div></div>`;
    }
    html += `</div></div><div class="card" style="background: #eef5ee; text-align: center;"><i class="fas fa-leaf" style="font-size: 48px; color: #2e7d32;"></i><p style="margin-top: 8px;">点击下方「我的作物」添加您的作物，<br>点击蔬菜名称查看详细资料</p></div>`;
    container.innerHTML = html;
}

// 我的作物相关函数
function renderMyCrops() {
    const container = document.getElementById('pageContent');
    container.innerHTML = `<div class="flex-between" style="margin-bottom:12px;"><h3>🌾 我的作物</h3><button id="quickAddCrop" style="background:#ffb74d; color:#2c3e2f;"><i class="fas fa-plus"></i> 新作物</button></div><div id="cropListHere" class="crop-list"></div><div id="cropDetailHere" style="margin-top:20px;"></div>`;
    renderCropList();
    document.getElementById('quickAddCrop').onclick = () => openCropModal(null);
}
function renderCropList() {
    const container = document.getElementById('cropListHere');
    if (!crops.length) { container.innerHTML = '<div>暂无作物，点击上方按钮添加</div>'; return; }
    container.innerHTML = crops.map(crop => `<div class="crop-card ${currentCropId === crop.id ? 'active' : ''}" data-id="${crop.id}"><div><strong>${escapeHtml(crop.name)}</strong> ${crop.variety ? `(${escapeHtml(crop.variety)})` : ''}<br><span class="small-text">种植: ${crop.plantingDate || '?'}</span></div><div class="crop-actions"><i class="heart-favorite ${favorites.includes(crop.id) ? 'fas fa-heart' : 'far fa-heart'}" data-id="${crop.id}" style="font-size:1.2rem; cursor:pointer;"></i><button class="edit-crop-btn" data-id="${crop.id}"><i class="fas fa-edit"></i></button><button class="del-crop-btn" data-id="${crop.id}"><i class="fas fa-trash-alt"></i></button></div></div>`).join('');
    attachCropListEvents();
}
function attachCropListEvents() {
    document.querySelectorAll('.crop-card').forEach(card => { const id = card.dataset.id; card.addEventListener('click', (e) => { if(e.target.closest('.crop-actions')) return; currentCropId = id; renderCropList(); renderCropDetail(id); }); });
    document.querySelectorAll('.heart-favorite').forEach(icon => { icon.addEventListener('click', (e) => { e.stopPropagation(); const id = icon.dataset.id; toggleFavorite(id); renderCropList(); if(currentCropId === id) renderCropDetail(id); }); });
    document.querySelectorAll('.edit-crop-btn').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); openCropModal(btn.dataset.id); }));
    document.querySelectorAll('.del-crop-btn').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); if(confirm('删除作物及其所有记录？')) deleteCropById(btn.dataset.id); }));
    if(currentCropId) renderCropDetail(currentCropId);
}
function toggleFavorite(cropId) { if (favorites.includes(cropId)) favorites = favorites.filter(id => id !== cropId); else favorites.push(cropId); saveAllData(); }
function deleteCropById(id) { crops = crops.filter(c => c.id !== id); growthRecords = growthRecords.filter(r => r.cropId !== id); reminders = reminders.filter(r => r.cropId !== id); if(currentCropId === id) currentCropId = null; saveAllData(); renderCropList(); if(!currentCropId) document.getElementById('cropDetailHere').innerHTML = ''; }
function renderCropDetail(cropId) {
    const crop = crops.find(c => c.id === cropId);
    if(!crop) return;
    const records = growthRecords.filter(r => r.cropId === cropId).sort((a,b)=>new Date(b.date)-new Date(a.date));
    const rems = reminders.filter(r => r.cropId === cropId).sort((a,b)=>new Date(a.date)-new Date(b.date));
    const html = `<div class="card"><div class="flex-between"><h4>${escapeHtml(crop.name)}</h4><div><button id="addGrowthFromDetail" class="secondary"><i class="fas fa-camera"></i> 生长记录</button><button id="addReminderFromDetail"><i class="fas fa-bell"></i> 提醒</button></div></div><div>种植: ${crop.plantingDate || '未记录'} | 预计收获: ${crop.expectedHarvestDate || '未设定'}</div><div class="card-title">📈 生长发育周期</div><div style="background:#e8f5e9; padding:8px; border-radius:16px;">🌱 幼苗期 → 🌿 生长期 → 🌸 开花期 → 🍎 结果期 → 🥬 收获期</div><div class="card-title">🌡️ 环境条件</div><div>温度 18-28℃ | 湿度 60%-80% | 光照 6-8小时</div><div class="card-title">📝 生长日记</div><div id="growthDetailList">${records.map(rec => `<div class="record-item"><div><b>${rec.date}</b> | ${rec.stage} | 高${rec.height||'?'}cm | 叶片${rec.leafCount||'?'}</div>${rec.imageBase64 ? `<div class="record-thumb"><img src="${rec.imageBase64}" data-fullimg="${rec.imageBase64}" style="max-width:60px; border-radius:8px; cursor:pointer;"></div>` : ''}<button class="delRecordBtn" data-id="${rec.id}" style="background:#dc3545; margin-top:6px;">删除</button></div>`).join('')}</div><div class="card-title">⏰ 提醒</div><div>${rems.map(rem => `<div class="reminder-item"><div>📅 ${rem.date} ${escapeHtml(rem.message)} ${rem.completed ? '✓' : ''}</div><div>${!rem.completed ? `<button class="completeRemBtn" data-id="${rem.id}" style="background:#28a745;">完成</button>` : ''}<button class="delRemBtn" data-id="${rem.id}" style="background:#6c757d;">删</button></div></div>`).join('')}</div></div>`;
    document.getElementById('cropDetailHere').innerHTML = html;
    document.getElementById('addGrowthFromDetail').onclick = () => openGrowthModal(cropId, null);
    document.getElementById('addReminderFromDetail').onclick = () => openReminderModal(cropId);
    document.querySelectorAll('.delRecordBtn').forEach(btn => btn.addEventListener('click', () => { if(confirm('删除记录？')) { growthRecords = growthRecords.filter(r => r.id !== btn.dataset.id); saveAllData(); renderCropDetail(cropId); } }));
    document.querySelectorAll('.completeRemBtn').forEach(btn => btn.addEventListener('click', () => { let rem = reminders.find(r => r.id === btn.dataset.id); if(rem) rem.completed = true; saveAllData(); renderCropDetail(cropId); }));
    document.querySelectorAll('.delRemBtn').forEach(btn => btn.addEventListener('click', () => { reminders = reminders.filter(r => r.id !== btn.dataset.id); saveAllData(); renderCropDetail(cropId); }));
    document.querySelectorAll('.record-thumb img').forEach(img => { img.addEventListener('click', () => { document.getElementById('fullImageView').src = img.dataset.fullimg; document.getElementById('imageViewerModal').style.display = 'flex'; }); });
}

function renderAddCrop() {
    const container = document.getElementById('pageContent');
    container.innerHTML = `<div class="card"><h3>➕ 添加新作物</h3><form id="addCropQuickForm"><label>作物名称</label><input type="text" id="quickCropName" required><label>品种</label><input type="text" id="quickCropVariety"><label>种植日期</label><input type="date" id="quickPlantDate"><label>预计收获</label><input type="date" id="quickHarvestDate"><label>备注</label><textarea id="quickNotes" rows="2"></textarea><button type="submit">保存作物</button></form></div>`;
    document.getElementById('addCropQuickForm').onsubmit = (e) => { e.preventDefault(); const name = document.getElementById('quickCropName').value.trim(); if(!name) return; crops.push({ id: genId(), name, variety: document.getElementById('quickCropVariety').value, plantingDate: document.getElementById('quickPlantDate').value, expectedHarvestDate: document.getElementById('quickHarvestDate').value, notes: document.getElementById('quickNotes').value }); saveAllData(); alert('添加成功'); renderPage('mycrops'); };
}

function renderFavorites() {
    const container = document.getElementById('pageContent');
    let favCrops = crops.filter(c => favorites.includes(c.id));
    container.innerHTML = `<div class="card"><h3>❤️ 我的收藏</h3><div class="crop-list">${favCrops.length ? favCrops.map(crop => `<div class="crop-card"><div><strong>${escapeHtml(crop.name)}</strong><br><span class="small-text">${crop.variety || ''}</span></div><button class="removeFavBtn" data-id="${crop.id}" style="background:#dc3545;">取消收藏</button></div>`).join('') : '<div>暂无收藏，去我的作物中点击❤️添加</div>'}</div></div>`;
    document.querySelectorAll('.removeFavBtn').forEach(btn => btn.addEventListener('click', () => { favorites = favorites.filter(id => id !== btn.dataset.id); saveAllData(); renderFavorites(); }));
}

function renderProfile() {
    const container = document.getElementById('pageContent');
    const isLoggedIn = currentUser.nickname && currentUser.avatar;
    const userHtml = isLoggedIn ? `
        <div class="user-info">
            <img class="avatar" src="${escapeHtml(currentUser.avatar)}" alt="头像" onerror="this.src='https://via.placeholder.com/50'">
            <div><strong>${escapeHtml(currentUser.nickname)}</strong><br><span class="small-text">已授权登录</span></div>
            <button id="logoutBtn" style="margin-left:auto; background:#6c757d;">退出</button>
        </div>
    ` : `
        <div class="user-info" style="justify-content: center; background: #f1f1f1;">
            <i class="fab fa-weixin" style="font-size: 40px; color:#2e7d32;"></i>
            <button id="wechatLoginBtn" style="background:#2e7d32;">微信授权登录</button>
        </div>
    `;
    container.innerHTML = `<div class="card"><h3>👤 个人中心</h3>${userHtml}<button id="exportDataProfileBtn" style="width:100%; margin:8px 0;"><i class="fas fa-file-excel"></i> 导出数据 (Excel)</button><button id="clearAllDataBtn" style="background:#dc3545; width:100%;">⚠️ 清除所有数据</button><div class="small-text" style="margin-top:12px;">版本 2.0 | 数据存储在浏览器本地</div></div>`;
    if (!isLoggedIn) document.getElementById('wechatLoginBtn').onclick = () => simulateWechatLogin();
    else document.getElementById('logoutBtn').onclick = () => { currentUser = { nickname: null, avatar: null }; saveAllData(); renderProfile(); };
    document.getElementById('exportDataProfileBtn').onclick = () => document.getElementById('exportModal').style.display = 'flex';
    document.getElementById('clearAllDataBtn').onclick = () => { if(confirm('清除所有数据不可恢复！')) { localStorage.clear(); location.reload(); } };
}

function simulateWechatLogin() {
    const nickname = prompt("请输入微信昵称", "农夫");
    if (!nickname) return;
    const avatarUrl = prompt("请输入头像URL（可留空使用默认）", "https://randomuser.me/api/portraits/men/1.jpg");
    currentUser.nickname = nickname;
    currentUser.avatar = avatarUrl || "https://randomuser.me/api/portraits/lego/1.jpg";
    saveAllData();
    renderProfile();
}

// 模态框函数
function openCropModal(id=null) {
    if(id) { 
        let c=crops.find(c=>c.id===id); 
        if(c){ 
            document.getElementById('modalTitle').innerText='编辑作物'; 
            document.getElementById('cropId').value=c.id; 
            document.getElementById('cropName').value=c.name; 
            document.getElementById('cropVariety').value=c.variety||''; 
            document.getElementById('cropPlantDate').value=c.plantingDate||''; 
            document.getElementById('cropHarvestDate').value=c.expectedHarvestDate||''; 
            document.getElementById('cropNotes').value=c.notes||''; 
        } 
    } else { 
        document.getElementById('modalTitle').innerText='添加作物'; 
        document.getElementById('cropForm').reset(); 
        document.getElementById('cropId').value=''; 
    } 
    document.getElementById('cropModal').style.display='flex'; 
}

function openGrowthModal(cropId, recordId=null) {
    document.getElementById('growthCropId').value=cropId;
    document.getElementById('growthForm').reset();
    tempImageBase64=null;
    document.getElementById('imagePreview').style.display='none';
    document.getElementById('growthRecordId').value='';
    document.getElementById('growthModalTitle').innerText='添加生长记录';
    if(recordId){
        const rec=growthRecords.find(r=>r.id===recordId);
        if(rec){
            document.getElementById('growthModalTitle').innerText='编辑生长记录';
            document.getElementById('growthRecordId').value=rec.id;
            document.getElementById('growthDate').value=rec.date;
            document.getElementById('growthStage').value=rec.stage;
            document.getElementById('growthHeight').value=rec.height;
            document.getElementById('growthLeafCount').value=rec.leafCount;
            document.getElementById('growthHealth').value=rec.healthStatus;
            document.getElementById('growthNotes').value=rec.notes||'';
            if(rec.imageBase64){
                tempImageBase64=rec.imageBase64;
                document.getElementById('previewImg').src=rec.imageBase64;
                document.getElementById('imagePreview').style.display='block';
            }
        }
    } else {
        document.getElementById('growthDate').value=new Date().toISOString().slice(0,10);
    }
    document.getElementById('growthModal').style.display='flex';
}

function openReminderModal(cropId){
    document.getElementById('reminderCropId').value=cropId;
    document.getElementById('reminderDate').value=new Date().toISOString().slice(0,10);
    document.getElementById('reminderModal').style.display='flex';
}

// 导出功能
function exportToExcel(type) {
    if(type==='growth'){
        if(growthRecords.length===0){alert('无记录');return;}
        const cropMap=Object.fromEntries(crops.map(c=>[c.id,{name:c.name, variety:c.variety||''}]));
        const sheet=[['作物名称','品种','记录日期','生长阶段','株高(cm)','叶片数','健康状况','备注']];
        growthRecords.forEach(rec=>{const c=cropMap[rec.cropId]||{name:'未知',variety:''}; sheet.push([c.name,c.variety,rec.date,rec.stage,rec.height??'',rec.leafCount??'',rec.healthStatus,rec.notes||'']);});
        const ws=XLSX.utils.aoa_to_sheet(sheet); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'生长记录'); XLSX.writeFile(wb,`生长记录_${Date.now()}.xlsx`);
    } else {
        if(crops.length===0){alert('无作物');return;}
        const sheet=[['作物名称','品种','种植日期','预计收获日期','备注','生长记录数','提醒数']];
        crops.forEach(c=>{sheet.push([c.name,c.variety||'',c.plantingDate||'',c.expectedHarvestDate||'',c.notes||'', growthRecords.filter(r=>r.cropId===c.id).length, reminders.filter(r=>r.cropId===c.id).length]);});
        const ws=XLSX.utils.aoa_to_sheet(sheet); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'作物列表'); XLSX.writeFile(wb,`作物列表_${Date.now()}.xlsx`);
    }
    document.getElementById('exportModal').style.display='none';
}

// 全局事件绑定
function bindModals() {
    document.getElementById('closeModalBtn').onclick = () => document.getElementById('cropModal').style.display='none';
    document.getElementById('closeGrowthBtn').onclick = () => document.getElementById('growthModal').style.display='none';
    document.getElementById('closeReminderBtn').onclick = () => document.getElementById('reminderModal').style.display='none';
    document.getElementById('closeExportBtn').onclick = () => document.getElementById('exportModal').style.display='none';
    document.getElementById('closeImageViewer').onclick = () => document.getElementById('imageViewerModal').style.display='none';
    document.getElementById('imageViewerModal').onclick = (e) => { if(e.target === e.currentTarget) e.currentTarget.style.display='none'; };
    
    // 蔬菜全屏返回按钮
    const vegBackBtn = document.getElementById('vegBackBtn');
    if(vegBackBtn) vegBackBtn.onclick = () => { document.getElementById('vegFullPage').style.display='none'; document.body.style.overflow=''; };
    document.getElementById('vegFullPage').onclick = (e) => { if(e.target === document.getElementById('vegFullPage')) { document.getElementById('vegFullPage').style.display='none'; document.body.style.overflow=''; } };
    
    // 备注保存事件委托
    document.addEventListener('click', function(e) {
        if(e.target.id === 'saveVegNoteBtn') {
            const textarea = document.getElementById('vegNoteTextarea');
            const name = document.getElementById('vegFullTitle').innerHTML;
            if(textarea) {
                saveVegNote(name, textarea.value);
                const msgDiv = document.getElementById('noteSaveMsg');
                if(msgDiv) { msgDiv.innerHTML = '✓ 备注已保存'; setTimeout(() => { msgDiv.innerHTML = ''; }, 2000); }
            }
        }
        if(e.target.id === 'clearVegNoteBtn') {
            const textarea = document.getElementById('vegNoteTextarea');
            const name = document.getElementById('vegFullTitle').innerHTML;
            if(textarea && confirm('确定清空所有备注内容吗？')) {
                textarea.value = '';
                saveVegNote(name, '');
                const msgDiv = document.getElementById('noteSaveMsg');
                if(msgDiv) { msgDiv.innerHTML = '✓ 备注已清空'; setTimeout(() => { msgDiv.innerHTML = ''; }, 2000); }
            }
        }
    });

    // 表单提交
    document.getElementById('cropForm').onsubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById('cropId').value;
        const name = document.getElementById('cropName').value.trim();
        if(!name) return;
        const newCrop = { id: id || genId(), name, variety: document.getElementById('cropVariety').value, plantingDate: document.getElementById('cropPlantDate').value, expectedHarvestDate: document.getElementById('cropHarvestDate').value, notes: document.getElementById('cropNotes').value };
        if(id) { const idx = crops.findIndex(c=>c.id===id); if(idx!==-1) crops[idx]=newCrop; }
        else crops.push(newCrop);
        saveAllData();
        document.getElementById('cropModal').style.display='none';
        if(currentPage === 'mycrops') renderCropList();
        else if(currentPage === 'home') renderHome();
    };
    document.getElementById('growthForm').onsubmit = (e) => {
        e.preventDefault();
        const cropId = document.getElementById('growthCropId').value;
        const recordId = document.getElementById('growthRecordId').value;
        const newRec = { id: recordId || genId(), cropId, date: document.getElementById('growthDate').value, stage: document.getElementById('growthStage').value, height: parseFloat(document.getElementById('growthHeight').value) || null, leafCount: parseInt(document.getElementById('growthLeafCount').value) || null, healthStatus: document.getElementById('growthHealth').value, notes: document.getElementById('growthNotes').value, imageBase64: tempImageBase64 };
        if(recordId) { const idx = growthRecords.findIndex(r=>r.id===recordId); if(idx!==-1) growthRecords[idx]=newRec; }
        else growthRecords.push(newRec);
        saveAllData();
        if(currentPage === 'mycrops' && currentCropId === cropId) renderCropDetail(cropId);
        document.getElementById('growthModal').style.display='none';
        tempImageBase64=null;
        document.getElementById('growthImage').value='';
    };
    document.getElementById('reminderForm').onsubmit = (e) => {
        e.preventDefault();
        const cropId = document.getElementById('reminderCropId').value;
        reminders.push({ id: genId(), cropId, date: document.getElementById('reminderDate').value, message: document.getElementById('reminderMsg').value, completed: false });
        saveAllData();
        if(currentPage === 'mycrops' && currentCropId === cropId) renderCropDetail(cropId);
        document.getElementById('reminderModal').style.display='none';
    };
    document.getElementById('exportGrowthBtn').onclick = () => exportToExcel('growth');
    document.getElementById('exportCropsBtn').onclick = () => exportToExcel('crops');
    
    // 图片预览
    const imageInput = document.getElementById('growthImage');
    const previewDiv = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeImageBtn = document.getElementById('removeImageBtn');
    if(imageInput){
        imageInput.addEventListener('change', function(e){
            const file=e.target.files[0];
            if(file && file.size<500*1024){
                const reader=new FileReader();
                reader.onload=ev=>{ tempImageBase64=ev.target.result; previewImg.src=tempImageBase64; previewDiv.style.display='block'; };
                reader.readAsDataURL(file);
            } else if(file) alert('图片请小于500KB');
        });
        if(removeImageBtn) removeImageBtn.addEventListener('click',()=>{ tempImageBase64=null; previewDiv.style.display='none'; imageInput.value=''; });
    }
}

function escapeHtml(str){ if(!str) return ''; return str.replace(/[&<>]/g, function(m){ if(m==='&') return '&amp;'; if(m==='<') return '&lt;'; if(m==='>') return '&gt;'; return m;}); }

function renderPage(page) {
    currentPage = page;
    document.querySelectorAll('.nav-item').forEach(btn => {
        if(btn.dataset.page === page) btn.classList.add('active');
        else btn.classList.remove('active');
    });
    if(page === 'home') renderHome();
    else if(page === 'mycrops') renderMyCrops();
    else if(page === 'addcrop') renderAddCrop();
    else if(page === 'favorite') renderFavorites();
    else if(page === 'profile') renderProfile();
}

function init() {
    loadData();
    bindModals();
    document.querySelectorAll('.nav-item').forEach(btn => btn.addEventListener('click', () => renderPage(btn.dataset.page)));
    renderPage('home');
}

init();