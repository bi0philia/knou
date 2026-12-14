/**
 * KNOU StudyLab v2 - Certifications Hub Data
 * 농학과(주전공) + 보건환경안전학과(복수전공) 연계 자격증 카탈로그,
 * 1~2월 방학 8주 플랜, 그리고 통합 기출문제 은행(확장용) 스키마
 */
window.KNOU_CERTS = {
  eligibility: {
    currentCredits: 82, // 편입 63 + 2026-2 이수 19
    grade4Threshold: 96, // 방통대 4학년 진급 기준 학점
    expectedAfter271: 100, // 2027-1 18학점 이수 후
    qnetUrl: 'https://www.q-net.or.kr/qlf006.do?id=qlf00601&gSite=Q&gId=',
    notes: [
      '방통대 4학년 진급(졸업예정자) 기준은 누적 96학점 이상입니다. (현재 82학점 → 2027-1학기 18학점 이수 시 100학점으로 2027 하반기 기사 응시 확실)',
      '전적대 관련학과 졸업·수료 또는 경력이 있다면 2027년 1회차부터 바로 응시 가능하므로 큐넷 [응시자격 자가진단]을 먼저 확인하세요.',
      '63학점 이상 충족 상태이므로 산업기사(유기농업산업기사 등) 및 무제한 자격(ADsP, 농산물품질관리사 등)은 지금 바로 응시 가능합니다.'
    ]
  },

  tracks: [
    { id: 'all', label: '전체 트랙', badge: 'bg-slate-700 text-slate-200' },
    { id: 'track2', label: 'Track 02 · 농생태/커먼즈 (1순위)', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { id: 'track1', label: 'Track 01 · 토양/생태복원 (핵심)', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { id: 'track3', label: 'Track 03 · 농작업 안전/보건', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30' }
  ],

  // 2027년 정기 기사 1~3회 및 학사 연계 마일스톤 (타임라인 시각화용)
  timeline2027: {
    notice: '※ 2027년 10월 8일~18일은 큐넷 차세대 전산 시스템 전환으로 서비스가 일시 중단됩니다. 정확한 종목별 시행 여부는 각 Q-Net 상세페이지에서 최종 확인하세요.',
    rounds: [
      {
        id: 'r1',
        name: '기사 1회',
        fullName: '2027 정기 기사 1회',
        tag: '겨울방학 직후',
        accent: 'amber',
        applyWritten: '01.18 ~ 01.21',
        examWritten: '02.12 ~ 03.02',
        passWritten: '03.10',
        applyPractical: '03.22 ~ 03.25',
        examPractical: '04.17 ~ 05.04',
        passFinal: '06.04 / 06.11',
        // 12개월 기준 % 위치 (1월1일=0%, 12월31일=100%)
        bars: [
          { type: 'apply', label: '접수', left: 4.7, width: 2.2, tip: '필기접수 1/18~1/21' },
          { type: 'written', label: '필기', left: 11.5, width: 5.2, tip: '필기시험 2/12~3/2 (발표 3/10)' },
          { type: 'apply', label: '실접', left: 22.2, width: 1.8, tip: '실기접수 3/22~3/25' },
          { type: 'practical', label: '실기', left: 29.3, width: 4.9, tip: '실기시험 4/17~5/4' },
          { type: 'final', label: '발표', left: 42.5, width: 2.5, tip: '최종발표 6/4 · 6/11' }
        ]
      },
      {
        id: 'r2',
        name: '기사 2회',
        fullName: '2027 정기 기사 2회',
        tag: '1학기 기말',
        accent: 'sky',
        applyWritten: '04.12 ~ 04.15',
        examWritten: '05.07 ~ 05.26',
        passWritten: '06.02',
        applyPractical: '06.15 ~ 06.18',
        examPractical: '07.10 ~ 07.28',
        passFinal: '09.03 / 09.10',
        bars: [
          { type: 'apply', label: '접수', left: 27.9, width: 2.2, tip: '필기접수 4/12~4/15' },
          { type: 'written', label: '필기', left: 34.8, width: 5.5, tip: '필기시험 5/7~5/26 (발표 6/2)' },
          { type: 'apply', label: '실접', left: 45.5, width: 1.8, tip: '실기접수 6/15~6/18' },
          { type: 'practical', label: '실기', left: 52.3, width: 5.2, tip: '실기시험 7/10~7/28' },
          { type: 'final', label: '발표', left: 67.4, width: 2.5, tip: '최종발표 9/3 · 9/10' }
        ]
      },
      {
        id: 'r3',
        name: '기사 3회 ★',
        fullName: '2027 정기 기사 3회',
        tag: '4학년(100학점) 충족',
        accent: 'emerald',
        applyWritten: '07.20 ~ 07.23',
        examWritten: '08.13 ~ 09.01',
        passWritten: '09.08',
        applyPractical: '09.21 ~ 09.24',
        examPractical: '10.30 ~ 11.19',
        passFinal: '12.24 / 12.31',
        bars: [
          { type: 'apply', label: '접수', left: 55.1, width: 2.2, tip: '필기접수 7/20~7/23' },
          { type: 'written', label: '필기', left: 61.6, width: 5.5, tip: '필기시험 8/13~9/1 (발표 9/8)' },
          { type: 'apply', label: '실접', left: 72.3, width: 1.8, tip: '실기접수 9/21~9/24' },
          { type: 'practical', label: '실기', left: 83.0, width: 5.8, tip: '실기시험 10/30~11/19' },
          { type: 'final', label: '발표', left: 96.8, width: 2.8, tip: '최종발표 12/24 · 12/31' }
        ]
      }
    ],
    academicLane: [
      { label: '1~2월 방학 선행', left: 0.5, width: 15.8, cls: 'bg-amber-500/25 border-amber-400/50 text-amber-200', tip: '유기농업기사 + 자연생태복원기사 필기 선행' },
      { label: '2027-1학기 (3.5+ 돌파)', left: 16.8, width: 32.5, cls: 'bg-teal-500/20 border-teal-400/45 text-teal-200', tip: '18학점 이수 → 누적 100학점(4학년 진급) & 복수전공 신청' },
      { label: '🎓 4학년 달성', left: 50.0, width: 15.5, cls: 'bg-emerald-500/30 border-emerald-400/60 text-emerald-200 font-black', tip: '누적 100학점 돌파 → 기사 응시자격 완전 충족!' },
      { label: '2027-2학기 · 위생사(11월)', left: 66.5, width: 33.0, cls: 'bg-purple-500/20 border-purple-400/45 text-purple-200', tip: '복수전공 본격 이수 + 위생사(연 1회 11월)' }
    ]
  },

  certifications: [
    {
      id: 'organic_agri',
      name: '유기농업기사',
      shortName: '유기농업기사',
      rounds2027: ['r1', 'r2', 'r3'],
      jmCd: '1563',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1563',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 1·2·3회 (연 3회)',
      track: 'track2',
      trackLabel: 'Track 02 · 농생태',
      defaultStatus: 'studying', // 'watch' | 'studying' | 'written_pass' | 'acquired'
      featured: true,
      badge: '🔥 1월 메인 · 2027 4과목 개편!',
      difficulty: '하~중',
      passRateWritten: '57 ~ 62%',
      passRatePractical: '53 ~ 73% (2025: 72.7%)',
      practicalType: '필답형 단독 (2시간 30분)',
      writtenSubjects: ['재배원론 (20)', '토양특성 및 관리 (20)', '유기농업 이해 (20)', '유기가공식품 및 유기농업 규정 (20)'],
      linkedCourses: ['환경친화형농업(26-2 A0)', '토양학(27-1 예정)', '비료학(27-2)', '농업생태학(27-2)', '유기농업론(28-1)'],
      linkedInterests: ['🌱 생태 전환과 다종 공생', '🏛️ 커먼즈 · 농생태학'],
      tip: '2027년부터 5과목(100문항) → 4과목(80문항)으로 축소 개편! 2026-2 환경친화형농업(A0)과 직결되며 2027-1 토양학 예습 효과까지 챙기는 최고의 첫 타자.'
    },
    {
      id: 'eco_restoration',
      name: '자연생태복원기사',
      shortName: '자연생태복원',
      rounds2027: ['r1', 'r2', 'r3'],
      jmCd: '2255',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=2255',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 1·2·3회 (연 3회)',
      track: 'track1',
      trackLabel: 'Track 01 · 생태복원',
      defaultStatus: 'studying',
      featured: true,
      badge: '🌿 2월 병행 · 생태 커리어 핵심',
      difficulty: '필기 무난 / 실기 중상',
      passRateWritten: '58 ~ 63%',
      passRatePractical: '47 ~ 55% (2025: 49.1%)',
      practicalType: '복합형 (필답 45점 + 작업형 도면 55점)',
      writtenSubjects: ['생태환경조사분석', '생태복원계획', '생태복원설계·시공', '생태복원 사후관리'],
      linkedCourses: ['식물분류학(26-2)', '환경미생물학(26-2)', '환경보건학개론(27-1)', '잡초방제학(27-2)', '토양지하수관리(27-2)'],
      linkedInterests: ['🌱 생태 전환과 다종 공생', '🪑 도시 · 공간 설계'],
      tip: '향후 생태 분야 전환 시 가장 핵심 자격. 필기는 4과목 기출 반복형이라 무난하고, 실기 도면 작도(축척·식생배치)는 공간 감각을 살리기 좋음.'
    },
    {
      id: 'soil_env',
      name: '토양환경기사',
      shortName: '토양환경기사',
      rounds2027: ['r1', 'r2', 'r3'],
      jmCd: '1669',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1669',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 1·2·3회 (연 3회)',
      track: 'track1',
      trackLabel: 'Track 01 · 토양/생태',
      defaultStatus: 'watch',
      featured: false,
      badge: '⏳ 2027-2 수강 후 도전',
      difficulty: '상 (실기 까다로움)',
      passRateWritten: '40 ~ 45%',
      passRatePractical: '18 ~ 20%대 (2025: 18.5%)',
      practicalType: '필답형 단독 (3시간)',
      writtenSubjects: ['토양환경학개론', '토양오염 공정시험기준', '토양·지하수 오염정화 및 복구기술', '토양·지하수 환경관계법규'],
      linkedCourses: ['환경화학(26-2)', '토양학(27-1)', '비료학(27-2)', '토양지하수관리(27-2)', '환경생화학(28-1)'],
      linkedInterests: ['🌱 흙의 생태정치', '🌱 생태 전환과 다종 공생'],
      tip: '실기 합격률이 낮고 정화공법 계산·공정시험기준 비중이 큼. 2027-1 토양학 + 2027-2 토양지하수관리 수강 후 도전 추천.'
    },
    {
      id: 'plant_protection',
      name: '식물보호기사',
      shortName: '식물보호기사',
      rounds2027: ['r1', 'r2', 'r3'],
      jmCd: '1562',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1562',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 1·2·3회 (연 3회)',
      track: 'track2',
      trackLabel: 'Track 02 · 농학 실무',
      defaultStatus: 'watch',
      featured: false,
      badge: '🌱 2027-1 식물병리학 연계',
      difficulty: '중',
      passRateWritten: '45 ~ 55%',
      passRatePractical: '50 ~ 65%',
      practicalType: '복합형 (필답형 + 작업형)',
      writtenSubjects: ['식물병리학', '농림해충학', '재배학원론', '농약학', '잡초방제학'],
      linkedCourses: ['식물병리학(27-1)', '잡초방제학(27-2)', '농약학(28-1)', '작물보호학(28-1)'],
      linkedInterests: ['🌱 다종 공생 · 수목/식물 돌봄'],
      tip: '농학 계열 실무 수요 최상위 자격. 추후 나무의사 양성기관 지원 요건이나 수목·방제 분야 확장에도 유용.'
    },
    {
      id: 'bio_taxonomy_plant',
      name: '생물분류기사(식물)',
      shortName: '생물분류(식물)',
      rounds2027: ['r2', 'r3'],
      jmCd: '2332',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=2332',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 (시행 회차 공고 확인)',
      track: 'track1',
      trackLabel: 'Track 01 · 생태복원',
      defaultStatus: 'watch',
      featured: false,
      badge: '🔍 식물분류학 심화',
      difficulty: '중상',
      passRateWritten: '50 ~ 60%',
      passRatePractical: '35 ~ 50%',
      practicalType: '복합형 (필답형 + 식물 동정 작업형)',
      writtenSubjects: ['환경생태학', '식물분류학', '식물형태학', '보전생물학', '자연환경관계법규'],
      linkedCourses: ['식물분류학(26-2)', '생물과학(26-2)', '자원식물학(선택)'],
      linkedInterests: ['🌱 다종 얽힘 · 생태 조사'],
      tip: '자연생태복원기사와 함께 생태조사·환경영향평가 분야로 확장할 때 시너지가 매우 큼.'
    },
    {
      id: 'water_env',
      name: '수질환경기사',
      shortName: '수질환경기사',
      rounds2027: ['r1', 'r2', 'r3'],
      jmCd: '1662',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1662',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 1·2·3회 (연 3회)',
      track: 'track1',
      trackLabel: 'Track 01 · 환경 확장',
      defaultStatus: 'watch',
      featured: false,
      badge: '💧 2027-2 수질관리 이후',
      difficulty: '중상',
      passRateWritten: '35 ~ 45%',
      passRatePractical: '40 ~ 55%',
      practicalType: '복합형 (필답형 + 실험 작업형)',
      writtenSubjects: ['수질오염개론', '상하수도계획', '수질오염방지기술', '수질오염공정시험기준', '수질환경관계법규'],
      linkedCourses: ['환경화학(26-2)', '환경미생물학(26-2)', '수질관리(27-2)', '수질시험법(28-2)', '상하수도관리(28-2)'],
      linkedInterests: ['🌱 기후정의 · 물 순환', '🧭 공공환경 데이터'],
      tip: '보건환경안전학과 복수전공 과목들과 가장 밀접한 환경 기사. 2027-2 수질관리 수강 후 준비하면 계산 부담이 줄어듦.'
    },
    {
      id: 'urban_agri',
      name: '도시농업관리사',
      shortName: '도시농업관리사',
      rounds2027: ['always'],
      jmCd: null,
      qnetUrl: 'https://www.modunong.or.kr/',
      qnetLabel: '모두가도시농부',
      schedule2027: '상시 교육 수료 (지정 양성기관 80h)',
      track: 'track2',
      trackLabel: 'Track 02 · 현장 실천',
      defaultStatus: 'watch',
      featured: false,
      badge: '🏡 유기농업기사 취득 후 자동 연계',
      difficulty: '하 (교육 이수형)',
      passRateWritten: '국가전문자격 (기능사 이상 보유 + 80h 교육)',
      passRatePractical: '전문인력 양성기관 교육 수료',
      practicalType: '이론 40h + 실습 40h 수료',
      writtenSubjects: ['유기농업·원예·종자 등 관련 기능사 이상 자격 보유 시 별도 필기 없음'],
      linkedCourses: ['환경친화형농업(26-2)', '도시웰빙농업(선택)'],
      linkedInterests: ['🏛️ 커먼즈 · 시민자치', '🪑 도시 · 일상 실천'],
      tip: '유기농업기사(또는 기능사) 취득 후 80시간 교육만 수료하면 발급 가능. 텃밭·커먼즈·시민교육 활동에 바로 활용.'
    },
    {
      id: 'agri_safety',
      name: '농작업안전보건기사',
      shortName: '농작업안전보건',
      rounds2027: ['r1', 'r3'],
      jmCd: '1592',
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1592',
      qnetLabel: 'Q-Net 상세',
      schedule2027: '정기 기사 (시행 회차 공고 확인)',
      track: 'track3',
      trackLabel: 'Track 03 · 복수전공 시너지',
      defaultStatus: 'watch',
      featured: false,
      badge: '🛡️ 농학 × 보건환경 교집합',
      difficulty: '중',
      passRateWritten: '45 ~ 55%',
      passRatePractical: '45 ~ 60%',
      practicalType: '필답형 단독',
      writtenSubjects: ['농작업안전보건관리', '농작업인간공학', '농기계·시설안전', '농작업환경·위생관리', '관련법규'],
      linkedCourses: ['산업안전(27-1)', '산업독성학(27-2)', '산업보건학(28-1)'],
      linkedInterests: ['💜 돌봄 · 노동 안전', '🧭 재난·취약계층 UXR'],
      tip: '농학과 + 보건환경안전학과 복수전공의 정체성을 가장 잘 보여주는 희소성 있는 기사 자격.'
    },
    {
      id: 'env_risk',
      name: '환경위해관리기사',
      shortName: '환경위해관리',
      rounds2027: ['r2', 'r3'],
      jmCd: null,
      qnetUrl: 'https://www.q-net.or.kr/crf005.do?id=crf00501&gSite=Q&gId=',
      qnetLabel: 'Q-Net 종목검색',
      schedule2027: '정기 기사 (시행 회차 공고 확인)',
      track: 'track3',
      trackLabel: 'Track 03 · 보건환경',
      defaultStatus: 'watch',
      featured: false,
      badge: '🧪 독성학·역학 연계',
      difficulty: '중상',
      passRateWritten: '40 ~ 50%',
      passRatePractical: '35 ~ 50%',
      practicalType: '필답형 단독',
      writtenSubjects: ['환경위해성평가', '환경독성학', '노출평가', '위해관리 및 소통', '관련법규'],
      linkedCourses: ['환경화학(26-2)', '산업독성학(27-2)', '환경보건역학(28-2)'],
      linkedInterests: ['🧭 시빅 UXR · 위해 소통', '💜 에코페미니즘 · 환경정의'],
      tip: '환경보건·위해성평가 연구나 공공 리서치 분야로 확장할 때 돋보이는 자격.'
    },
    {
      id: 'sanitarian',
      name: '위생사',
      shortName: '위생사 (국시원)',
      rounds2027: ['nov'],
      jmCd: null,
      qnetUrl: 'https://www.kuksiwon.or.kr/',
      qnetLabel: '국시원 상세',
      schedule2027: '연 1회 (접수 9월 · 시험 11월 · 발표 12월)',
      track: 'track3',
      trackLabel: 'Track 03 · 보건 면허',
      defaultStatus: 'watch',
      featured: false,
      badge: '📋 2027-1 공중보건학 연계',
      difficulty: '중',
      passRateWritten: '45 ~ 55% (국가면허)',
      passRatePractical: '실기(필기형 객관식 동시 시행)',
      practicalType: '객관식 필기 + 실기 동시 (연 1회 11월)',
      writtenSubjects: ['공중보건학', '환경위생학', '식품위생학', '위생곤충학', '위생관계법령'],
      linkedCourses: ['환경보건학개론(27-1)', '공중보건학(27-1)', '환경미생물학(26-2)'],
      linkedInterests: ['💜 돌봄 · 공공보건', '🧭 시민안전'],
      tip: '보건환경안전학과 이수 학점 요건을 채우면 응시 가능한 국가면허. 2027-1 공중보건학·환경보건학개론과 직결.'
    }
  ],

  // 1~2월 방학 8주 실행 플랜 (유기농업기사 + 자연생태복원기사 + 2027-1 예습)
  winterPlan: [
    {
      id: 'w1',
      week: '1주차 (1월 1주)',
      phase: 'Phase 1 · 유기농업기사 (Track 02)',
      title: '큐넷 응시자격 확인 + 유기농업개론·관련규정 1회독',
      detail: '큐넷 자가진단으로 2027 1회차 응시 여부 확인. 2026-2 환경친화형농업 기억을 살려 유기농업개론·인증규정 빠르게 스캔.',
      linkedCert: 'organic_agri'
    },
    {
      id: 'w2',
      week: '2주차 (1월 2주)',
      phase: 'Phase 1 · 유기농업기사 (Track 02)',
      title: '토양비옥도 및 관리 집중 (= 2027-1 토양학 예습)',
      detail: '토양 물리·화학성, 양이온치환용량(CEC), C/N율, 녹비·퇴비 관리 정리. 다음 학기 토양학 A+ 밑작업.',
      linkedCert: 'organic_agri'
    },
    {
      id: 'w3',
      week: '3주차 (1월 3주)',
      phase: 'Phase 1 · 유기농업기사 (Track 02)',
      title: '재배원론 + 유기식품 가공·유통론 정리',
      detail: '작물 생리·윤작·병해충 생태적 방제(2027-1 식물병리학/재배식물생리학 예습 겸용) 및 유기가공 기준 암기.',
      linkedCert: 'organic_agri'
    },
    {
      id: 'w4',
      week: '4주차 (1월 4주)',
      phase: 'Phase 1 · 유기농업기사 (Track 02)',
      title: '유기농업기사 CBT 기출 5개년 풀기 & 오답 정리',
      detail: '과목당 40점 이상, 평균 70점 이상 안정권 확보. 틀린 선지는 스터디랩 기출 문제은행에 누적 정리.',
      linkedCert: 'organic_agri'
    },
    {
      id: 'w5',
      week: '5주차 (2월 1주)',
      phase: 'Phase 2 · 자연생태복원기사 (Track 01)',
      title: '생태환경조사분석 1회독 (식물분류학·생태학 연결)',
      detail: '군집조사(방형구법, 중요치, 종다양도 지수), 식생 천이, 습지·산림 생태계 조사 방법론 정리.',
      linkedCert: 'eco_restoration'
    },
    {
      id: 'w6',
      week: '6주차 (2월 2주)',
      phase: 'Phase 2 · 자연생태복원기사 (Track 01)',
      title: '생태복원계획 + 자연환경보전법 핵심 정리',
      detail: '생태네트워크(핵심·완충·코리더), 비오톱 평가, 멸종위기종·생태자연도 등급 기준 파악.',
      linkedCert: 'eco_restoration'
    },
    {
      id: 'w7',
      week: '7주차 (2월 3주)',
      phase: 'Phase 2 · 자연생태복원기사 (Track 01)',
      title: '생태복원설계·시공 + 사후관리 & 도면 기출 맛보기',
      detail: '비탈면 녹화공법, 다자연형 하천 복원, 모니터링 지표 정리. 실기 작업형 도면 기출 1~2회분 구조만 미리 눈익히기.',
      linkedCert: 'eco_restoration'
    },
    {
      id: 'w8',
      week: '8주차 (2월 4주)',
      phase: 'Phase 3 · 2027-1 개강 브릿지',
      title: '자연생태복원기사 기출 3개년 + 2027-1 수강신청 최종 점검',
      detail: '기출 3개년으로 필기 감각 완성 + 2027-1 6과목(토양학·식물병리학·재배식물생리학·환경보건학개론·공중보건학·산업안전) 평점 3.7+ 전략 세팅.',
      linkedCert: 'eco_restoration'
    }
  ],

  // 통합 기출문제 은행 (샘플 탑재 — 추후 Q-Net 기출을 동일 스키마로 계속 확장!)
  sampleQuestions: [
    {
      id: 'cert_org_01',
      certId: 'organic_agri',
      certName: '유기농업기사',
      subject: '토양비옥도 및 관리',
      year: 'Q-Net 빈출',
      question: '토양에 탄질비(C/N율)가 매우 높은 볏짚이나 톱밥 등 미숙 유기물을 다량 시용했을 때 나타나는 현상으로 가장 옳은 것은?',
      choices: [
        '토양 미생물이 무기태 질소를 일시적으로 독점하여 작물에 질소 기아 현상이 발생한다.',
        '토양 pH가 급격히 상승하여 철(Fe)과 망간(Mn)의 과잉 장해가 발생한다.',
        '질산화 작용이 즉시 촉진되어 질산태 질소가 급증한다.',
        '토양의 양이온치환용량(CEC)이 즉각 절반 이하로 감소한다.'
      ],
      answer: 1,
      explanation: 'C/N율이 30 이상인 미숙 유기물을 투입하면 토양 미생물이 탄소를 분해·증식하는 과정에서 토양 중 가용성 질소를 먼저 흡수(부동화)하므로 작물에 일시적인 질소 기아 현상이 나타납니다. (2026-2 환경친화형농업 핵심 개념과 동일!)'
    },
    {
      id: 'cert_org_02',
      certId: 'organic_agri',
      certName: '유기농업기사',
      subject: '유기농업관련 규정',
      year: 'Q-Net 빈출',
      question: '친환경농어업법상 유기농산물 인증을 받기 위한 일반적인 다년생 작물(과수 등)의 최소 전환기간 기준으로 옳은 것은?',
      choices: [
        '최초 수확 전 1년',
        '최초 수확 전 2년',
        '최초 수확 전 3년',
        '최초 수확 전 5년'
      ],
      answer: 3,
      explanation: '유기농산물 전환기간은 다년생 작물(목초 제외)의 경우 최초 수확 전 3년, 그 외 작물(일년생 등)은 파종 또는 재식 전 2년입니다.'
    },
    {
      id: 'cert_org_03',
      certId: 'organic_agri',
      certName: '유기농업기사',
      subject: '재배원론',
      year: 'Q-Net 빈출',
      question: '작물체 내에서 이동성이 커서 결핍 증상이 주로 묵은 잎(하엽)부터 먼저 나타나는 필수 원소 조합으로 옳은 것은?',
      choices: [
        '칼슘(Ca), 붕소(B), 철(Fe)',
        '질소(N), 인(P), 칼륨(K), 마그네슘(Mg)',
        '황(S), 구리(Cu), 망간(Mn)',
        '칼슘(Ca), 아연(Zn), 몰리브덴(Mo)'
      ],
      answer: 2,
      explanation: 'N, P, K, Mg는 체관 이동성이 커서 부족할 때 묵은 잎(노엽)에서 새 잎으로 이동하므로 노엽부터 결핍증이 나타납니다. 반면 Ca, B, Fe 등은 이동성이 작아 신엽(생장점)에 결핍증이 나타납니다.'
    },
    {
      id: 'cert_org_04',
      certId: 'organic_agri',
      certName: '유기농업기사',
      subject: '유기농업개론',
      year: 'Q-Net 빈출',
      question: '두과(콩과) 녹비작물인 자운영이나 헤어리베치를 재배하여 토양에 환원할 때 얻는 가장 대표적인 효과는?',
      choices: [
        '뿌리혹박테리아(Rhizobium)와의 공생을 통한 대기 질소 고정 및 공급',
        '강산성 토양에서의 중금속 즉각 침전 제거',
        '토양 내 모든 선충의 100% 화학적 멸균',
        '토양 입단 구조의 파괴를 통한 배수 억제'
      ],
      answer: 1,
      explanation: '자운영, 헤어리베치, 크림슨클로버 같은 콩과 녹비작물은 뿌리혹박테리아를 통해 공중 질소를 고정해 화학질소비료를 대체하는 핵심 친환경 농법입니다.'
    },
    {
      id: 'cert_eco_01',
      certId: 'eco_restoration',
      certName: '자연생태복원기사',
      subject: '생태환경조사분석',
      year: 'Q-Net 빈출',
      question: '식물군집 조사에서 특정 종의 중요치(Importance Value, IV)를 산출할 때 일반적으로 합산하는 3가지 상대 지표로 옳은 것은?',
      choices: [
        '상대밀도 + 상대빈도 + 상대피도(또는 상대우점도)',
        '상대생장률 + 순동화율 + 엽면적지수',
        '종풍부도 + 종균등도 + 우점도지수',
        '개체수 + 바이오매스 + 1차생산량'
      ],
      answer: 1,
      explanation: 'Curtis & McIntosh의 중요치(IV)는 상대밀도(RD) + 상대빈도(RF) + 상대피도/상대우점도(RC 또는 RDo)의 합(총합 300%)으로 계산합니다. 자연생태복원기사 필기·실기 모두 최빈출 개념입니다.'
    },
    {
      id: 'cert_eco_02',
      certId: 'eco_restoration',
      certName: '자연생태복원기사',
      subject: '생태복원계획',
      year: 'Q-Net 빈출',
      question: '경관생태학(Forman)에서 경관을 구성하는 3대 기본 구조 요소(Patch-Corridor-Matrix 모델)로 옳게 짝지어진 것은?',
      choices: [
        '핵심구역 - 완충구역 - 전이구역',
        '패치(조각) - 코리더(통로) - 매트릭스(바탕)',
        '생산자 - 소비자 - 분해자',
        '표토층 - 심토층 - 모재층'
      ],
      answer: 2,
      explanation: 'Forman의 경관생태학 모델은 주변과 구별되는 조각(Patch), 이를 연결하는 생태통로(Corridor), 가장 넓은 면적을 차지하는 배경 바탕(Matrix) 3요소로 구성됩니다.'
    },
    {
      id: 'cert_eco_03',
      certId: 'eco_restoration',
      certName: '자연생태복원기사',
      subject: '생태복원설계·시공',
      year: 'Q-Net 빈출',
      question: '도로 건설 등으로 단절된 야생동물의 서식지를 연결하기 위해 생태통로(육교형)를 설계할 때 고려사항으로 가장 적절하지 않은 것은?',
      choices: [
        '야생동물의 시야 차폐와 소음·불빛 저감을 위해 가장자리에 관목·교목 식재를 배치한다.',
        '이용 대상종의 생태적 특성을 고려하여 충분한 유효 폭을 확보한다.',
        '동물의 이동을 유도하기 위해 생태통로 내부에 밝은 야간 가로등을 촘촘히 설치한다.',
        '도로 진입 방지를 위한 유도 울타리를 생태통로 입구와 연계하여 설치한다.'
      ],
      answer: 3,
      explanation: '생태통로 내부의 야간 조명은 야행성 야생동물의 접근과 이동을 강하게 방해하므로 설치를 배제하고, 차광막·수목 식재로 차량 불빛과 소음을 차단해야 합니다.'
    },
    {
      id: 'cert_eco_04',
      certId: 'eco_restoration',
      certName: '자연생태복원기사',
      subject: '생태복원 사후관리',
      year: 'Q-Net 빈출',
      question: '훼손된 생태계를 복원한 뒤 수행하는 적응관리(Adaptive Management)의 핵심 원리로 가장 옳은 것은?',
      choices: [
        '시공 완료 후 어떠한 인위적 모니터링이나 수정도 금지한다.',
        '복원 후 지속적인 모니터링 결과를 피드백하여 관리 계획과 처방을 유연하게 수정·보완한다.',
        '외래 도입종을 우선 식재하여 초기 피복률만 100%로 고정한다.',
        '단일 수종으로만 식재하여 종간 경쟁을 영구히 제거한다.'
      ],
      answer: 2,
      explanation: '적응관리(Adaptive Management)는 생태계의 불확실성을 인정하고, 사후 모니터링 데이터를 바탕으로 관리 전략을 반복적으로 학습·수정하는 생태복원의 핵심 원칙입니다.'
    }
  ]
};
