/**
 * KNOU StudyLab v2 - Academic Hub Controller (Graduation Tracker & Course Planner)
 */
(function () {
  'use strict';

  const PLAN_STORAGE_KEY = 'knou_academic_plan_v2';

  function loadPlan() {
    try {
      const saved = localStorage.getItem(PLAN_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return JSON.parse(JSON.stringify(window.KNOU_ACADEMIC.defaultPlan));
  }

  function savePlan(plan) {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
  }

  const acState = {
    activeSemester: '2026-2', // '2026-2' | '2027-1'
    plan: loadPlan()
  };

  function applySemesterScope(semId) {
    acState.activeSemester = semId;
    const deskSel = document.getElementById('semesterSelect');
    const mobSel = document.getElementById('mobileSemesterSelect');
    if (deskSel && deskSel.value !== semId) deskSel.value = semId;
    if (mobSel && mobSel.value !== semId) mobSel.value = semId;

    const isEmptySem = semId !== '2026-2';
    const pairs = [
      ['quizSemesterEmpty', 'quizActiveContent'],
      ['conceptsSemesterEmpty', 'conceptsActiveContent'],
      ['savedSemesterEmpty', 'savedActiveContent']
    ];
    pairs.forEach(([emptyId, activeId]) => {
      const eEl = document.getElementById(emptyId);
      const aEl = document.getElementById(activeId);
      if (eEl) eEl.classList.toggle('hidden', !isEmptySem);
      if (aEl) aEl.classList.toggle('hidden', isEmptySem);
    });
  }

  function calcCompletedMetrics() {
    const cfg = window.KNOU_ACADEMIC.profile;
    const courses = window.KNOU_ACADEMIC.completedSemesters.flatMap(s => s.courses);

    let m1Earned = 0, m2Earned = 0, genEarned = 0;
    let totalCredAll = 0;
    let totalCredNoRemote = 0;

    courses.forEach(c => {
      if (c.track === 'major1') m1Earned += c.credits;
      else if (c.track === 'major2') m2Earned += c.credits;
      else genEarned += c.credits;

      totalCredAll += c.credits;
      if (c.id !== 'c_remote') {
        totalCredNoRemote += c.credits;
      }
    });

    const m1Total = cfg.transferCredits.major1 + m1Earned;
    const m2Total = cfg.transferCredits.major2 + m2Earned;
    const genTotal = cfg.transferCredits.general + genEarned;
    const grandTotal = m1Total + m2Total + genTotal;
    const dualApplyCredits = cfg.transferCredits.major1 + cfg.transferCredits.general + totalCredNoRemote;

    return {
      m1Earned, m2Earned, genEarned,
      m1Total, m2Total, genTotal, grandTotal,
      dualApplyCredits,
      totalCredAll,
      totalCredNoRemote
    };
  }

  function calcPlannedCredits() {
    let m1Plan = 0, m2Plan = 0, genPlan = 0;
    acState.plan.forEach(sem => {
      sem.courses.forEach(c => {
        if (c.track === 'major1') m1Plan += Number(c.credits) || 3;
        else if (c.track === 'major2') m2Plan += Number(c.credits) || 3;
        else genPlan += Number(c.credits) || 3;
      });
    });
    return { m1Plan, m2Plan, genPlan, totalPlan: m1Plan + m2Plan + genPlan };
  }

  function renderGraduationTracker() {
    const container = document.getElementById('gradTrackerContainer');
    if (!container) return;

    const cfg = window.KNOU_ACADEMIC.profile.requirements;
    const comp = calcCompletedMetrics();
    const plan = calcPlannedCredits();

    const m1Rem = Math.max(0, cfg.major1 - comp.m1Total);
    const m2Rem = Math.max(0, cfg.major2 - comp.m2Total);
    const grandAfterPlan = comp.grandTotal + plan.totalPlan;
    const credOk = comp.dualApplyCredits >= cfg.dualMajorApplyMinCredits;

    const bar = (label, current, planned, req, color, subText) => {
      const curPct = Math.min(100, Math.round((current / req) * 100));
      const planPct = Math.min(100 - curPct, Math.round((planned / req) * 100));
      const remNow = Math.max(0, req - current);
      const remAfter = Math.max(0, req - (current + planned));
      const statusBadge = remNow === 0
        ? '<span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">✅ 충족 완료</span>'
        : (remAfter === 0
          ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">잔여 ${remNow}학점 (계획 반영 시 충족)</span>`
          : `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">잔여 ${remNow}학점 · 계획 부족 ${remAfter}</span>`);

      return `
        <div class="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700/70 space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-xs sm:text-sm font-bold text-slate-100">${label}</div>
            ${statusBadge}
          </div>
          <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
            <div class="h-full ${color} transition-all duration-500" style="width:${curPct}%"></div>
            <div class="h-full bg-sky-400/50 transition-all duration-500" style="width:${planPct}%"></div>
          </div>
          <div class="flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-1">
            <span>현재 <b class="text-slate-100">${current}</b> / ${req}학점 <span class="text-sky-300">(+계획 ${planned} → ${current + planned})</span></span>
            <span>${subText}</span>
          </div>
        </div>
      `;
    };

    container.innerHTML = `
      <!-- Dual-Major Overview & Credit Eligibility -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div class="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/40 space-y-2">
          <div class="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-300">
            <span>⚠️ 복수전공 핵심 체크 (3학년 편입 기준)</span>
          </div>
          <p class="text-xs text-slate-200 leading-relaxed">
            3학년 편입 시 주전공(농학과)은 <b>30학점</b>이 기본 인정되어 실이수 <b>39학점(13과목)</b>만 들으면 되지만,
            <b>복수전공(보건환경안전학과)은 편입 인정 없이 전부 새로 51학점(17과목)</b>을 이수해야 합니다!
          </p>
          <div class="flex flex-wrap gap-2 text-[11px] pt-1">
            <span class="px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-emerald-300 font-bold">농학과 잔여: ${m1Rem}학점 (${Math.ceil(m1Rem/3)}과목)</span>
            <span class="px-2 py-1 rounded-lg bg-slate-900/90 border border-amber-500/40 text-amber-300 font-bold">보건환경 잔여: ${m2Rem}학점 (${Math.ceil(m2Rem/3)}과목)</span>
            <span class="px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-200 font-bold">합계 잔여: ${m1Rem + m2Rem}학점 (${Math.ceil((m1Rem+m2Rem)/3)}과목)</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/35 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-extrabold text-emerald-300">🎓 학점 · 복수전공 이수 현황</span>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">${credOk ? '신청 학점 충족' : '이수 진행중'}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div class="text-[10px] text-slate-400">복수전공 신청 기준 학점</div>
              <div class="font-black text-emerald-400 mt-0.5">${comp.dualApplyCredits} / ${cfg.dualMajorApplyMinCredits}학점 ${credOk ? '✅' : ''}</div>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div class="text-[10px] text-slate-400">총 누적 이수 학점</div>
              <div class="font-black text-sky-300 mt-0.5">${comp.grandTotal} / ${cfg.total}학점</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            복수전공 승인 전이라도 <b>보건환경안전학과 과목을 타과선택으로 선이수</b>하면, 승인 시 복수전공 학점으로 전부 소급 인정됩니다.
          </p>
        </div>
      </div>

      <!-- 4 Graduation Progress Bars -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${bar('🌱 제1전공 · 농학과 (69학점 필수)', comp.m1Total, plan.m1Plan, cfg.major1, 'bg-emerald-500', `편입 30 + 2026-2 이수 ${comp.m1Earned}`)}
        ${bar('🧪 제2전공 · 보건환경안전학과 (51학점 필수)', comp.m2Total, plan.m2Plan, cfg.major2, 'bg-purple-500', `편입 0 + 2026-2 선이수 ${comp.m2Earned}`)}
        ${bar('📚 교양 영역 (24학점 필수)', comp.genTotal, plan.genPlan, cfg.general, 'bg-teal-500', `편입 33 + 원격 ${comp.genEarned} (추가 불필요)`)}
        ${bar('🎓 총 졸업 이수학점 (130학점 필수)', comp.grandTotal, plan.totalPlan, cfg.total, 'bg-amber-400', `계획 완료 시 예상 ${grandAfterPlan}학점`)}
      </div>
    `;
  }

  function renderCoursePlanner() {
    const grid = document.getElementById('semesterPlannerGrid');
    if (!grid) return;

    grid.innerHTML = '';
    acState.plan.forEach((sem, sIdx) => {
      const semCreds = sem.courses.reduce((acc, c) => acc + (Number(c.credits) || 3), 0);
      const m1C = sem.courses.filter(c => c.track === 'major1').reduce((a, c) => a + (Number(c.credits) || 3), 0);
      const m2C = sem.courses.filter(c => c.track === 'major2').reduce((a, c) => a + (Number(c.credits) || 3), 0);

      const card = document.createElement('div');
      card.className = 'bg-slate-800/85 rounded-2xl border border-slate-700/80 p-4 space-y-3 shadow-md flex flex-col';

      const coursesHtml = sem.courses.map((c, cIdx) => {
        const badgeClass = c.track === 'major1'
          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
          : (c.track === 'major2' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-slate-700 text-slate-300 border-slate-600');
        const trackLabel = c.track === 'major1' ? '농학' : (c.track === 'major2' ? '보건환경' : '교양');
        const tagsHtml = (c.tags || []).map(t => `<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-900/90 text-slate-400 border border-slate-700/70">#${t}</span>`).join('');
        return `
          <div class="p-2.5 rounded-xl bg-slate-900/75 border border-slate-700/60 flex items-start justify-between gap-2">
            <div class="space-y-1 min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded border ${badgeClass}">${trackLabel}</span>
                <span class="text-xs font-bold text-slate-100">${c.name}</span>
                <span class="text-[10px] font-mono text-slate-400">${c.credits}학점</span>
              </div>
              ${tagsHtml ? `<div class="flex flex-wrap gap-1">${tagsHtml}</div>` : ''}
            </div>
            <button type="button" class="btn-del-course shrink-0 p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition text-xs" data-s="${sIdx}" data-c="${cIdx}" title="과목 삭제">✕</button>
          </div>
        `;
      }).join('');

      card.innerHTML = `
        <div class="flex items-start justify-between gap-2 border-b border-slate-700/60 pb-2.5">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-black">${sem.semester}</span>
              <span class="text-xs font-extrabold text-slate-100">${sem.title.replace(/^20\d\d년\s*\d학기\s*/, '')}</span>
            </div>
            <p class="text-[11px] text-slate-400 mt-1">${sem.goal}</p>
          </div>
          <div class="text-right shrink-0">
            <div class="text-sm font-black ${semCreds > 21 ? 'text-rose-400' : 'text-emerald-400'}">${semCreds}학점</div>
            <div class="text-[10px] text-slate-400">농${m1C} · 보${m2C}</div>
          </div>
        </div>
        <div class="space-y-2 flex-1">
          ${coursesHtml || '<div class="py-4 text-center text-xs text-slate-500">계획된 과목이 없습니다.</div>'}
        </div>
        <div class="pt-2 border-t border-slate-700/50 flex items-center gap-1.5">
          <input type="text" class="add-course-name flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500" placeholder="과목명 추가 (예: 자원식물학)">
          <select class="add-course-track px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200">
            <option value="major2">보건환경</option>
            <option value="major1">농학</option>
            <option value="general">교양</option>
          </select>
          <button type="button" class="btn-add-course px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0" data-s="${sIdx}">+ 추가</button>
        </div>
      `;

      grid.appendChild(card);
    });

    // Attach add/delete handlers
    grid.querySelectorAll('.btn-del-course').forEach(btn => {
      btn.onclick = () => {
        const sIdx = parseInt(btn.dataset.s, 10);
        const cIdx = parseInt(btn.dataset.c, 10);
        acState.plan[sIdx].courses.splice(cIdx, 1);
        savePlan(acState.plan);
        renderGraduationTracker();
        renderCoursePlanner();
      };
    });

    grid.querySelectorAll('.btn-add-course').forEach(btn => {
      btn.onclick = () => {
        const sIdx = parseInt(btn.dataset.s, 10);
        const card = btn.closest('div.bg-slate-800\\/85');
        const nameInput = card.querySelector('.add-course-name');
        const trackSel = card.querySelector('.add-course-track');
        const name = (nameInput.value || '').trim();
        if (!name) return;
        acState.plan[sIdx].courses.push({ name, credits: 3, track: trackSel.value, tags: [] });
        savePlan(acState.plan);
        renderGraduationTracker();
        renderCoursePlanner();
      };
    });
  }

  function initAcademicHub() {
    if (!window.KNOU_ACADEMIC) return;

    const bResetPlan = document.getElementById('btnResetCoursePlan');
    const semSelect = document.getElementById('semesterSelect');

    if (bResetPlan) {
      bResetPlan.onclick = () => {
        if (!confirm('수강 계획을 기본 농학+보건환경 복수전공 추천안으로 초기화할까요?')) return;
        acState.plan = JSON.parse(JSON.stringify(window.KNOU_ACADEMIC.defaultPlan));
        savePlan(acState.plan);
        renderGraduationTracker();
        renderCoursePlanner();
      };
    }

    // Sync Desktop LNB & Mobile Semester Switcher (updates Quiz / Concepts / Saved scope cleanly)
    const mobSemSelect = document.getElementById('mobileSemesterSelect');
    if (semSelect) {
      semSelect.onchange = () => applySemesterScope(semSelect.value);
    }
    if (mobSemSelect) {
      mobSemSelect.onchange = () => applySemesterScope(mobSemSelect.value);
    }
    document.querySelectorAll('.btn-switch-to-262').forEach(btn => {
      btn.onclick = () => applySemesterScope('2026-2');
    });

    // Mobile header mirror buttons
    const btnProfMob = document.getElementById('btnOpenProfileMobile');
    if (btnProfMob) {
      btnProfMob.onclick = () => {
        const desktopBtn = document.getElementById('btnOpenProfile');
        if (desktopBtn) desktopBtn.click();
      };
    }
    const btnFontMob = document.getElementById('btnFontSizeMobile');
    if (btnFontMob) {
      btnFontMob.onclick = () => {
        const desktopBtn = document.getElementById('btnFontSize');
        if (desktopBtn) desktopBtn.click();
      };
    }

    // Initial render
    applySemesterScope('2026-2');
    renderGraduationTracker();
    renderCoursePlanner();
    if (window.lucide) window.lucide.createIcons();

    // Default landing view: open '학사 관리' tab first!
    setTimeout(() => {
      const statsTab = document.getElementById('deskTabStats') || document.getElementById('navTabStats');
      if (statsTab) statsTab.click();
    }, 30);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAcademicHub);
  } else {
    initAcademicHub();
  }
})();
