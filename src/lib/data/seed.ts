import { DAYS, INTERESTS, SKILLS } from '../constants'
import { LEARNING_MODULES, LEARNING_TRACKS } from './learningSeed'
import { FORUM_CATEGORIES, FORUM_REPLIES, FORUM_THREADS } from './forumSeed'
import type {
  AppData,
  Assessment,
  Community,
  Evidence,
  JoinRequest,
  MetricEvent,
  AppNotification as Notification,
  PortfolioEntry,
  Project,
  ProjectRole,
  ProjectRoleSkill,
  Team,
  TeamMember,
  Task,
  User,
  UserSkill,
} from '../types'
import { hashPassword, slugify, uid } from '../utils'

const now = Date.now()
const iso = (offsetDays = 0) => new Date(now + offsetDays * 86400000).toISOString()
const at = (hour: number) => hour * 60

interface ProjectDefinition {
  id: string
  slug: string
  title: string
  summary: string
  brief: string
  status: Project['status']
  organizerId: string
  maxMembers: number
  communityId?: string
  start?: number
  end?: number
  interests: string[]
  roles: Array<{ title: string; slots: number; skills: Array<[string, number]> }>
}

const firstNames = [
  'Rani', 'Dimas', 'Nadia', 'Farhan', 'Alya', 'Bima', 'Sinta', 'Rizky', 'Maya', 'Aditya',
  'Putri', 'Fajar', 'Laras', 'Reza', 'Dewi', 'Yusuf', 'Tania', 'Bagas', 'citra', 'Ilham',
  'Gita', 'Raka', 'Aisha', 'Daffa', 'Nabila', 'Alif', 'Salsa', 'Bintang', 'Kirana', 'Naufal',
]
const lastNames = ['Pratama', 'Sari', 'Nugroho', 'Putri', 'Hidayat', 'Wijaya', 'Kusuma', 'Ramadhan']
const majors = ['Informatika', 'Desain Komunikasi Visual', 'Statistika', 'Sistem Informasi', 'Manajemen']

export const DEMO_CREDENTIALS = {
  student: { email: 'rani@eduvance.ac.id', password: 'demo123' },
  organizer: { email: 'organizer@eduvance.ac.id', password: 'demo123' },
  admin: { email: 'admin@eduvance.ac.id', password: 'demo123' },
}

function makeUser(index: number, role: User['role'] = 'STUDENT', nameOverride?: string, emailOverride?: string): User {
  const name = nameOverride ?? `${firstNames[index]}${lastNames[index % lastNames.length]}`
  return {
    id: index === 0 ? 'u_rani' : index === 1 ? 'u_dimas' : index === 2 ? 'u_nadia' : index === 3 ? 'u_farhan' : `u_student_${index}`,
    email: emailOverride ?? `student${String(index + 1).padStart(2, '0')}@eduvance.ac.id`,
    name,
    role,
    campus: 'Universitas Nusantara Digital',
    major: majors[index % majors.length],
    semester: 3 + (index % 4),
    bio: role === 'STUDENT' ? 'Mahasiswa yang tertarik mengembangkan skill lewat proyek kolaboratif.' : 'Mengelola program kolaborasi mahasiswa.',
    communicationPref: (['CHAT', 'ASYNC', 'VIDEO_CALL', 'IN_PERSON'] as const)[index % 4],
    emailVerified: true,
    createdAt: iso(-60 + index),
  }
}

