/**
 * KNOU StudyLab v2 - Academic Hub Controller (Graduation Tracker, Course Planner & Gradebook)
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
    subTab: 'plan', // 'plan' | 'grades' | 'stats'
    activeSemester: '2026-2', // '2026-2' | '2027-1'
    gradeSemesterFilter: '2026-2', // 'all' | '2026-2' | '2027-1'
    includeRemote1Credit: true, // 총 19학점 기본 ON
    simChemRetakeGp: 1.0, // 1.0 (유지 D0), 3.5 (B+), 4.0 (A0), 4.5 (A+)
    simNextSemGpa: 3.83,  // 2027-1 18학점 예상 평점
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
    let totalCredAll = 0, totalPointsAll = 0;
    let totalCredNoRemote = 0, totalPointsNoRemote = 0;

    courses.forEach(c => {
      if (c.track === 'major1') m1Earned += c.credits;
      else if (c.track === 'major2') m2Earned += c.credits;
      else genEarned += c.credits;

      totalCredAll += c.credits;
      totalPointsAll += c.credits * c.gp;

      if (c.id !== 'c_remote') {
        totalCredNoRemote += c.credits;
        totalPointsNoRemote += c.credits * c.gp;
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
      gpaAll: totalPointsAll / Math.max(1, totalCredAll),
      gpaNoRemote: totalPointsNoRemote / Math.max(1, totalCredNoRemote),
      totalCredAll, totalPointsAll,
      totalCredNoRemote, totalPointsNoRemote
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
    const m1AfterPlan = comp.m1Total + plan.m1Plan;
    const m2AfterPlan = comp.m2Total + plan.m2Plan;
    const grandAfterPlan = comp.grandTotal + plan.totalPlan;

    const gpaOk = comp.gpaAll >= cfg.dualMajorApplyMinGpa;
    const credOk = comp.dualApplyCredits >= cfg.dualMajorApplyMinCredits;

    // Required 2027-1 18-credit GPA to cross 3.50 overall (with 19 completed credits at 3.32)
    const neededNextPoints = 3.50 * (comp.totalCredAll + 18) - comp.totalPointsAll;
    const neededNextGpa = Math.max(0, neededNextPoints / 18);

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
      <!-- Dual-Major Trap & Eligibility Alert -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div class="p-4 rounded-2xl bg-amber-950/35 border border-amber-500/40 space-y-2">
          <div class="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-300">
            <span>⚠️ 복수전공 핵심 함정 체크 (3학년 편입 기준)</span>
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

        <div class="p-4 rounded-2xl ${gpaOk && credOk ? 'bg-emerald-950/35 border-emerald-500/40' : 'bg-rose-950/30 border-rose-500/40'} border space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-extrabold ${gpaOk ? 'text-emerald-300' : 'text-rose-300'}">🎓 복수전공 신청 자격 모니터</span>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black ${gpaOk ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}">${gpaOk ? '즉시 신청 가능' : '2027-1 이후 신청 전략'}</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div class="text-[10px] text-slate-400">취득학점 (원격 제외)</div>
              <div class="font-black text-emerald-400 mt-0.5">${comp.dualApplyCredits} / 75학점 ✅</div>
            </div>
            <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70">
              <div class="text-[10px] text-slate-400">평점평균 (기준 3.50)</div>
              <div class="font-black ${gpaOk ? 'text-emerald-400' : 'text-amber-300'} mt-0.5">${comp.gpaAll.toFixed(2)} / 3.50 ${gpaOk ? '✅' : '⚠️'}</div>
            </div>
          </div>
          <p class="text-[11px] text-slate-300 leading-relaxed">
            ${gpaOk
              ? '복수전공 신청 요건을 모두 충족했습니다! 신청 기간에 바로 접수하세요.'
              : `현재 평점이 0.18점 부족합니다. <b>2027-1학기(18학점)에서 평균 ${neededNextGpa.toFixed(2)} 이상</b>(예: A+ 1, A0 3, B+ 2)을 받으면 누적 평점 3.50을 돌파해 2027-1 직후 바로 신청할 수 있습니다! (2027-1에도 보건환경 과목을 타과선택으로 미리 들으면 승인 시 전부 소급 인정됩니다)`}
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
          <input type="text" class="add-course-name flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500" placeholder="과목명 추가 (예: 환경화학 재수강)">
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

  function renderGradebook() {
    const container = document.getElementById('gradebookContainer');
    if (!container) return;

    const sem = window.KNOU_ACADEMIC.completedSemesters[0];
    const comp = calcCompletedMetrics();

    const displayedCourses = acState.includeRemote1Credit
      ? sem.courses
      : sem.courses.filter(c => c.id !== 'c_remote');
    const dispCredits = acState.includeRemote1Credit ? comp.totalCredAll : comp.totalCredNoRemote;
    const dispGpa = acState.includeRemote1Credit ? comp.gpaAll : comp.gpaNoRemote;
    const avgScore = displayedCourses.reduce((a, c) => a + c.score, 0) / displayedCourses.length;

    // GPA Simulator calculation (2026-2 + optional 환경화학 retake + 2027-1 18 credits)
    const chemDiffPoints = (acState.simChemRetakeGp - 1.0) * 3;
    const simAfterRetakeOnly = (comp.totalPointsAll + chemDiffPoints) / comp.totalCredAll;
    const simAfter2027_1 = (comp.totalPointsAll + chemDiffPoints + acState.simNextSemGpa * 18) / (comp.totalCredAll + 18);

    const rowsHtml = displayedCourses.map(c => {
      const gradeColor = c.gp >= 4.0 ? 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30'
        : (c.gp >= 3.0 ? 'text-sky-300 bg-sky-500/15 border-sky-500/30' : 'text-rose-300 bg-rose-500/15 border-rose-500/30');
      const trackBadge = c.track === 'major1' ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">농학</span>'
        : (c.track === 'major2' ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300">보건환경</span>'
          : '<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-300">교양</span>');
      return `
        <tr class="border-b border-slate-700/50 hover:bg-slate-800/50">
          <td class="py-2.5 px-3 font-bold text-slate-100">
            <div class="flex items-center gap-1.5 flex-wrap">${trackBadge}<span>${c.name}</span></div>
            <div class="text-[10px] text-slate-400 font-normal mt-0.5">${c.note}</div>
          </td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-300">${c.credits}</td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-300 hidden sm:table-cell">${c.mid !== null ? c.mid : '-'}</td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-300 hidden sm:table-cell">${c.form !== null ? c.form : '-'}</td>
          <td class="py-2.5 px-2 text-center font-mono text-slate-300 hidden sm:table-cell">${c.final !== null ? c.final : '-'}</td>
          <td class="py-2.5 px-2 text-center font-mono font-black text-slate-100">${c.score}</td>
          <td class="py-2.5 px-3 text-center">
            <span class="px-2 py-0.5 rounded-md border text-xs font-black ${gradeColor}">${c.grade} (${c.gp.toFixed(1)})</span>
          </td>
        </tr>
      `;
    }).join('');

    const gradeSemPills = [
      { id: '2026-2', label: '2026-2 (이수완료 · 3.32)' },
      { id: '2027-1', label: '2027-1 (수강예정)' },
      { id: 'all', label: '전체 학기 누적' }
    ].map(p => `
      <button type="button" class="btn-grade-sem px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
        acState.gradeSemesterFilter === p.id
          ? 'bg-emerald-500 text-slate-950 shadow-sm'
          : 'bg-slate-900/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
      }" data-sem="${p.id}">${p.label}</button>
    `).join('');

    const isPlannedSemOnly = acState.gradeSemesterFilter === '2027-1';
    const planned2027 = acState.plan.find(s => s.semester === '2027-1');
    const planned2027Rows = (planned2027 ? planned2027.courses : []).map(c => `
      <tr class="border-b border-slate-700/50">
        <td class="py-2.5 px-3 font-bold text-slate-100">${c.name}</td>
        <td class="py-2.5 px-2 text-center font-mono text-slate-300">${c.credits}</td>
        <td class="py-2.5 px-2 text-center text-slate-500 hidden sm:table-cell">-</td>
        <td class="py-2.5 px-2 text-center text-slate-500 hidden sm:table-cell">-</td>
        <td class="py-2.5 px-2 text-center text-slate-500 hidden sm:table-cell">-</td>
        <td class="py-2.5 px-2 text-center text-slate-500">예정</td>
        <td class="py-2.5 px-3 text-center"><span class="px-2 py-0.5 rounded-md border text-[11px] font-bold text-amber-300 bg-amber-500/15 border-amber-500/30">미산출</span></td>
      </tr>
    `).join('');

    container.innerHTML = `
      <!-- Per-Semester Grade Selector -->
      <div class="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
        ${gradeSemPills}
      </div>

      <!-- Summary KPI & Toggle -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
        <div class="flex items-center gap-4 flex-wrap">
          <div>
            <div class="text-[11px] text-slate-400">${acState.gradeSemesterFilter === 'all' ? '누적 확정 평점' : (isPlannedSemOnly ? '2027-1 목표 평점' : '2026-2 확정 평점')} (${isPlannedSemOnly ? '18' : dispCredits}학점)</div>
            <div class="text-2xl sm:text-3xl font-black text-emerald-400">${isPlannedSemOnly ? acState.simNextSemGpa.toFixed(2) : dispGpa.toFixed(2)} <span class="text-sm text-slate-400 font-bold">/ 4.5</span></div>
          </div>
          <div class="h-8 w-px bg-slate-700 hidden sm:block"></div>
          <div>
            <div class="text-[11px] text-slate-400">${isPlannedSemOnly ? '복수전공 목표' : '평균 실점'}</div>
            <div class="text-xl font-black text-slate-100">${isPlannedSemOnly ? '누적 3.50+ 돌파' : avgScore.toFixed(1) + '점'}</div>
          </div>
          <div class="h-8 w-px bg-slate-700 hidden sm:block"></div>
          <div>
            <div class="text-[11px] text-slate-400">이수 결과</div>
            <div class="text-sm font-bold text-emerald-300">${isPlannedSemOnly ? '수강 예정 6과목 (18학점)' : '전 과목 과락(F) 없음 · A권 4과목'}</div>
          </div>
        </div>
        ${!isPlannedSemOnly ? `<button id="btnToggleRemoteCredit" type="button" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 transition self-start sm:self-auto">
          ${acState.includeRemote1Credit ? '✓ 원격 1학점 포함 (총 19학점)' : '전공 6과목만 보기 (18학점)'}
        </button>` : ''}
      </div>

      <!-- Grade Table -->
      <div class="bg-slate-800/80 rounded-2xl border border-slate-700 overflow-hidden shadow-md">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900/90 text-slate-400 uppercase text-[11px] border-b border-slate-700">
              <tr>
                <th class="py-2.5 px-3">과목명</th>
                <th class="py-2.5 px-2 text-center">학점</th>
                <th class="py-2.5 px-2 text-center hidden sm:table-cell">중간(30)</th>
                <th class="py-2.5 px-2 text-center hidden sm:table-cell">형성(20)</th>
                <th class="py-2.5 px-2 text-center hidden sm:table-cell">기말(50)</th>
                <th class="py-2.5 px-2 text-center">합산</th>
                <th class="py-2.5 px-3 text-center">등급(평점)</th>
              </tr>
            </thead>
            <tbody>${isPlannedSemOnly ? planned2027Rows : rowsHtml}</tbody>
          </table>
        </div>
      </div>

      <!-- Interactive Retake & 2027-1 GPA Simulator -->
      <div class="bg-gradient-to-br from-slate-800/90 to-indigo-950/35 rounded-2xl border border-indigo-500/40 p-5 space-y-4 shadow-md">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h3 class="text-sm font-extrabold text-indigo-300 flex items-center gap-1.5">
            <span>🧮 재수강 & 2027-1 복수전공(3.50) 평점 시뮬레이터</span>
          </h3>
          <span class="px-2.5 py-1 rounded-lg text-xs font-black ${simAfter2027_1 >= 3.50 ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}">
            예상 누적 평점: ${simAfter2027_1.toFixed(2)} ${simAfter2027_1 >= 3.50 ? '(복수전공 3.50 돌파! 🎉)' : '(3.50 미만)'}
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="space-y-2 bg-slate-900/70 p-3.5 rounded-xl border border-slate-700/70">
            <div class="font-bold text-slate-200">1) 환경화학 (현재 D0 · 1.0) 추후 재수강 가정</div>
            <div class="flex gap-1.5 flex-wrap">
              ${[
                { gp: 1.0, label: '유지 (D0)' },
                { gp: 3.5, label: 'B+ (3.5)' },
                { gp: 4.0, label: 'A0 (4.0)' },
                { gp: 4.5, label: 'A+ (4.5)' }
              ].map(opt => `
                <button type="button" class="btn-sim-chem px-2.5 py-1.5 rounded-lg font-bold transition ${
                  acState.simChemRetakeGp === opt.gp
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }" data-gp="${opt.gp}">${opt.label}</button>
              `).join('')}
            </div>
            <div class="text-[11px] text-slate-400">2026-2 평점 변화: <b>${comp.gpaAll.toFixed(2)}</b> → <b class="text-emerald-300">${simAfterRetakeOnly.toFixed(2)}</b></div>
          </div>

          <div class="space-y-2 bg-slate-900/70 p-3.5 rounded-xl border border-slate-700/70">
            <div class="flex items-center justify-between">
              <span class="font-bold text-slate-200">2) 2027-1학기 (18학점) 목표 평점</span>
              <span class="font-mono font-black text-amber-300">${acState.simNextSemGpa.toFixed(2)} / 4.5</span>
            </div>
            <input id="simNextGpaSlider" type="range" min="2.5" max="4.5" step="0.05" value="${acState.simNextSemGpa}" class="w-full accent-amber-400 cursor-pointer">
            <div class="text-[11px] text-slate-400">2026-2(19학점) + 2027-1(18학점) = 37학점 누적 기준</div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.btn-grade-sem').forEach(btn => {
      btn.onclick = () => {
        acState.gradeSemesterFilter = btn.dataset.sem;
        renderGradebook();
      };
    });

    const btnToggle = document.getElementById('btnToggleRemoteCredit');
    if (btnToggle) {
      btnToggle.onclick = () => {
        acState.includeRemote1Credit = !acState.includeRemote1Credit;
        renderGradebook();
      };
    }

    container.querySelectorAll('.btn-sim-chem').forEach(btn => {
      btn.onclick = () => {
        acState.simChemRetakeGp = parseFloat(btn.dataset.gp);
        renderGradebook();
      };
    });

    const slider = document.getElementById('simNextGpaSlider');
    if (slider) {
      slider.oninput = (e) => {
        acState.simNextSemGpa = parseFloat(e.target.value);
        renderGradebook();
      };
    }
  }

  function switchAcademicSubTab(tab) {
    acState.subTab = tab;
    const panels = {
      plan: document.getElementById('acPanelPlan'),
      grades: document.getElementById('acPanelGrades'),
      stats: document.getElementById('acPanelStats')
    };
    const btns = {
      plan: document.getElementById('btnAcTabPlan'),
      grades: document.getElementById('btnAcTabGrades'),
      stats: document.getElementById('btnAcTabStats')
    };

    Object.keys(panels).forEach(k => {
      if (panels[k]) panels[k].classList.toggle('hidden', k !== tab);
      if (btns[k]) {
        btns[k].className = k === tab
          ? 'flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-1.5 transition'
          : 'flex-1 py-2.5 px-3 rounded-xl text-slate-300 hover:text-white hover:bg-slate-700/60 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition';
      }
    });

    if (tab === 'plan') {
      renderGraduationTracker();
      renderCoursePlanner();
    } else if (tab === 'grades') {
      renderGradebook();
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function initAcademicHub() {
    if (!window.KNOU_ACADEMIC) return;

    const bPlan = document.getElementById('btnAcTabPlan');
    const bGrades = document.getElementById('btnAcTabGrades');
    const bStats = document.getElementById('btnAcTabStats');
    const bResetPlan = document.getElementById('btnResetCoursePlan');
    const semSelect = document.getElementById('semesterSelect');

    if (bPlan) bPlan.onclick = () => switchAcademicSubTab('plan');
    if (bGrades) bGrades.onclick = () => switchAcademicSubTab('grades');
    if (bStats) bStats.onclick = () => switchAcademicSubTab('stats');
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
    switchAcademicSubTab('plan');

    // Default landing view: open '학사·성적 (수강 계획)' tab first!
    setTimeout(() => {
      const statsTab = document.getElementById('deskTabStats') || document.getElementById('navTabStats');
      if (statsTab) statsTab.click();
      switchAcademicSubTab('plan');
    }, 30);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAcademicHub);
  } else {
    initAcademicHub();
  }
})();
