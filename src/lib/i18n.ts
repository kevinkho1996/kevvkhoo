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
      singular: 'project',
      plural: 'projects',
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
        successMessage:
          'Message sent successfully! I will get back to you soon.',
        errorMessage: 'Failed to send message. Please try again later.',
        sending: 'Sending...',
        submit: 'Send Message',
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
      skills: 'Keahlian',
      contact: 'Kontak',
      contactCta: 'Hubungi Saya',
    },
    hero: {
      railRole: 'Frontend Engineer',
      yearsLabel: 'Tahun pengalaman',
      projectsLabel: 'Proyek unggulan',
      greeting: 'Halo',
      introPrefix: 'Saya',
      role: 'Software Engineer FrontEnd',
      tagline:
        'Saya membangun aplikasi web dan mobile internal yang membantu tim bekerja lebih efisien dan efektif',
      viewLinkedin: 'Lihat LinkedIn',
      downloadCv: 'Unduh CV',
      scrollDown: 'Gulir ke bawah',
    },
    about: {
      eyebrow: 'Tentang',
      title: 'Tentang Saya',
      description:
        'Sekilas tentang latar belakang, pendekatan kepemimpinan tim, dan fokus pekerjaan saya.',
      introPrefix: 'Saya',
      roleSummary: 'FrontEnd Engineer & Tech Lead · 5+ Tahun Pengalaman',
      fallbackBio:
        'Saya seorang software engineer yang berfokus pada pengembangan frontend web dan mobile dengan perhatian tinggi pada desain interaksi...',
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
          meta: 'Kolaborasi lintas bahasa',
        },
        {
          key: 'focus',
          label: 'Fokus Utama',
          value: 'Frontend Web & Mobile',
          meta: 'React Native, Next.js & sistem UI',
        },
      ],
      letsTalk: 'Mari Diskusi',
      letsConnect: 'Terhubung',
    },
    projects: {
      eyebrow: 'Portofolio',
      title: 'Karya Terbaru',
      description:
        'Kumpulan proyek web dan mobile pilihan yang dibangun dengan fokus pada performa, kenyamanan pengguna, dan arsitektur bersih.',
      singular: 'proyek',
      plural: 'proyek',
      empty: 'Belum ada proyek yang dipublikasikan. Nantikan segera!',
    },
    skills: {
      eyebrow: 'Keahlian',
      title: 'Keahlian & Teknologi',
      description:
        'Teknologi dan alat utama yang saya gunakan sehari-hari untuk membangun produk web dan mobile yang cepat dan mudah dirawat.',
      unit: 'teknologi',
      empty: 'Belum ada keahlian. Tambahkan melalui dashboard admin!',
    },
    contacts: {
      bannerEyebrow: 'Kolaborasi',
      bannerTitle: 'Punya Ide Menarik? Mari Wujudkan Bersama.',
      bannerDescription:
        'Selalu antusias berkolaborasi pada produk web dan mobile yang berdampak. Hubungi saya dan mari bangun solusi yang tepat guna.',
      bannerCta: 'Mulai Percakapan',
      eyebrow: 'Kontak',
      title: 'Hubungi Saya',
      description:
        'Punya proyek yang membutuhkan kepemimpinan frontend, atau sekadar ingin berkenalan? Kirim pesan langsung melalui formulir ini.',
      pillars: [
        {
          key: 'solutions',
          title: 'Solusi Siap Berkembang',
          description:
            'Arsitektur terukur dengan framework modern agar mudah tumbuh seiring kebutuhan produk.',
        },
        {
          key: 'performance',
          title: 'Performa Utama',
          description:
            'Dioptimalkan untuk animasi halus, waktu muat cepat, SEO, dan aksesibilitas.',
        },
        {
          key: 'design',
          title: 'Berpusat pada Pengguna',
          description:
            'Antarmuka yang dirancang dengan kejelasan dan kemudahan pakai sebagai prioritas.',
        },
      ],
      form: {
        nameLabel: 'Nama *',
        namePlaceholder: 'Nama Anda',
        emailLabel: 'Email *',
        emailPlaceholder: 'anda@contoh.com',
        subjectLabel: 'Subjek',
        subjectPlaceholder: 'Topik pesan Anda',
        messageLabel: 'Pesan *',
        messagePlaceholder: 'Ceritakan tentang proyek atau ide Anda...',
        requiredError: 'Mohon lengkapi semua kolom yang wajib diisi.',
        successMessage:
          'Pesan berhasil terkirim! Saya akan segera menghubungi Anda kembali.',
        errorMessage: 'Gagal mengirim pesan. Silakan coba lagi beberapa saat.',
        sending: 'Mengirim...',
        submit: 'Kirim Pesan',
      },
    },
    footer: {
      rights: 'Seluruh hak cipta dilindungi.',
      backToTop: 'Kembali ke atas',
    },
  },
} as const

export type TranslationDict = (typeof TRANSLATIONS)[Locale]