function makeAssessment(user: User, seedIndex: number): Assessment {
  const interestIds = [INTERESTS[seedIndex % INTERESTS.length].id, INTERESTS[(seedIndex + 1) % INTERESTS.length].id]
  const skillIds = [SKILLS[seedIndex % SKILLS.length].id, SKILLS[(seedIndex + 7) % SKILLS.length].id, SKILLS[(seedIndex + 15) % SKILLS.length].id]
  return {
    id: `ass_${user.id}`,
    userId: user.id,
    version: seedIndex % 5 === 0 ? 2 : 1,
    submittedAt: iso(-20 + (seedIndex % 10)),
    interests: interestIds.map((interestId, i) => ({ interestId, weight: 5 - i })),
    skills: skillIds.map((skillId, i) => ({
      skillId,
      level: (['INTERMEDIATE', 'ADVANCED', 'BEGINNER'] as const)[i],
    })),
    availability: [DAYS[seedIndex % 5], DAYS[(seedIndex + 2) % 5]].map((dayOfWeek, i) => ({
      id: `av_${user.id}_${i}`,
      dayOfWeek,
      startMinute: at(18 + i),
      endMinute: at(21),
      timezone: 'Asia/Jakarta',
    })),
    communicationPref: user.communicationPref,
    bio: user.bio,
  }
}

