/**
 * KNOU StudyLab v2 - Academic Planner & Graduation Tracker
 * 농학과 3학년 편입 + 보건환경안전학과 복수전공 기준
 */
window.KNOU_ACADEMIC = {
  profile: {
    major1: '농학과',
    major2: '보건환경안전학과 (복수전공 예정)',
    entryType: '3학년 편입 (기본 인정 63학점: 주전공 30 + 교양 33)',
    transferCredits: {
      major1: 30,
      major2: 0,
      general: 33
    },
    requirements: {
      major1: 69,   // 편입 30 + 실이수 39 (13과목)
      major2: 51,   // 편입 인정 없음! 전부 새로 51학점 (17과목) — 주전공보다 4과목 더 필요!
      general: 24,  // 편입 33으로 이미 충족
      total: 130,
      dualMajorApplyMinCredits: 75 // 원격대학교육의이해 제외
    }
  },

  // 2026-2 이수 완료 과목 (총 19학점)
  completedSemesters: [
    {
      id: '2026-2',
      label: '2026학년도 2학기 (이수 완료)',
      courses: [
        { id: 'c_bio',    name: '생물과학',           credits: 3, track: 'major1' },
        { id: 'c_agri',   name: '환경친화형농업',      credits: 3, track: 'major1' },
        { id: 'c_stat',   name: '생물통계학',         credits: 3, track: 'major1' },
        { id: 'c_plant',  name: '식물분류학',         credits: 3, track: 'major1' },
        { id: 'c_micro',  name: '환경미생물학',       credits: 3, track: 'major2' },
        { id: 'c_chem',   name: '환경화학',           credits: 3, track: 'major2' },
        { id: 'c_remote', name: '원격대학교육의이해',  credits: 1, track: 'general' }
      ]
    }
  ],

  // 2027-1 ~ 2028-2 기본 수강 계획 프리셋 (농학 잔여 27학점 + 보건환경 잔여 45학점 = 72학점)
  defaultPlan: [
    {
      semester: '2027-1',
      title: '2027년 1학기 (전공 기초 & 복수전공 선이수)',
      goal: '농학 핵심 3과목 + 보건환경 선이수 3과목 (복수전공 승인 시 소급 인정)',
      courses: [
        { name: '토양학',           credits: 3, track: 'major1', tags: ['토양환경기사', '유기농업기사'] },
        { name: '식물병리학',       credits: 3, track: 'major1', tags: ['식물보호기사'] },
        { name: '재배식물생리학',   credits: 3, track: 'major1', tags: ['종자기사'] },
        { name: '환경보건학개론',   credits: 3, track: 'major2', tags: ['자연생태복원기사', '위생사'] },
        { name: '공중보건학',       credits: 3, track: 'major2', tags: ['위생사', '보건교육사'] },
        { name: '산업안전',         credits: 3, track: 'major2', tags: ['농작업안전보건기사'] }
      ]
    },
    {
      semester: '2027-2',
      title: '2027년 2학기 (복수전공 본격 이수)',
      goal: '토양·수질·농작업안전 핵심 교집합 과목 집중',
      courses: [
        { name: '비료학',           credits: 3, track: 'major1', tags: ['토양환경기사'] },
        { name: '잡초방제학',       credits: 3, track: 'major1', tags: ['자연생태복원기사'] },
        { name: '농업생태학',       credits: 3, track: 'major1', tags: ['유기농업기사'] },
        { name: '토양지하수관리',   credits: 3, track: 'major2', tags: ['토양환경기사', '자연생태복원기사'] },
        { name: '산업독성학',       credits: 3, track: 'major2', tags: ['농작업안전보건기사', '환경위해관리기사'] },
        { name: '수질관리',         credits: 3, track: 'major2', tags: ['수질환경기사'] }
      ]
    },
    {
      semester: '2028-1',
      title: '2028년 1학기 (주전공 농학과 69학점 완성)',
      goal: '농학과 잔여 9학점 마무리 + 보건환경 전공 심화',
      courses: [
        { name: '농약학',           credits: 3, track: 'major1', tags: ['식물보호기사'] },
        { name: '유기농업론',       credits: 3, track: 'major1', tags: ['유기농업기사'] },
        { name: '작물보호학',       credits: 3, track: 'major1', tags: ['식물보호기사'] },
        { name: '환경생화학',       credits: 3, track: 'major2', tags: ['토양환경기사', '자연생태복원기사'] },
        { name: '산업보건학',       credits: 3, track: 'major2', tags: ['농작업안전보건기사'] },
        { name: '작업환경측정',     credits: 3, track: 'major2', tags: ['산업안전기사'] }
      ]
    },
    {
      semester: '2028-2',
      title: '2028년 2학기 (복수전공 51학점 완성 & 졸업)',
      goal: '보건환경안전학과 잔여 18학점 완주',
      courses: [
        { name: '환경보건역학',     credits: 3, track: 'major2', tags: ['환경위해관리기사'] },
        { name: '수질시험법',       credits: 3, track: 'major2', tags: ['수질환경기사'] },
        { name: '상하수도관리',     credits: 3, track: 'major2', tags: ['수질환경기사'] },
        { name: '작업환경관리',     credits: 3, track: 'major2', tags: ['산업안전기사'] },
        { name: '대기오염관리',     credits: 3, track: 'major2', tags: ['대기환경기사'] },
        { name: '폐기물관리',       credits: 3, track: 'major2', tags: ['폐기물처리기사'] }
      ]
    }
  ]
};
