/*==================================================
YETALK CHURCHMAIN.JS
예톡 교회홈 (숏폼 스냅 & 애드몹 안전 규격 연동)
==================================================*/

if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

const MENU_DEFINITIONS = [
    { id: 0, cat: "교회", link: "churchintro.html" },
    { id: 1, cat: "예배", link: "churchworship.html" },
    { id: 2, cat: "주보", link: "churchjubo.html" },
    { id: 3, cat: "공지알림", link: "churchnotice.html" },
    { id: 4, cat: "기도모임", link: "churchpray.html" },
    { id: 5, cat: "교회초청", link: "churchinvite.html" },
    { id: 6, cat: "예수동행", link: "index.html?open=jesustalk" },
    { id: 7, cat: "소모임방", link: "churchmember.html" },
    { id: 8, cat: "다음세대", link: "churchnextgen.html" },
    { id: 9, cat: "선교전도", link: "churchmission.html" },
    { id: 10, cat: "보물창고", link: "churcharchive.html" }
];

const SHARED_WORSHIP_KEY = "yetalk_church_worship_v31";
const WORSHIP_SLIDE_KEYS = ["sunday", "wednesday", "friday", "dawn", "special", "praise"];

const DEFAULT_SHARED_WORSHIP = {
    sunday: { tabName: "주일예배", title: "주일 대예배 실황", verse: "“신령과 진정으로 드리는 예배”", body: "주일 오전 11시 본당 생중계 및 설교 말씀", timeBadge: "주일 11:00", meta: "요한복음 3장 16절 ~ 18절 · 담임목사", mediaType: "video", yt: "https://youtu.be/9TtnEcppkvk", img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=90" },
    wednesday: { tabName: "수요예배", title: "수요 성경강해", verse: "“주의 말씀은 내 발의 등이요”", body: "수요일 저녁 7시 30분 말씀 강해", timeBadge: "수요일 19:30", meta: "창세기 12장 1절 ~ 4절 · 담임목사", yt: "https://www.youtube.com/watch?v=92oktJl3-Fo", img: "https://images.unsplash.com/photo-1507842229452-772d1c9ab458?auto=format&fit=crop&w=1600&q=90" },
    friday: { tabName: "금요기도회", title: "금요 성령기도회", verse: "“너는 내게 부르짖으라”", body: "금요일 밤 9시 뜨거운 찬양과 기도회", timeBadge: "금요일 21:00", meta: "사도행전 1장 8절 · 담임목사", yt: "https://www.youtube.com/watch?v=92oktJl3-Fo", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?auto=format&fit=crop&w=1600&q=90" },
    dawn: { tabName: "새벽기도회", title: "오늘 새벽기도회", verse: "“새벽을 깨우리로다”", body: "매일 새벽 5시 30분 하루를 여는 은혜의 말씀", timeBadge: "새벽 05:30", meta: "시편 23편 1절 ~ 6절 · 교구목사", yt: "https://www.youtube.com/watch?v=92oktJl3-Fo", img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1600&q=90" },
    special: { tabName: "특별예배", title: "부흥 및 헌신예배", verse: "“내 잔이 넘치나이다”", body: "교회 창립기념 및 절기 특별 부흥성회", timeBadge: "특별 일정", meta: "에베소서 4장 11절 ~ 16절 · 초청강사", yt: "https://www.youtube.com/watch?v=92oktJl3-Fo", img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=90" },
    praise: { tabName: "찬양모음", title: "은혜로운 찬양과 경배", verse: "“호흡이 있는 자마다 여호와를 찬양할지어다”", body: "주일 찬양대 및 찬양팀 은혜 찬양 모음", timeBadge: "상시 재생", meta: "할렐루야 찬양대 및 찬양팀", yt: "https://www.youtube.com/watch?v=92oktJl3-Fo", img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1600&q=90" }
};

function createDefaultSlides(catName, isWorship = false) {
    if (catName === "교회" || catName === "교회의꿈") {
        return [
            { title: "교회", verse: "2026 온 성도 사랑과 감사의 축제", body: "하나님의 거룩한 임재와 은혜가 머무는 따뜻한 사랑의 공동체입니다.", yt: "", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1600&q=90" },
            { title: "교회", verse: "세상을 밝히는 복음의 빛과 사랑", body: "세상을 밝히고 이웃에게 그리스도의 사랑을 흘려보내는 은혜의 통로입니다.", yt: "", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1600&q=90" },
            { title: "교회", verse: "말씀 위에 굳건히 서는 믿음의 교회", body: "진리의 말씀 위에 굳건히 서서 믿음으로 승리하는 주님의 몸 된 교회입니다.", yt: "", img: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?auto=format&fit=crop&w=1600&q=90" },
            { title: "교회", verse: "그리스도 안에서 하나 되는 사랑의 교제", body: "모든 성도가 그리스도 안에서 한 가족 되어 기쁨과 감사를 함께 나눕니다.", yt: "", img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1600&q=90" },
            { title: "교회", verse: "성령의 능력으로 부르짖는 기도의 제단", body: "성령의 불길로 무릎 꿇어 부르짖으며 하나님의 능력을 체험하는 기도의 제단입니다.", yt: "", img: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1600&q=90" },
            { title: "교회", verse: "땅끝까지 전하는 예수 생명의 증인", body: "복음의 열정으로 땅끝까지 예수 그리스도의 생명의 증인으로 나아갑니다.", yt: "", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=90" },
            { title: "교회", verse: "하나님의 영광과 임재가 가득한 처소", body: "하나님의 영광과 임재가 가득한 영원한 은혜의 처소, 예톡행복한교회입니다.", yt: "", img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=90" }
        ];
    }
    if (catName === "예배") {
        return [
            { title: "예배", verse: "신령과 진정으로 드리는 거룩한 예배", body: "주일과 주중 모든 예배 실황과 은혜의 말씀을 나눕니다.", mediaType: "image", yt: "", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1600&q=90" },
            { title: "예배", verse: "주의 말씀은 내 발의 등이요 내 길의 빛", body: "성령의 임재와 말씀의 능력을 경험하는 은혜의 축제입니다.", yt: "", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1600&q=90" },
            { title: "예배", verse: "살아계신 하나님을 깊이 만나는 축제", body: "뜨거운 찬양과 기도로 살아계신 하나님을 깊이 만납니다.", yt: "", img: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1600&q=90" }
        ];
    }
    if (catName === "보배성도" || catName === "소모임방") {
        return [
            { title: "소모임방", verse: "주 안에서 하나 되는 행복셀 나눔", body: "주 안에서 하나 되어 기쁨과 감사를 나누는 은혜의 행복셀 모임입니다.", yt: "", img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1600&q=90" },
            { title: "소모임방", verse: "사랑과 선행으로 격려하는 은혜의 교제", body: "말씀으로 세워지고 기도로 중보하며 함께 자라가는 나눔셀 모임입니다.", yt: "", img: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=90" },
            { title: "소모임방", verse: "세상의 빛과 소금 된 존귀한 성도들", body: "세상의 빛과 소금으로 부르심 받은 존귀한 성도들의 믿음의 교제입니다.", yt: "", img: "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1600&q=90" },
            { title: "소모임방", verse: "선교 사역 및 미디어 방송 공식 후원", body: "주님의 평안과 풍성한 은혜가 사랑하는 성도님의 가정과 삶에 충만하시길 기도합니다.", yt: "", img: "", isAdmob250: true }
        ];
    }
    if (catName === "공지알림") {
        return [
            { title: "공지알림", verse: "은혜와 사랑이 넘치는 교회 주요 소식", body: "하나님의 거룩한 사랑과 교회의 은혜로운 주요 소식을 함께 나눕니다.", yt: "", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1600&q=90" },
            { title: "공지알림", verse: "성도 영적 성장을 위한 목회 안내", body: "성도 여러분의 영적 성장과 동역을 위한 안내 말씀입니다.", yt: "", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1600&q=90" },
            { title: "공지알림", verse: "선교 사역 및 복음 전파 공식 스폰서", body: "선교 사역과 복음 전파를 후원하는 공식 스폰서 슬롯과 함께합니다.", yt: "", img: "", isAdmob250: true }
        ];
    }
    if (catName === "예수동행") {
        return [
            { title: "예수동행", verse: "24시간 주님을 의식하는 은혜의 동행", body: "매일 삶의 모든 순간마다 주님을 의식하고 동행하는 24시간 은혜의 여정입니다.", yt: "", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1600&q=90" },
            { title: "예수동행", verse: "동행일기로 날마다 누리는 주님의 인도", body: "동행일기와 나눔을 통해 날마다 주님의 인도하심을 깊이 누립니다.", yt: "", img: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1600&q=90" },
            { title: "예수동행", verse: "선한 목자 예수님 품 안의 참된 평안", body: "선한 목자 되신 예수님 품 안에서 온전한 평안과 안식을 얻습니다.", yt: "", img: "https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=1600&q=90" }
        ];
    }
    // 🌟 메뉴의 한줄 행사/소제목만 선명하게 표시!
    return [
        { title: catName, verse: `2026 ${catName} 사랑과 은혜의 축제`, body: "하나님의 거룩한 임재와 은혜가 머무는 따뜻한 공동체입니다.", yt: "", img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1600&q=90" },
        { title: catName, verse: `날마다 말씀으로 승리하는 ${catName}`, body: "날마다 말씀으로 승리하는 은혜의 동행입니다.", yt: "", img: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1600&q=90" },
        { title: catName, verse: "그리스도의 따뜻한 사랑을 온 세상에", body: "그리스도의 따뜻한 사랑을 온 세상에 전합니다.", yt: "", img: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=1600&q=90" }
    ];
}

function isDoctorDirtySlide(s) {
    if (!s) return true;
    if (s.img && s.img.startsWith("data:")) return true; // 이전에 캡처된 성형외과 Before/After 캔버스 이미지 원천 박멸!
    const txt = ((s.title || '') + ' ' + (s.verse || '') + ' ' + (s.body || '') + ' ' + (s.img || '')).toLowerCase();
    const bad = ['시술', '사각턱', 'before', 'after', '비포', '애프터', '성형', '필러', '보톡스', '원장', '의원', '피부과', '병원'];
    return bad.some(w => txt.includes(w.toLowerCase()));
}

function getCurrentViewingChurchNameSafe() {
    return (sessionStorage.getItem("yetalk_viewing_church") ||
            localStorage.getItem("yetalkChurchName") ||
            document.getElementById("churchName")?.innerText ||
            "").trim();
}

(function sanitizeLeftoverAdminAuth() {
    try {
        const uName = (localStorage.getItem("yetalk_user_name") || localStorage.getItem("yetalkUserName") || "").trim();
        const isExplicitMaster = (localStorage.getItem("yetalk_super_admin_verified") === "true") ||
            uName.includes("최베드로") || uName.includes("최웅식") || uName.includes("최용식") || uName === "총관리자";
        if (!isExplicitMaster) {
            localStorage.removeItem("yetalk_admin_auth");
            localStorage.removeItem("yetalk_is_admin");
        }
    } catch(e) {}
})();

function isMasterAdminOnly() {
    const isMaster = sessionStorage.getItem("yetalk_admin_auth") === "true" ||
                     localStorage.getItem("yetalk_admin_auth") === "true" ||
                     localStorage.getItem("yetalk_super_admin_verified") === "true" ||
                     localStorage.getItem("yetalk_master_admin_logged_in") === "true";
    const name = (localStorage.getItem("yetalk_user_name") || localStorage.getItem("yetalkUserName") || "").trim();
    return isMaster || name === "최베드로" || name === "최웅식" || name === "최예톡" || name === "총관리자";
}

function isSuperAdminForOurChurch() {
    const curChurch = getCurrentViewingChurchNameSafe();
    if (!curChurch.includes("부산제일감리교회") && !curChurch.includes("예톡우리교회")) return false;
    const isMaster = sessionStorage.getItem("yetalk_admin_auth") === "true" ||
                     localStorage.getItem("yetalk_admin_auth") === "true" ||
                     localStorage.getItem("yetalk_super_admin_verified") === "true";
    const name = (localStorage.getItem("yetalk_user_name") || localStorage.getItem("yetalkUserName") || "").trim();
    return isMaster || name === "최베드로" || name === "최웅식" || name === "최예톡" || name === "총관리자";
}

function hasRegisteredPastorForChurch(churchName) {
    const cName = (churchName || getCurrentViewingChurchNameSafe()).trim();
    const role = (localStorage.getItem("yetalk_church_role") || localStorage.getItem("yetalkUserRole") || "").trim();
    const job = (localStorage.getItem("yetalkUserJobType") || "").trim();
    if (role.includes("담임목사") || job.includes("담임목사")) return true;

    try {
        const map = JSON.parse(localStorage.getItem("yetalk_registered_churches") || "{}");
        for (const k of Object.keys(map)) {
            const entry = map[k];
            if (!entry) continue;
            const eName = (entry.name || k || "").trim();
            if (eName === cName || eName.includes(cName) || cName.includes(eName)) {
                if (entry.isVerified || entry.homepageOwner) return true;
                if (Array.isArray(entry.members) && entry.members.some(m => (m.role || "").includes("담임목사"))) {
                    return true;
                }
            }
        }
    } catch(e) {}

    try {
        const mems = JSON.parse(localStorage.getItem("yetalk_church_members_db_v3") || "[]");
        if (Array.isArray(mems) && mems.some(m => (m.grade || "").includes("담임목사"))) {
            return true;
        }
    } catch(e) {}

    return false;
}

function openChurchAdminRoom() {
    const curChurch = getCurrentViewingChurchNameSafe();
    if (isSuperAdminForOurChurch()) {
        location.href = curChurch ? ("churchadmin.html?churchName=" + encodeURIComponent(curChurch)) : "churchadmin.html";
        return;
    }
    const role = (localStorage.getItem("yetalk_church_role") || localStorage.getItem("yetalkUserRole") || "").trim();
    const job = (localStorage.getItem("yetalkUserJobType") || "").trim();
    if (role.includes("담임목사") || job.includes("담임목사")) {
        location.href = "churchadmin.html";
        return;
    }
    if (!hasRegisteredPastorForChurch(curChurch)) {
        if (typeof showPrettyBrightAdminNotice === "function") {
            showPrettyBrightAdminNotice("담임목사님이 가입하셔야 열립니다.", `[${curChurch || '우리교회'}] 담임목사님께서 예톡에 담임목사로 가입하시면 교회 관리실이 열립니다.`);
        } else {
            alert("담임목사님이 가입하셔야 열립니다.");
        }
        return;
    }
    if (!checkIsSubAdminOrAbove()) {
        if (typeof showPrettyBrightAdminNotice === "function") {
            showPrettyBrightAdminNotice("접근 권한 안내", "교회 관리실은 담임목사, 관리자, 부관리자(부목사)만 입장할 수 있습니다.");
        } else {
            alert("교회 관리실은 담임목사, 관리자, 부관리자(부목사)만 입장할 수 있습니다.");
        }
        return;
    }
    location.href = "churchadmin.html";
}

function checkIsSubAdminOrAbove() {
    // 🌟 [사용자 요청] 담임목사, 관리자, 부관리자(기본 부목사)만 입장/수정 가능!
    // 총관리자(최베드로/최웅식)는 우리교회(부산제일감리교회)에만 특별 자격 부여 (타 교회 불가)
    if (isSuperAdminForOurChurch()) return true;

    const isChurchAuth = sessionStorage.getItem("yetalk_church_admin_auth") === "true" ||
                         localStorage.getItem("yetalk_church_admin_auth") === "true";
    if (isChurchAuth) return true;

    const grade = (localStorage.getItem("yetalkUserGrade") || "").trim();
    const role = (localStorage.getItem("yetalk_church_role") || localStorage.getItem("yetalkUserRole") || "").trim();
    const job = (localStorage.getItem("yetalkUserJobType") || "").trim();

    // 담임목사, 관리자, 부관리자, 부목사(기본 부관리자)만 허용
    const allowedGrades = ["담임목사", "관리자", "부관리자", "부목사"];
    if (allowedGrades.some(g => grade === g || role.includes(g) || job.includes(g))) {
        return true;
    }

    // 그 외 준회원, 성도, 집사, 안수집사, 권사, 장로, 전도사, 선교사 등은 관리 권한 없음
    return false;
}

function openCardSlideEdit(secId) {
    activeSecId = secId;
    if (typeof notifyParentMenuChange === "function") {
        notifyParentMenuChange(secId, "focus_edit");
    }
    openCurrentSlideEdit();
}

function getSharedWorshipData() {
    const saved = localStorage.getItem(SHARED_WORSHIP_KEY);
    let data = null;
    if (saved) {
        try { data = JSON.parse(saved); } catch(e) {}
    }
    if (!data) {
        data = JSON.parse(JSON.stringify(DEFAULT_SHARED_WORSHIP));
    }
    WORSHIP_SLIDE_KEYS.forEach(k => {
        if (!data[k]) data[k] = DEFAULT_SHARED_WORSHIP[k];
        if (!data[k].yt || data[k].yt.includes("M7lc1UVf-VE")) {
            data[k].yt = "https://www.youtube.com/watch?v=92oktJl3-Fo";
        }
    });
    // 🌟 사용자 요청: 예배의 첫화면 영상은 마지막 주일 예배 영상이면서 라이브일 때는 라이브 영상
    const isLive = localStorage.getItem("yetalk_church_live_broadcast") === "true";
    const liveYt = localStorage.getItem("yetalk_church_live_video_url");
    const liveTitle = localStorage.getItem("yetalk_church_live_video_title");
    if (isLive && liveYt && data.sunday) {
        data.sunday.yt = liveYt;
        data.sunday.title = liveTitle || "🔴 실시간 주일예배 라이브 생중계";
        data.sunday.timeBadge = "🔴 LIVE";
    }
    return data;
}

let churchSlideData = {};
let currentSlideIndices = {};
let activeSecId = 0;
let tempEditImgBase64 = "";
let isScreenLocked = false;
let isWorshipLocked = false;
let worshipYtPlayer = null;

function initChurchData() {
    const STORAGE_KEY_V41 = "yetalk_church_main_slides_v41";
    let saved = localStorage.getItem(STORAGE_KEY_V41);
    let needVerseMigration = false;
    if (!saved) {
        saved = localStorage.getItem("yetalk_church_main_slides_v40") || localStorage.getItem("yetalk_church_main_other_slides_v38") || localStorage.getItem("yetalk_church_main_other_slides_v33") || localStorage.getItem("yetalk_church_main_other_slides_v31");
        needVerseMigration = true;
    }
    if (saved) {
        try {
            saved = saved.replace(/photo-1519681393784-d120267933ba/g, 'photo-1438232992991-995b7058bbb3')
                         .replace(/photo-1544717305-2782549b5136/g, 'photo-1438232992991-995b7058bbb3');
            churchSlideData = JSON.parse(saved);
        } catch(e) {}
    }

    MENU_DEFINITIONS.forEach(m => {
        if (m.id === 0) {
            // 🌟 교회 (0번 메뉴): 4개 화면만 유지
            const list0 = churchSlideData[0];
            if (!list0 || !Array.isArray(list0) || list0.length < 4 || list0.some(isDoctorDirtySlide) || needVerseMigration) {
                churchSlideData[0] = createDefaultSlides("교회", false).slice(0, 4);
            } else {
                churchSlideData[0] = list0.slice(0, 4);
                churchSlideData[0].forEach(s => {
                    if (s.title === "교회의꿈" || (s.title && (s.title.includes("1:") || s.title.includes("은혜의 비전")))) {
                        s.title = "교회";
                    }
                });
            }
        } else if (m.id === 1) {
            const list1 = churchSlideData[1];
            if (!list1 || !Array.isArray(list1) || list1.length < 1 || list1.some(isDoctorDirtySlide) || needVerseMigration) {
                churchSlideData[1] = [createDefaultSlides("예배", false)[0]];
            } else {
                churchSlideData[1] = [list1[0]];
                if (churchSlideData[1][0] && (!churchSlideData[1][0].yt || churchSlideData[1][0].yt.includes("9TtnEcppkvk") || churchSlideData[1][0].yt.includes("92oktJl3-Fo"))) {
                    churchSlideData[1][0].mediaType = "image";
                    churchSlideData[1][0].yt = "";
                }
            }
        } else if (m.id === 3) {
            const list3 = churchSlideData[3];
            if (!list3 || !Array.isArray(list3) || list3.length < 1 || list3.some(isDoctorDirtySlide) || needVerseMigration) {
                churchSlideData[3] = [createDefaultSlides("공지알림", false)[0]];
            } else {
                churchSlideData[3] = [list3[0]];
            }
            // 🌟 [사용자 요청] 예톡 본부 공지가 활성화되어 있으면 공지알림(3번 카드) 0번 슬라이드에 최우선 배치!
            try {
                const hqRaw = localStorage.getItem("yetalk_hq_global_notice");
                if (hqRaw) {
                    const hq = JSON.parse(hqRaw);
                    if (hq && hq.active && hq.title) {
                        const hqSlide = {
                            title: "공지알림",
                            verse: "👑 [예톡공지] " + hq.title,
                            body: hq.content,
                            yt: "",
                            img: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1600&q=90"
                        };
                        churchSlideData[3] = [hqSlide];
                    }
                }
            } catch(e) {}
        } else if (m.id === 7) {
            const list7 = churchSlideData[7];
            if (!list7 || !Array.isArray(list7) || list7.length < 1 || list7.some(isDoctorDirtySlide) || needVerseMigration) {
                churchSlideData[7] = [createDefaultSlides("소모임방", false)[0]];
            } else {
                churchSlideData[7] = [list7[0]];
                if (churchSlideData[7][0].title === "보배성도" || !churchSlideData[7][0].title) churchSlideData[7][0].title = "소모임방";
            }
        } else if (m.id === 6) {
            const list6 = churchSlideData[6];
            if (!list6 || !Array.isArray(list6) || list6.length < 1 || list6.some(isDoctorDirtySlide) || needVerseMigration) {
                churchSlideData[6] = [createDefaultSlides("예수동행", false)[0]];
            } else {
                churchSlideData[6] = [list6[0]];
            }
        } else {
            const currentList = churchSlideData[m.id];
            const hasDirtyData = Array.isArray(currentList) && currentList.some(isDoctorDirtySlide);
            if (!currentList || !Array.isArray(currentList) || currentList.length < 1 || hasDirtyData || needVerseMigration) {
                churchSlideData[m.id] = [createDefaultSlides(m.cat, false)[0]];
            } else {
                churchSlideData[m.id] = [currentList[0]];
                const s = churchSlideData[m.id][0];
                if (s && s.title && (s.title.includes("1:") || s.title.includes("2:") || s.title.includes("3:") || s.title.includes("은혜의 비전") || s.title.includes("은혜의 비젼"))) {
                    s.title = m.cat;
                }
            }
        }
        currentSlideIndices[m.id] = 0;
    });

    try {
        localStorage.setItem(STORAGE_KEY_V41, JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_slides_v40", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_other_slides_v38", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_other_slides_v33", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_other_slides_v31", JSON.stringify(churchSlideData));
    } catch(e) {}

    renderChurchView();
    setupSectionObserver();

    // 🌟 [사용자 요청] 하부페이지에서 복귀 시 보고 있던 해당 메뉴 카드로 자동 복귀
    restoreLastActiveCard(false);
}

function restoreLastActiveCard(instant) {
    let targetCard = 0;
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const cardParam = urlParams.get("card");

        // 🌟 [사용자 요청] 서브페이지에서 복귀 시 (?card=X 파라미터가 명시된 경우만) 해당 카드로 복귀
        // 교회앱을 나갔다가 다시 들어오거나 외부에서 첫 진입 시 (card 파라미터 없음) 무조건 첫 메뉴 '교회'(0)에서 시작!
        if (cardParam !== null && !isNaN(parseInt(cardParam, 10))) {
            targetCard = parseInt(cardParam, 10);
            sessionStorage.setItem("church_last_active_card_idx", targetCard.toString());
        } else {
            targetCard = 0;
            sessionStorage.removeItem("church_last_active_card_idx");
        }
    } catch(e) {}

    if (targetCard >= 0 && targetCard < MENU_DEFINITIONS.length) {
        activeSecId = targetCard;
        // 🌟 중간 5~7개 메뉴 깜빡임(검은 바탕 이동) 없이 대상 칩만 즉시 활성화
        updateChipsBar(targetCard, true);

        if (targetCard === 0) {
            startCard0AutoSlide();
            const vp = document.getElementById("churchViewport");
            if (vp) vp.scrollTop = 0;
            return;
        }

        const target = document.getElementById(`section_card_${targetCard}`);
        const vp = document.getElementById("churchViewport");
        if (target && vp) {
            isProgrammaticChurchScroll = true;
            vp.style.scrollSnapType = "none";
            vp.style.scrollBehavior = "auto";
            vp.scrollTop = target.offsetTop;

            requestAnimationFrame(() => {
                vp.scrollTop = target.offsetTop;
                checkAdmobFooterExclusion();
                setTimeout(() => {
                    vp.style.scrollSnapType = "y mandatory";
                    isProgrammaticChurchScroll = false;
                }, 350);
            });
        }
    } else {
        // 첫 메뉴(교회 카드 0)로 시작
        activeSecId = 0;
        updateChipsBar(0, true);
        startCard0AutoSlide();
        const vp = document.getElementById("churchViewport");
        if (vp) vp.scrollTop = 0;
    }
}

window.addEventListener("pageshow", () => {
    restoreLastActiveCard(true);
});

let churchSlide0Timer = null;
function startCard0AutoSlide() {
    if (churchSlide0Timer) clearTimeout(churchSlide0Timer);
    const curIdx = currentSlideIndices[0] || 0;
    const delayMs = (curIdx === 0) ? 6000 : 4500;
    churchSlide0Timer = setTimeout(() => {
        const editModal = document.getElementById("churchMainEditModal") || document.getElementById("cardSlideEditModal");
        if (editModal && editModal.style.display === "flex") {
            startCard0AutoSlide();
            return;
        }
        changeCardSlide(0, 1);
    }, delayMs);
}

function extractYoutubeVideoId(url) {
    if (!url) return null;
    let videoId = null;
    if (url.includes("youtube.com/live/")) videoId = url.split("youtube.com/live/")[1].split("?")[0].split("&")[0];
    else if (url.includes("youtu.be/")) videoId = url.split("youtu.be/")[1].split("?")[0].split("&")[0];
    else if (url.includes("shorts/")) videoId = url.split("shorts/")[1].split("?")[0].split("&")[0];
    else if (url.includes("v=")) videoId = url.split("v=")[1].split("&")[0];
    return videoId ? videoId.trim() : null;
}

function getCurrentLiveWorship() {
    const savedType = localStorage.getItem("yetalk_church_live_service_type");
    const savedName = localStorage.getItem("yetalk_church_live_worship_name");
    if (savedName) return { name: savedName, tabKey: savedType || "sunday" };

    const now = new Date();
    const day = now.getDay(); // 0: 일, 1: 월, 2: 화, 3: 수, 4: 목, 5: 금, 6: 토
    const hour = now.getHours();

    if (day === 0) {
        return { name: "주일 대예배", tabKey: "sunday" };
    } else if (day === 3) {
        return { name: "수요 성경강해", tabKey: "wednesday" };
    } else if (day === 5) {
        return { name: "금요 성령기도회", tabKey: "friday" };
    } else if (hour >= 5 && hour < 7) {
        return { name: "새벽기도회", tabKey: "dawn" };
    } else {
        return { name: "주일 대예배", tabKey: "sunday" };
    }
}

function goToLiveWorship(tabKey) {
    sessionStorage.setItem("church_last_active_card_idx", "1");
    // 🌟 [사용자 요청] 우리교회 라이브 예배 드릴 때 예톡TV [우리교회] 실시간 라이브 채널로 바로 이동
    location.href = `yetalktv.html?channel=` + encodeURIComponent("우리교회");
}

function goToDetailPage(secId, targetLink) {
    if (typeof stopOtherCardVideos === "function") stopOtherCardVideos(-1);
    sessionStorage.setItem("church_last_active_card_idx", secId.toString());
    const curChurch = sessionStorage.getItem("yetalk_viewing_church") || localStorage.getItem("yetalkChurchName") || "부산제일감리교회";
    const mode = localStorage.getItem("yetalk_current_church_mode") || "home";
    const connector = targetLink.includes("?") ? "&" : "?";
    location.href = targetLink + connector + "churchName=" + encodeURIComponent(curChurch) + "&mode=" + encodeURIComponent(mode);
}

const FOUR_TIMES_SHORT_VERSES = {
    morning: "🌅 주의 인자하심 들으라", // 10자
    noon: "☀️ 여호와를 앙망하라",     // 9자
    evening: "🌆 평안을 너희에게",     // 9자
    night: "🌙 주 날개 아래 평안"      // 10자
};

function getActiveShortVerse() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return FOUR_TIMES_SHORT_VERSES.morning;
    if (hour >= 11 && hour < 17) return FOUR_TIMES_SHORT_VERSES.noon;
    if (hour >= 17 && hour < 22) return FOUR_TIMES_SHORT_VERSES.evening;
    return FOUR_TIMES_SHORT_VERSES.night;
}

const FOUR_TIMES_WORDS = {
    morning: { tag: "🌅 오늘 아침 말씀", text: "“아침에 나로 하여금 주의 인자한 말씀을 듣게 하소서 (시 143:8)”" },
    noon: { tag: "☀️ 한낮의 말씀", text: "“오직 여호와를 앙망하는 자는 새 힘을 얻으리니 (사 40:31)”" },
    evening: { tag: "🌆 저녁의 말씀", text: "“평안을 너희에게 끼치노니 곧 나의 평안을 너희에게 주노라 (요 14:27)”" },
    night: { tag: "🌙 안식의 말씀", text: "“내가 평안히 눕고 자기도 하리니 나를 안전히 살게 하시는 이는 오직 여호와이시니이다 (시 4:8)”" }
};

function getActiveWord() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return FOUR_TIMES_WORDS.morning;
    if (hour >= 11 && hour < 17) return FOUR_TIMES_WORDS.noon;
    if (hour >= 17 && hour < 22) return FOUR_TIMES_WORDS.evening;
    return FOUR_TIMES_WORDS.night;
}

function checkIfShortsUrl(url) {
    if (!url) return false;
    return url.includes("/shorts/") || url.includes("format=shorts");
}

let isWorshipImmersive = false;

function setupWorshipMessageListener() {
    window.addEventListener("message", function(e) {
        if (!e.data) return;
        try {
            let data = e.data;
            if (typeof data === "string") {
                try { data = JSON.parse(data); } catch(err) {}
            }
            if (typeof data === "object" && data !== null) {
                if (data.event === "onStateChange") {
                    if (data.info === 1) { // PLAYING
                        setWorshipPlayingMode(true);
                    } else if (data.info === 2 || data.info === 0) { // PAUSED or ENDED
                        setWorshipPlayingMode(false);
                    }
                } else if (data.event === "infoDelivery" && data.info) {
                    if (data.info.playerState === 1) {
                        setWorshipPlayingMode(true);
                    } else if (data.info.playerState === 2 || data.info.playerState === 0) {
                        setWorshipPlayingMode(false);
                    }
                }
            }
        } catch(err) {}
    });

    window.addEventListener("blur", function() {
        if (activeSectionIndex === 1 && !isWorshipLocked) {
            setTimeout(() => {
                setWorshipPlayingMode(true);
            }, 500);
        }
    });
}

function setWorshipPlayingMode(isPlaying) {
    isWorshipImmersive = !!isPlaying;
    const imBtnText = document.getElementById("worshipImmersiveText");
    const imBtnIcon = document.getElementById("worshipImmersiveIcon");
    if (isPlaying) {
        document.body.classList.add("church-worship-playing");
        if (imBtnText) imBtnText.innerText = "메뉴보기";
        if (imBtnIcon) imBtnIcon.innerText = "📋";
    } else {
        document.body.classList.remove("church-worship-playing");
        if (imBtnText) imBtnText.innerText = "몰입모드 (메뉴숨김)";
        if (imBtnIcon) imBtnIcon.innerText = "🎬";
    }
}

function toggleWorshipImmersive(e) {
    if (e) e.stopPropagation();
    const willBeImmersive = !document.body.classList.contains("church-worship-playing");
    setWorshipPlayingMode(willBeImmersive);
    if (willBeImmersive) {
        showToast("🎬 몰입 모드 ON: 영상과 애드몹에만 집중합니다. (아래 '메뉴보기'로 복구)");
    } else {
        showToast("📋 전체 메뉴가 다시 표시됩니다.");
    }
}

function toggleWorshipScreenLock(e) {
    if (e) e.stopPropagation();
    isWorshipLocked = !isWorshipLocked;
    const btn = document.getElementById("btnWorshipLock");
    const icon = document.getElementById("worshipLockIcon");
    const text = document.getElementById("worshipLockText");
    const guard = document.getElementById("touchGuardShield");

    if (isWorshipLocked) {
        if (btn) btn.classList.add("locked");
        if (icon) icon.innerText = "🔒";
        if (text) text.innerText = "고정ON";
        if (guard) guard.classList.add("active");
        showToast("🔒 화면 보호 ON: 터치 및 스크롤이 차단되어 안전하게 재생됩니다.");
    } else {
        if (btn) btn.classList.remove("locked");
        if (icon) icon.innerText = "🔓";
        if (text) text.innerText = "화면고정";
        if (guard) guard.classList.remove("active");
        showToast("🔓 화면 보호가 해제되었습니다.");
    }
}

function loadWorshipYt(ytId, isShorts) {
    const ytBox = document.getElementById("ytBox_1");
    if (!ytBox) return;

    ytBox.classList.toggle("is-shorts", !!isShorts);
    ytBox.innerHTML = `
        <iframe id="worshipIframe"
                src="https://www.youtube.com/embed/${ytId}?autoplay=0&controls=1&enablejsapi=1&playsinline=1&rel=0&modestbranding=1"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowfullscreen="true"></iframe>
    `;

    if (window.YT && window.YT.Player) {
        try {
            worshipYtPlayer = new YT.Player("worshipIframe", {
                events: {
                    'onStateChange': function(event) {
                        if (event.data === YT.PlayerState.PLAYING) {
                            setWorshipPlayingMode(true);
                        } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
                            setWorshipPlayingMode(false);
                        }
                    }
                }
            });
        } catch(e) {}
    }
}

function renderChurchView() {
    const vp = document.getElementById("churchViewport");
    const guard = document.getElementById("touchGuardShield");
    vp.innerHTML = "";
    if (guard) vp.appendChild(guard);

    MENU_DEFINITIONS.forEach(sec => {
        const card = document.createElement("section");
        card.className = "snap-card-section";
        card.id = `section_card_${sec.id}`;
        card.dataset.index = sec.id;

        let cardTouchStartX = 0, cardTouchStartY = 0, hasSwipedHoriz = false;
        card.addEventListener("touchstart", (e) => {
            if (e.touches.length === 1) {
                cardTouchStartX = e.touches[0].clientX;
                cardTouchStartY = e.touches[0].clientY;
                hasSwipedHoriz = false;
            }
        }, { passive: true });

        card.addEventListener("touchend", (e) => {
            if (e.changedTouches.length === 1) {
                const diffX = e.changedTouches[0].clientX - cardTouchStartX;
                const diffY = e.changedTouches[0].clientY - cardTouchStartY;
                if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY) * 1.2) {
                    if ((churchSlideData[sec.id] || []).length > 1) {
                        hasSwipedHoriz = true;
                        if (diffX < 0) {
                            changeCardSlide(sec.id, 1);
                        } else {
                            changeCardSlide(sec.id, -1);
                        }
                    }
                }
            }
        }, { passive: true });

        card.onclick = (e) => {
            if (hasSwipedHoriz) { hasSwipedHoriz = false; return; }
            if (e.target.closest('.slide-arrow-btn')) return;
            goToDetailPage(sec.id, sec.link);
        };

        const slides = churchSlideData[sec.id] || createDefaultSlides(sec.cat, false);
        const cur = slides[0];

        let liveBannerHtml = "";
        if (sec.id === 1) {
            const isLive = localStorage.getItem("yetalk_church_live_broadcast") === "true";
            const liveInfo = getCurrentLiveWorship();
            if (isLive) {
                liveBannerHtml = `
                    <div class="card-live-blinking-pill" style="background:#ef4444; border-color:#dc2626; box-shadow:0 2px 10px rgba(239,68,68,0.5);" onclick="event.stopPropagation(); goToLiveWorship('${liveInfo.tabKey}');" title="${liveInfo.name} 실시간 라이브 시청">
                        <span class="blinking-red-dot" style="color:#ffffff;">●</span>
                        <span class="live-pill-text" style="color:#ffffff; font-weight:950;">주일예배 LIVE 생중계 ▶</span>
                    </div>
                `;
            }
        }

        card.innerHTML = `
            <div class="snap-card-inner-box">
                <img class="card-bg-img" id="slide_img_${sec.id}" src="${cur.img}" alt="${sec.cat}">
                <div id="slide_video_wrap_${sec.id}" style="display:none; position:absolute; inset:0; width:100%; height:100%; background:#000000; z-index:1;"></div>
                <div class="card-gradient-overlay" style="pointer-events:none;"></div>

                <!-- 🌟 250 애드몹 (300 × 250) 슬롯 (소모임방/공지알림 마지막 슬라이드 전용) -->
                <div class="card-embedded-admob-250" id="cardEmbeddedAdmob_${sec.id}" style="display:none; width:300px; height:250px; background:#0b1120; border:1.5px solid #1e3a5f; border-radius:16px; box-shadow:0 4px 18px rgba(0,0,0,0.6); flex-direction:column; align-items:center; justify-content:center; text-align:center; position:absolute; top:42%; left:50%; transform:translate(-50%, -50%); z-index:15;">
                    <div style="font-size:10px; color:#64748b; font-weight:900; letter-spacing:0.8px; margin-bottom:6px;">AD • Google AdMob 공식 스폰서 (300 × 250)</div>
                    <div style="font-size:16px; font-weight:900; color:#38bdf8; margin-bottom:4px;">Google AdMob Medium Rectangle</div>
                    <div style="font-size:11px; color:#94a3b8; padding:0 20px; line-height:1.4;">선교 사역 및 미디어 영상 방송 공식 후원 슬롯</div>
                    <div style="margin-top:10px; padding:4px 12px; background:rgba(56,189,248,0.15); border:1px solid rgba(56,189,248,0.4); border-radius:18px; font-size:10px; font-weight:800; color:#38bdf8;">미디어 선교 후원 배너</div>
                </div>

                <!-- 좌우 화살표 삼각형 제거됨 -->

                <!-- 🌟 카드 상단: 좌측 메뉴 타이틀 + 우측 관리/화면수정 버튼 (관리자 전용) -->
                <div class="card-top-content">
                    <div class="card-top-bar">
                        <h2 class="card-title-main" id="slide_title_${sec.id}">${sec.id === 7 ? '소모임방' : (cur.title || sec.cat)}</h2>
                        ${checkIsSubAdminOrAbove() ? `
                            <div class="card-top-admin-group">
                                ${isMasterAdminOnly() ? `<button type="button" onclick="event.stopPropagation(); openMasterAllChurchesStyleModal();" title="총관리자 전용 · 전체 교회 홈페이지 스타일 설정" style="width:28px; height:28px; border-radius:50%; background:#ef4444; border:2px solid #ffffff; color:#ffffff; font-size:11px; font-weight:950; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(239,68,68,0.55); flex-shrink:0; padding:0;">●</button>` : ''}
                                <button type="button" class="btn-card-admin-room" onclick="event.stopPropagation(); openChurchAdminRoom();" title="교회 관리실 이동">🏛️ 관리</button>
                                <button type="button" class="btn-card-admin-edit" onclick="event.stopPropagation(); openCardSlideEdit(${sec.id});" title="현재 카드 슬라이드 수정">✏️ 화면수정</button>
                            </div>
                        ` : ''}
                    </div>
                    ${sec.id === 1 ? liveBannerHtml + (typeof renderWorshipTimesScheduleBlock === 'function' ? renderWorshipTimesScheduleBlock() : '') : ''}
                    ${sec.id === 3 ? (() => {
                        let unreadCnt = parseInt(localStorage.getItem("yetalk_unread_notice_count") || "0", 10);
                        if (isNaN(unreadCnt) || unreadCnt < 0) unreadCnt = 0;
                        const unreadBadge = unreadCnt > 0
                            ? `<span style="display:inline-flex; align-items:center; justify-content:center; background:#ef4444; color:#ffffff; border-radius:999px; padding:2px 8px; font-size:11.5px; font-weight:950; margin-left:6px; box-shadow:0 2px 6px rgba(239,68,68,0.4);">새글 ${unreadCnt}</span>`
                            : '';
                        return `
                        <div onclick="event.stopPropagation(); goToDetailPage(3, 'churchnotice.html');" style="margin-top:14px; width:100%; max-width:320px; background:rgba(15,23,42,0.72); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.25); border-radius:14px; padding:14px 16px; pointer-events:auto; box-sizing:border-box; color:#ffffff; cursor:pointer; text-align:center;">
                            <div style="font-size:13px; font-weight:950; color:#fde047; margin-bottom:6px; display:flex; align-items:center; justify-content:center; flex-wrap:wrap;">
                                <span>📢 우리교회 공지알림</span>${unreadBadge}
                            </div>
                            <div style="font-size:14.5px; font-weight:850; color:#ffffff; line-height:1.55; word-break:keep-all;">
                                교회와 성도가 함께하는 우리교회앱·예톡앱에서 모두 우리교회 공지확인 할수있어요.
                            </div>
                        </div>
                    `;
                    })() : ''}
                    ${sec.id === 0 ? (() => {
                        const motto = typeof getChurchMottoText === "function" ? getChurchMottoText() : "주님과 함께 일어나 빛을 발하라";
                        const mStyle = typeof getChurchMottoStyle === "function" ? getChurchMottoStyle() : "gold";
                        const mColors = typeof getChurchMottoColors === "function" ? getChurchMottoColors(mStyle) : { labelColor: "#fde047", textColor: "#ffffff" };
                        const yr = new Date().getFullYear();
                        const showMotto = Boolean(motto && mStyle !== "none" && (currentSlideIndices[sec.id] || 0) === 0);
                        return `
                            <div id="churchHeroMottoBanner" style="display:${showMotto ? 'block' : 'none'}; margin-top:8px; margin-bottom:auto; padding:6px 12px; max-width:92%; text-align:center;">
                                <div id="churchHeroMottoBadge" style="display:inline-block; font-size:11.5px; font-weight:950; letter-spacing:1.2px; color:${mColors.labelColor}; text-shadow:0 1px 6px rgba(0,0,0,0.85); margin-bottom:5px;">✨ ${yr} 올해의 표어</div>
                                <div id="churchHeroMottoText" style="font-size:21px; font-weight:1000; color:${mColors.textColor}; letter-spacing:-0.5px; line-height:1.35; text-shadow:0 2px 12px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.95); word-break:keep-all;">${motto}</div>
                            </div>
                        `;
                    })() : ''}
                    ${sec.id === 6 ? `
                        <div style="margin-top:12px; display:flex; flex-direction:column; align-items:stretch; gap:8px; pointer-events:auto; width:220px; max-width:82%;">
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(6, 'index.html?open=jesustalk');" style="background:rgba(15,23,42,0.82); color:#fde047; border:1px solid rgba(253,224,71,0.55); border-radius:999px; padding:10px 16px; min-height:40px; font-size:14.5px; font-weight:950; cursor:pointer;">✝️ 예수님과 함께</button>
                        </div>
                    ` : ''}
                    ${sec.id === 7 ? `
                        <div style="margin-top:12px; display:flex; flex-direction:column; align-items:stretch; gap:8px; pointer-events:auto; width:220px; max-width:82%;">
                            <button type="button" onclick="event.stopPropagation(); if(typeof openChurchStaffBoardModal==='function'){openChurchStaffBoardModal('ministry');}" style="background:rgba(15,23,42,0.82); color:#fde047; border:1px solid rgba(253,224,71,0.55); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">✝️ 사역자방</button>
                            <button type="button" onclick="event.stopPropagation(); if(typeof openChurchStaffBoardModal==='function'){openChurchStaffBoardModal('elder');}" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🙏 시무장로방</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(7, 'churchmember.html?tab=cell');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🏠 목장·마을·셀</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(7, 'churchmember.html?tab=group');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🤝 남여선교회</button>
                            <button type="button" onclick="event.stopPropagation(); if(typeof openChurchElectronicVoteModal==='function'){openChurchElectronicVoteModal();}" style="background:rgba(15,23,42,0.86); color:#86efac; border:1.5px solid rgba(134,239,172,0.65); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🗳️ 온라인 전자투표</button>
                        </div>
                    ` : ''}
                    ${sec.id === 8 ? `
                        <div style="margin-top:12px; display:flex; flex-direction:column; align-items:stretch; gap:8px; pointer-events:auto; width:220px; max-width:82%;">
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(8, 'churchnextgen.html?tab=youth');" style="background:rgba(15,23,42,0.82); color:#86efac; border:1px solid rgba(134,239,172,0.55); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🌱 청년교회</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(8, 'churchnextgen.html?tab=teen');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🌿 청소년교회</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(8, 'churchnextgen.html?tab=kids');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🎈 어린이부</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(8, 'churchnextgen.html?tab=infant');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🐣 유아·유치부</button>
                        </div>
                    ` : ''}
                    ${sec.id === 9 ? `
                        <div style="margin-top:12px; display:flex; flex-direction:column; align-items:stretch; gap:8px; pointer-events:auto; width:220px; max-width:82%;">
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(9, 'churchmission.html?tab=mission');" style="background:rgba(15,23,42,0.82); color:#93c5fd; border:1px solid rgba(147,197,253,0.55); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🌍 해외선교</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(9, 'churchmission.html?tab=domestic');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🇰🇷 국내선교</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(9, 'churchmission.html?tab=evangel');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🕊️ 지역전도팀</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(9, 'churchmission.html?tab=intercession');" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:8px 14px; min-height:36px; font-size:13.5px; font-weight:950; cursor:pointer;">🙏 중보기도팀</button>
                        </div>
                    ` : ''}
                    ${sec.id === 10 ? `
                        <div style="margin-top:12px; display:grid; grid-template-columns:1fr 1fr; gap:7px; pointer-events:auto; width:260px; max-width:90%;">
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('주일예배'));" style="background:rgba(15,23,42,0.82); color:#fde047; border:1px solid rgba(253,224,71,0.55); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">🙏 주일예배</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('주보'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">📄 주보</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('수요예배'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">📖 수요예배</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('마을(셀,목장)나눔지'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">🌿 마을나눔지</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('가정예배문'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">🏠 가정예배문</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('행사사진첩'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">📷 행사사진첩</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('금요기도회'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">🔥 금요기도회</button>
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(10, 'churcharchive.html?cat=' + encodeURIComponent('특별예배'));" style="background:rgba(15,23,42,0.82); color:#ffffff; border:1px solid rgba(255,255,255,0.42); border-radius:999px; padding:7px 10px; font-size:12.5px; font-weight:950; cursor:pointer; white-space:nowrap;">✨ 특별예배문</button>
                        </div>
                    ` : ''}
                    ${sec.id === 2 ? (() => {
                        const cName = (typeof getCleanChurchName === "function" ? getCleanChurchName() : (localStorage.getItem("yetalkChurchName") || "부산제일감리교회")).trim();
                        const qrUrl = `https://yetalk.cc/churchmain.html?churchName=${encodeURIComponent(cName)}&from=qr`;
                        const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrUrl)}`;
                        return `
                        <div onclick="event.stopPropagation();" style="margin:14px auto 0 auto; display:flex; align-items:center; justify-content:center; gap:14px; background:rgba(255,255,255,0.95); border:2px solid #bae6fd; border-radius:16px; padding:12px 16px; width:fit-content; max-width:94%; box-shadow:0 8px 24px rgba(0,0,0,0.28); pointer-events:auto;">
                            <div style="display:flex; flex-direction:column; align-items:flex-start; gap:6px; text-align:left;">
                                <span style="font-size:11px; font-weight:900; color:#0284c7; background:#e0f2fe; padding:2px 8px; border-radius:999px;">📱 교회앱 바로 입장</span>
                                <strong style="font-size:14.5px; font-weight:950; color:#0f172a; line-height:1.3;">${cName}<br>QR 코드</strong>
                                <button type="button" onclick="event.stopPropagation(); printChurchJuboQrCard();" style="margin-top:2px; background:linear-gradient(135deg,#0284c7,#2563eb); color:#ffffff; border:none; border-radius:10px; padding:7px 14px; font-size:13px; font-weight:950; cursor:pointer; display:inline-flex; align-items:center; gap:5px; box-shadow:0 3px 10px rgba(37,99,235,0.3);">
                                    <span>🖨️</span> <span>QR 인쇄</span>
                                </button>
                            </div>
                            <img src="${qrImg}" alt="${cName} 교회앱 QR" style="width:104px; height:104px; border-radius:10px; border:1.5px solid #cbd5e1; background:#ffffff; padding:4px; object-fit:contain; flex-shrink:0;">
                        </div>`;
                    })() : ''}
                    ${sec.id === 4 ? `
                        <div id="prayRoomEnterBanner_4" style="display:flex; justify-content:center; margin-top:26px; pointer-events:auto;">
                            <button type="button" onclick="event.stopPropagation(); goToDetailPage(4, 'churchpray.html');" style="background:linear-gradient(135deg, rgba(2,132,199,0.92), rgba(37,99,235,0.95)); border:2px solid #bae6fd; border-radius:999px; padding:8px 20px; color:#ffffff; font-size:16px; font-weight:950; letter-spacing:-0.4px; box-shadow:0 4px 14px rgba(2,132,199,0.45); cursor:pointer; display:inline-flex; align-items:center; gap:7px; text-shadow:0 1px 4px rgba(0,0,0,0.35);">
                                <span>🙏</span> <span>중보기도실 입장</span>
                            </button>
                        </div>
                    ` : ''}
                    ${sec.id === 5 ? `
                        <div style="display:flex; justify-content:flex-end; padding-right:10px; margin-top:16px; pointer-events:auto;">
                            <button type="button" onclick="event.stopPropagation(); if(typeof sendChurchHeaderKakaoInvite==='function'){sendChurchHeaderKakaoInvite();}" style="width:94px; height:94px; border-radius:50%; background:linear-gradient(135deg, #fef08a 0%, #facc15 55%, #eab308 100%); border:2.5px solid rgba(255,255,255,0.95); box-shadow:0 8px 24px rgba(234,179,8,0.55), 0 0 0 5px rgba(250,204,21,0.25); color:#0f172a; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; padding:0; transition:transform 0.15s ease;">
                                <span style="font-size:26px; line-height:1;">💌</span>
                                <span style="font-size:14.5px; font-weight:1000; letter-spacing:-0.5px; line-height:1.1;">쉬운 초청</span>
                            </button>
                        </div>
                    ` : ''}
                </div>

                <div class="card-bottom-content">
                    <div class="card-verse-highlight" id="slide_verse_${sec.id}">${cur.verse}</div>
                    <div class="card-body-text" id="slide_body_${sec.id}">${cur.body}</div>

                    <!-- 🌟 [사용자 요청] 이미지 바탕 맨 아래에 포함된 한줄 5대 메뉴 (예톡홈, 복음, 구원, 오시는길, 헌금) -->
                    <div class="card-embedded-quick-nav">
                        <button type="button" class="c-quick-nav-btn" onclick="event.stopPropagation(); handleBottomNav('tv');" title="예톡 홈으로 이동">
                            <span class="c-quick-icon">🏠</span>
                            <span class="c-quick-label">예톡홈</span>
                        </button>
                        <button type="button" class="c-quick-nav-btn" onclick="event.stopPropagation(); handleBottomNav('gospel');" title="복음 말씀">
                            <span class="c-quick-icon">📖</span>
                            <span class="c-quick-label">복음</span>
                        </button>
                        <button type="button" class="c-quick-nav-btn" onclick="event.stopPropagation(); handleBottomNav('salvation');" title="구원의 영접 기도문">
                            <span class="c-quick-icon">✝️</span>
                            <span class="c-quick-label">구원</span>
                        </button>
                        <button type="button" class="c-quick-nav-btn" onclick="event.stopPropagation(); handleBottomNav('map');" title="오시는길 약도">
                            <span class="c-quick-icon">📍</span>
                            <span class="c-quick-label">오시는길</span>
                        </button>
                        <button type="button" class="c-quick-nav-btn c-quick-offering" onclick="event.stopPropagation(); handleBottomNav('offering');" title="온라인 헌금">
                            <span class="c-quick-icon">💳</span>
                            <span class="c-quick-label">헌금</span>
                        </button>
                    </div>
                </div>

                <div class="slide-dots" id="dots_${sec.id}" style="${slides.length <= 1 ? 'display:none;' : ''}">
                    ${slides.map((_, i) => `<div class="dot ${i === 0 ? 'active' : ''}" onclick="event.stopPropagation(); jumpToCardSlide(${sec.id}, ${i});" style="cursor:pointer;"></div>`).join('')}
                </div>
            </div>
        `;
        vp.appendChild(card);
    });

    // 🌟 엔딩 카드 (250 애드몹 확실한 배치 & 간격 확보 & 광고 선교 안내)
    const footerCard = document.createElement("section");
    footerCard.className = "final-footer-snap-card";
    footerCard.id = `section_card_11`;
    footerCard.dataset.index = 11;
    footerCard.innerHTML = `
        <!-- 🌟 광고 선교 안내 문구 (Image 5와 100% 일치) -->
        <div class="admob-mission-guide-box" style="margin:20px auto 14px auto; max-width:320px; padding:12px 14px; background:rgba(15,23,42,0.75); border:1px solid rgba(56,189,248,0.4); border-radius:12px; text-align:center;">
            <div style="font-size:12.5px; font-weight:800; color:#fde047; margin-bottom:4px;">📢 미디어 선교 사역 후원 안내</div>
            <div style="font-size:11.5px; color:#e2e8f0; line-height:1.45; word-break:keep-all;">여기는 앱과 홈페이지 운영을 위한 광고 선교를 위한 것이니 양해 바랍니다.</div>
        </div>

        <!-- 🌟 확실한 250 (300 × 250) 공식 애드몹 슬롯 (충분한 간격 유지) -->
        <div class="admob-medium-rectangle-card" style="margin:10px auto 26px auto; width:300px; height:250px; background:#0b1120; border:1.5px solid #1e3a5f; border-radius:16px; box-shadow:0 4px 18px rgba(0,0,0,0.6); display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; overflow:hidden;">
            <div style="font-size:10px; color:#64748b; font-weight:900; letter-spacing:0.8px; margin-bottom:8px;">AD • Google AdMob 공식 스폰서 (300 × 250)</div>
            <div style="font-size:16px; font-weight:900; color:#38bdf8; margin-bottom:5px;">Google AdMob Medium Rectangle</div>
            <div style="font-size:11.5px; color:#94a3b8; padding:0 20px; line-height:1.4;">한국 교회 및 선교 미디어 공식 지원 스폰서</div>
            <div style="margin-top:14px; padding:5px 14px; background:rgba(56,189,248,0.15); border:1px solid rgba(56,189,248,0.4); border-radius:20px; font-size:10.5px; font-weight:800; color:#38bdf8;">선교 사역 후원 배너</div>
        </div>

        <button type="button" class="btn-top-return" onclick="scrollToCard(0)">
            ⌃ 제일 위로 가기
        </button>
    `;
    vp.appendChild(footerCard);

    updateSlideContent(activeSecId, currentSlideIndices[activeSecId] || 0);
}

function changeCardSlide(secId, dir) {
    const slides = churchSlideData[secId];
    if (!slides || slides.length === 0) return;
    let idx = (currentSlideIndices[secId] || 0) + dir;
    if (idx >= slides.length) idx = 0;
    if (idx < 0) idx = slides.length - 1;
    currentSlideIndices[secId] = idx;
    updateSlideContent(secId, idx);
    if (secId === 0) {
        startCard0AutoSlide();
    }
}

function extractChurchCardYtId(url) {
    if (!url) return "";
    const u = String(url).trim();
    if (u.includes("youtube.com/live/")) return u.split("youtube.com/live/")[1].split("?")[0].split("&")[0].trim();
    if (u.includes("youtu.be/")) return u.split("youtu.be/")[1].split("?")[0].split("&")[0].trim();
    if (u.includes("shorts/")) return u.split("shorts/")[1].split("?")[0].split("&")[0].trim();
    if (u.includes("embed/")) return u.split("embed/")[1].split("?")[0].split("&")[0].trim();
    if (u.includes("v=")) return u.split("v=")[1].split("&")[0].trim();
    if (u.length === 11 && !u.includes("/") && !u.includes(".")) return u;
    return "";
}

function stopOtherCardVideos(keepSecId) {
    MENU_DEFINITIONS.forEach(m => {
        if (m.id === keepSecId) return;
        const wrap = document.getElementById(`slide_video_wrap_${m.id}`);
        if (wrap && wrap.innerHTML) {
            const iframe = wrap.querySelector("iframe");
            if (iframe && iframe.contentWindow) {
                try {
                    iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: [] }), "*");
                    iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "stopVideo", args: [] }), "*");
                } catch (e) {}
            }
            wrap.innerHTML = "";
            wrap.style.display = "none";
        }
        const imgEl = document.getElementById(`slide_img_${m.id}`);
        const curSlide = churchSlideData[m.id] && churchSlideData[m.id][currentSlideIndices[m.id] || 0];
        if (imgEl && !(curSlide && curSlide.isAdmob250)) {
            imgEl.style.display = "block";
        }
    });
}
window.stopOtherCardVideos = stopOtherCardVideos;

function updateSlideContent(secId, idx) {
    const slides = churchSlideData[secId];
    if (!slides || !slides[idx]) return;
    const cur = slides[idx];
    const imgEl = document.getElementById(`slide_img_${secId}`);
    const videoWrap = document.getElementById(`slide_video_wrap_${secId}`);
    const admobEl = document.getElementById(`cardEmbeddedAdmob_${secId}`);
    const titleEl = document.getElementById(`slide_title_${secId}`);
    const verseEl = document.getElementById(`slide_verse_${secId}`);
    const bodyEl = document.getElementById(`slide_body_${secId}`);
    const dotsEl = document.getElementById(`dots_${secId}`);

    const prayBannerEl = document.getElementById(`prayRoomEnterBanner_${secId}`);
    if (secId === 0 && typeof applyChurchMottoBanner === "function") {
        applyChurchMottoBanner(secId, idx);
    }
    if (cur.isAdmob250) {
        if (imgEl) imgEl.style.display = "none";
        if (videoWrap) { videoWrap.innerHTML = ""; videoWrap.style.display = "none"; }
        if (admobEl) admobEl.style.display = "flex";
        if (prayBannerEl) prayBannerEl.style.display = "none";
    } else {
        const ytId = extractChurchCardYtId(cur.yt);
        const useVideo = (cur.mediaType === "video" && !!ytId);
        if (prayBannerEl) {
            prayBannerEl.style.display = (idx === 0 && !useVideo) ? "flex" : "none";
        }
        if (useVideo && videoWrap && secId === activeSecId && !document.hidden) {
            if (imgEl) imgEl.style.display = "none";
            videoWrap.style.display = "block";
            const targetSrc = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&loop=1&playlist=${ytId}&controls=1&rel=0&playsinline=1&enablejsapi=1`;
            const curIframe = videoWrap.querySelector("iframe");
            if (!curIframe || curIframe.src !== targetSrc) {
                videoWrap.innerHTML = `<iframe id="slide_yt_iframe_${secId}" src="${targetSrc}" style="width:100%; height:100%; border:0; display:block;" allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe><button type="button" onclick="event.stopPropagation(); var f=document.getElementById('slide_yt_iframe_${secId}'); if(f&&f.contentWindow){f.contentWindow.postMessage(JSON.stringify({event:'command',func:'unMute',args:[]}),'*');f.contentWindow.postMessage(JSON.stringify({event:'command',func:'setVolume',args:[100]}),'*');f.contentWindow.postMessage(JSON.stringify({event:'command',func:'playVideo',args:[]}),'*');} this.style.display='none';" style="position:absolute; top:56px; left:16px; z-index:25; background:rgba(15,23,42,0.78); color:#ffffff; border:1.5px solid #38bdf8; border-radius:20px; padding:5px 12px; font-size:12px; font-weight:900; cursor:pointer; display:inline-flex; align-items:center; gap:4px; box-shadow:0 2px 8px rgba(0,0,0,0.4);">🔊 소리 켜기</button>`;
            }
        } else {
            if (videoWrap) { videoWrap.innerHTML = ""; videoWrap.style.display = "none"; }
            if (imgEl) {
                imgEl.style.display = "block";
                if (cur.img) {
                    imgEl.style.opacity = "0.5";
                    imgEl.src = cur.img;
                    imgEl.onload = () => { imgEl.style.opacity = "1"; };
                    setTimeout(() => { imgEl.style.opacity = "1"; }, 300);
                }
            }
        }
        if (admobEl) admobEl.style.display = "none";
    }

    let displayTitle = cur.title || MENU_DEFINITIONS[secId].cat;
    if (secId === 7 && (displayTitle === "보배성도" || !displayTitle)) displayTitle = "소모임방";
    if (titleEl) titleEl.innerText = displayTitle;
    if (verseEl) verseEl.innerText = cur.verse || "";
    if (bodyEl) bodyEl.innerText = cur.body || "";

    if (dotsEl) {
        dotsEl.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("active", i === idx));
    }

    checkAdmobFooterExclusion();
}

// 🌟 [사용자 요청 & 구글 정책] 컴퓨터(PC) 및 PC iframe 내부 또는 250 애드몹 노출 시 100 하단 애드몹 완전 숨김
function checkAdmobFooterExclusion() {
    const footer100 = document.getElementById("churchFixedAdmobFooter");
    if (!footer100) return;

    // PC 환경(아이프레임 포함)에서는 애드몹 완전 숨김
    const isPc = (window.parent !== window) || (window.innerWidth >= 900) || location.search.includes("pc=1") || (sessionStorage.getItem("yetalk_is_pc") === "true");
    if (isPc) {
        footer100.style.setProperty("display", "none", "important");
        document.body.classList.add("is-pc-mode");
        return;
    }

    const slides = churchSlideData[activeSecId];
    const curSlide = slides ? slides[currentSlideIndices[activeSecId] || 0] : null;
    let isFooterCardVisible = false;
    try {
        const fc = document.getElementById("section_card_11");
        const vp = document.getElementById("churchViewport");
        if (fc && vp) {
            const fcRect = fc.getBoundingClientRect();
            const vpRect = vp.getBoundingClientRect();
            if (fcRect.top < vpRect.bottom - 30) {
                isFooterCardVisible = true;
            }
        }
    } catch(e) {}
    const is250Active = (activeSecId === 11) || isFooterCardVisible || (curSlide && curSlide.isAdmob250);
    if (is250Active) {
        footer100.style.setProperty("display", "none", "important");
    } else {
        footer100.style.removeProperty("display");
    }
}

let isProgrammaticChurchScroll = false;

function setupSectionObserver() {
    const vp = document.getElementById("churchViewport");
    if (!vp) return;

    // 🌟 1. 세로 스크롤 시 뷰포트 정중앙과 가장 가까운 카드를 정밀 감지하여 1:1 매칭
    // (기존의 Math.round(top / h) 수학적 오차로 인해 '교회초청'이 건너뛰어지던 버그 원천 해결!)
    let scrollTimer = null;
    vp.addEventListener("scroll", () => {
        if (isProgrammaticChurchScroll) return;
        if (scrollTimer) cancelAnimationFrame(scrollTimer);
        scrollTimer = requestAnimationFrame(() => {
            if (isProgrammaticChurchScroll) return;
            const cards = vp.querySelectorAll(".snap-card-section, .final-footer-snap-card");
            const vpRect = vp.getBoundingClientRect();
            const vpCenter = vpRect.top + vpRect.height / 2;
            let closestIdx = activeSecId;
            let minDiff = Infinity;

            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.top + rect.height / 2;
                const diff = Math.abs(cardCenter - vpCenter);
                if (diff < minDiff) {
                    minDiff = diff;
                    const idx = parseInt(card.dataset.index, 10);
                    if (!isNaN(idx)) closestIdx = idx;
                }
            });

            if (closestIdx !== activeSecId && closestIdx >= 0 && closestIdx < MENU_DEFINITIONS.length) {
                if (!isCurrentChurchRegularMember() && closestIdx > 1) {
                    scrollToCard(1);
                    return;
                }
                activeSecId = closestIdx;
                try { sessionStorage.setItem("church_last_active_card_idx", closestIdx.toString()); } catch(e){}
                stopOtherCardVideos(closestIdx);
                updateSlideContent(closestIdx, currentSlideIndices[closestIdx] || 0);
                updateChipsBar(closestIdx);
            }
            checkAdmobFooterExclusion();
        });
    }, { passive: true });

    // 🌟 네이티브 CSS scroll-snap-type: y mandatory; 및 scroll-snap-stop: always; 를 온전히 적용하여
    // 충돌과 흔들림(앞뒤 덜컹거림) 없는 완벽한 원-카드 스냅 보장!
}

function notifyParentMenuChange(idx, action = "view") {
    if (window.parent && window.parent !== window) {
        try {
            const menuKeys = ['info', 'worship', 'jubo', 'notice', 'pray', 'invite', 'jesus', 'member', 'nextgen', 'mission', 'archive'];
            const targetKey = menuKeys[idx] || 'info';
            window.parent.postMessage({
                type: 'YETALK_CHURCH_MENU_CHANGE',
                menu: targetKey,
                index: idx,
                action: action
            }, '*');
        } catch(e) {}
    }
}

function updateChipsBar(idx, instant = false) {
    document.querySelectorAll(".c-nav-chip").forEach((chip, i) => {
        const match = (i === idx);
        chip.classList.toggle("active", match);
        if (match) chip.scrollIntoView({ behavior: instant ? "auto" : "smooth", inline: "center", block: "nearest" });
    });
    const curMenu = MENU_DEFINITIONS[idx];
    const subTitle = document.getElementById("fixedChurchSubbarTitle");
    if (curMenu && subTitle) {
        subTitle.innerText = `${curMenu.cat}`;
    }
    try {
        sessionStorage.setItem("church_last_active_card_idx", idx.toString());
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set("card", idx.toString());
        history.replaceState(null, "", newUrl.toString());
    } catch(e) {}
    checkAdmobFooterExclusion();
    if (typeof notifyParentMenuChange === "function") {
        notifyParentMenuChange(idx, "view");
    }
}

let programmaticTimer = null;

function isCurrentChurchRegularMember() {
    const churchName = sessionStorage.getItem("yetalk_viewing_church") || localStorage.getItem("yetalkChurchName") || "예톡행복한교회";
    const uName = (localStorage.getItem("yetalk_user_name") || localStorage.getItem("yetalkUserName") || "").trim();
    if (localStorage.getItem("yetalk_admin_auth") === "true" || localStorage.getItem("yetalk_super_admin_verified") === "true" || uName.includes("최베드로") || uName.includes("최웅식")) return true;
    const myHomeChurch = (localStorage.getItem("yetalk_registered_home_church") || localStorage.getItem("yetalk_church_name") || "부산제일감리교회").trim();
    return Boolean(uName && myHomeChurch && (myHomeChurch === churchName || localStorage.getItem("yetalk_is_regular_member_" + churchName) === "true"));
}

function scrollToCard(index) {
    if (index < 0 || index >= MENU_DEFINITIONS.length) return;

    // 🌟 [사용자 요청] 준회원은 교회(0), 예배(1) 메뉴만 볼 수 있도록 제한
    if (!isCurrentChurchRegularMember() && index > 1) {
        const churchName = sessionStorage.getItem("yetalk_viewing_church") || localStorage.getItem("yetalkChurchName") || "예톡행복한교회";
        const isAssociate = Boolean(localStorage.getItem("yetalk_church_member_grade_" + churchName) === "준회원");
        if (isAssociate) {
            alert(`🔒 [${churchName} 준회원 이용 안내]\n\n준회원 성도님은 [교회] 소개와 [예배] 영상 메뉴만 이용하실 수 있습니다.\n\n주보 및 교우 전용 공간은 본교회 '정회원'에게 제공됩니다.`);
        } else {
            if (confirm(`🔒 [${churchName} 성도 전용 안내]\n\n해당 메뉴는 본교회 정회원 전용 공간입니다.\n상단 [성도가입]을 누르시면 [준회원]으로 가입되어 [교회]와 [예배] 소식을 자유롭게 누리실 수 있습니다.\n준회원으로 가입하시겠습니까?`)) {
                if (typeof openSimpleMemberJoinModal === "function") openSimpleMemberJoinModal();
            }
        }
        index = Math.min(activeSecId, 1);
        updateChipsBar(index);
        return;
    }

    activeSecId = index;
    try { sessionStorage.setItem("church_last_active_card_idx", index.toString()); } catch(e){}
    stopOtherCardVideos(index);
    updateSlideContent(index, currentSlideIndices[index] || 0);
    updateChipsBar(index);
    const target = document.getElementById(`section_card_${index}`);
    const vp = document.getElementById("churchViewport");
    if (target && vp) {
        isProgrammaticChurchScroll = true;
        if (programmaticTimer) clearTimeout(programmaticTimer);
        vp.style.scrollSnapType = "none";

        const targetTop = target.offsetTop;
        vp.scrollTop = targetTop;

        programmaticTimer = setTimeout(() => {
            vp.scrollTop = targetTop;
            vp.style.scrollSnapType = "y mandatory";
            setTimeout(() => {
                isProgrammaticChurchScroll = false;
            }, 80);
        }, 120);
    } else if (target) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
    }
}

/* 🌟 화면 고정 ON/OFF (터치 및 다음 영상 밀림 완전 차단) */
function toggleScreenLock() {
    isScreenLocked = !isScreenLocked;
    const btn = document.getElementById("btnToggleLock");
    const guard = document.getElementById("touchGuardShield");
    const viewport = document.getElementById("churchViewport");

    if (isScreenLocked) {
        btn.classList.add("locked");
        btn.innerText = "고정ON";
        if (guard) guard.classList.add("active");
        if (viewport) viewport.classList.add("locked-scroll");
        if (window.AndroidBridge && window.AndroidBridge.setLockKeepAudio) {
            window.AndroidBridge.setLockKeepAudio(true);
        }
        showToast("🔒 화면 보호 ON: 터치 및 스크롤이 차단되어 안전하게 재생됩니다.");
    } else {
        btn.classList.remove("locked");
        btn.innerText = "고정OFF";
        if (guard) guard.classList.remove("active");
        if (viewport) viewport.classList.remove("locked-scroll");
        if (window.AndroidBridge && window.AndroidBridge.setLockKeepAudio) {
            window.AndroidBridge.setLockKeepAudio(false);
        }
        showToast("🔓 화면 보호가 해제되었습니다.");
    }
}

function showLockedAlert() {
    showToast("🔒 화면 고정 중입니다. 상단 [고정ON] 버튼을 탭하세요.");
}

function handleBottomNav(type) {
    switch(type) {
        case 'gospel': location.href = "church_gospel.html"; break;
        case 'salvation': location.href = "church_salvation.html"; break;
        case 'map': location.href = "church_map.html"; break;
        case 'offering': openChurchOfferingModal(); break;
        case 'tv': location.href = "index.html"; break;
        case 'coupang': runFastCoupangModal(); break;
    }
}

function getChurchReceiverStorageKey() {
    const cName = (typeof getCleanChurchName === "function" ? getCleanChurchName() : (localStorage.getItem("yetalkChurchName") || "예톡교회")).trim();
    return "yetalk_church_receiver_account_" + cName.replace(/[^a-zA-Z0-9가-힣]/g, "_");
}
function getChurchOfferingLogsKey() {
    const cName = (typeof getCleanChurchName === "function" ? getCleanChurchName() : (localStorage.getItem("yetalkChurchName") || "예톡교회")).trim();
    return "yetalk_church_offering_logs_" + cName.replace(/[^a-zA-Z0-9가-힣]/g, "_");
}
function getSavedChurchReceiverAccount() {
    const cName = getCleanChurchName();
    try {
        const raw = localStorage.getItem(getChurchReceiverStorageKey());
        if (raw) {
            const p = JSON.parse(raw);
            return {
                name: p.name || cName,
                bank: p.bank || "",
                acc: p.acc || "",
                holder: p.holder || cName
            };
        }
    } catch(e) {}
    return {
        name: cName,
        bank: localStorage.getItem("yetalkChurchBank") || "",
        acc: localStorage.getItem("yetalkChurchAcc") || "",
        holder: localStorage.getItem("yetalkChurchHolder") || cName
    };
}
function setOfferingTypeChip(val) {
    const inp = document.getElementById("churchOfferingType");
    if (inp) inp.value = val;
}
window.setOfferingTypeChip = setOfferingTypeChip;

function recordChurchOfferingLog(giverName, offeringType, amount) {
    try {
        const cName = getCleanChurchName();
        const key = getChurchOfferingLogsKey();
        let logs = [];
        try { logs = JSON.parse(localStorage.getItem(key) || "[]"); } catch(e) { logs = []; }
        if (!Array.isArray(logs)) logs = [];
        const now = new Date();
        const dateText = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        logs.unshift({
            id: "off_" + Date.now(),
            churchName: cName,
            name: (giverName || "성도").trim(),
            offeringType: (offeringType || "주일헌금").trim(),
            amount: String(amount || "").trim(),
            dateText,
            createdAt: Date.now()
        });
        localStorage.setItem(key, JSON.stringify(logs.slice(0, 200)));
    } catch(e) {}
}

function openChurchOfferingModal() {
    document.getElementById("churchGiverName").value = localStorage.getItem("yetalkUserId") || localStorage.getItem("yetalkUserName") || "최예톡";
    const savedBank = localStorage.getItem("yetalkGiverBank") || "국민은행";
    document.getElementById("churchGiverBank").value = savedBank;
    document.getElementById("churchGiverAcc").value = localStorage.getItem("yetalkGiverAcc") || "";
    const typeEl = document.getElementById("churchOfferingType");
    if (typeEl && !typeEl.value) typeEl.value = "주일헌금";

    const rec = getSavedChurchReceiverAccount();
    document.getElementById("churchReceiverName").value = rec.name;
    document.getElementById("churchReceiverBank").value = rec.bank || "농협";
    document.getElementById("churchReceiverAcc").value = rec.acc || "";
    document.getElementById("churchReceiverHolder").value = rec.holder || rec.name;

    const isAdmin = (typeof checkIsSubAdminOrAbove === "function" && checkIsSubAdminOrAbove());
    const btnSaveRec = document.getElementById("btnSaveChurchReceiverAcc");
    const editFields = document.getElementById("churchReceiverEditFields");
    const readonlyView = document.getElementById("churchReceiverReadonlyView");
    if (btnSaveRec) btnSaveRec.style.display = isAdmin ? "inline-block" : "none";
    if (editFields) editFields.style.display = isAdmin ? "block" : "none";
    if (readonlyView) {
        readonlyView.style.display = isAdmin ? "none" : "block";
        if (rec.acc) {
            readonlyView.innerHTML = `<span style="color:#0284c7;">${rec.name}</span> · <strong>${rec.bank}</strong> <span style="color:#0f172a;">${rec.acc}</span> <span style="color:#64748b; font-size:12px;">(예금주: ${rec.holder})</span>`;
        } else {
            readonlyView.innerHTML = `<span style="color:#dc2626;">아직 교회 계좌가 등록되지 않았습니다. (관리자·부관리자가 미리 등록하면 자동으로 표시됩니다)</span>`;
        }
    }

    renderChurchBankTabs(savedBank);

    const savedPin = localStorage.getItem("yetalk_church_offering_pin") || localStorage.getItem("yetalkOfferingPin") || "";
    const pinEl = document.getElementById("churchOfferingPw");
    if (pinEl) pinEl.value = savedPin;

    openModal("churchOfferingModal");
}

function saveGiverInfo() {
    localStorage.setItem("yetalkUserName", document.getElementById("churchGiverName").value.trim());
    localStorage.setItem("yetalkGiverBank", document.getElementById("churchGiverBank").value);
    localStorage.setItem("yetalkGiverAcc", document.getElementById("churchGiverAcc").value.trim());
    showToast("✨ 출금 정보가 저장되었습니다!");
}

function saveChurchReceiverInfo() {
    if (typeof checkIsSubAdminOrAbove === "function" && !checkIsSubAdminOrAbove()) {
        showToast("🔒 교회 계좌는 관리자 또는 부관리자만 수정할 수 있습니다.");
        return;
    }
    let rName = document.getElementById("churchReceiverName").value.trim() || getCleanChurchName();
    const rBank = document.getElementById("churchReceiverBank").value.trim();
    const rAcc = document.getElementById("churchReceiverAcc").value.trim();
    const rHolder = document.getElementById("churchReceiverHolder").value.trim() || rName;
    localStorage.setItem(getChurchReceiverStorageKey(), JSON.stringify({ name: rName, bank: rBank, acc: rAcc, holder: rHolder }));
    localStorage.setItem("yetalkChurchBank", rBank);
    localStorage.setItem("yetalkChurchAcc", rAcc);
    localStorage.setItem("yetalkChurchHolder", rHolder);
    showToast("✨ 교회 계좌 정보가 저장되어 성도님들께 공통 적용됩니다!");
}

const CHURCH_BANK_MAP = {
    "국민은행": { short: "KB국민", scheme: "kbbank://", pkg: "com.kbstar.kbbank", name: "KB스타뱅킹" },
    "농협은행": { short: "NH농협", scheme: "nhapplink://", pkg: "nh.smart.banking", name: "NH스마트뱅킹" },
    "신한은행": { short: "신한", scheme: "shinhan-sr-sol://", pkg: "com.shinhan.sbanking", name: "신한 SOL뱅크" },
    "우리은행": { short: "우리", scheme: "wooribank://", pkg: "com.wooribank.smart.npib", name: "우리WON뱅킹" },
    "하나은행": { short: "하나", scheme: "hana1q://", pkg: "com.kebhana.hananbank", name: "하나원큐" },
    "카카오뱅크": { short: "카카오", scheme: "kakaobank://", pkg: "com.kakaobank.channel", name: "카카오뱅크" },
    "토스뱅크": { short: "토스", scheme: "supertoss://", pkg: "viva.republica.toss", name: "토스" },
    "케이뱅크": { short: "케이", scheme: "kbank://", pkg: "com.kbankwith.smartbank", name: "케이뱅크" },
    "기업은행": { short: "IBK기업", scheme: "ibk://", pkg: "com.ibk.neobanking", name: "i-ONE Bank" },
    "SC제일은행": { short: "SC제일", scheme: "scbank://", pkg: "com.scfirstbank.breeze", name: "SC제일은행" },
    "우체국": { short: "우체국", scheme: "epost://", pkg: "com.epost.psns.sbanking", name: "우체국스마트" },
    "새마을금고": { short: "MG새마을", scheme: "kfcc://", pkg: "kr.co.kfcc.mobile", name: "MG더뱅킹" },
    "신협": { short: "신협", scheme: "cu://", pkg: "kr.co.cu.smartbank", name: "신협ON뱅크" },
    "수협은행": { short: "수협", scheme: "suhyup://", pkg: "com.suhyup.psb", name: "수협헤이뱅크" },
    "부산은행": { short: "부산", scheme: "bsbank://", pkg: "com.bsbank.smartbank", name: "부산은행" },
    "대구은행": { short: "iM대구", scheme: "dgb://", pkg: "com.dgb.bmap", name: "iM뱅크" },
    "경남은행": { short: "경남", scheme: "knbank://", pkg: "com.knbank.maru", name: "경남은행" },
    "광주은행": { short: "광주", scheme: "kjbank://", pkg: "com.kjbank.smart", name: "광주은행" },
    "전북은행": { short: "전북", scheme: "jbbank://", pkg: "com.jbbank.mbs", name: "전북은행" },
    "제주은행": { short: "제주", scheme: "jejubank://", pkg: "com.shinhan.jejubank", name: "제주은행" },
    "KDB산업은행": { short: "KDB산업", scheme: "kdb://", pkg: "com.kdb.smart", name: "스마트KDB" },
    "산림조합": { short: "산림조합", scheme: "nfcf://", pkg: "kr.co.nfcf.smartbank", name: "산림조합" },
    "씨티은행": { short: "씨티", scheme: "citimobile://", pkg: "kr.co.citibank.citimobile", name: "씨티모바일" },
    "저축은행": { short: "SB톡톡", scheme: "sbtalktalk://", pkg: "com.fsb.sbtalk", name: "SB톡톡플러스" }
};

function renderChurchBankTabs(selectedBank) {
    const box = document.getElementById("churchGiverBankTabs");
    if (!box) return;
    box.innerHTML = Object.keys(CHURCH_BANK_MAP).map(key => {
        const b = CHURCH_BANK_MAP[key];
        const isSel = (key === selectedBank);
        return `<button type="button" onclick="selectAndOpenBankTab('${key}')" style="padding:6px 2px; border-radius:7px; border:${isSel ? '1.5px solid #0284c7' : '1px solid #cbd5e1'}; background:${isSel ? '#0284c7' : '#ffffff'}; color:${isSel ? '#ffffff' : '#0f172a'}; font-size:11px; font-weight:${isSel ? '950' : '800'}; cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${b.short}</button>`;
    }).join("");
}

function launchBankAppByKey(bankKey) {
    const bankInfo = CHURCH_BANK_MAP[bankKey] || CHURCH_BANK_MAP["국민은행"];
    if (!bankInfo) return;
    try {
        window.location.href = `intent://#Intent;package=${bankInfo.pkg};end;`;
    } catch(e) {
        if (bankInfo.scheme) window.location.href = bankInfo.scheme;
    }
}

function selectAndOpenBankTab(bankKey) {
    const inp = document.getElementById("churchGiverBank");
    if (inp) inp.value = bankKey;
    localStorage.setItem("yetalkGiverBank", bankKey);
    renderChurchBankTabs(bankKey);

    const acc = (document.getElementById("churchReceiverAcc")?.value || "").trim();
    const bank = (document.getElementById("churchReceiverBank")?.value || "").trim();
    const giverName = (document.getElementById("churchGiverName")?.value || "").trim();
    const offeringType = (document.getElementById("churchOfferingType")?.value || "주일헌금").trim();
    const amount = (document.getElementById("churchOfferingAmount")?.value || "").trim();

    if (acc && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(acc).catch(()=>{});
    }
    if (giverName) {
        recordChurchOfferingLog(giverName, offeringType, amount);
    }
    const bName = CHURCH_BANK_MAP[bankKey]?.name || bankKey;
    showToast(acc ? `📋 [${bank} ${acc}] 복사 완료! [${bName}] 앱을 엽니다...` : `📱 [${bName}] 앱을 엽니다...`);
    setTimeout(() => launchBankAppByKey(bankKey), 450);
}
window.selectAndOpenBankTab = selectAndOpenBankTab;

function copyChurchAccountOnly() {
    const acc = (document.getElementById("churchReceiverAcc")?.value || "302-1234-5678-91").trim();
    const bank = (document.getElementById("churchReceiverBank")?.value || "농협").trim();
    const cName = (document.getElementById("churchReceiverName")?.value || "예톡행복한교회").trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(acc);
    }
    showToast(`📋 [${bank} ${acc}] 계좌번호가 복사되었습니다!`);
}

function openTossDirectOffering() {
    const acc = (document.getElementById("churchReceiverAcc")?.value || "3021234567891").replace(/[^0-9]/g, "");
    const bank = (document.getElementById("churchReceiverBank")?.value || "농협").trim();
    const amount = (document.getElementById("churchOfferingAmount")?.value || "50000").trim();
    const enteredPin = (document.getElementById("churchOfferingPw")?.value || "").trim();
    const savedPin = localStorage.getItem("yetalk_church_offering_pin") || localStorage.getItem("yetalkOfferingPin") || "";

    if (!enteredPin || enteredPin.length !== 4) {
        showToast("🔒 안전결제 비밀번호 4자리를 입력해주세요.");
        document.getElementById("churchOfferingPw")?.focus();
        return;
    }
    if (savedPin && enteredPin !== savedPin) {
        showToast("❌ 비밀번호가 일치하지 않습니다.");
        return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(acc);
    }
    const giverName = (document.getElementById("churchGiverName")?.value || "").trim();
    const offeringType = (document.getElementById("churchOfferingType")?.value || "주일헌금").trim();
    recordChurchOfferingLog(giverName, offeringType, amount);
    closeModal("churchOfferingModal");
    showToast("⚡ 토스 앱으로 안전하게 연결합니다...");

    const tossUrl = `supertoss://send?bank=${encodeURIComponent(bank)}&account=${acc}&amount=${amount}`;
    window.location.href = tossUrl;
    setTimeout(() => {
        window.location.href = "intent://#Intent;package=viva.republica.toss;end;";
    }, 800);
}

function submitChurchOffering() {
    const cName = (document.getElementById("churchReceiverName")?.value || "예톡행복한교회").trim();
    const bank = (document.getElementById("churchReceiverBank")?.value || "농협").trim();
    const acc = (document.getElementById("churchReceiverAcc")?.value || "302-1234-5678-91").trim();
    const amount = (document.getElementById("churchOfferingAmount")?.value || "50000").trim();
    const giverBank = document.getElementById("churchGiverBank")?.value || "국민은행";
    const enteredPin = (document.getElementById("churchOfferingPw")?.value || "").trim();
    const savedPin = localStorage.getItem("yetalk_church_offering_pin") || localStorage.getItem("yetalkOfferingPin") || "";

    if (!amount || parseInt(amount, 10) <= 0) {
        showToast("헌금 금액을 올바르게 입력해주세요.");
        return;
    }

    if (!enteredPin || enteredPin.length !== 4) {
        showToast("🔒 안전결제 비밀번호 4자리를 입력해주세요.");
        document.getElementById("churchOfferingPw")?.focus();
        return;
    }

    if (savedPin && enteredPin !== savedPin) {
        showToast("❌ 비밀번호가 일치하지 않습니다. 다시 확인해주세요.");
        return;
    }

    if (!savedPin && /^\d{4}$/.test(enteredPin)) {
        localStorage.setItem("yetalk_church_offering_pin", enteredPin);
        localStorage.setItem("yetalkOfferingPin", enteredPin);
    }

    // 1. 스마트 클립보드 계좌 자동 복사 + 헌금 기록 저장 (관리실 확인용)
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(acc);
    }
    const giverName = (document.getElementById("churchGiverName")?.value || "").trim();
    const offeringType = (document.getElementById("churchOfferingType")?.value || "주일헌금").trim();
    recordChurchOfferingLog(giverName, offeringType, amount);

    closeModal("churchOfferingModal");
    showToast(`📋 [${bank} ${acc}] 계좌 복사 완료! [${giverBank}] 앱으로 연결합니다...`);

    // 2. 출금 은행 앱 인텐트 실행
    const bankInfo = CHURCH_BANK_MAP[giverBank] || CHURCH_BANK_MAP["국민은행"];
    setTimeout(() => {
        if (bankInfo) {
            window.location.href = `intent://#Intent;package=${bankInfo.pkg};end;`;
        }
    }, 600);
}

let _editModalMediaType = "image";

function setEditModalMediaType(mode) {
    _editModalMediaType = (mode === "video") ? "video" : "image";
    const btnImg = document.getElementById("btnEditMediaImage");
    const btnVid = document.getElementById("btnEditMediaVideo");
    const imgSec = document.getElementById("editImageSection");
    const vidSec = document.getElementById("editVideoSection");
    if (btnImg && btnVid) {
        if (_editModalMediaType === "video") {
            btnVid.style.cssText = "padding:11px 8px; border-radius:9px; border:2px solid #ef4444; background:#dc2626; color:#ffffff; font-size:13.5px; font-weight:950; cursor:pointer;";
            btnImg.style.cssText = "padding:11px 8px; border-radius:9px; border:1.5px solid #475569; background:#1e293b; color:#cbd5e1; font-size:13.5px; font-weight:900; cursor:pointer;";
        } else {
            btnImg.style.cssText = "padding:11px 8px; border-radius:9px; border:2px solid #38bdf8; background:#0284c7; color:#ffffff; font-size:13.5px; font-weight:950; cursor:pointer;";
            btnVid.style.cssText = "padding:11px 8px; border-radius:9px; border:1.5px solid #475569; background:#1e293b; color:#cbd5e1; font-size:13.5px; font-weight:900; cursor:pointer;";
        }
    }
    if (imgSec) imgSec.style.display = (_editModalMediaType === "image") ? "flex" : "none";
    if (vidSec) vidSec.style.display = (_editModalMediaType === "video") ? "flex" : "none";
}
window.setEditModalMediaType = setEditModalMediaType;

function getChurchMottoKey() {
    const cName = (sessionStorage.getItem("yetalk_viewing_church") || localStorage.getItem("yetalkChurchName") || "부산제일감리교회").trim().replace(/[^a-zA-Z0-9가-힣]/g, "_");
    return "yetalk_church_motto_v1_" + cName;
}
function getChurchMottoStyleKey() {
    const cName = (sessionStorage.getItem("yetalk_viewing_church") || localStorage.getItem("yetalkChurchName") || "부산제일감리교회").trim().replace(/[^a-zA-Z0-9가-힣]/g, "_");
    return "yetalk_church_motto_style_v1_" + cName;
}
function getChurchMottoText() {
    const saved = (localStorage.getItem(getChurchMottoKey()) || "").trim();
    return saved || "주님과 함께 일어나 빛을 발하라";
}
function getChurchMottoStyle() {
    return (localStorage.getItem(getChurchMottoStyleKey()) || "gold").trim();
}
function getChurchMottoColors(style) {
    if (style === "sky") return { labelColor: "#7dd3fc", textColor: "#e0f2fe" };
    if (style === "pink") return { labelColor: "#fda4af", textColor: "#ffe4e6" };
    return { labelColor: "#fde047", textColor: "#ffffff" };
}
function applyChurchMottoBanner(secId, slideIdx) {
    if (secId !== 0) return;
    const banner = document.getElementById("churchHeroMottoBanner");
    const badge = document.getElementById("churchHeroMottoBadge");
    const textEl = document.getElementById("churchHeroMottoText");
    if (!banner) return;
    const idx = (typeof slideIdx === "number") ? slideIdx : (currentSlideIndices[0] || 0);
    const slide = (churchSlideData[0] || [])[idx];
    const motto = (slide && slide.motto !== undefined) ? String(slide.motto).trim() : getChurchMottoText();
    const style = (slide && slide.mottoStyle) ? slide.mottoStyle : getChurchMottoStyle();
    if (!motto || style === "none") {
        banner.style.display = "none";
        return;
    }
    const colors = getChurchMottoColors(style);
    banner.style.display = "block";
    if (badge) badge.style.color = colors.labelColor;
    if (textEl) {
        textEl.innerText = motto;
        textEl.style.color = colors.textColor;
    }
}

function highlightMottoStyleOption(style) {
    const styles = {
        gold: { bg: "#fef3c7", border: "#d97706", color: "#78350f", activeBg: "#d97706", activeColor: "#ffffff" },
        sky:  { bg: "#f0f9ff", border: "#0284c7", color: "#0369a1", activeBg: "#0284c7", activeColor: "#ffffff" },
        pink: { bg: "#fdf2f8", border: "#db2777", color: "#be185d", activeBg: "#db2777", activeColor: "#ffffff" },
        none: { bg: "#f8fafc", border: "#64748b", color: "#475569", activeBg: "#475569", activeColor: "#ffffff" }
    };
    Object.keys(styles).forEach(k => {
        const lbl = document.getElementById("lblMottoStyle_" + k);
        const rad = lbl ? lbl.querySelector("input[type='radio']") : null;
        if (rad) rad.checked = (k === style);
        if (!lbl) return;
        const c = styles[k];
        if (k === style) {
            lbl.style.background = c.activeBg;
            lbl.style.color = c.activeColor;
            lbl.style.border = `2.5px solid ${c.border}`;
            lbl.style.boxShadow = "0 2px 6px rgba(15,23,42,0.18)";
        } else {
            lbl.style.background = c.bg;
            lbl.style.color = c.color;
            lbl.style.border = `1.5px solid ${c.border}`;
            lbl.style.boxShadow = "none";
        }
    });
}
window.highlightMottoStyleOption = highlightMottoStyleOption;

function jumpToCardSlide(secId, idx) {
    const slides = churchSlideData[secId];
    if (!slides || slides.length <= 1) return;
    const safeIdx = Math.max(0, Math.min(idx, slides.length - 1));
    currentSlideIndices[secId] = safeIdx;
    updateSlideContent(secId, safeIdx);
}

function selectEditSlideTab(idx) {
    const slides = churchSlideData[activeSecId] || [];
    const safeIdx = Math.max(0, Math.min(idx, slides.length - 1));
    currentSlideIndices[activeSecId] = safeIdx;
    if (typeof updateSlideContent === "function") updateSlideContent(activeSecId, safeIdx);
    openCurrentSlideEdit();
}

function openMasterAllChurchesStyleModal() {
    if (!isMasterAdminOnly()) return;
    const sel = document.getElementById("selMasterTargetChurch");
    const msgEl = document.getElementById("masterTargetSaveMsg");
    if (msgEl) msgEl.style.display = "none";
    if (sel) {
        const keys = new Map();
        const addChurchOpt = (k, label) => {
            const clean = (label || k || "").trim();
            if (!clean) return;
            const norm = clean.replace(/\s+/g, "");
            if (!keys.has(norm)) keys.set(norm, { key: k || clean, name: clean });
        };
        try {
            const cMap = JSON.parse(localStorage.getItem("yetalk_registered_churches") || "{}");
            Object.keys(cMap).forEach(k => {
                const entry = cMap[k];
                addChurchOpt(k, (entry && entry.name) ? entry.name : k);
            });
        } catch(e) {}
        const myHome = (localStorage.getItem("yetalk_registered_home_church") || localStorage.getItem("yetalk_church_name") || "").trim();
        if (myHome) addChurchOpt(localStorage.getItem("yetalk_church_key") || myHome, myHome);
        addChurchOpt("부산제일감리교회", "부산제일감리교회");
        addChurchOpt("예톡우리교회", "예톡우리교회");

        const curView = getCurrentViewingChurchNameSafe();
        sel.innerHTML = Array.from(keys.values()).map(item =>
            `<option value="${String(item.key).replace(/"/g, '&quot;')}">${item.name}</option>`
        ).join("");
        const matchOpt = Array.from(sel.options).find(o => o.text === curView || o.value === curView);
        if (matchOpt) sel.value = matchOpt.value;
    }
    loadMasterTargetChurchStyle();
    openModal("masterAllChurchesStyleModal");
}
window.openMasterAllChurchesStyleModal = openMasterAllChurchesStyleModal;

function loadMasterTargetChurchStyle() {
    const sel = document.getElementById("selMasterTargetChurch");
    const urlInp = document.getElementById("inpMasterTargetHomepageUrl");
    const rdYt = document.getElementById("rdMasterLinkYetalk");
    const rdExt = document.getElementById("rdMasterLinkExternal");
    const msgEl = document.getElementById("masterTargetSaveMsg");
    if (msgEl) msgEl.style.display = "none";
    if (!sel) return;
    const key = sel.value;
    const name = sel.options[sel.selectedIndex]?.text || key;
    let mode = "yetalk";
    let url = "";
    try {
        const cMap = JSON.parse(localStorage.getItem("yetalk_registered_churches") || "{}");
        const entry = cMap[key] || Object.values(cMap).find(e => e && e.name === name);
        if (entry) {
            if (entry.linkMode) mode = entry.linkMode;
            if (entry.homepageUrl) url = entry.homepageUrl;
        }
    } catch(e) {}
    if (urlInp) urlInp.value = url;
    if (mode === "external" && rdExt) rdExt.checked = true;
    else if (rdYt) rdYt.checked = true;
}
window.loadMasterTargetChurchStyle = loadMasterTargetChurchStyle;

function saveMasterTargetChurchStyle() {
    if (!isMasterAdminOnly()) return;
    const sel = document.getElementById("selMasterTargetChurch");
    if (!sel) return;
    const key = sel.value;
    const name = sel.options[sel.selectedIndex]?.text || key;
    const mode = document.querySelector('input[name="masterChurchLinkMode"]:checked')?.value || "yetalk";
    let url = (document.getElementById("inpMasterTargetHomepageUrl")?.value || "").trim();
    if (mode === "external" && !url) {
        alert("기존 교회 홈페이지 주소를 입력해 주세요.");
        document.getElementById("inpMasterTargetHomepageUrl")?.focus();
        return;
    }
    if (url && !/^https?:\/\//i.test(url)) {
        url = "https://" + url;
        const inp = document.getElementById("inpMasterTargetHomepageUrl");
        if (inp) inp.value = url;
    }
    try {
        const cMap = JSON.parse(localStorage.getItem("yetalk_registered_churches") || "{}");
        if (!cMap[key]) {
            cMap[key] = { key: key, name: name, members: [] };
        }
        cMap[key].linkMode = mode;
        cMap[key].homepageUrl = url;
        localStorage.setItem("yetalk_registered_churches", JSON.stringify(cMap));

        const curKey = localStorage.getItem("yetalk_church_key") || "";
        const curName = localStorage.getItem("yetalk_church_name") || "";
        if (key === curKey || name === curName) {
            localStorage.setItem("yetalk_church_link_mode", mode);
            localStorage.setItem("yetalk_existing_church_url", url);
        }
    } catch(e) {}
    if (window.yetalkDb && window.yetalkFs) {
        try {
            const { doc, setDoc, serverTimestamp } = window.yetalkFs;
            const cId = String(name || key || "").replace(/\s+/g, "");
            if (cId) {
                const payload = {
                    churchName: name,
                    linkMode: mode,
                    homepageUrl: url,
                    updatedAt: serverTimestamp()
                };
                setDoc(doc(window.yetalkDb, "yetalk_global_config", "church_link_" + cId), payload, { merge: true }).catch(() => {});
                setDoc(doc(window.yetalkDb, "yetalk_church_config", "church_" + String(name || key || "").replace(/[\/\\]/g, "_")), payload, { merge: true }).catch(() => {});
            }
        } catch(e) {}
    }
    const msgEl = document.getElementById("masterTargetSaveMsg");
    if (msgEl) {
        msgEl.innerText = `✅ [${name}] 설정 저장 완료 (${mode === "external" ? "기존 홈페이지: " + url : "예톡 교회앱"})`;
        msgEl.style.display = "block";
    }
    if (typeof showToast === "function") {
        showToast(`✅ [${name}] 홈페이지 스타일이 저장되었습니다!`);
    }
}
window.saveMasterTargetChurchStyle = saveMasterTargetChurchStyle;

function openCurrentSlideEdit() {
    if (!checkIsSubAdminOrAbove()) return;
    if (typeof notifyParentMenuChange === "function") {
        notifyParentMenuChange(activeSecId, "focus_edit");
    }
    const slideIdx = currentSlideIndices[activeSecId] || 0;

    const cur = churchSlideData[activeSecId][slideIdx];
    const menu = MENU_DEFINITIONS[activeSecId] || MENU_DEFINITIONS[0];

    const tabsBar = document.getElementById("editSlideTabsBar");
    const titleLbl = document.getElementById("modalCardTitleLabel");
    if (activeSecId === 0) {
        if (tabsBar) tabsBar.style.display = "flex";
        if (titleLbl) titleLbl.style.display = "none";
        [0, 1, 2, 3].forEach(i => {
            const b = document.getElementById("btnEditSlideTab_" + i);
            if (!b) return;
            if (i === slideIdx) {
                b.style.background = "#0284c7";
                b.style.color = "#ffffff";
                b.style.borderColor = "#0284c7";
            } else {
                b.style.background = "#f8fafc";
                b.style.color = "#334155";
                b.style.borderColor = "#cbd5e1";
            }
        });
    } else {
        if (tabsBar) tabsBar.style.display = "none";
        if (titleLbl) {
            titleLbl.style.display = "inline-block";
            titleLbl.innerText = `✏️ [${menu.cat}] 화면 수정`;
        }
    }
    const mottoSec = document.getElementById("editChurchMottoSection");
    if (mottoSec) {
        mottoSec.style.display = (activeSecId === 0) ? "block" : "none";
        const inpMotto = document.getElementById("inpChurchMotto");
        if (inpMotto && activeSecId === 0) inpMotto.value = (cur.motto !== undefined) ? cur.motto : getChurchMottoText();
        const curStyle = (cur.mottoStyle) ? cur.mottoStyle : getChurchMottoStyle();
        document.querySelectorAll("input[name='radChurchMottoStyle']").forEach(r => {
            r.checked = (r.value === curStyle);
        });
        highlightMottoStyleOption(curStyle);
    }
    document.getElementById("inpCardTitle").value = cur.title || "";
    document.getElementById("inpCardVerse").value = cur.verse || "";
    document.getElementById("inpCardBody").value = cur.body || "";
    tempEditImgBase64 = cur.img || "";
    document.getElementById("prevFirstCardImg").src = tempEditImgBase64;

    const savedYt = (cur.yt || "").trim();
    const isWorshipFirst = (activeSecId === 1 && slideIdx === 0);
    const mediaTypeSec = document.getElementById("editMediaTypeSection");
    if (mediaTypeSec) mediaTypeSec.style.display = "none";
    const isDefaultVideo = !isWorshipFirst && (cur.mediaType === "video");
    setEditModalMediaType(isDefaultVideo ? "video" : "image");

    const wtSec = document.getElementById("editWorshipTimesSection");
    if (wtSec) {
        wtSec.style.display = isWorshipFirst ? "flex" : "none";
        if (isWorshipFirst && typeof getChurchWorshipTimesData === "function") {
            const wt = getChurchWorshipTimesData();
            const s1 = document.getElementById("inpModalWtSunday");
            const s2 = document.getElementById("inpModalWtSundayPm");
            const s3 = document.getElementById("inpModalWtWed");
            const s4 = document.getElementById("inpModalWtFri");
            const s5 = document.getElementById("inpModalWtDawn");
            if (s1) s1.value = wt.sunday;
            if (s2) s2.value = wt.sundayPm;
            if (s3) s3.value = wt.wed;
            if (s4) s4.value = wt.fri;
            if (s5) s5.value = wt.dawn;
        }
    }

    const inpYt = document.getElementById("inpCardYt");
    if (inpYt) {
        inpYt.value = "";
        inpYt.dataset.prevUrl = savedYt || (activeSecId === 1 && slideIdx === 0 ? "https://youtu.be/9TtnEcppkvk" : "");
        inpYt.placeholder = inpYt.dataset.prevUrl || "https://youtu.be/9TtnEcppkvk 주소를 붙여넣으세요";
    }

    const broadcastRow = document.getElementById("worshipBroadcastRow");
    if (broadcastRow) {
        broadcastRow.style.display = (activeSecId === 1) ? "flex" : "none";
        const chkBroadcast = document.getElementById("chkBroadcastToYetalkTv");
        if (chkBroadcast) chkBroadcast.checked = (localStorage.getItem("yetalk_church_live_broadcast") === "true");
    }

    openModal("churchMainEditModal");
}

function handleFirstCardFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            let maxDim = 900;
            let w = img.width, h = img.height;
            if (w > maxDim || h > maxDim) {
                if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
                else { w = Math.round((w * maxDim) / h); h = maxDim; }
            }
            const canvas = document.createElement("canvas");
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            let jpgData = canvas.toDataURL("image/jpeg", 0.72);
            if (jpgData.length > 240000) {
                maxDim = 720;
                if (w > maxDim || h > maxDim) {
                    if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
                    else { w = Math.round((w * maxDim) / h); h = maxDim; }
                }
                canvas.width = w; canvas.height = h;
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                jpgData = canvas.toDataURL("image/jpeg", 0.65);
            }
            tempEditImgBase64 = jpgData;
            document.getElementById("prevFirstCardImg").src = tempEditImgBase64;
            showToast("📷 초경량 JPG로 최적화 준비 완료. [저장하기]를 누르세요.");
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    event.target.value = "";
}

function saveCurrentCardData() {
    if (!checkIsSubAdminOrAbove()) return;
    const slideIdx = currentSlideIndices[activeSecId] || 0;
    const target = churchSlideData[activeSecId][slideIdx];

    target.title = document.getElementById("inpCardTitle").value.trim();
    target.verse = document.getElementById("inpCardVerse").value.trim();
    target.body = document.getElementById("inpCardBody").value.trim();
    target.mediaType = _editModalMediaType;
    if (tempEditImgBase64) target.img = tempEditImgBase64;

    const inpYt = document.getElementById("inpCardYt");
    if (inpYt) {
        const enteredYt = inpYt.value.trim();
        const prevYt = (inpYt.dataset.prevUrl || "").trim();
        target.yt = enteredYt || prevYt || (activeSecId === 1 && slideIdx === 0 ? "https://youtu.be/9TtnEcppkvk" : "");
    }

    if (activeSecId === 0) {
        const inpMotto = document.getElementById("inpChurchMotto");
        if (inpMotto) {
            const newMotto = inpMotto.value.trim();
            target.motto = newMotto;
            if (slideIdx === 0) {
                localStorage.setItem(getChurchMottoKey(), newMotto || "주님과 함께 일어나 빛을 발하라");
            }
        }
        const checkedStyle = document.querySelector("input[name='radChurchMottoStyle']:checked");
        if (checkedStyle) {
            target.mottoStyle = checkedStyle.value;
            if (slideIdx === 0) {
                localStorage.setItem(getChurchMottoStyleKey(), checkedStyle.value);
            }
        }
        applyChurchMottoBanner(0, slideIdx);
    }

    if (activeSecId === 1) {
        if (slideIdx === 0 && typeof getChurchWorshipTimesKey === "function") {
            const wtData = {
                sunday: (document.getElementById("inpModalWtSunday")?.value || "").trim() || "1부 09:00 · 2부 11:00",
                sundayPm: (document.getElementById("inpModalWtSundayPm")?.value || "").trim() || "주일 오후 2:00",
                wed: (document.getElementById("inpModalWtWed")?.value || "").trim() || "수요일 저녁 7:30",
                fri: (document.getElementById("inpModalWtFri")?.value || "").trim() || "금요일 밤 8:30",
                dawn: (document.getElementById("inpModalWtDawn")?.value || "").trim() || "매일 새벽 5:30"
            };
            localStorage.setItem(getChurchWorshipTimesKey(), JSON.stringify(wtData));
            if (typeof refreshWorshipTimesDisplay === "function") refreshWorshipTimesDisplay(wtData);
        }
        const chkBroadcast = document.getElementById("chkBroadcastToYetalkTv");
        if (chkBroadcast) {
            localStorage.setItem("yetalk_church_live_broadcast", chkBroadcast.checked ? "true" : "false");
            if (chkBroadcast.checked && target.yt) {
                localStorage.setItem("yetalk_church_live_video_url", target.yt);
                localStorage.setItem("yetalk_church_live_video_title", target.title || "교회 예배 라이브");
            }
        }

        const sharedKey = WORSHIP_SLIDE_KEYS[slideIdx];
        let shared = getSharedWorshipData();
        shared[sharedKey].title = target.title;
        shared[sharedKey].verse = target.verse;
        shared[sharedKey].body = target.body;
        shared[sharedKey].mediaType = target.mediaType;
        if (target.yt !== undefined) shared[sharedKey].yt = target.yt;
        if (tempEditImgBase64) shared[sharedKey].img = tempEditImgBase64;
        localStorage.setItem(SHARED_WORSHIP_KEY, JSON.stringify(shared));
    } else {
        localStorage.setItem("yetalk_church_main_slides_v41", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_slides_v40", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_other_slides_v38", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_other_slides_v33", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_other_slides_v31", JSON.stringify(churchSlideData));
    }

    saveChurchConfigToCloud();
    updateSlideContent(activeSecId, slideIdx);
    if (activeSecId === 0) {
        showToast(`✅ ${slideIdx + 1}번 화면이 저장되었습니다! 다른 번호 탭을 눌러 이어서 수정하세요.`);
    } else {
        closeModal("churchMainEditModal");
        showToast("🎉 수정 내용이 반영되었습니다!");
    }
}

let _tempVideoModalMediaType = "video";

function setCardVideoModalMediaType(mode) {
    _tempVideoModalMediaType = (mode === "image") ? "image" : "video";
    const btnV = document.getElementById("btnModeSelectVideo");
    const btnI = document.getElementById("btnModeSelectImage");
    if (btnV && btnI) {
        if (_tempVideoModalMediaType === "video") {
            btnV.style.cssText = "padding:10px 8px; border-radius:10px; border:2px solid #ef4444; background:#dc2626; color:#ffffff; font-size:13px; font-weight:950; cursor:pointer;";
            btnI.style.cssText = "padding:10px 8px; border-radius:10px; border:1.5px solid #475569; background:#1e293b; color:#cbd5e1; font-size:13px; font-weight:900; cursor:pointer;";
        } else {
            btnV.style.cssText = "padding:10px 8px; border-radius:10px; border:1.5px solid #475569; background:#1e293b; color:#cbd5e1; font-size:13px; font-weight:900; cursor:pointer;";
            btnI.style.cssText = "padding:10px 8px; border-radius:10px; border:2px solid #38bdf8; background:#0284c7; color:#ffffff; font-size:13px; font-weight:950; cursor:pointer;";
        }
    }
}
window.setCardVideoModalMediaType = setCardVideoModalMediaType;

function openCardVideoInputModal(secId) {
    if (!checkIsSubAdminOrAbove()) return;
    activeSecId = secId;
    const slideIdx = currentSlideIndices[secId] || 0;
    const cur = churchSlideData[secId] ? churchSlideData[secId][slideIdx] : null;
    const menu = MENU_DEFINITIONS[secId] || MENU_DEFINITIONS[0];

    const lbl = document.getElementById("modalVideoTitleLabel");
    if (lbl) lbl.innerText = `🎬 [${menu.cat}] #${slideIdx + 1} 영상 / 이미지 설정`;

    const savedYt = (cur && cur.yt) ? String(cur.yt).trim() : "";
    const curMode = (cur && cur.mediaType) ? cur.mediaType : (savedYt ? "video" : "image");
    setCardVideoModalMediaType(curMode);

    const inp = document.getElementById("inpCardVideoUrlOnly");
    if (inp) {
        inp.value = "";
        inp.dataset.prevUrl = savedYt;
        inp.placeholder = savedYt || "https://www.youtube.com/watch?v=... 주소를 붙여넣으세요";
    }
    const modal = document.getElementById("churchCardVideoModal");
    if (modal) {
        modal.style.display = "flex";
        modal.classList.add("show");
    }
}
window.openCardVideoInputModal = openCardVideoInputModal;

function saveCardVideoInputModal() {
    const slideIdx = currentSlideIndices[activeSecId] || 0;
    const target = churchSlideData[activeSecId] && churchSlideData[activeSecId][slideIdx];
    if (!target) return;

    const inp = document.getElementById("inpCardVideoUrlOnly");
    const newUrl = ((inp ? inp.value : "").trim()) || (inp ? (inp.dataset.prevUrl || "").trim() : "");

    target.mediaType = _tempVideoModalMediaType;
    target.yt = newUrl;

    if (activeSecId === 1) {
        const sharedKey = WORSHIP_SLIDE_KEYS[slideIdx];
        let shared = getSharedWorshipData();
        if (shared[sharedKey]) {
            shared[sharedKey].mediaType = target.mediaType;
            shared[sharedKey].yt = target.yt;
            localStorage.setItem(SHARED_WORSHIP_KEY, JSON.stringify(shared));
        }
    } else {
        localStorage.setItem("yetalk_church_main_slides_v41", JSON.stringify(churchSlideData));
        localStorage.setItem("yetalk_church_main_slides_v40", JSON.stringify(churchSlideData));
    }

    saveChurchConfigToCloud();
    updateSlideContent(activeSecId, slideIdx);
    closeModal("churchCardVideoModal");
    showToast(_tempVideoModalMediaType === "video" ? "🎬 유튜브 영상으로 저장되었습니다." : "🖼️ 대표 이미지 모드로 저장되었습니다.");
}
window.saveCardVideoInputModal = saveCardVideoInputModal;

let fastLaunchTimer = null;
function runFastCoupangModal() {
    const modal = document.getElementById('coupangGateModal');
    if (!modal) { openCoupangDirectSafe(); return; }
    modal.classList.add('show');
    if (fastLaunchTimer) clearTimeout(fastLaunchTimer);
    fastLaunchTimer = setTimeout(() => { openCoupangDirectSafe(); }, 1100);
}

function openCoupangDirectSafe() {
    if (window.AndroidBridge && window.AndroidBridge.launchCoupangDirect) {
        window.AndroidBridge.launchCoupangDirect();
    } else {
        window.open("https://www.coupang.com", "_blank");
    }
}

function openModal(id) {
    const el = document.getElementById(id);
    if (el) { el.style.display = "flex"; el.classList.add("show"); }
}
function closeModal(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.remove("show"); el.style.display = "none"; }
}

function showToast(msg) {
    const t = document.getElementById("yetalkToast");
    t.innerText = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2200);
}

// 🌟 [사용자 요청] 교회 홈과 움직이는 교회는 완전 별도 분리!
// 교회 홈의 공식 교회명은 오직 담임목사님의 교회명(기본: 예톡행복한교회)만 표출되며, 개인의 '움직이는교회'로 오염되지 않음
function getCleanChurchName() {
    let name = localStorage.getItem("yetalkChurchName") || "예톡행복한교회";
    if (!name || name.includes("움직이는") || name.includes("김예톡") || name.includes("최예톡")) {
        name = "예톡행복한교회";
        localStorage.setItem("yetalkChurchName", "예톡행복한교회");
    }
    return name;
}

function getChurchConfigDocId() {
    const urlParams = new URLSearchParams(window.location.search);
    const qId = (urlParams.get("churchId") || "").trim();
    if (qId && qId !== "yetalk-church") return qId.replace(/[\/\\]/g, "_");
    const name = getCleanChurchName().trim();
    if (!name || name === "예톡행복한교회") return "main";
    return "church_" + name.replace(/[\/\\]/g, "_");
}
window.getChurchConfigDocId = getChurchConfigDocId;

function saveChurchConfigToCloud(extraFields) {
    if (!window.yetalkDb || !window.yetalkFs) return;
    try {
        const { doc, setDoc, serverTimestamp } = window.yetalkFs;
        const docId = getChurchConfigDocId();
        const payload = Object.assign({
            churchName: getCleanChurchName(),
            slideData: churchSlideData,
            worshipData: getSharedWorshipData(),
            updatedAt: serverTimestamp(),
            timestamp: Date.now()
        }, extraFields || {});
        setDoc(doc(window.yetalkDb, "yetalk_church_config", docId), payload, { merge: true })
            .catch(err => console.warn("Firestore save warning:", err));
    } catch (e) {
        console.warn("Firestore save error:", e);
    }
}
window.saveChurchConfigToCloud = saveChurchConfigToCloud;

// 🌟 [Firebase Firestore 클라우드 양방향 실시간 동기화: 컴퓨터 ↔ 핸드폰 100% 연계]
async function syncChurchFromCloud() {
    if (!window.yetalkDb || !window.yetalkFs) {
        setTimeout(syncChurchFromCloud, 600);
        return;
    }
    try {
        const { doc, getDoc, onSnapshot } = window.yetalkFs;
        const docId = getChurchConfigDocId();
        const churchDocRef = doc(window.yetalkDb, "yetalk_church_config", docId);

        // 1) 초기 클라우드 데이터 즉시 읽기
        const docSnap = await getDoc(churchDocRef);
        if (docSnap.exists()) {
            applyCloudChurchData(docSnap.data());
        } else if (docId !== "main") {
            const mainSnap = await getDoc(doc(window.yetalkDb, "yetalk_church_config", "main"));
            if (mainSnap.exists()) {
                const mainData = Object.assign({}, mainSnap.data());
                delete mainData.churchName;
                applyCloudChurchData(mainData);
            }
        }

        // 2) 실시간 리스너 구독 (컴퓨터/관리자에서 수정 시 모든 성도 핸드폰 화면에 즉시 자동 반영!)
        onSnapshot(churchDocRef, (snap) => {
            if (snap.exists()) {
                applyCloudChurchData(snap.data());
            }
        });
    } catch(err) {
        console.warn("Firestore sync notice:", err);
    }
}
window.syncChurchFromCloud = syncChurchFromCloud;

function printChurchJuboQrCard() {
    const cName = (typeof getCleanChurchName === "function" ? getCleanChurchName() : (localStorage.getItem("yetalkChurchName") || "부산제일감리교회")).trim();
    const qrUrl = `https://yetalk.cc/churchmain.html?churchName=${encodeURIComponent(cName)}&from=qr`;
    const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&data=${encodeURIComponent(qrUrl)}`;

    let styleEl = document.getElementById("juboQrPrintStyle");
    if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "juboQrPrintStyle";
        styleEl.textContent = `
            #juboQrPrintSheet { display: none; }
            @page { size: A4 portrait; margin: 12mm; }
            @media print {
                html, body { height: auto !important; margin: 0 !important; padding: 0 !important; background: #ffffff !important; }
                body > *:not(#juboQrPrintSheet) { display: none !important; }
                #juboQrPrintSheet {
                    display: flex !important;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 16px 8px;
                    background: #ffffff !important;
                    color: #0f172a !important;
                    text-align: center;
                    font-family: "Pretendard", sans-serif;
                    page-break-inside: avoid;
                }
            }
        `;
        document.head.appendChild(styleEl);
    }

    let sheet = document.getElementById("juboQrPrintSheet");
    if (!sheet) {
        sheet = document.createElement("div");
        sheet.id = "juboQrPrintSheet";
        document.body.appendChild(sheet);
    }
    sheet.innerHTML = `
        <div style="border:3px solid #0284c7; border-radius:24px; padding:36px 40px; max-width:480px; width:100%; background:#ffffff;">
            <div style="font-size:15px; font-weight:900; color:#0284c7; margin-bottom:8px;">✝ 예톡 우리교회앱 바로가기</div>
            <h1 style="font-size:30px; font-weight:950; color:#0f172a; margin:0 0 22px 0;">${cName}</h1>
            <img src="${qrImg}" alt="${cName} QR" style="width:240px; height:240px; border:2px solid #cbd5e1; border-radius:16px; padding:10px; background:#ffffff; margin-bottom:18px;">
            <p style="font-size:16px; font-weight:800; color:#1e293b; line-height:1.6; margin:0;">스마트폰 카메라로 위 QR 코드를 비추시면<br><strong>${cName}</strong> 교회앱으로 바로 연결됩니다.</p>
            <p style="font-size:12px; color:#64748b; margin-top:14px; word-break:break-all;">${qrUrl}</p>
        </div>
    `;
    const img = sheet.querySelector("img");
    const triggerPrint = () => { setTimeout(() => { window.print(); }, 150); };
    if (img && !img.complete) {
        img.onload = triggerPrint;
        img.onerror = triggerPrint;
    } else {
        triggerPrint();
    }
}
window.printChurchJuboQrCard = printChurchJuboQrCard;

function applyCloudChurchData(data) {
    if (!data) return;
    let changed = false;
    if (data.churchName && getChurchConfigDocId() === "main") {
        localStorage.setItem("yetalkChurchName", data.churchName);
        localStorage.setItem("yetalkUserStoreName", data.churchName);
        const nameEl = document.getElementById("churchName");
        if (nameEl) nameEl.innerText = data.churchName;
        changed = true;
    }
    if (data.promoText) {
        localStorage.setItem("yetalkUserPromoText", data.promoText);
        changed = true;
    }
    if (data.churchPhone) localStorage.setItem("yetalkChurchPhone", data.churchPhone);
    if (data.churchBank) localStorage.setItem("yetalkChurchBank", data.churchBank);
    if (data.churchHeroBg) localStorage.setItem("yetalkChurchHeroBg", data.churchHeroBg);
    if (data.churchAddress) localStorage.setItem("yetalkChurchAddress", data.churchAddress);
    if (data.churchDirections) localStorage.setItem("yetalkChurchDirections", data.churchDirections);
    if (data.churchWelcome) localStorage.setItem("yetalkChurchWelcome", data.churchWelcome);
    if (data.churchBankDetail) localStorage.setItem("yetalkChurchBankDetail", data.churchBankDetail);

    if (data.churchBiz) {
        try {
            localStorage.setItem("yetalk_church_biz_ads_v1", JSON.stringify(data.churchBiz));
            if (typeof window.renderChurchBizSlots === "function") window.renderChurchBizSlots();
        } catch(e){}
    }

    if (data.worshipData) {
        localStorage.setItem(SHARED_WORSHIP_KEY, JSON.stringify(data.worshipData));
        changed = true;
    }
    if (data.slideData) {
        try {
            if (Array.isArray(data.slideData[1]) && data.slideData[1][0]) {
                const s1 = data.slideData[1][0];
                if (!s1.yt || String(s1.yt).includes("9TtnEcppkvk") || String(s1.yt).includes("92oktJl3-Fo")) {
                    s1.mediaType = "image";
                    s1.yt = "";
                }
            }
            churchSlideData = data.slideData;
        } catch(e){}
        const slideJson = JSON.stringify(data.slideData);
        localStorage.setItem("yetalk_church_main_slides_v41", slideJson);
        localStorage.setItem("yetalk_church_main_slides_v40", slideJson);
        changed = true;
    }

    if (changed) {
        try {
            initChurchData();
            if (typeof renderChurchView === "function") renderChurchView();
            updateHeaderUI();
        } catch(e){}
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById("churchName");
    if (el) el.innerText = getCleanChurchName();
    initChurchData();
    if (typeof syncChurchFromCloud === "function") {
        syncChurchFromCloud();
    }
    if (typeof initChurchBackGuard === "function") initChurchBackGuard();
    if (typeof checkAndShowChurchCustomPopup === "function") setTimeout(checkAndShowChurchCustomPopup, 450);
});

// 🌟 [사용자 요청] 예배 첫 화면 세로 4줄 예배 시간표 (주일예배 / 수요예배 / 금요기도회 / 새벽기도회) + 관리자/부관리자 바로 수정
function getChurchWorshipTimesKey() {
    const cName = (typeof getCleanChurchName === "function" ? getCleanChurchName() : (localStorage.getItem("yetalkChurchName") || "예톡교회")).trim();
    return "yetalk_church_worship_times_" + cName.replace(/[^a-zA-Z0-9가-힣]/g, "_");
}
function getChurchWorshipTimesData() {
    const def = {
        sunday: "1부 09:00 · 2부 11:00",
        sundayPm: "주일 오후 2:00",
        wed: "수요일 저녁 7:30",
        fri: "금요일 밤 8:30",
        dawn: "매일 새벽 5:30"
    };
    try {
        const raw = localStorage.getItem(getChurchWorshipTimesKey());
        if (raw) return Object.assign({}, def, JSON.parse(raw));
    } catch(e) {}
    return def;
}
function buildWorshipTimesHtml(data) {
    const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;"><span style="color:#bae6fd; font-weight:850;">주일예배</span><strong style="color:#ffffff; font-weight:950;">${esc(data.sunday)}</strong></div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;"><span style="color:#bae6fd; font-weight:850;">주일오후예배</span><strong style="color:#ffffff; font-weight:950;">${esc(data.sundayPm)}</strong></div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;"><span style="color:#bae6fd; font-weight:850;">수요예배</span><strong style="color:#ffffff; font-weight:950;">${esc(data.wed)}</strong></div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;"><span style="color:#bae6fd; font-weight:850;">금요기도회</span><strong style="color:#ffffff; font-weight:950;">${esc(data.fri)}</strong></div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;"><span style="color:#bae6fd; font-weight:850;">새벽기도회</span><strong style="color:#ffffff; font-weight:950;">${esc(data.dawn)}</strong></div>
    `;
}
function refreshWorshipTimesDisplay(data) {
    const disp = document.getElementById("worshipTimesDisplayRows");
    if (disp) disp.innerHTML = buildWorshipTimesHtml(data);
    const i1 = document.getElementById("inpWtSunday"); if (i1) i1.value = data.sunday;
    const i2 = document.getElementById("inpWtSundayPm"); if (i2) i2.value = data.sundayPm;
    const i3 = document.getElementById("inpWtWed"); if (i3) i3.value = data.wed;
    const i4 = document.getElementById("inpWtFri"); if (i4) i4.value = data.fri;
    const i5 = document.getElementById("inpWtDawn"); if (i5) i5.value = data.dawn;
}
function renderWorshipTimesScheduleBlock() {
    const t = getChurchWorshipTimesData();
    const canEdit = (typeof checkIsSubAdminOrAbove === "function" && checkIsSubAdminOrAbove());
    const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    return `
        <div id="worshipScheduleBlock_1" onclick="event.stopPropagation();" style="margin-top:12px; width:100%; max-width:320px; background:rgba(15,23,42,0.72); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.25); border-radius:14px; padding:11px 14px; pointer-events:auto; box-sizing:border-box; color:#ffffff;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:7px; border-bottom:1px solid rgba(255,255,255,0.18); padding-bottom:5px;">
                <span style="font-size:13px; font-weight:950; color:#fde047;">⛪ 예배 안내 (클릭 시 예배실 입장)</span>
                ${canEdit ? `<button type="button" id="btnToggleWorshipTimeEdit" onclick="event.stopPropagation(); toggleInlineWorshipTimeEdit();" style="background:rgba(2,132,199,0.9); color:#fff; border:none; border-radius:6px; padding:3px 8px; font-size:11.5px; font-weight:900; cursor:pointer;">✏️ 시간수정</button>` : ''}
            </div>
            <div id="worshipTimesDisplayRows" onclick="event.stopPropagation(); goToDetailPage(1, 'churchworship.html');" style="display:flex; flex-direction:column; gap:5px; cursor:pointer;">
                ${buildWorshipTimesHtml(t)}
            </div>
            <div id="worshipTimesEditRows" style="display:none; flex-direction:column; gap:6px;">
                <div style="display:flex; align-items:center; gap:6px;"><span style="min-width:82px; font-size:12.5px; color:#bae6fd; font-weight:850;">주일예배</span><input type="text" id="inpWtSunday" value="${esc(t.sunday)}" style="flex:1; min-width:0; padding:5px 8px; border-radius:6px; border:1px solid #38bdf8; background:#fff; color:#0f172a; font-size:12.5px; font-weight:800;"></div>
                <div style="display:flex; align-items:center; gap:6px;"><span style="min-width:82px; font-size:12.5px; color:#bae6fd; font-weight:850;">주일오후예배</span><input type="text" id="inpWtSundayPm" value="${esc(t.sundayPm)}" style="flex:1; min-width:0; padding:5px 8px; border-radius:6px; border:1px solid #38bdf8; background:#fff; color:#0f172a; font-size:12.5px; font-weight:800;"></div>
                <div style="display:flex; align-items:center; gap:6px;"><span style="min-width:82px; font-size:12.5px; color:#bae6fd; font-weight:850;">수요예배</span><input type="text" id="inpWtWed" value="${esc(t.wed)}" style="flex:1; min-width:0; padding:5px 8px; border-radius:6px; border:1px solid #38bdf8; background:#fff; color:#0f172a; font-size:12.5px; font-weight:800;"></div>
                <div style="display:flex; align-items:center; gap:6px;"><span style="min-width:82px; font-size:12.5px; color:#bae6fd; font-weight:850;">금요기도회</span><input type="text" id="inpWtFri" value="${esc(t.fri)}" style="flex:1; min-width:0; padding:5px 8px; border-radius:6px; border:1px solid #38bdf8; background:#fff; color:#0f172a; font-size:12.5px; font-weight:800;"></div>
                <div style="display:flex; align-items:center; gap:6px;"><span style="min-width:82px; font-size:12.5px; color:#bae6fd; font-weight:850;">새벽기도회</span><input type="text" id="inpWtDawn" value="${esc(t.dawn)}" style="flex:1; min-width:0; padding:5px 8px; border-radius:6px; border:1px solid #38bdf8; background:#fff; color:#0f172a; font-size:12.5px; font-weight:800;"></div>
                <button type="button" onclick="event.stopPropagation(); saveInlineWorshipTimes();" style="margin-top:2px; width:100%; padding:7px; border-radius:8px; border:none; background:#10b981; color:#fff; font-size:13px; font-weight:950; cursor:pointer;">💾 예배 시간 저장</button>
            </div>
        </div>
    `;
}
window.renderWorshipTimesScheduleBlock = renderWorshipTimesScheduleBlock;

function toggleInlineWorshipTimeEdit() {
    if (typeof checkIsSubAdminOrAbove === "function" && !checkIsSubAdminOrAbove()) return;
    const disp = document.getElementById("worshipTimesDisplayRows");
    const edit = document.getElementById("worshipTimesEditRows");
    const btn = document.getElementById("btnToggleWorshipTimeEdit");
    if (!disp || !edit) return;
    const isEditing = (edit.style.display === "flex");
    disp.style.display = isEditing ? "flex" : "none";
    edit.style.display = isEditing ? "none" : "flex";
    if (btn) btn.innerText = isEditing ? "✏️ 시간수정" : "취소";
}
window.toggleInlineWorshipTimeEdit = toggleInlineWorshipTimeEdit;

function saveInlineWorshipTimes() {
    if (typeof checkIsSubAdminOrAbove === "function" && !checkIsSubAdminOrAbove()) return;
    const data = {
        sunday: (document.getElementById("inpWtSunday")?.value || "").trim() || "1부 09:00 · 2부 11:00",
        sundayPm: (document.getElementById("inpWtSundayPm")?.value || "").trim() || "주일 오후 2:00",
        wed: (document.getElementById("inpWtWed")?.value || "").trim() || "수요일 저녁 7:30",
        fri: (document.getElementById("inpWtFri")?.value || "").trim() || "금요일 밤 8:30",
        dawn: (document.getElementById("inpWtDawn")?.value || "").trim() || "매일 새벽 5:30"
    };
    localStorage.setItem(getChurchWorshipTimesKey(), JSON.stringify(data));
    refreshWorshipTimesDisplay(data);
    const disp = document.getElementById("worshipTimesDisplayRows");
    const edit = document.getElementById("worshipTimesEditRows");
    const btn = document.getElementById("btnToggleWorshipTimeEdit");
    if (disp) disp.style.display = "flex";
    if (edit) edit.style.display = "none";
    if (btn) btn.innerText = "✏️ 시간수정";
    if (typeof showToast === "function") showToast("✅ 예배 시간이 저장되었습니다!");
}
window.saveInlineWorshipTimes = saveInlineWorshipTimes;

// 🌟 [사용자 요청] 교회앱에서 하단 뒤로가기해도 예톡 메인홈(index.html)으로 바로 빠져나가지 않도록 보호
function initChurchBackGuard() {
    try {
        history.pushState({ yetalkChurchGuard: true }, "", location.href);
        // 안드로이드 WebView는 사용자 터치 이후 pushState가 있어야 하드웨어 뒤로가기를 가로챌 수 있음
        const armGuard = () => {
            try { history.pushState({ yetalkChurchGuard: true }, "", location.href); } catch(e) {}
        };
        document.addEventListener("pointerdown", armGuard, { once: true, passive: true });
        document.addEventListener("touchstart", armGuard, { once: true, passive: true });
        window.addEventListener("popstate", () => {
            // 열려있는 모달이 있으면 먼저 닫기
            const modals = document.querySelectorAll(".modal-overlay");
            let closedModal = false;
            modals.forEach(m => {
                if (m.style.display === "flex" || m.style.display === "block") {
                    m.style.display = "none";
                    closedModal = true;
                }
            });
            history.pushState({ yetalkChurchGuard: true }, "", location.href);
            if (!closedModal) {
                if (typeof activeSecId !== "undefined" && activeSecId !== 0 && typeof handleChurchNavTab === "function") {
                    handleChurchNavTab(0);
                } else if (typeof showToast === "function") {
                    showToast("⛪ 우리교회 첫 페이지입니다. 예톡으로 가시려면 하단 [예톡홈]을 눌러주세요.");
                }
            }
        });
    } catch(e) {}
}

// 🌟 [사용자 요청] 관리실에서 올린 교회 팝업 공지 (이미지 + 글) 표시
function checkAndShowChurchCustomPopup() {
    try {
        const cName = (typeof getCleanChurchName === "function" ? getCleanChurchName() : (localStorage.getItem("yetalkChurchName") || "")).trim();
        if (!cName) return;
        const cKey = cName.replace(/[^a-zA-Z0-9가-힣]/g, "_");
        const raw = localStorage.getItem("yetalk_church_popup_" + cKey);
        if (!raw) return;
        const pop = JSON.parse(raw);
        if (!pop || !pop.active || (!pop.title && !pop.content && !pop.img)) return;
        const todayStr = new Date().toISOString().slice(0, 10);
        if (localStorage.getItem("yetalk_church_popup_dismiss_" + cKey) === todayStr) return;

        let overlay = document.getElementById("churchCustomPopupOverlay");
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "churchCustomPopupOverlay";
            overlay.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.68); z-index:25000; display:flex; align-items:center; justify-content:center; padding:16px;";
            document.body.appendChild(overlay);
        }
        const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
        overlay.innerHTML = `
            <div style="width:100%; max-width:380px; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 16px 40px rgba(0,0,0,0.35); display:flex; flex-direction:column;">
                ${pop.img ? `<img src="${pop.img}" alt="교회 팝업" style="width:100%; max-height:260px; object-fit:cover; display:block;">` : ''}
                <div style="padding:18px 16px 14px 16px;">
                    ${pop.title ? `<h3 style="margin:0 0 8px 0; font-size:17px; font-weight:950; color:#0f172a; line-height:1.35;">${esc(pop.title)}</h3>` : ''}
                    ${pop.content ? `<div style="font-size:14px; color:#334155; font-weight:650; line-height:1.55; max-height:200px; overflow-y:auto;">${esc(pop.content)}</div>` : ''}
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; border-top:1px solid #e2e8f0;">
                    <button type="button" onclick="localStorage.setItem('yetalk_church_popup_dismiss_${cKey}','${todayStr}'); document.getElementById('churchCustomPopupOverlay').style.display='none';" style="padding:13px; border:none; border-right:1px solid #e2e8f0; background:#f8fafc; color:#475569; font-size:13.5px; font-weight:850; cursor:pointer;">오늘 하루 안 보기</button>
                    <button type="button" onclick="document.getElementById('churchCustomPopupOverlay').style.display='none';" style="padding:13px; border:none; background:#ffffff; color:#0284c7; font-size:14px; font-weight:950; cursor:pointer;">닫기</button>
                </div>
            </div>
        `;
        overlay.style.display = "flex";
    } catch(e) {}
}

// 🌟 다른 화면/페이지/예톡홈 이동 시 교회 카드 유튜브 소리 즉시 차단
window.addEventListener("pagehide", () => stopOtherCardVideos(-1));
window.addEventListener("beforeunload", () => stopOtherCardVideos(-1));
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopOtherCardVideos(-1);
    } else {
        updateSlideContent(activeSecId, currentSlideIndices[activeSecId] || 0);
    }
});

// 🌟 [PC 100% 호환 연동] 부모 창(yetalktv.html)으로부터 메뉴 이동 및 데이터 새로고침 수신
window.addEventListener("message", (event) => {
    if (!event.data) return;
    if (event.data.type === "YETALK_PAUSE_MEDIA" || event.data.type === "YETALK_STOP_AUDIO") {
        stopOtherCardVideos(-1);
    } else if (event.data.type === "YETALK_NAVIGATE_CARD") {
        const idx = typeof event.data.index === "number" ? event.data.index : 0;
        if (typeof scrollToCard === "function") {
            scrollToCard(idx);
        } else if (typeof handleChurchNavTab === "function") {
            handleChurchNavTab(idx);
        }
    } else if (event.data.type === "YETALK_REFRESH_DATA") {
        try {
            initChurchData();
            if (typeof renderAllCards === "function") renderAllCards();
            window.location.reload();
        } catch(e) {}
    }
});