export function createSeedData(): AppData {
  const users: User[] = [
    makeUser(0, 'STUDENT', 'Rani Maharani', DEMO_CREDENTIALS.student.email),
    makeUser(1, 'STUDENT', 'Dimas Aditya'),
    makeUser(2, 'STUDENT', 'Nadia Putri'),
    makeUser(3, 'STUDENT', 'Farhan Hidayat'),
    makeUser(4, 'ORGANIZER', 'Kak Vina — Organizer', DEMO_CREDENTIALS.organizer.email),
    makeUser(5, 'ADMIN', 'Admin EDuvance', DEMO_CREDENTIALS.admin.email),
  ]
  for (let i = 6; i < 30; i += 1) users.push(makeUser(i))

  const credentials = users.map((user) => ({
    userId: user.id,
    passwordHash: hashPassword(DEMO_CREDENTIALS.student.password),
  }))

  const communities: Community[] = [
    { id: 'c_tech', name: 'Komunitas Teknologi Kampus', description: 'Komunitas mahasiswa penggiat teknologi dan open source.', campus: 'Universitas Nusantara Digital', organizerId: users[4].id },
    { id: 'c_design', name: 'Desain & Kreatif', description: 'Ruang kolaborasi desainer dan kreator kampus.', campus: 'Universitas Nusantara Digital', organizerId: users[4].id },
    { id: 'c_data', name: 'Data Club', description: 'Belajar data bersama lewat proyek nyata.', campus: 'Universitas Nusantara Digital', organizerId: users[4].id },
    { id: 'c_impact', name: 'Impact Lab', description: 'Proyek sosial dan keberlanjutan.', campus: 'Universitas Nusantara Digital', organizerId: users[5].id },
  ]

  const projectDefs: ProjectDefinition[] = [
    {
      id: 'p_campus', slug: 'kampus-connect', title: 'Kampus Connect',
      summary: 'Portal information hub yang menyatukan jadwal, komunitas, dan layanan kampus.',
      brief: 'Kami membangun portal mahasiswa yang memudahkan akses informasi kampus. Tim akan merancang UI, membangun API, dan menguji alur pengguna dengan mahasiswa.',
      status: 'OPEN' as const, communityId: 'c_tech', organizerId: users[4].id, maxMembers: 6,
      start: -3, end: 28, interests: ['in_fe', 'in_be', 'in_pd'],
      roles: [
        { title: 'Frontend Developer', slots: 2, skills: [['sk_react', 5], ['sk_typescript', 4], ['sk_ui', 3]] },
        { title: 'Backend Developer', slots: 1, skills: [['sk_node', 5], ['sk_sql', 4]] },
        { title: 'UI/UX Designer', slots: 1, skills: [['sk_figma', 5], ['sk_ux', 4]] },
      ],
    },
    {
      id: 'p_data', slug: 'smart-campus-insight', title: 'Smart Campus Insight',
      summary: 'Dashboard analitik untuk memetakan aktivitas dan layanan kampus.',
      brief: 'Proyek data untuk mengubah data aktivitas kampus menjadi insight yang bisa ditindaklanjuti. Fokus pada pembersihan data, visualisasi, dan storytelling.',
      status: 'OPEN' as const, communityId: 'c_data', organizerId: users[4].id, maxMembers: 5,
      start: -1, end: 21, interests: ['in_da', 'in_ml', 'in_pd'],
      roles: [
        { title: 'Data Analyst', slots: 2, skills: [['sk_python', 5], ['sk_data_viz', 4], ['sk_sql', 4]] },
        { title: 'ML Engineer', slots: 1, skills: [['sk_ml', 5], ['sk_python', 4]] },
      ],
    },
    {
      id: 'p_design', slug: 'brand-refresh', title: 'Brand Refresh UKM',
      summary: 'Menyegarkan identitas visual dan panduan brand untuk UKM kampus.',
      brief: 'Bantu UKM kampus memiliki identitas visual yang konsisten: logo, tipografi, para panduan, dan aset media sosial.',
      status: 'OPEN' as const, communityId: 'c_design', organizerId: users[0].id, maxMembers: 4,
      start: 2, end: 18, interests: ['in_pd', 'in_content', 'in_marketing'],
      roles: [
        { title: 'Visual Designer', slots: 2, skills: [['sk_branding', 5], ['sk_figma', 4], ['sk_illustration', 3]] },
        { title: 'Content Strategist', slots: 1, skills: [['sk_content', 5], ['sk_writing', 4]] },
      ],
    },
    {
      id: 'p_impact', slug: 'green-campus', title: 'Green Campus Tracker',
      summary: 'Aplikasi pelacakan jejak karbon dan kebiasaan ramah lingkungan di kampus.',
      brief: 'Kami membuat alat sederhana untuk mencatat dan memvisualisasikan aksi hijau mahasiswa. Data akan dipakai untuk laporan keberlanjutan kampus.',
      status: 'IN_PROGRESS' as const, communityId: 'c_impact', organizerId: users[1].id, maxMembers: 5,
      start: -14, end: 14, interests: ['in_fe', 'in_da', 'in_edu'],
      roles: [
        { title: 'Fullstack Developer', slots: 2, skills: [['sk_frontend', 5], ['sk_backend', 4]] },
        { title: 'Researcher', slots: 1, skills: [['sk_research', 5], ['sk_writing', 4]] },
      ],
    },
    {
      id: 'p_finished', slug: 'library-buddy', title: 'Library Buddy',
      summary: 'Sistem rekomendasi buku perpustakaan berbasis minat mahasiswa.',
      brief: 'Proyek selesai yang menghasilkan rekomendasi buku personal dan laporan penggunaan perpustakaan.',
      status: 'COMPLETED' as const, communityId: 'c_tech', organizerId: users[4].id, maxMembers: 4,
      start: -60, end: -10, interests: ['in_be', 'in_da'],
      roles: [
        { title: 'Backend Developer', slots: 1, skills: [['sk_python', 5], ['sk_api', 4]] },
      ],
    },
    {
      id: 'p_draft', slug: 'peer-learning', title: 'Peer Learning Circle',
      summary: 'Draft: platform belajar sebaya antar mahasiswa.',
      brief: 'Eksperimen format belajar sebaya dengan kelompok kecil dan sesi tatap muka.',
      status: 'DRAFT' as const, organizerId: users[4].id, maxMembers: 4,
      interests: ['in_edu', 'in_leader'],
      roles: [{ title: 'Facilitator', slots: 2, skills: [['sk_facilitation', 5]] }],
    },
  ]

  const projects: Project[] = []
  const projectRoles: ProjectRole[] = []
  const roleSkills: ProjectRoleSkill[] = []
  for (const def of projectDefs) {
    projects.push({
      id: def.id, slug: def.slug, title: def.title, summary: def.summary, brief: def.brief,
      status: def.status, maxMembers: def.maxMembers, communityId: 'communityId' in def ? def.communityId : undefined,
      organizerId: def.organizerId, createdAt: iso(-30), startDate: 'start' in def ? iso(def.start) : undefined,
      endDate: 'end' in def ? iso(def.end) : undefined,
      durationWeeks: def.end !== undefined && def.start !== undefined ? def.end - def.start : undefined,
      interestIds: def.interests,
    })
    def.roles.forEach((role, roleIndex) => {
      const roleId = `${def.id}_role_${roleIndex}`
      projectRoles.push({ id: roleId, projectId: def.id, title: role.title, description: `Bertanggung jawab atas ${role.title.toLowerCase()} dalam proyek.`, slots: role.slots })
      role.skills.forEach(([skillId, weight]) => roleSkills.push({ roleId, skillId, weight }))
    })
  }

  const assessments: Assessment[] = users.slice(0, 20).map((user, i) => makeAssessment(user, i))
  const userSkills: UserSkill[] = []
  for (const assessment of assessments) {
    for (const skill of assessment.skills) {
      userSkills.push({ userId: assessment.userId, skillId: skill.skillId, level: skill.level, source: 'ASSESSMENT' })
    }
  }

  const teams: Team[] = [
    { id: 't_campus', projectId: 'p_campus', name: 'Tim Kampus Connect', status: 'FORMING', createdAt: iso(-5) },
    { id: 't_data', projectId: 'p_data', name: 'Tim Insight', status: 'FORMING', createdAt: iso(-3) },
    { id: 't_impact', projectId: 'p_impact', name: 'Tim Green Campus', status: 'ACTIVE', createdAt: iso(-12) },
  ]
  const teamMembers: TeamMember[] = [
    { id: 'tm_1', teamId: 't_campus', userId: users[1].id, roleId: 'p_campus_role_1', joinedAt: iso(-4) },
    { id: 'tm_2', teamId: 't_data', userId: users[2].id, roleId: 'p_data_role_0', joinedAt: iso(-2) },
    { id: 'tm_3', teamId: 't_impact', userId: users[3].id, roleId: 'p_impact_role_1', joinedAt: iso(-10) },
  ]

  const joinRequests: JoinRequest[] = [
    { id: 'jr_1', projectId: 'p_campus', roleId: 'p_campus_role_0', userId: users[0].id, message: 'Saya terbiasa membangun UI dengan React dan ingin belajar sistem yang lebih besar.', status: 'PENDING', createdAt: iso(-1) },
    { id: 'jr_2', projectId: 'p_campus', roleId: 'p_campus_role_2', userId: users[6].id, message: 'Tertarik riset pengguna.', status: 'PENDING', createdAt: iso(-1) },
    { id: 'jr_3', projectId: 'p_data', roleId: 'p_data_role_0', userId: users[7].id, message: 'Pengalaman dengan visualisasi data.', status: 'PENDING', createdAt: iso(0) },
    { id: 'jr_4', projectId: 'p_design', roleId: 'p_design_role_0', userId: users[0].id, message: 'Saya ingin memperdalam branding.', status: 'APPROVED', createdAt: iso(-6), reviewedAt: iso(-5) },
    { id: 'jr_5', projectId: 'p_design', roleId: 'p_design_role_1', userId: users[8].id, message: 'Suka menulis konten edukatif.', status: 'APPROVED', createdAt: iso(-5), reviewedAt: iso(-4) },
    { id: 'jr_6', projectId: 'p_impact', roleId: 'p_impact_role_0', userId: users[9].id, message: 'Mau belajar fullstack.', status: 'REJECTED', createdAt: iso(-8), reviewedAt: iso(-7) },
    { id: 'jr_7', projectId: 'p_campus', roleId: 'p_campus_role_1', userId: users[10].id, message: 'Backend Node.js.', status: 'APPROVED', createdAt: iso(-7), reviewedAt: iso(-6) },
    { id: 'jr_8', projectId: 'p_data', roleId: 'p_data_role_1', userId: users[11].id, message: 'Eksperimen ML ringan.', status: 'PENDING', createdAt: iso(0) },
  ]

  const taskDefs: Array<[string, string, Task['status'], string | undefined, string?]> = [
    ['p_campus', 'Riset kebutuhan mahasiswa', 'DONE', users[4].id, 't_campus'],
    ['p_campus', 'Wireframe halaman dashboard', 'DONE', users[0].id, 't_campus'],
    ['p_campus', 'Design system dasar', 'IN_PROGRESS', users[0].id, 't_campus'],
    ['p_campus', 'Implementasi autentikasi', 'TODO', undefined, 't_campus'],
    ['p_campus', 'Uji coba dengan 10 mahasiswa', 'BLOCKED', users[1].id, 't_campus'],
    ['p_data', 'Kumpulkan data aktivitas kampus', 'DONE', users[2].id, 't_data'],
    ['p_data', 'Bersihkan data duplikat', 'IN_PROGRESS', users[2].id, 't_data'],
    ['p_data', 'Buat dashboard exploratory', 'TODO', undefined, 't_data'],
    ['p_data', 'Tulis insight mingguan', 'TODO', undefined, 't_data'],
    ['p_impact', 'Survey kebiasaan hijau', 'DONE', users[3].id, 't_impact'],
    ['p_impact', 'Buat form pencatatan sampah', 'DONE', users[3].id, 't_impact'],
    ['p_impact', 'Visualisasi progres kampus', 'IN_PROGRESS', users[1].id, 't_impact'],
    ['p_impact', 'Laporan dampak bulan pertama', 'DONE', users[3].id, 't_impact'],
    ['p_design', 'Audit identitas visual UKM', 'DONE', users[0].id, undefined],
    ['p_design', 'Eksplorasi logo alternatif', 'IN_PROGRESS', users[0].id, undefined],
    ['p_design', 'Panduan penggunaan warna', 'TODO', undefined, undefined],
    ['p_finished', 'Siapkan dataset buku', 'DONE', users[1].id, undefined],
    ['p_finished', 'Latih model rekomendasi', 'DONE', users[1].id, undefined],
    ['p_finished', 'Dokumentasi API', 'DONE', users[4].id, undefined],
    ['p_campus', 'Optimasi performa halaman', 'TODO', undefined, 't_campus'],
  ]
  const tasks: Task[] = taskDefs.map(([projectId, title, status, assignedTo, teamId], i) => ({
    id: `task_${i + 1}`, projectId, teamId, title,
    description: `Melaksanakan ${title.toLowerCase()} sesuai brief proyek dan mendokumentasikan hasilnya.`,
    status, assignedTo, dueAt: iso(3 + i), completedAt: status === 'DONE' ? iso(-2 + (i % 5)) : undefined,
    createdAt: iso(-15 + (i % 10)),
  }))

  const evidence: Evidence[] = [
    { id: 'ev_1', taskId: 'task_1', userId: users[4].id, type: 'TEXT', description: 'Catatan hasil wawancara 10 mahasiswa tentang kebutuhan portal kampus.', createdAt: iso(-9), isPublic: false },
    { id: 'ev_2', taskId: 'task_2', userId: users[0].id, type: 'LINK', url: 'https://www.figma.com/community', description: 'Wireframe dashboard', createdAt: iso(-7), isPublic: true },
    { id: 'ev_3', taskId: 'task_6', userId: users[2].id, type: 'LINK', url: 'https://data.go.id', description: 'Sumber data aktivitas', createdAt: iso(-6), isPublic: true },
    { id: 'ev_4', taskId: 'task_10', userId: users[3].id, type: 'TEXT', description: 'Ringkasan 120 responden survei kebiasaan hijau.', createdAt: iso(-5), isPublic: false },
    { id: 'ev_5', taskId: 'task_11', userId: users[3].id, type: 'LINK', url: 'https://github.com', description: 'Form pencatatan sampah', createdAt: iso(-4), isPublic: true },
    { id: 'ev_6', taskId: 'task_14', userId: users[0].id, type: 'LINK', url: 'https://behance.net', description: 'Audit visual UKM', createdAt: iso(-4), isPublic: true },
    { id: 'ev_7', taskId: 'task_17', userId: users[1].id, type: 'FILE', filePath: 'evidence/library-buddy-dataset.csv', fileName: 'library-buddy-dataset.csv', description: 'Dataset buku', createdAt: iso(-3), isPublic: false },
    { id: 'ev_8', taskId: 'task_18', userId: users[1].id, type: 'LINK', url: 'https://github.com', description: 'Model rekomendasi', createdAt: iso(-2), isPublic: true },
    { id: 'ev_9', taskId: 'task_13', userId: users[3].id, type: 'TEXT', description: 'Draf laporan dampak bulanan.', createdAt: iso(-2), isPublic: false },
    { id: 'ev_10', taskId: 'task_12', userId: users[1].id, type: 'LINK', url: 'https://observablehq.com', description: 'Prototipe visualisasi', createdAt: iso(-1), isPublic: true },
  ]

  const portfolio: PortfolioEntry[] = [
    { id: 'pf_1', userId: users[0].id, taskId: 'task_2', evidenceId: 'ev_2', title: 'Wireframe Portal Kampus Connect', description: 'Merancang alur utama portal mahasiswa mulai dari riset hingga wireframe berbasis masukan pengguna.', publicSlug: 'rani-kampus-connect', publishedAt: iso(-3), createdAt: iso(-6) },
    { id: 'pf_2', userId: users[0].id, taskId: 'task_14', evidenceId: 'ev_6', title: 'Audit Identitas Visual UKM', description: 'Menganalisis aset visual yang ada dan mengusulkan arah brand yang lebih konsisten.', publicSlug: 'rani-brand-audit', publishedAt: iso(-2), createdAt: iso(-5) },
    { id: 'pf_3', userId: users[1].id, taskId: 'task_18', evidenceId: 'ev_8', title: 'Model Rekomendasi Buku', description: 'Membangun prototipe model rekomendasi dan menyiapkan dokumentasi API.', publicSlug: 'dimas-library-buddy', publishedAt: iso(-1), createdAt: iso(-4) },
    { id: 'pf_4', userId: users[2].id, taskId: 'task_6', evidenceId: 'ev_3', title: 'Eksplorasi Data Aktivitas Kampus', description: 'Menyiapkan dataset dan visualisasi awal untuk dashboard analitik kampus.', publicSlug: 'nadia-campus-insight', publishedAt: iso(-1), createdAt: iso(-3) },
    { id: 'pf_5', userId: users[3].id, taskId: 'task_11', evidenceId: 'ev_5', title: 'Form Pencatatan Sampah', description: 'Mendesain dan mengimplementasikan alur pencatatan sampah harian untuk program kampus hijau.', publicSlug: 'farhan-green-campus', publishedAt: iso(0), createdAt: iso(-2) },
    { id: 'pf_6', userId: users[0].id, taskId: 'task_3', title: 'Design System Dasar', description: 'Draf komponen dan token warna yang masih dalam penyusunan.', publicSlug: 'rani-design-system-draft', createdAt: iso(-1) },
  ]

  const notifications: Notification[] = [
    { id: 'n_1', userId: users[4].id, type: 'JOIN_REQUEST_INCOMING', payload: { project: 'Kampus Connect', user: users[0].name }, createdAt: iso(-1) },
    { id: 'n_2', userId: users[4].id, type: 'JOIN_REQUEST_INCOMING', payload: { project: 'Kampus Connect', user: users[6].name }, createdAt: iso(-1) },
    { id: 'n_3', userId: users[0].id, type: 'JOIN_REQUEST_APPROVED', payload: { project: 'Brand Refresh UKM' }, readAt: iso(-4), createdAt: iso(-5) },
    { id: 'n_4', userId: users[3].id, type: 'TASK_ASSIGNED', payload: { task: 'Survey kebiasaan hijau' }, readAt: iso(-8), createdAt: iso(-10) },
    { id: 'n_5', userId: users[0].id, type: 'SYSTEM', payload: { project: 'Kampus Connect', note: 'Pengajuanmu menunggu review.' }, createdAt: iso(-1) },
  ]

  const metricEvents: MetricEvent[] = [
    ...users.slice(0, 12).flatMap((u, i) => [
      { id: uid('me'), userId: u.id, eventType: 'PROJECT_VIEW' as const, entityId: 'p_campus', createdAt: iso(-6 + i / 4) },
      { id: uid('me'), userId: u.id, eventType: 'PROJECT_SAVE' as const, entityId: 'p_campus', createdAt: iso(-5.5 + i / 4) },
    ]),
    { id: uid('me'), userId: users[0].id, eventType: 'JOIN_REQUEST', entityId: 'jr_1', createdAt: iso(-1) },
    { id: uid('me'), userId: users[0].id, eventType: 'TASK_COMPLETED', entityId: 'task_2', createdAt: iso(-7) },
    { id: uid('me'), userId: users[0].id, eventType: 'PORTFOLIO_PUBLISHED', entityId: 'pf_1', createdAt: iso(-3) },
    { id: uid('me'), userId: users[0].id, eventType: 'EVIDENCE_ADDED', entityId: 'ev_2', createdAt: iso(-7) },
  ]

  // Rani already finished the first design module in the demo so progress and
  // the learning → project skill connection are immediately visible.
  const learningProgress = [
    { userId: users[0].id, moduleId: 'lm_design_research', quizScore: 100, completedAt: iso(-2) },
  ]
  const firstModule = LEARNING_MODULES.find((module) => module.id === 'lm_design_research')
  firstModule?.skillIds.forEach((skillId) => {
    if (!userSkills.some((skill) => skill.userId === users[0].id && skill.skillId === skillId)) {
      userSkills.push({ userId: users[0].id, skillId, level: 'INTERMEDIATE', source: 'LEARNING' })
    }
  })

  return {
    users, credentials, verificationTokens: [], skills: SKILLS, interests: INTERESTS, communities,
    assessments, userSkills, projects, projectRoles, roleSkills, teams, teamMembers, joinRequests,
    tasks, evidence, portfolio, notifications, metricEvents, matchingScores: [],
    learningTracks: LEARNING_TRACKS,
    learningModules: LEARNING_MODULES,
    learningProgress,
    forumCategories: FORUM_CATEGORIES,
    forumThreads: FORUM_THREADS,
    forumReplies: FORUM_REPLIES,
  }
}

export function createDemoUserWithPassword(data: AppData, input: {
  name: string; email: string; campus: string; major: string; semester: number; password: string
}): User {
  const user: User = {
    id: uid('u'),
    email: input.email,
    name: input.name,
    role: 'STUDENT',
    campus: input.campus,
    major: input.major,
    semester: input.semester,
    bio: '',
    communicationPref: 'CHAT',
    emailVerified: false,
    createdAt: new Date().toISOString(),
  }
  data.users.push(user)
  data.credentials.push({ userId: user.id, passwordHash: hashPassword(input.password) })
  const token = uid('token').replace('_', '')
  data.verificationTokens.push({ token, userId: user.id, expiresAt: iso(1) })
  data.notifications.push({
    id: uid('n'), userId: user.id, type: 'SYSTEM',
    payload: { token, note: 'Token verifikasi demo — jangan pakai untuk akun nyata.' },
    createdAt: new Date().toISOString(),
  })
  return user
}

export function reseedSlug(title: string, existing: string[]) {
  const base = slugify(title)
  let slug = base
  let i = 2
  while (existing.includes(slug)) {
    slug = `${base}-${i}`
    i += 1
  }
  return slug
}
