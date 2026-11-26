import type { LearningModule, LearningTrack, LocalizedText } from '../types'

const t = (id: string, en: string): LocalizedText => ({ id, en })

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'lt_design',
    slug: 'dasar-product-design',
    title: t('Dasar Product Design', 'Product Design Foundations'),
    summary: t('Dari riset pengguna sampai design system kecil yang siap dipakai tim.', 'From user research to a small design system your team can actually use.'),
    category: 'design',
    level: 'BEGINNER',
    skillIds: ['sk_ux', 'sk_figma', 'sk_ui', 'sk_design_system', 'sk_accessibility'],
    moduleIds: ['lm_design_research', 'lm_design_wireframe', 'lm_design_system'],
  },
  {
    id: 'lt_frontend',
    slug: 'frontend-react-kolaboratif',
    title: t('Frontend React Kolaboratif', 'Collaborative React Frontend'),
    summary: t('Bangun UI yang bisa dikembangkan bersama, mudah diuji, dan ramah semua pengguna.', 'Build UI that is easy to co-develop, test, and use for everyone.'),
    category: 'engineering',
    level: 'INTERMEDIATE',
    skillIds: ['sk_react', 'sk_typescript', 'sk_api', 'sk_testing', 'sk_accessibility'],
    moduleIds: ['lm_fe_component', 'lm_fe_data', 'lm_fe_quality'],
  },
  {
    id: 'lt_data',
    slug: 'data-storytelling',
    title: t('Data Storytelling untuk Dampak', 'Data Storytelling for Impact'),
    summary: t('Ubah data kampus yang berantakan menjadi insight yang bisa ditindaklanjuti.', 'Turn messy campus data into insight people can act on.'),
    category: 'data',
    level: 'BEGINNER',
    skillIds: ['sk_sql', 'sk_data_analysis', 'sk_data_viz', 'sk_writing'],
    moduleIds: ['lm_data_clean', 'lm_data_visual', 'lm_data_story'],
  },
]

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'lm_design_research',
    trackId: 'lt_design',
    title: t('Riset Pengguna Ringan', 'Lightweight User Research'),
    summary: t('Pelajari masalah sebelum menggambar solusi.', 'Learn the problem before drawing the solution.'),
    minutes: 12,
    skillIds: ['sk_ux', 'sk_research'],
    reading: [
      t(
        'Riset tidak harus selalu survei besar. Untuk proyek kampus, lima wawancara singkat dengan mahasiswa sering lebih berguna daripada seratus jawaban tanpa konteks. Tujuan awalnya adalah memahami apa yang membuat pengguna kesulitan, bukan membuktikan bahwa ide kita sudah benar.',
        'Research does not always need a huge survey. For a campus project, five short interviews with students are often more useful than a hundred context-free answers. The first goal is to understand where people struggle, not to prove that our idea is already right.',
      ),
      t(
        'Siapkan tiga pertanyaan terbuka: terakhir kali kamu mengalami masalah ini kapan, apa yang kamu lakukan saat itu, dan apa yang membuatmu berhenti. Rekam jawaban apa adanya. Setelah itu, kelompokkan temuan yang berulang — fokus pada pola, bukan satu komentar yang paling keras.',
        'Prepare three open questions: when did you last face this problem, what did you do then, and what made you stop. Record answers as they are. Then group repeated findings — focus on patterns, not the loudest single comment.',
      ),
    ],
    quiz: [
      {
        id: 'q_design_research_1',
        prompt: t('Apa tujuan utama riset pengguna awal?', 'What is the main goal of early user research?'),
        options: [
          t('Membuktikan desain kita sudah benar', 'Prove our design is already correct'),
          t('Memahami masalah pengguna sebelum merancang', 'Understand the user problem before designing'),
          t('Mengumpulkan sebanyak mungkin vote', 'Collect as many votes as possible'),
        ],
        correctIndex: 1,
        explanation: t('Riset awal mencari pemahaman, bukan validasi ego desain.', 'Early research seeks understanding, not validation of our design ego.'),
      },
      {
        id: 'q_design_research_2',
        prompt: t('Manakah pertanyaan wawancara yang paling terbuka?', 'Which interview question is the most open-ended?'),
        options: [
          t('Apakah kamu suka fitur ini?', 'Do you like this feature?'),
          t('Terakhir kali kamu mengalami ini, apa yang kamu lakukan?', 'The last time this happened, what did you do?'),
          t('Skor kepuasanmu 1 sampai 5?', 'Rate your satisfaction from 1 to 5?'),
        ],
        correctIndex: 1,
        explanation: t('Pertanyaan "apa yang kamu lakukan" mengundang cerita, bukan jawaban ya/tidak.', 'A "what did you do" question invites a story instead of a yes/no answer.'),
      },
    ],
  },
  {
    id: 'lm_design_wireframe',
    trackId: 'lt_design',
    title: t('Wireframe ke Prototipe', 'Wireframe to Prototype'),
    summary: t('Ubah catatan riset menjadi alur yang bisa diklik.', 'Turn research notes into a clickable flow.'),
    minutes: 15,
    skillIds: ['sk_figma', 'sk_ui'],
    reading: [
      t(
        'Mulai dari alur, bukan warna. Tuliskan langkah pengguna: membuka halaman, mencari proyek, membaca detail, lalu mengajukan diri. Untuk setiap langkah, gambar versi paling sederhana yang masih bisa menjawab pertanyaan "apa yang harus saya lakukan selanjutnya?".',
        'Start with flow, not color. Write the user steps: open the page, find a project, read the details, then apply. For each step, sketch the simplest version that still answers "what should I do next?".',
      ),
      t(
        'Prototipe yang baik untuk uji coba kampus cukup menggunakan kotak, teks, dan satu tombol utama per layar. Berikan prototipe itu ke dua orang yang tidak terlibat, lalu amati di mana mereka ragu. Jika mereka bertanya "ini tombol apa?", perbaiki label sebelum menambah ilustrasi.',
        'A good prototype for a campus test only needs boxes, text, and one main button per screen. Give it to two people who were not involved and watch where they hesitate. If they ask "what is this button?", fix the label before adding illustrations.',
      ),
    ],
    quiz: [
      {
        id: 'q_design_wireframe_1',
        prompt: t('Apa yang sebaiknya dibuat lebih dulu?', 'What should be made first?'),
        options: [t('Pilihan warna', 'Color palette'), t('Alur dan wireframe', 'Flow and wireframe'), t('Animasi transisi', 'Transition animation')],
        correctIndex: 1,
        explanation: t('Alur menentukan apakah halaman perlu ada; warna tidak.', 'Flow decides whether a screen is needed; color does not.'),
      },
      {
        id: 'q_design_wireframe_2',
        prompt: t('Tanda bahwa label tombol perlu diperbaiki adalah…', 'A sign that a button label needs fixing is…'),
        options: [
          t('Pengguna bertanya "ini tombol apa?"', 'Users ask "what is this button?"'),
          t('Peng pengguna langsung mengkliknya', 'Users click it immediately'),
          t('Tombol memiliki bayangan', 'The button has a shadow'),
        ],
        correctIndex: 0,
        explanation: t('Kebingungan pengguna adalah sinyal perbaikan copy, bukan efek visual.', 'User confusion is a signal to fix the copy, not the visual effect.'),
      },
    ],
  },
  {
    id: 'lm_design_system',
    trackId: 'lt_design',
    title: t('Design System Mini', 'Mini Design System'),
    summary: t('Consistensi kecil yang menghemat waktu tim.', 'Small consistency that saves the team time.'),
    minutes: 10,
    skillIds: ['sk_design_system', 'sk_accessibility'],
    reading: [
      t(
        'Design system tidak harus besar. Tiga hal sudah cukup untuk proyek mahasiswa: daftar warna, skala teks, dan satu komponen tombol dengan beberapa state. Simpan semuanya dalam satu halaman yang bisa dibuka seluruh tim.',
        'A design system does not have to be big. Three things are enough for a student project: a color list, a text scale, and one button component with a few states. Keep them on one page the whole team can open.',
      ),
      t(
        'Selalu cek kontras teks terhadap latar. Teks abu di atas putih mungkin terlihat elegan, tetapi sulit dibaca di laptop dengan kecerahan rendah. Uji juga dengan keyboard: jika pengguna tidak bisa mencapai tombol tanpa mouse, komponen itu belum selesai.',
        'Always check text contrast against its background. Light gray on white may look elegant but is hard to read on a dim laptop. Test with a keyboard too: if people cannot reach a button without a mouse, the component is not finished.',
      ),
    ],
    quiz: [
      {
        id: 'q_design_system_1',
        prompt: t('Tiga elemen minimum design system mini?', 'Three minimum elements of a mini design system?'),
        options: [
          t('Warna, skala teks, komponen tombol', 'Colors, text scale, button component'),
          t('Logo, poster, kartu nama', 'Logo, poster, business card'),
          t('Animasi, filter, efek 3D', 'Animation, filters, 3D effects'),
        ],
        correctIndex: 0,
        explanation: t('Mulai dari elemen yang dipakai berulang setiap hari.', 'Start with elements the team reuses every day.'),
      },
      {
        id: 'q_design_system_2',
        prompt: t('Mengapa uji keyboard penting?', 'Why is keyboard testing important?'),
        options: [
          t('Supaya animasi lebih cepat', 'To make animations faster'),
          t('Supaya semua pengguna bisa mencapai kontrol', 'So every user can reach the controls'),
          t('Supaya warna lebih cerah', 'To make colors brighter'),
        ],
        correctIndex: 1,
        explanation: t('Aksesibilitas memastikan kontrol bisa dipakai tanpa mouse.', 'Accessibility ensures controls work without a mouse.'),
      },
    ],
  },

  {
    id: 'lm_fe_component',
    trackId: 'lt_frontend',
    title: t('Komponen dan State', 'Components and State'),
    summary: t('Memecah UI menjadi bagian yang bisa dikerjakan bersama.', 'Split UI into pieces the team can work on together.'),
    minutes: 16,
    skillIds: ['sk_react', 'sk_typescript'],
    reading: [
      t(
        'Komponen yang baik memiliki satu tanggung jawab. Kartu proyek hanya menampilkan data; form pengajuan yang mengubah data sebaiknya bukan bagian dari kartu itu. Dengan begitu, dua orang bisa mengerjakan file berbeda tanpa saling menimpa.',
        'A good component has one responsibility. A project card only displays data; the application form that changes data should not live inside that card. This lets two people work on different files without overwriting each other.',
      ),
      t(
        'Simpan state sedekat mungkin dengan tempat ia dipakai. Jika hanya satu form yang butuh nilai input, jangan langsung naikkan ke global state. Gunakan tipe untuk mendefinisikan bentuk data agar kesalahan ketemu saat menulis kode, bukan saat demo.',
        'Keep state as close as possible to where it is used. If only one form needs an input value, do not lift it to global state right away. Use types to define data shapes so mistakes show up while coding, not during the demo.',
      ),
    ],
    quiz: [
      {
        id: 'q_fe_component_1',
        prompt: t('Kapan state perlu dinaikkan ke induk?', 'When should state be lifted to a parent?'),
        options: [
          t('Setiap kali ada input', 'Every time there is an input'),
          t('Saat beberapa komponen perlu nilai yang sama', 'When several components need the same value'),
          t('Saat warna diubah', 'When a color changes'),
        ],
        correctIndex: 1,
        explanation: t('Naikkan state hanya ketika konsumen lebih dari satu.', 'Lift state only when more than one component consumes it.'),
      },
      {
        id: 'q_fe_component_2',
        prompt: t('Manfaat utama TypeScript dalam tim?', 'Main benefit of TypeScript in a team?'),
        options: [
          t('Menghilangkan kebutuhan review', 'Removing the need for review'),
          t('Mendeteksi bentuk data yang salah lebih awal', 'Catching wrong data shapes earlier'),
          t('Memperkecil ukuran gambar', 'Shrinking image size'),
        ],
        correctIndex: 1,
        explanation: t('Tipe membantu komunikasi antar bagian kode.', 'Types help different parts of the code communicate.'),
      },
    ],
  },
  {
    id: 'lm_fe_data',
    trackId: 'lt_frontend',
    title: t('Data, API, dan Error State', 'Data, APIs, and Error States'),
    summary: t('Tampilkan kondisi Loading, Empty, dan Error dengan jujur.', 'Show loading, empty, and error states honestly.'),
    minutes: 14,
    skillIds: ['sk_api', 'sk_typescript'],
    reading: [
      t(
        'Setiap permintaan data punya tiga kondisi yang harus ditampilkan: sedang dimuat, berhasil tetapi kosong, dan gagal. Jika ketiganya terlihat sama seperti halaman putih, pengguna akan mengira aplikasi rusak.',
        'Every data request has three states to show: loading, successful but empty, and failed. If all three look like a blank page, users will assume the app is broken.',
      ),
      t(
        'Pisahkan pengambilan data dari tampilan. Buat satu fungsi yang mengembalikan data atau error, lalu biarkan komponen memilih apa yang dirender. Pola ini memudahkan penggantian sumber data dari demo lokal ke Supabase kelak.',
        'Separate data fetching from presentation. Create one function that returns data or an error, then let the component decide what to render. This pattern makes it easier to swap local demo data for Supabase later.',
      ),
    ],
    quiz: [
      {
        id: 'q_fe_data_1',
        prompt: t('Apa yang harus terjadi saat daftar proyek kosong?', 'What should happen when the project list is empty?'),
        options: [
          t('Menampilkan pesan "Belum ada data"', 'Show an empty-state message'),
          t('Menampilkan spinner selamanya', 'Show a spinner forever'),
          t('Menghapus seluruh halaman', 'Remove the whole page'),
        ],
        correctIndex: 0,
        explanation: t('Empty state adalah hasil sah, bukan kegagalan.', 'An empty state is a valid result, not a failure.'),
      },
      {
        id: 'q_fe_data_2',
        prompt: t('Mengapa memisahkan fungsi ambil data dari komponen penting?', 'Why separate the fetch function from the component?'),
        options: [
          t('Supaya sumber data bisa diganti tanpa mengubah UI', 'So the data source can change without rewriting the UI'),
          t('Supaya komponen lebih besar', 'So the component becomes larger'),
          t('Supaya tidak perlu error state', 'So error states are unnecessary'),
        ],
        correctIndex: 0,
        explanation: t('Pemisahan ini menjaga UI tetap stabil saat backend berubah.', 'This boundary keeps the UI stable when the backend changes.'),
      },
    ],
  },
  {
    id: 'lm_fe_quality',
    trackId: 'lt_frontend',
    title: t('Testing dan Aksesibilitas', 'Testing and Accessibility'),
    summary: t('Sebelum demo, pastikan alur utama masih bekerja.', 'Before the demo, make sure the main flow still works.'),
    minutes: 11,
    skillIds: ['sk_testing', 'sk_accessibility'],
    reading: [
      t(
        'Tes tidak harus rumit. Tulis satu tes untuk alur paling penting: pengguna masuk, melihat proyek, dan mengajukan diri. Jika alur itu rusak, perbaikan kecil di tempat lain tidak terlalu berarti.',
        'Tests do not have to be complex. Write one test for the most important flow: sign in, see a project, apply. If that flow breaks, small fixes elsewhere matter much less.',
      ),
      t(
        'Aksesibilitas dimulai dari hal sederhana: tombol punya label, gambar punya alt text, dan fokus keyboard terlihat. Gunakan warna sebagai tambahan, bukan satu-satunya penanda status — sertakan teks seperti "Disetujui" atau "Ditolak".',
        'Accessibility starts simple: buttons have labels, images have alt text, and keyboard focus is visible. Use color as a supplement, not the only status marker — include text such as "Approved" or "Rejected".',
      ),
    ],
    quiz: [
      {
        id: 'q_fe_quality_1',
        prompt: t('Apa alur yang paling prioritas untuk diuji?', 'Which flow should be tested first?'),
        options: [
          t('Alur utama yang dipakai pengguna', 'The main flow users rely on'),
          t('Semua animasi hover', 'Every hover animation'),
          t('Warna tema saja', 'Theme colors only'),
        ],
        correctIndex: 0,
        explanation: t('Uji hal yang membuat produk gagal jika rusak.', 'Test what makes the product fail if broken.'),
      },
      {
        id: 'q_fe_quality_2',
        prompt: t('Cara yang benar menandai status selain warna?', 'Correct way to mark status besides color?'),
        options: [
          t('Menambahkan ikon atau teks', 'Add an icon or text'),
          t('Menghapus status', 'Remove the status'),
          t('Mengubah font saja', 'Change the font only'),
        ],
        correctIndex: 0,
        explanation: t('Teks atau ikon tetap bisa dipahami pengguna buta warna.', 'Text or icons remain understandable for color-blind users.'),
      },
    ],
  },

  {
    id: 'lm_data_clean',
    trackId: 'lt_data',
    title: t('Menyiapkan Data', 'Preparing the Data'),
    summary: t('Bersihkan dulu sebelum membuat grafik.', 'Clean first, chart later.'),
    minutes: 13,
    skillIds: ['sk_sql', 'sk_data_analysis'],
    reading: [
      t(
        'Data aktivitas kampus biasanya berisi duplikat, tanggal tidak konsisten, dan kategori yang ejaannya berbeda. Sebelum menganalisis, normalkan: seragamkan format tanggal, pilih satu nama untuk setiap kategori, dan simpan data mentah apa adanya.',
        'Campus activity data often contains duplicates, inconsistent dates, and differently spelled categories. Before analyzing, normalize it: standardize date formats, choose one name per category, and keep the raw data intact.',
      ),
      t(
        'Catat setiap keputusan pembersihan dalam catatan kecil. Saat seseorang bertanya mengapa jumlah responden berubah dari 120 menjadi 112, Anda bisa menjawab bahwa 8 baris duplikat dibuang — bukan menebak.',
        'Record every cleaning decision in a short note. When someone asks why respondents dropped from 120 to 112, you can answer that 8 duplicate rows were removed — not guess.',
      ),
    ],
    quiz: [
      {
        id: 'q_data_clean_1',
        prompt: t('Apa yang harus dilakukan terhadap data mentah?', 'What should happen to the raw data?'),
        options: [
          t('Dihapus setelah dibersihkan', 'Delete it after cleaning'),
          t('Disimpan apa adanya sebagai cadangan', 'Keep it intact as a backup'),
          t('Diubah typenya menjadi grafik', 'Convert it into a chart'),
        ],
        correctIndex: 1,
        explanation: t('Data mentah membantu audit saat angka dipertanyakan.', 'Raw data helps auditing when numbers are questioned.'),
      },
      {
        id: 'q_data_clean_2',
        prompt: t('Mengapa catatan pembersihan penting?', 'Why is a cleaning log important?'),
        options: [
          t('Supaya grafik lebih berwarna', 'To make charts more colorful'),
          t('Supaya keputusan bisa dijelaskan kembali', 'So decisions can be explained later'),
          t('Supaya file lebih kecil', 'To make the file smaller'),
        ],
        correctIndex: 1,
        explanation: t('Catatan membuat analisis bisa direproduksi.', 'A log makes the analysis reproducible.'),
      },
    ],
  },
  {
    id: 'lm_data_visual',
    trackId: 'lt_data',
    title: t('Visualisasi yang Jujur', 'Honest Visualization'),
    summary: t('Grafik yang tidak menyesatkan pembaca.', 'Charts that do not mislead the reader.'),
    minutes: 12,
    skillIds: ['sk_data_viz'],
    reading: [
      t(
        'Pilih grafik berdasarkan pertanyaan. Perbandingan antar kategori cocok dengan bar chart; perubahan waktu cocok dengan line chart. Pie chart hanya membantu jika jumlah kategori sedikit dan proporsinya menjadi fokus utama.',
        'Pick a chart based on the question. Comparing categories suits a bar chart; changes over time suit a line chart. A pie chart only helps when there are few categories and proportion is the main point.',
      ),
      t(
        'Jangan memotong sumbu nilai untuk melebih-lebihkan perbedaan. Beri judul yang menyatakan kesimpulan, misalnya "Partisipasi naik 18% setelah orientasi", bukan sekadar "Partisipasi". Sertakan sumber dan periode data.',
        'Do not truncate the value axis to exaggerate differences. Write a title that states the conclusion, such as "Participation rose 18% after orientation", not just "Participation". Include the source and period.',
      ),
    ],
    quiz: [
      {
        id: 'q_data_visual_1',
        prompt: t('Grafik apa yang paling cocok untuk tren mingguan?', 'Best chart for a weekly trend?'),
        options: [t('Line chart', 'Line chart'), t('Pie chart', 'Pie chart'), t('Word cloud', 'Word cloud')],
        correctIndex: 0,
        explanation: t('Line chart menunjukkan perubahan dari waktu ke waktu.', 'A line chart shows change over time.'),
      },
      {
        id: 'q_data_visual_2',
        prompt: t('Judul grafik yang baik sebaiknya…', 'A good chart title should…'),
        options: [
          t('Hanya nama kolom', 'Only the column name'),
          t('Menyatakan kesimpulan utama', 'State the main takeaway'),
          t('Menyembunyikan sumber data', 'Hide the data source'),
        ],
        correctIndex: 1,
        explanation: t('Judul membantu pembaca melihat inti tanpa menebak.', 'A title helps readers see the point without guessing.'),
      },
    ],
  },
  {
    id: 'lm_data_story',
    trackId: 'lt_data',
    title: t('Menyusun Insight', 'Building the Insight'),
    summary: t('Ubah angka menjadi rekomendasi yang bisa dilakukan.', 'Turn numbers into a recommendation people can act on.'),
    minutes: 10,
    skillIds: ['sk_data_analysis', 'sk_writing'],
    reading: [
      t(
        'Struktur sederhana: konteks, temuan, sebab yang mungkin, lalu tindakan. Contoh: "Dari 112 responden, 63% tidak tahu pendaftaran proyek dibuka lewat dashboard. Kemungkinan besar informasi hanya tersebar di grup kelas. Kami merekomendasikan banner di dashboard dan pengingat mingguan."',
        'A simple structure: context, finding, likely cause, then action. For example: "Of 112 respondents, 63% did not know project registration opens on the dashboard. The information likely only spread in class groups. We recommend a dashboard banner and a weekly reminder."',
      ),
      t(
        'Bedakan fakta dari dugaan. Gunakan kata "kemungkinan" untuk hipotesis dan sertakan angka untuk fakta. Pembaca lebih percaya pada rekomendasi yang jelas batasannya daripada kesimpulan yang terdengar pasti tetapi tidak punya bukti.',
        'Separate facts from guesses. Use "likely" for hypotheses and include numbers for facts. Readers trust bounded recommendations more than confident conclusions without evidence.',
      ),
    ],
    quiz: [
      {
        id: 'q_data_story_1',
        prompt: t('Urutan struktur insight yang benar?', 'Correct order of an insight structure?'),
        options: [
          t('Tindakan, temuan, konteks, sebab', 'Action, finding, context, cause'),
          t('Konteks, temuan, sebab, tindakan', 'Context, finding, cause, action'),
          t('Sebab, tindakan, konteks, temuan', 'Cause, action, context, finding'),
        ],
        correctIndex: 1,
        explanation: t('Pembaca perlu konteks lebih dulu sebelum menilai temuan.', 'Readers need context before judging the finding.'),
      },
      {
        id: 'q_data_story_2',
        prompt: t('Bagaimana menyatakan hipotesis dengan jujur?', 'How to state a hypothesis honestly?'),
        options: [
          t('Menggunakan kata "kemungkinan"', 'Use the word "likely"'),
          t('Menyatakannya sebagai fakta pasti', 'State it as a definite fact'),
          t('Menghilangkannya', 'Remove it entirely'),
        ],
        correctIndex: 0,
        explanation: t('Menandai ketidakpastian justru meningkatkan kredibilitas.', 'Marking uncertainty actually increases credibility.'),
      },
    ],
  },
]
