export type Locale = 'en' | 'id'

export const TRANSLATIONS = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Me',
      aboutShort: 'About',
      projects: 'Projects',
      skills: 'Skills',
      contact: 'Contact',
      contactCta: 'Contact Me',
    },
    hero: {
      railRole: 'Frontend Engineer',
      yearsLabel: 'Years experience',
      projectsLabel: 'Featured projects',
      greeting: 'Hello',
      introPrefix: "It's",
      role: 'Software Engineer FrontEnd',
      tagline:
        'I develop internal mobile and web application that help teams work more efficiently and effectively',
      viewLinkedin: 'View LinkedIn',
      downloadCv: 'Download CV',
      scrollDown: 'Scroll down',
    },
    about: {
      eyebrow: 'About',
      title: 'About Me',
      description:
        'A closer look at my background, leadership approach, and craft.',
      introPrefix: "I'm",
      roleSummary: 'FrontEnd Engineer & Tech Lead · 5+ Years Experience',
      fallbackBio:
        'I am a software engineer specializing in frontend experiences with a deep passion for interaction design...',
      facts: [
        {
          key: 'education',
          label: 'Education',
          value: 'B.S. Computer Science',
          meta: 'Universitas Ciputra',
        },
        {
          key: 'location',
          label: 'Location',
          value: 'South Tangerang, Banten',
          meta: 'Indonesia',
        },
        {
          key: 'languages',
          label: 'Languages',
          value: 'Indonesian, English, German',
          meta: 'Multilingual collaboration',
        },
        {
          key: 'focus',
          label: 'Core Focus',
          value: 'Web & Mobile Frontend',
          meta: 'React Native, Next.js & UI systems',
        },
      ],
      letsTalk: "Let's Talk",
      letsConnect: "Let's Connect",
    },
    projects: {
      eyebrow: 'Portfolio',
      title: 'Latest Works',
      description:
        'Selected web and mobile projects built with a focus on performance, usability, and clean engineering.',
      allEyebrow: 'Archive',
      allTitle: 'All Projects',
      allDescription:
        'A complete collection of web and mobile projects built with a focus on performance, usability, and clean engineering.',
      singular: 'project',
      plural: 'projects',
      viewAll: 'View All Projects',
      backToHome: 'Back to Home',
      empty: 'No projects published yet. Check back soon!',
    },
    skills: {
      eyebrow: 'Capabilities',
      title: 'Skills & Expertise',
      description:
        'Core technologies and tools I use daily to craft fast, maintainable web and mobile products.',
      unit: 'technologies',
      empty: 'No skills found. Add some from the admin dashboard!',
    },
    contacts: {
      bannerEyebrow: 'Collaboration',
      bannerTitle: "Got a Vision? Let's Bring It to Life.",
      bannerDescription:
        "Always excited to collaborate on impactful web and mobile products. Reach out and let's build something thoughtful together.",
      bannerSlides: [
        {
          title: "Got a Vision? Let's Bring It to Life.",
          description:
            "Always excited to collaborate on impactful web and mobile products. Reach out and let's build something thoughtful together.",
        },
        {
          title: "Building a Product? Let's Make It Fast.",
          description:
            'From scalable Next.js web apps to React Native mobile experiences, I help teams ship clean, reliable software.',
        },
        {
          title: "Need Frontend Leadership? Let's Connect.",
          description:
            'Open to discussing architecture, UI systems, or hands-on engineering collaboration for your next milestone.',
        },
      ],
      bannerCta: 'Start a Conversation',
      eyebrow: 'Contact',
      title: 'Get In Touch',
      description:
        'Have a project that needs frontend leadership, or simply want to connect? Send a message directly using the form.',
      pillars: [
        {
          key: 'solutions',
          title: 'Future-Proof Solutions',
          description:
            'Scalable architecture built with modern frameworks to grow alongside your product.',
        },
        {
          key: 'performance',
          title: 'Performance First',
          description:
            'Optimized for smooth interactions, fast load times, SEO, and accessibility.',
        },
        {
          key: 'design',
          title: 'User-Centric Design',
          description:
            'Interfaces crafted with clarity and real-world usability at the center.',
        },
      ],
      form: {
        nameLabel: 'Name *',
        namePlaceholder: 'Your Name',
        emailLabel: 'Email *',
        emailPlaceholder: 'you@example.com',
        subjectLabel: 'Subject',
        subjectPlaceholder: 'What is this about?',
        messageLabel: 'Message *',
        messagePlaceholder: 'Tell me about your project or idea...',
        requiredError: 'Please fill in all required fields.',
        invalidEmailError: 'Please enter a valid email address.',
        invalidNameError: 'Please enter a valid name (2–100 characters).',
        invalidMessageError:
          'Message must be between 10 and 3,000 characters.',
        spamError: 'Your message was flagged by our spam filter.',
        captchaError: 'Please complete the human verification check first.',
        rateLimitError:
          'Too many messages sent. Please wait a few minutes before trying again.',
        duplicateError: 'This message was already sent recently.',
        challengeError:
          'Security check could not be verified. Please try submitting again.',
        successMessage:
          'Message sent successfully! I will get back to you soon.',
        errorMessage: 'Failed to send message. Please try again later.',
        sending: 'Sending...',
        submit: 'Send Message',
        verifyTitle: 'Quick Security Check',
        verifyDescription:
          'Complete this quick check to confirm you are human and send your message.',
        verifyLoading: 'Loading verification...',
        verifySending: 'Verified! Sending your message...',
        verifyError:
          'Verification failed to load. Please try again.',
        verifyRetry: 'Try Again',
        verifyCancel: 'Cancel',
        verifyClose: 'Close verification dialog',
      },
    },
    footer: {
      rights: 'All rights reserved.',
      backToTop: 'Back to top',
    },
  },
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang',
      aboutShort: 'Tentang',
      projects: 'Proyek',
      skills: 'Skill',
      contact: 'Kontak',
      contactCta: 'Hubungi Saya',
    },
    hero: {
      railRole: 'Frontend Engineer',
      yearsLabel: 'Tahun pengalaman',
      projectsLabel: 'Proyek pilihan',
      greeting: 'Halo',
      introPrefix: 'Saya',
      role: 'Software Engineer FrontEnd',
      tagline:
        'Saya membuat aplikasi web dan mobile internal agar kerja tim lebih cepat dan efisien',
      viewLinkedin: 'Lihat LinkedIn',
      downloadCv: 'Download CV',
      scrollDown: 'Scroll ke bawah',
    },
    about: {
      eyebrow: 'Tentang',
      title: 'Tentang Saya',
      description:
        'Cerita singkat soal perjalanan karier dan cara saya bekerja.',
      introPrefix: 'Saya',
      roleSummary: 'FrontEnd Engineer & Tech Lead · 5+ Tahun Pengalaman',
      fallbackBio:
        'Saya seorang software engineer yang fokus di pengembangan frontend web dan mobile.',
      facts: [
        {
          key: 'education',
          label: 'Pendidikan',
          value: 'S1 Ilmu Komputer',
          meta: 'Universitas Ciputra',
        },
        {
          key: 'location',
          label: 'Lokasi',
          value: 'Tangerang Selatan, Banten',
          meta: 'Indonesia',
        },
        {
          key: 'languages',
          label: 'Bahasa',
          value: 'Indonesia, Inggris, Jerman',
          meta: 'Komunikasi harian & kerja',
        },
        {
          key: 'focus',
          label: 'Fokus',
          value: 'Frontend Web & Mobile',
          meta: 'React Native, Next.js & UI',
        },
      ],
      letsTalk: 'Mari Ngobrol',
      letsConnect: 'Sosial Media',
    },
    projects: {
      eyebrow: 'Portofolio',
      title: 'Proyek Terbaru',
      description:
        'Beberapa proyek web dan mobile yang pernah saya kerjakan.',
      allEyebrow: 'Arsip',
      allTitle: 'Semua Proyek',
      allDescription:
        'Daftar lengkap proyek web dan mobile yang pernah saya kerjakan.',
      singular: 'proyek',
      plural: 'proyek',
      viewAll: 'Lihat Semua Proyek',
      backToHome: 'Kembali ke Beranda',
      empty: 'Belum ada proyek yang ditampilkan.',
    },
    skills: {
      eyebrow: 'Tech Stack',
      title: 'Skill & Teknologi',
      description: 'Teknologi dan tools yang biasa saya pakai sehari-hari.',
      unit: 'teknologi',
      empty: 'Belum ada skill yang ditambahkan.',
    },
    contacts: {
      bannerEyebrow: 'Kolaborasi',
      bannerTitle: 'Punya ide proyek? Yuk bikin bareng.',
      bannerDescription:
        'Kalau lagi butuh partner buat bangun aplikasi web atau mobile, langsung aja hubungi saya.',
      bannerSlides: [
        {
          title: 'Punya ide proyek? Yuk bikin bareng.',
          description:
            'Kalau lagi butuh partner buat bangun aplikasi web atau mobile, langsung aja hubungi saya.',
        },
        {
          title: 'Butuh web & mobile yang cepat? Yuk diskusi.',
          description:
            'Dari aplikasi Next.js sampai React Native, saya bantu tim merilis produk yang rapi, kencang, dan nyaman dipakai.',
        },
        {
          title: 'Cari partner frontend? Mulai dari sini.',
          description:
            'Terbuka untuk ngobrol soal arsitektur, sistem UI, maupun kolaborasi langsung di proyek kamu berikutnya.',
        },
      ],
      bannerCta: 'Kirim Pesan',
      eyebrow: 'Kontak',
      title: 'Hubungi Saya',
      description:
        'Mau diskusi soal proyek, kerja sama, atau sekadar say hi? Langsung kirim pesan lewat form di sini.',
      pillars: [
        {
          key: 'solutions',
          title: 'Arsitektur Rapi & Skalabel',
          description:
            'Kode ditulis bersih pakai framework modern supaya gampang dikembangkan ke depannya.',
        },
        {
          key: 'performance',
          title: 'Fokus ke Performa',
          description:
            'Cepat dibuka, animasi mulus, SEO rapi, dan nyaman dipakai di semua layar.',
        },
        {
          key: 'design',
          title: 'Nyaman untuk Pengguna',
          description:
            'Tampilan dibuat simpel dan jelas supaya langsung mudah dipakai tanpa ribet.',
        },
      ],
      form: {
        nameLabel: 'Nama *',
        namePlaceholder: 'Nama kamu',
        emailLabel: 'Email *',
        emailPlaceholder: 'nama@email.com',
        subjectLabel: 'Subjek',
        subjectPlaceholder: 'Mau bahas apa?',
        messageLabel: 'Pesan *',
        messagePlaceholder: 'Tulis detail proyek atau pesanmu di sini...',
        requiredError: 'Nama, email, dan pesan wajib diisi ya.',
        invalidEmailError: 'Masukkan alamat email yang valid ya.',
        invalidNameError: 'Nama harus terdiri dari 2–100 karakter yang valid.',
        invalidMessageError: 'Pesan harus terdiri dari 10 hingga 3.000 karakter.',
        spamError: 'Pesan terdeteksi oleh filter anti-spam.',
        captchaError: 'Silakan selesaikan verifikasi keamanan terlebih dahulu.',
        rateLimitError:
          'Terlalu banyak pesan dikirim. Tunggu beberapa menit sebelum mencoba lagi ya.',
        duplicateError: 'Pesan yang sama baru saja terkirim.',
        challengeError:
          'Verifikasi keamanan gagal. Silakan coba kirim ulang ya.',
        successMessage: 'Pesan terkirim! Nanti segera saya balas.',
        errorMessage: 'Gagal mengirim pesan. Coba lagi sebentar lagi ya.',
        sending: 'Mengirim...',
        submit: 'Kirim Pesan',
        verifyTitle: 'Verifikasi Singkat',
        verifyDescription:
          'Selesaikan verifikasi singkat ini untuk memastikan kamu bukan bot sebelum pesan dikirim.',
        verifyLoading: 'Memuat verifikasi...',
        verifySending: 'Terverifikasi! Mengirim pesanmu...',
        verifyError:
          'Verifikasi gagal dimuat. Silakan coba lagi.',
        verifyRetry: 'Coba Lagi',
        verifyCancel: 'Batal',
        verifyClose: 'Tutup dialog verifikasi',
      },
    },
    footer: {
      rights: 'Hak cipta dilindungi.',
      backToTop: 'Ke atas',
    },
  },
} as const

export type TranslationDict = (typeof TRANSLATIONS)[Locale]
