/**
 * KNOU StudyLab v2 - Certifications Hub Controller
 * 자격증 카탈로그 · 1~2월 방학 8주 플랜 · 통합 기출 문제은행 (확장형)
 */
(function () {
  'use strict';

  const STORAGE_STATUS_KEY = 'knou_cert_status_v1';
  const STORAGE_PLAN_KEY = 'knou_cert_winter_done_v1';
  const STORAGE_QUIZ_KEY = 'knou_cert_quiz_answers_v1';

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return fallback;
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  const certState = {
    subTab: 'catalog', // 'catalog' | 'plan' | 'bank'
    trackFilter: 'all',
    bankCertFilter: 'all', // 'all' | certId
    timelineExpanded: true,
    timelineScope: 'studying', // 'studying' | 'all'
    timelineRoundFilter: 'all', // 'all' | 'r1' | 'r2' | 'r3'
    selectedRoundId: 'r1',
    statuses: loadJson(STORAGE_STATUS_KEY, {}),
    doneWeeks: loadJson(STORAGE_PLAN_KEY, {}),
    quizAnswers: loadJson(STORAGE_QUIZ_KEY, {}) // { qId: choiceIdx(1-based) }
  };

  const STATUS_META = {
    watch: { label: '👀 관심', cls: 'bg-slate-800 text-slate-300 border-slate-700' },
    studying: { label: '🔥 준비중', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
    written_pass: { label: '📝 필기합격', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
    acquired: { label: '🏆 취득완료', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' }
  };

  function getStatus(cert) {
    return certState.statuses[cert.id] || cert.defaultStatus || 'watch';
  }

  function getQuestionsForCert(certId) {
    const all = (window.KNOU_CERTS && window.KNOU_CERTS.sampleQuestions) || [];
    if (certId === 'all') return all;
    return all.filter(q => q.certId === certId);
  }

  function renderAnnualTimeline() {
    const container = document.getElementById('certTimelineContainer');
    if (!container || !window.KNOU_CERTS || !window.KNOU_CERTS.timeline2027) return;

    const tl = window.KNOU_CERTS.timeline2027;
    const allCerts = window.KNOU_CERTS.certifications || [];
    const months = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

    const roundMap = {};
    tl.rounds.forEach(r => { roundMap[r.id] = r; });

    const studyingCerts = allCerts.filter(c => getStatus(c) === 'studying');
    const visibleCerts = (certState.timelineScope === 'studying' && studyingCerts.length > 0)
      ? studyingCerts
      : allCerts;

    const barColor = (type) => {
      if (type === 'apply') return 'bg-sky-500/85 text-slate-950 border-sky-300/60';
      if (type === 'written') return 'bg-emerald-500/90 text-slate-950 border-emerald-300/60';
      if (type === 'practical') return 'bg-amber-500/90 text-slate-950 border-amber-300/60';
      if (type === 'final') return 'bg-purple-500/90 text-white border-purple-300/60';
      return 'bg-slate-600 text-white';
    };

    const gridColsHtml = months.map((m, idx) => `
      <div class="text-center text-[10px] font-bold text-slate-400 py-1 ${idx > 0 ? 'border-l border-slate-800/90' : ''}">
        ${m}
      </div>
    `).join('');

    const verticalLines = months.map((_, idx) => idx === 0 ? '' : `
      <div class="absolute top-0 bottom-0 border-l border-slate-800/70 pointer-events-none" style="left:${(idx / 12) * 100}%"></div>
    `).join('');

    const renderCertRow = (c) => {
      const rounds = c.rounds2027 || [];
      const st = getStatus(c);
      const isStudying = st === 'studying';
      const statusDot = isStudying ? '🔥' : (st === 'acquired' ? '🏆' : (st === 'written_pass' ? '📝' : '👀'));

      // Special non-regular certs
      if (rounds.includes('always')) {
        return `
          <div class="grid grid-cols-[148px_1fr] items-center rounded-xl hover:bg-slate-800/40 transition">
            <div class="px-2.5 py-2 pr-2 min-w-0">
              <div class="text-xs font-extrabold text-slate-100 whitespace-nowrap">${statusDot} ${c.shortName || c.name}</div>
              <div class="text-[10px] text-slate-400 whitespace-nowrap">상시 80h 수료</div>
            </div>
            <div class="relative h-10 border-l border-slate-800/90">
              ${verticalLines}
              <div class="absolute top-2 bottom-2 rounded-md border bg-teal-500/20 border-teal-400/50 text-teal-200 text-[10px] font-bold flex items-center justify-center whitespace-nowrap px-2"
                   style="left:1%; width:98%;" title="${c.name} · 지정 양성기관 80시간 교육 수료 (연중 상시)">
                연중 상시 · 지정 양성기관 80h 교육 수료 (유기농업기사 등 보유 시)
              </div>
            </div>
          </div>
        `;
      }

      if (rounds.includes('nov')) {
        return `
          <div class="grid grid-cols-[148px_1fr] items-center rounded-xl hover:bg-slate-800/40 transition">
            <div class="px-2.5 py-2 pr-2 min-w-0">
              <div class="text-xs font-extrabold text-slate-100 whitespace-nowrap">${statusDot} ${c.shortName || c.name}</div>
              <div class="text-[10px] text-slate-400 whitespace-nowrap">연 1회 (11월)</div>
            </div>
            <div class="relative h-10 border-l border-slate-800/90">
              ${verticalLines}
              <div class="absolute top-2 bottom-2 rounded-md border text-[10px] font-black flex items-center justify-center whitespace-nowrap px-1 ${barColor('apply')}" style="left:67%; width:4.5%;" title="위생사 원서접수 (9월 초)">접수</div>
              <div class="absolute top-2 bottom-2 rounded-md border text-[10px] font-black flex items-center justify-center whitespace-nowrap px-1 ${barColor('written')}" style="left:85%; width:5.5%;" title="위생사 필기·실기 동시시험 (11월 중순)">시험</div>
              <div class="absolute top-2 bottom-2 rounded-md border text-[10px] font-black flex items-center justify-center whitespace-nowrap px-1 ${barColor('final')}" style="left:94%; width:4.8%;" title="위생사 합격발표 (12월 중순)">발표</div>
            </div>
          </div>
        `;
      }

      // Regular Q-Net 기사 certs
      const activeRounds = certState.timelineRoundFilter === 'all'
        ? rounds.filter(rid => roundMap[rid])
        : rounds.filter(rid => rid === certState.timelineRoundFilter && roundMap[rid]);

      const roundLabelText = rounds.map(r => r.replace('r', '')).join('·') + '회 시행';

      // If single round selected -> single crisp 1-lane row with full labels
      if (certState.timelineRoundFilter !== 'all') {
        const barsHtml = activeRounds.length > 0
          ? roundMap[activeRounds[0]].bars.map(b => `
              <div class="absolute top-1.5 bottom-1.5 rounded-md border text-[10px] font-black flex items-center justify-center whitespace-nowrap px-1 shadow-sm ${barColor(b.type)}"
                   style="left:${b.left}%; width:${Math.max(b.width, 3.6)}%;"
                   title="${c.name} (${roundMap[activeRounds[0]].name}) · ${b.tip}">
                ${b.label}
              </div>
            `).join('')
          : `<div class="absolute inset-0 flex items-center justify-center text-[10px] text-slate-500">해당 회차 미시행 (공고 확인)</div>`;

        return `
          <div class="grid grid-cols-[148px_1fr] items-center rounded-xl ${isStudying ? 'bg-slate-800/55' : 'hover:bg-slate-800/35'} transition">
            <div class="px-2.5 py-2 pr-2 min-w-0">
              <div class="text-xs font-extrabold text-slate-100 whitespace-nowrap">${statusDot} ${c.shortName || c.name}</div>
              <div class="text-[10px] text-slate-400 whitespace-nowrap">${roundLabelText}</div>
            </div>
            <div class="relative h-10 border-l border-slate-800/90">
              ${verticalLines}
              ${barsHtml}
            </div>
          </div>
        `;
      }

      // 'all' rounds view -> 2 stacked sub-lanes (Top: 필기 1·2·3회, Bottom: 실기·발표 1·2·3회) so ZERO overlap!
      const topBars = [];
      const botBars = [];
      activeRounds.forEach(rid => {
        const r = roundMap[rid];
        const rNum = rid.replace('r', '');
        r.bars.forEach(b => {
          if (b.type === 'apply' && b.label === '접수') {
            topBars.push(`
              <div class="btn-tl-pick-round absolute top-1 bottom-0.5 rounded border text-[9px] font-black flex items-center justify-center whitespace-nowrap cursor-pointer ${barColor('apply')}"
                   data-round-id="${rid}" style="left:${b.left}%; width:${Math.max(b.width, 3.2)}%;" title="${c.name} ${rNum}회 · ${b.tip}">
                ${rNum}접
              </div>
            `);
          } else if (b.type === 'written') {
            topBars.push(`
              <div class="btn-tl-pick-round absolute top-1 bottom-0.5 rounded border text-[9px] font-black flex items-center justify-center whitespace-nowrap cursor-pointer ${barColor('written')}"
                   data-round-id="${rid}" style="left:${b.left}%; width:${Math.max(b.width, 4.5)}%;" title="${c.name} ${rNum}회 · ${b.tip}">
                ${rNum}회 필기
              </div>
            `);
          } else if (b.type === 'practical') {
            botBars.push(`
              <div class="btn-tl-pick-round absolute top-0.5 bottom-1 rounded border text-[9px] font-black flex items-center justify-center whitespace-nowrap cursor-pointer ${barColor('practical')}"
                   data-round-id="${rid}" style="left:${b.left}%; width:${Math.max(b.width, 4.5)}%;" title="${c.name} ${rNum}회 · ${b.tip}">
                ${rNum}회 실기
              </div>
            `);
          } else if (b.type === 'final') {
            botBars.push(`
              <div class="btn-tl-pick-round absolute top-0.5 bottom-1 rounded border text-[9px] font-black flex items-center justify-center whitespace-nowrap cursor-pointer ${barColor('final')}"
                   data-round-id="${rid}" style="left:${b.left}%; width:${Math.max(b.width, 3.4)}%;" title="${c.name} ${rNum}회 · ${b.tip}">
                ${rNum}발
              </div>
            `);
          }
        });
      });

      return `
        <div class="grid grid-cols-[148px_1fr] items-center rounded-xl ${isStudying ? 'bg-slate-800/55 border border-amber-500/20' : 'hover:bg-slate-800/35'} transition">
          <div class="px-2.5 py-2 pr-2 min-w-0">
            <div class="text-xs font-extrabold text-slate-100 whitespace-nowrap">${statusDot} ${c.shortName || c.name}</div>
            <div class="text-[10px] text-slate-400 whitespace-nowrap">${roundLabelText}</div>
          </div>
          <div class="relative border-l border-slate-800/90">
            ${verticalLines}
            <div class="relative h-6">${topBars.join('')}</div>
            <div class="relative h-6 border-t border-slate-800/50">${botBars.join('')}</div>
          </div>
        </div>
      `;
    };

    const certRowsHtml = visibleCerts.map(renderCertRow).join('');

    const academicBars = tl.academicLane.map(a => `
      <div class="absolute top-1.5 bottom-1.5 rounded-md border text-[9px] font-bold flex items-center justify-center overflow-hidden whitespace-nowrap px-1 ${a.cls}"
           style="left:${a.left}%; width:${a.width}%;"
           title="${a.tip}">
        ${a.label}
      </div>
    `).join('');

    const selectedRound = tl.rounds.find(r => r.id === certState.selectedRoundId) || tl.rounds[0];

    const roundPills = [
      { id: 'all', label: '연간 전체' },
      { id: 'r1', label: '1회차' },
      { id: 'r2', label: '2회차' },
      { id: 'r3', label: '3회차 ★' }
    ].map(p => {
      const active = certState.timelineRoundFilter === p.id;
      return `
        <button type="button" class="btn-tl-round-filter px-2.5 py-1 rounded-lg text-[10px] font-bold transition whitespace-nowrap border ${
          active
            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
        }" data-round="${p.id}">${p.label}</button>
      `;
    }).join('');

    const detailHtml = `
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-800/90 text-[11px]">
        <div class="p-2 rounded-xl bg-slate-900/90 border border-sky-500/25">
          <div class="text-[10px] text-sky-300 font-bold">1. 필기 원서접수</div>
          <div class="font-extrabold text-slate-100 mt-0.5">${selectedRound.applyWritten}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-emerald-500/25">
          <div class="text-[10px] text-emerald-300 font-bold">2. 필기시험 (CBT)</div>
          <div class="font-extrabold text-slate-100 mt-0.5">${selectedRound.examWritten}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-slate-700/70">
          <div class="text-[10px] text-slate-400 font-bold">3. 필기 발표</div>
          <div class="font-extrabold text-slate-100 mt-0.5">${selectedRound.passWritten}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-sky-500/25">
          <div class="text-[10px] text-sky-300 font-bold">4. 실기 원서접수</div>
          <div class="font-extrabold text-slate-100 mt-0.5">${selectedRound.applyPractical}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-amber-500/25">
          <div class="text-[10px] text-amber-300 font-bold">5. 실기시험</div>
          <div class="font-extrabold text-slate-100 mt-0.5">${selectedRound.examPractical}</div>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-purple-500/30">
          <div class="text-[10px] text-purple-300 font-bold">6. 최종 합격발표</div>
          <div class="font-extrabold text-slate-100 mt-0.5">${selectedRound.passFinal}</div>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-4 space-y-3 shadow-md">
        <!-- Header & Controls -->
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 class="text-sm font-black text-slate-100 flex items-center gap-1.5">
              <span>📅</span>
              <span>2027년 자격증별 연간 타임라인</span>
            </h3>
            <div class="flex items-center gap-1 bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
              <button type="button" class="btn-tl-scope px-2 py-0.5 rounded-md text-[10px] font-bold transition ${
                certState.timelineScope === 'studying' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }" data-scope="studying">🔥 준비중만 (${studyingCerts.length})</button>
              <button type="button" class="btn-tl-scope px-2 py-0.5 rounded-md text-[10px] font-bold transition ${
                certState.timelineScope === 'all' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }" data-scope="all">전체 (${allCerts.length})</button>
            </div>
          </div>

          <div class="flex items-center gap-2 flex-wrap text-[10px] font-bold">
            <div class="flex items-center gap-1">${roundPills}</div>
            <button type="button" id="btnToggleTimeline" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition">
              ${certState.timelineExpanded ? '접기 ▲' : '펼치기 ▼'}
            </button>
          </div>
        </div>

        ${certState.timelineExpanded ? `
          <!-- Legend -->
          <div class="flex items-center gap-3 flex-wrap text-[10px] font-bold text-slate-300">
            <span class="flex items-center gap-1 text-sky-300"><span class="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block"></span>원서접수</span>
            <span class="flex items-center gap-1 text-emerald-300"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span>필기시험 (상단)</span>
            <span class="flex items-center gap-1 text-amber-300"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block"></span>실기시험 (하단)</span>
            <span class="flex items-center gap-1 text-purple-300"><span class="w-2.5 h-2.5 rounded-sm bg-purple-500 inline-block"></span>최종발표</span>
          </div>

          <!-- Scrollable 12-Month Gantt Track -->
          <div class="overflow-x-auto pb-1">
            <div class="min-w-[840px] space-y-1.5">
              <!-- Month Header -->
              <div class="grid grid-cols-[148px_1fr] items-center border-b border-slate-800 pb-1">
                <div class="px-2.5 text-[10px] font-bold text-slate-500 whitespace-nowrap">자격증</div>
                <div class="grid grid-cols-12 border-l border-slate-800/90">
                  ${gridColsHtml}
                </div>
              </div>

              <!-- Per-Certification Rows -->
              ${certRowsHtml}

              <!-- Academic Alignment Lane -->
              <div class="grid grid-cols-[148px_1fr] items-center pt-1 border-t border-slate-800/80">
                <div class="px-2.5 py-2 pr-2 min-w-0">
                  <div class="text-xs font-extrabold text-teal-300 whitespace-nowrap">🎓 방통대 학사</div>
                  <div class="text-[10px] text-slate-400 whitespace-nowrap">4학년(96학점)</div>
                </div>
                <div class="relative h-10 border-l border-slate-800/90">
                  ${verticalLines}
                  ${academicBars}
                </div>
              </div>
            </div>
          </div>

          <!-- Selected Round Detail Strip -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-xs font-extrabold text-emerald-300">🎯 세부 일정: ${selectedRound.fullName || selectedRound.name} <span class="text-slate-400 font-normal">(${selectedRound.tag})</span></span>
              <div class="flex items-center gap-1">
                ${tl.rounds.map(r => `
                  <button type="button" class="btn-tl-pick-round px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                    certState.selectedRoundId === r.id
                      ? 'bg-emerald-500/25 text-emerald-300 border-emerald-500/50'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-700'
                  }" data-round-id="${r.id}">${r.name}</button>
                `).join('')}
              </div>
            </div>
            ${detailHtml}
          </div>

          <p class="text-[10px] text-slate-400 leading-relaxed">${tl.notice}</p>
        ` : ''}
      </div>
    `;

    const toggleBtn = document.getElementById('btnToggleTimeline');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        certState.timelineExpanded = !certState.timelineExpanded;
        renderAnnualTimeline();
      };
    }

    container.querySelectorAll('.btn-tl-scope').forEach(btn => {
      btn.onclick = () => {
        certState.timelineScope = btn.dataset.scope;
        renderAnnualTimeline();
      };
    });

    container.querySelectorAll('.btn-tl-round-filter').forEach(btn => {
      btn.onclick = () => {
        const val = btn.dataset.round;
        certState.timelineRoundFilter = val;
        if (val !== 'all') certState.selectedRoundId = val;
        renderAnnualTimeline();
      };
    });

    container.querySelectorAll('.btn-tl-pick-round').forEach(el => {
      el.onclick = () => {
        certState.selectedRoundId = el.dataset.roundId;
        renderAnnualTimeline();
      };
    });
  }

  function switchCertSubTab(tab) {
    certState.subTab = tab;
    const panels = {
      catalog: document.getElementById('certPanelCatalog'),
      plan: document.getElementById('certPanelPlan'),
      bank: document.getElementById('certPanelBank')
    };
    const btns = {
      catalog: document.getElementById('btnCertTabCatalog'),
      plan: document.getElementById('btnCertTabPlan'),
      bank: document.getElementById('btnCertTabBank')
    };

    Object.keys(panels).forEach(k => {
      if (panels[k]) panels[k].classList.toggle('hidden', k !== tab);
      if (btns[k]) {
        btns[k].className = k === tab
          ? 'flex-1 sm:flex-initial py-2 px-3.5 rounded-lg bg-emerald-600 text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-1.5 transition whitespace-nowrap'
          : 'flex-1 sm:flex-initial py-2 px-3.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/60 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition whitespace-nowrap';
      }
    });

    if (tab === 'catalog') renderCatalog();
    else if (tab === 'plan') renderWinterPlan();
    else if (tab === 'bank') renderQuestionBank();

    if (window.lucide) window.lucide.createIcons();
  }

  function renderCatalog() {
    const container = document.getElementById('certCatalogContainer');
    if (!container || !window.KNOU_CERTS) return;

    const data = window.KNOU_CERTS;
    const certs = data.certifications;

    const studyingCount = certs.filter(c => getStatus(c) === 'studying').length;
    const passCount = certs.filter(c => getStatus(c) === 'written_pass').length;
    const acquiredCount = certs.filter(c => getStatus(c) === 'acquired').length;
    const watchCount = certs.filter(c => getStatus(c) === 'watch').length;

    const filtered = certState.trackFilter === 'all'
      ? certs
      : certs.filter(c => c.track === certState.trackFilter);

    const trackPills = data.tracks.map(t => {
      const active = certState.trackFilter === t.id;
      return `
        <button type="button" class="btn-cert-track px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
          active
            ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
            : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 border-slate-700/80'
        }" data-track="${t.id}">
          ${t.label}
        </button>
      `;
    }).join('');

    const cardsHtml = filtered.map(c => {
      const statusKey = getStatus(c);
      const qCount = getQuestionsForCert(c.id).length;
      const borderClass = statusKey === 'studying'
        ? 'border-amber-500/45 bg-slate-800/95'
        : (statusKey === 'acquired'
          ? 'border-emerald-500/50 bg-emerald-950/20'
          : 'border-slate-700/80 bg-slate-800/85');

      const subjectTags = c.writtenSubjects.map(s =>
        `<span class="px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-700/70 text-[11px] text-slate-200">${s}</span>`
      ).join('');

      const ARCHIVE_SUBJECTS = ['환경화학', '환경미생물학', '환경친화형농업', '식물분류학', '생물통계학', '생물과학'];
      const courseTags = c.linkedCourses.map(s => {
        const matched = ARCHIVE_SUBJECTS.find(sub => s.startsWith(sub));
        if (matched) {
          return `<button type="button" class="btn-cert-jump-subj px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-500/35 text-[10px] text-emerald-300 font-bold transition cursor-pointer" data-subj="${matched}" title="${matched} 문제 풀기로 바로 이동">${s} ↗</button>`;
        }
        return `<span class="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10px] text-emerald-300/80 font-medium">${s}</span>`;
      }).join('');

      const interestTags = (c.linkedInterests || []).map(tag =>
        `<span class="px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-[10px] text-purple-200 font-semibold">${tag}</span>`
      ).join('');

      const statusOptions = Object.keys(STATUS_META).map(k =>
        `<option value="${k}" ${k === statusKey ? 'selected' : ''}>${STATUS_META[k].label}</option>`
      ).join('');

      return `
        <div class="rounded-2xl p-4 sm:p-5 border ${borderClass} space-y-3 shadow-sm flex flex-col justify-between">
          <div class="space-y-3">
            <!-- Header -->
            <div class="flex items-start justify-between gap-2">
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="text-base font-black text-slate-100">${c.name}</h4>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-slate-300 border border-slate-700">${c.trackLabel}</span>
                </div>
                <div class="text-[11px] font-bold text-amber-300">${c.badge}</div>
              </div>
              <select class="sel-cert-status shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-900 text-slate-100 border border-slate-700 text-[11px] font-bold focus:outline-none focus:border-emerald-400 cursor-pointer" data-cert-id="${c.id}">
                ${statusOptions}
              </select>
            </div>

            <!-- Pass Rate & Difficulty Grid -->
            <div class="grid grid-cols-3 gap-2 text-[11px]">
              <div class="p-2 rounded-xl bg-slate-900/85 border border-slate-700/60">
                <div class="text-[10px] text-slate-400">필기 합격률</div>
                <div class="font-bold text-emerald-300 mt-0.5">${c.passRateWritten}</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-900/85 border border-slate-700/60">
                <div class="text-[10px] text-slate-400">실기 합격률</div>
                <div class="font-bold text-sky-300 mt-0.5">${c.passRatePractical}</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-900/85 border border-slate-700/60">
                <div class="text-[10px] text-slate-400">체감 난이도</div>
                <div class="font-bold text-amber-300 mt-0.5">${c.difficulty}</div>
              </div>
            </div>

            <!-- Practical Format & 2027 Schedule -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-300">
              <div><span class="text-slate-400 font-semibold">실기 방식:</span> <span class="font-semibold text-slate-200">${c.practicalType}</span></div>
              <div><span class="text-slate-400 font-semibold">2027 일정:</span> <span class="font-semibold text-sky-300">${c.schedule2027 || '큐넷 공고 확인'}</span></div>
            </div>

            <!-- Subjects -->
            <div class="space-y-1">
              <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">필기 과목</div>
              <div class="flex flex-wrap gap-1.5">${subjectTags}</div>
            </div>

            <!-- Linked KNOU Courses -->
            <div class="space-y-1">
              <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">연계 방통대 과목 <span class="text-emerald-400/80 font-normal">(26-2 과목 클릭 시 복습 이동)</span></div>
              <div class="flex flex-wrap gap-1.5">${courseTags}</div>
            </div>

            <!-- Linked Interests -->
            ${interestTags ? `
            <div class="space-y-1">
              <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">연계 관심 지형</div>
              <div class="flex flex-wrap gap-1.5">${interestTags}</div>
            </div>` : ''}

            <!-- Tip -->
            <p class="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/50">
              💡 ${c.tip}
            </p>
          </div>

          <!-- Footer Action -->
          <div class="pt-2 border-t border-slate-700/60 flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <span class="text-[11px] text-slate-400">
                탑재 기출: <b class="${qCount > 0 ? 'text-emerald-300' : 'text-slate-500'}">${qCount}문항</b>
              </span>
              ${c.qnetUrl ? `
              <a href="${c.qnetUrl}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 border border-sky-500/35 text-[11px] font-bold text-sky-300 transition">
                ${c.qnetLabel || 'Q-Net 상세'} ↗
              </a>` : ''}
            </div>
            <button type="button" class="btn-cert-open-bank px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              qCount > 0
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-slate-900 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }" data-cert-id="${c.id}">
              <span>${qCount > 0 ? '기출 맛보기 풀기 →' : '기출은행 보기'}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <!-- Summary KPI Strip -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div class="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/35">
          <div class="text-[10px] font-bold text-amber-300">🔥 현재 준비중</div>
          <div class="text-xl font-black text-slate-100 mt-0.5">${studyingCount}<span class="text-xs font-normal text-slate-400 ml-1">개</span></div>
        </div>
        <div class="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/70">
          <div class="text-[10px] font-bold text-slate-400">👀 관심 트랙</div>
          <div class="text-xl font-black text-slate-100 mt-0.5">${watchCount}<span class="text-xs font-normal text-slate-400 ml-1">개</span></div>
        </div>
        <div class="p-3 rounded-2xl bg-sky-950/30 border border-sky-500/35">
          <div class="text-[10px] font-bold text-sky-300">📝 필기 합격</div>
          <div class="text-xl font-black text-slate-100 mt-0.5">${passCount}<span class="text-xs font-normal text-slate-400 ml-1">개</span></div>
        </div>
        <div class="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/35">
          <div class="text-[10px] font-bold text-emerald-300">🏆 최종 취득</div>
          <div class="text-xl font-black text-slate-100 mt-0.5">${acquiredCount}<span class="text-xs font-normal text-slate-400 ml-1">개</span></div>
        </div>
      </div>

      <!-- Track Filter Pills -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        ${trackPills}
      </div>

      <!-- Certification Cards Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${cardsHtml}
      </div>
    `;

    container.querySelectorAll('.btn-cert-track').forEach(btn => {
      btn.onclick = () => {
        certState.trackFilter = btn.dataset.track;
        renderCatalog();
      };
    });

    container.querySelectorAll('.sel-cert-status').forEach(sel => {
      sel.onchange = () => {
        certState.statuses[sel.dataset.certId] = sel.value;
        saveJson(STORAGE_STATUS_KEY, certState.statuses);
        renderAnnualTimeline();
        renderCatalog();
      };
    });

    container.querySelectorAll('.btn-cert-open-bank').forEach(btn => {
      btn.onclick = () => {
        certState.bankCertFilter = btn.dataset.certId;
        switchCertSubTab('bank');
      };
    });

    container.querySelectorAll('.btn-cert-jump-subj').forEach(btn => {
      btn.onclick = () => {
        const subj = btn.dataset.subj;
        const jumpBtn = document.querySelector(`.btn-profile-jump[data-subj="${subj}"]`);
        if (jumpBtn) jumpBtn.click();
      };
    });
  }

  function renderWinterPlan() {
    const container = document.getElementById('certPlanContainer');
    if (!container || !window.KNOU_CERTS) return;

    const { eligibility, winterPlan } = window.KNOU_CERTS;
    const totalWeeks = winterPlan.length;
    const doneCount = winterPlan.filter(w => certState.doneWeeks[w.id]).length;
    const pct = Math.round((doneCount / Math.max(1, totalWeeks)) * 100);
    const credPct = Math.min(100, Math.round((eligibility.currentCredits / eligibility.grade4Threshold) * 100));

    const weekCards = winterPlan.map(w => {
      const checked = !!certState.doneWeeks[w.id];
      const isPhase1 = w.linkedCert === 'organic_agri';
      const badgeCls = isPhase1
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35';

      return `
        <label class="flex items-start gap-3 p-4 rounded-2xl border transition cursor-pointer ${
          checked
            ? 'bg-emerald-950/25 border-emerald-500/45 opacity-85'
            : 'bg-slate-800/90 border-slate-700/80 hover:border-slate-600'
        }">
          <input type="checkbox" class="chk-winter-week mt-1 w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0" data-week-id="${w.id}" ${checked ? 'checked' : ''}>
          <div class="space-y-1 flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-xs font-extrabold text-slate-100 ${checked ? 'line-through text-slate-400' : ''}">${w.week} · ${w.title}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}">${w.phase}</span>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed">${w.detail}</p>
          </div>
        </label>
      `;
    }).join('');

    container.innerHTML = `
      <!-- Eligibility & Credit Tracker Card -->
      <div class="p-4 sm:p-5 rounded-2xl bg-slate-800/90 border border-sky-500/35 space-y-3">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-sm font-extrabold text-sky-300 flex items-center gap-2">
            <span>🎓 기사 응시자격 체크 (방통대 4학년 진급 기준 96학점)</span>
          </div>
          <a href="${eligibility.qnetUrl}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition">
            큐넷 자가진단 열기 ↗
          </a>
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs text-slate-300">
            <span>현재 누적 학점 <b class="text-slate-100">${eligibility.currentCredits}학점</b> / 96학점</span>
            <span class="text-emerald-300 font-bold">2027-1 이수 후 ${eligibility.expectedAfter271}학점 (4학년 충족!)</span>
          </div>
          <div class="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-sky-500 to-emerald-400" style="width:${credPct}%"></div>
          </div>
        </div>

        <ul class="space-y-1 text-xs text-slate-300 list-disc pl-4">
          ${eligibility.notes.map(n => `<li>${n}</li>`).join('')}
        </ul>
      </div>

      <!-- 8-Week Progress Header -->
      <div class="p-4 rounded-2xl bg-gradient-to-r from-amber-950/35 via-slate-800/90 to-emerald-950/35 border border-slate-700/80 space-y-2.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 class="text-sm sm:text-base font-black text-slate-100">🗓️ 2027년 1~2월 방학 8주 실행 플랜</h3>
            <p class="text-xs text-slate-400">1월 유기농업기사(토양학 예습) → 2월 자연생태복원기사 필기 1회독 + 개강 브릿지</p>
          </div>
          <span class="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 text-xs font-black">
            진행률 ${doneCount}/${totalWeeks}주 (${pct}%)
          </span>
        </div>
        <div class="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
          <div class="h-full bg-emerald-500 transition-all duration-300" style="width:${pct}%"></div>
        </div>
      </div>

      <!-- Weekly Checklist -->
      <div class="space-y-2.5">
        ${weekCards}
      </div>
    `;

    container.querySelectorAll('.chk-winter-week').forEach(chk => {
      chk.onchange = () => {
        certState.doneWeeks[chk.dataset.weekId] = chk.checked;
        saveJson(STORAGE_PLAN_KEY, certState.doneWeeks);
        renderWinterPlan();
      };
    });
  }

  function renderQuestionBank() {
    const container = document.getElementById('certBankContainer');
    if (!container || !window.KNOU_CERTS) return;

    const certs = window.KNOU_CERTS.certifications;
    const allQs = window.KNOU_CERTS.sampleQuestions || [];
    const activeQs = getQuestionsForCert(certState.bankCertFilter);

    const filterBtns = [
      `<button type="button" class="btn-bank-filter px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
        certState.bankCertFilter === 'all'
          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
          : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
      }" data-cert-id="all">전체 (${allQs.length}문항)</button>`
    ].concat(certs.map(c => {
      const cnt = getQuestionsForCert(c.id).length;
      const active = certState.bankCertFilter === c.id;
      return `
        <button type="button" class="btn-bank-filter px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
          active
            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
        }" data-cert-id="${c.id}">
          ${c.name} (${cnt})
        </button>
      `;
    })).join('');

    const solvedCount = activeQs.filter(q => certState.quizAnswers[q.id]).length;
    const correctCount = activeQs.filter(q => certState.quizAnswers[q.id] === q.answer).length;

    let bodyHtml = '';
    if (activeQs.length === 0) {
      const targetCert = certs.find(c => c.id === certState.bankCertFilter);
      bodyHtml = `
        <div class="p-8 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-center space-y-2.5">
          <div class="text-3xl">📦</div>
          <h4 class="text-sm sm:text-base font-black text-slate-100">${targetCert ? targetCert.name : '해당 자격증'} 기출문제 준비 중</h4>
          <p class="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            추후 Q-Net 기출 PDF/CSV를 <code class="px-1.5 py-0.5 rounded bg-slate-900 text-emerald-300">data/certs.js</code>에 추가하면
            방통대 과목과 동일한 방식으로 즉시 풀이·오답 관리가 연동됩니다.
          </p>
        </div>
      `;
    } else {
      bodyHtml = activeQs.map((q, idx) => {
        const picked = certState.quizAnswers[q.id] || 0;
        const isCorrect = picked === q.answer;
        const choicesHtml = q.choices.map((ch, cIdx) => {
          const num = cIdx + 1;
          let cls = 'bg-slate-900/85 border-slate-700/80 text-slate-200 hover:border-emerald-500/60';
          if (picked) {
            if (num === q.answer) {
              cls = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-bold';
            } else if (num === picked && num !== q.answer) {
              cls = 'bg-rose-950/60 border-rose-500 text-rose-200 font-bold';
            } else {
              cls = 'bg-slate-900/50 border-slate-800 text-slate-400';
            }
          }
          return `
            <button type="button" class="btn-cert-choice w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition flex items-start gap-2.5 ${cls}" data-qid="${q.id}" data-choice="${num}">
              <span class="shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-[11px] font-bold">${num}</span>
              <span class="leading-relaxed">${ch}</span>
            </button>
          `;
        }).join('');

        const expHtml = picked ? `
          <div class="p-3 rounded-xl border text-xs leading-relaxed ${
            isCorrect
              ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/35 border-rose-500/40 text-rose-200'
          }">
            <div class="font-black mb-1">${isCorrect ? '✅ 정답입니다!' : `❌ 오답입니다 (정답: ${q.answer}번)`}</div>
            <div class="text-slate-200">${q.explanation}</div>
          </div>
        ` : '';

        return `
          <div class="p-4 sm:p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80 space-y-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">${q.certName}</span>
                <span class="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-700 text-[10px] font-semibold">${q.subject}</span>
                <span class="text-[10px] text-slate-400">${q.year}</span>
              </div>
              <span class="text-[11px] font-mono text-slate-400">Q${idx + 1}</span>
            </div>
            <p class="text-sm font-bold text-slate-100 leading-relaxed">${q.question}</p>
            <div class="space-y-2">${choicesHtml}</div>
            ${expHtml}
          </div>
        `;
      }).join('');
    }

    container.innerHTML = `
      <!-- Info Banner -->
      <div class="p-4 rounded-2xl bg-slate-800/90 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-xs sm:text-sm font-extrabold text-emerald-300">📝 자격증 통합 기출 문제은행 (Q-Net 연동형)</div>
          <p class="text-xs text-slate-300">유기농업기사·자연생태복원기사 빈출 샘플 8문항이 탑재되어 있습니다. 추후 기출 PDF를 넣으면 그대로 확장됩니다.</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200">
            풀이 ${solvedCount}/${activeQs.length} · 정답 ${correctCount}
          </span>
          <button type="button" id="btnResetCertQuiz" class="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-300 transition">
            ↺ 초기화
          </button>
        </div>
      </div>

      <!-- Cert Filter Pills -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        ${filterBtns}
      </div>

      <!-- Questions List -->
      <div class="space-y-4">
        ${bodyHtml}
      </div>
    `;

    container.querySelectorAll('.btn-bank-filter').forEach(btn => {
      btn.onclick = () => {
        certState.bankCertFilter = btn.dataset.certId;
        renderQuestionBank();
      };
    });

    container.querySelectorAll('.btn-cert-choice').forEach(btn => {
      btn.onclick = () => {
        const qid = btn.dataset.qid;
        const choice = parseInt(btn.dataset.choice, 10);
        certState.quizAnswers[qid] = choice;
        saveJson(STORAGE_QUIZ_KEY, certState.quizAnswers);
        renderQuestionBank();
      };
    });

    const resetBtn = document.getElementById('btnResetCertQuiz');
    if (resetBtn) {
      resetBtn.onclick = () => {
        activeQs.forEach(q => delete certState.quizAnswers[q.id]);
        saveJson(STORAGE_QUIZ_KEY, certState.quizAnswers);
        renderQuestionBank();
      };
    }
  }

  function initCertsHub() {
    if (!window.KNOU_CERTS) return;

    const bCatalog = document.getElementById('btnCertTabCatalog');
    const bPlan = document.getElementById('btnCertTabPlan');
    const bBank = document.getElementById('btnCertTabBank');

    if (bCatalog) bCatalog.onclick = () => switchCertSubTab('catalog');
    if (bPlan) bPlan.onclick = () => switchCertSubTab('plan');
    if (bBank) bBank.onclick = () => switchCertSubTab('bank');

    window.renderCertsHub = () => {
      renderAnnualTimeline();
      switchCertSubTab(certState.subTab);
    };
    renderAnnualTimeline();
    switchCertSubTab('catalog');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCertsHub);
  } else {
    initCertsHub();
  }
})();
