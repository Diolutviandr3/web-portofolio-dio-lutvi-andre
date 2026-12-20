// ==================== KONFIGURASI SUPABASE (ADMIN & DATABASE) ====================
// Isi dengan Project URL dan Anon Public Key dari Dashboard Supabase -> Project Settings -> API
const SUPABASE_URL = "https://ipquhfptwulztmeljqyd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_5pJaI37ZFV7x_A8iYDY5zw_z5kF1HRx";
const SUPABASE_BUCKET = "portfolio-assets";

let supabaseClient = null;
let isAdmin = false;
let currentAdminEmail = '';
let dbSeededSections = new Set();

function isSupabaseConfigured() {
    return (
        typeof window.supabase !== 'undefined' &&
        SUPABASE_URL &&
        SUPABASE_ANON_KEY &&
        !SUPABASE_URL.startsWith('YOUR_') &&
        !SUPABASE_ANON_KEY.startsWith('YOUR_')
    );
}

// DAFTAR HALAMAN VALID & JUDUL DOKUMEN UNTUK SPA
const validPages = ['home', 'about', 'skills', 'experiences', 'achievements', 'projects', 'certifications', 'articles', 'contact'];

const pageTitles = {
    home: "Dio Lutvi Andre | Digital Portfolio",
    about: "About Me | Dio Lutvi Andre",
    skills: "Skills | Dio Lutvi Andre",
    experiences: "Experiences | Dio Lutvi Andre",
    achievements: "Achievements | Dio Lutvi Andre",
    projects: "Projects | Dio Lutvi Andre",
    certifications: "Certifications | Dio Lutvi Andre",
    articles: "Articles & Media | Dio Lutvi Andre",
    contact: "Contact | Dio Lutvi Andre"
};

// FUNGSI NAVIGASI YANG DISEMPURNAKAN DENGAN ANIMASI TRANSISI & URL HASH
function showPage(pageId, updateHash = true) {
    if (!validPages.includes(pageId)) {
        pageId = 'home';
    }

    const activePage = document.querySelector('.page-content.page-visible');
    const targetPage = document.getElementById(pageId);
    
    if (!targetPage) return;
    
    // Update active class on nav links (desktop & mobile)
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        link.classList.remove('nav-active');
        if (link.getAttribute('onclick')?.includes(`'${pageId}'`)) {
            link.classList.add('nav-active');
        }
    });

    // Close mobile drawer menu if open
    closeMobileMenu();

    // Update document title secara dinamis
    if (pageTitles[pageId]) {
        document.title = pageTitles[pageId];
    }

    // Update URL hash di address bar tanpa merusak history
    if (updateHash) {
        const currentHash = window.location.hash.replace('#', '');
        if (currentHash !== pageId) {
            history.pushState(null, '', `#${pageId}`);
        }
    }

    if (activePage) {
        if (activePage === targetPage) return;
        
        // Animasi keluar halaman aktif saat ini
        activePage.classList.remove('page-visible');
        
        setTimeout(() => {
            activePage.classList.add('hidden');
            
            // Animasi masuk halaman target
            targetPage.classList.remove('hidden');
            // Trigger reflow to start transition
            targetPage.offsetHeight; 
            targetPage.classList.add('page-visible');
            
            // Re-initialise scroll animations on the newly opened page
            initScrollReveal();
            
            // Run special animations based on page
            if (pageId === 'home') {
                animateCounters();
            }
        }, 300);
    } else {
        // First load
        targetPage.classList.remove('hidden');
        targetPage.offsetHeight;
        targetPage.classList.add('page-visible');
        initScrollReveal();
        
        if (pageId === 'home') {
            animateCounters();
        }
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Mobile Menu Navigation Toggle Logic
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const burger = document.getElementById('burger-icon');
    if (menu && burger) {
        const isOpen = !menu.classList.contains('hidden');
        if (isOpen) {
            closeMobileMenu();
        } else {
            menu.classList.remove('hidden');
            setTimeout(() => {
                menu.classList.remove('opacity-0', '-translate-y-4');
            }, 10);
            burger.innerHTML = '<i class="fas fa-times text-xl"></i>';
            burger.setAttribute('aria-expanded', 'true');
        }
    }
}

function closeMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const burger = document.getElementById('burger-icon');
    if (menu && burger) {
        menu.classList.add('opacity-0', '-translate-y-4');
        burger.innerHTML = '<i class="fas fa-bars text-xl"></i>';
        burger.setAttribute('aria-expanded', 'false');
        setTimeout(() => {
            menu.classList.add('hidden');
        }, 300);
    }
}

// Data Skills (Terkategorisasi)
let skillGroups = [
    {
        category: "Technical Skills",
        icon: "fas fa-code",
        items: ["Front End", "Python", "SQL Database", "Web Design", "UI Design", "SEO Content Writer"]
    },
    {
        category: "Soft Skills & Creative",
        icon: "fas fa-lightbulb",
        items: ["Photography", "Public Speaking", "Event Management", "Leadership", "Teamwork", "Problem Solving", "Volunteer"]
    }
];

// Data Pengalaman Dio Lutvi Andre
let experiences = [
    { 
        title: "Narasumber Seminar Nasional Mahasiswa", 
        org: "Forum Bidikmisi KIP-Kuliah & BKA Universitas Ahmad Dahlan", 
        year: "November 2026", 
        type: "Pengabdian",
        imgUrl: "imgexper/narasumber-kipk-2026.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1H9m-1IvSMqWoIi1xUOobSXCIeDa-NWeL/view?usp=drive_link"
    },
    { 
        title: "Presenter Kompetisi Esai #2 Tingkat Nasional", 
        org: "Biro Kemahasiswaan dan Alumni (BKA) Universitas Ahmad Dahlan", 
        year: "November 2026", 
        type: "Kompetisi",
        imgUrl: "imgexper/presenter-esai-nasional-2026.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1aCG1DijDx9Dvw2y82cU6s6W-EgCIxclA/view?usp=drive_link"
    },
    { 
        title: "Pemateri Mudik Sekolah Sosialisasi PMB UAD 2026", 
        org: "Biro Akademik dan Admisi (BAA) Universitas Ahmad Dahlan", 
        year: "April 2026", 
        type: "Pengabdian",
        imgUrl: "imgexper/pemateri-mudik-sekolah-2026.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1ipnntA3QIEV3PGiwtYSXega82mpxzdRn/view?usp=drive_link"
    },
    { 
        title: "Google Student Ambassador", 
        org: "Team Google Indonesia", 
        year: "2026", 
        type: "Ambassador",
        imgUrl: "imgexper/foto-gsa.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1sH8AAdq1cscdEhBTzeONzPD9l9IKNUKd/view?usp=drive_link",
        postUrl: "https://www.instagram.com/p/DWlfhOxEoxh/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA=="
    },
    { 
        title: "Protokoler Universitas Ahmad Dahlan", 
        org: "Bidang Humas dan Protokol Universitas Ahmad Dahlan", 
        year: "2026", 
        type: "Internship",
        imgUrl: "imgexper/foto-bhp-uad.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1U81GZwLDeFK77qyKF1gM_glmcXBDbMr1/view?usp=drive_link"
    },
    { 
        title: "Sekretaris II Departemen Pengabdian Masyarakat", 
        org: "PKM-Center Universitas Ahmad Dahlan", 
        year: "2025", 
        type: "Organisasi",
        imgUrl: "imgexper/foto-pkmc.jpg", 
        credentialUrl: "https://drive.google.com/file/d/13rLHpwphcU-ZlEth6Era92DtswkVsrDr/view?usp=drive_link"
    },
    { 
        title: "Master of Ceremony P2K FAST", 
        org: "Universitas Ahmad Dahlan", 
        year: "2025", 
        type: "Organisasi",
        imgUrl: "imgexper/foto-mc-p2k.jpg", 
        credentialUrl: "https://drive.google.com/file/d/14F1jiBNZZeGRXIz5e7TRSSi7QosdoyrY/view?usp=drive_link"
    },
    { 
        title: "Narasumber Seminar Mahasiswa Nasional dari Kampus untuk Negeri: Akselerasi SDGs", 
        org: "Nasional - Universitas Ahmad Dahlan", 
        year: "2025", 
        type: "Pengabdian",
        imgUrl: "imgexper/sertifikat-narasumber-seminar-nasional-akselerasi.jpg", 
        credentialUrl: "https://drive.google.com/file/d/16ugaLkSoRzrh24QbYsBBwwAGY33vvxxa/view?usp=drive_link"
    },
    { 
        title: "Volunteer National Student Leaders on Sustainability Meeting", 
        org: "Nasional - UI Green Metric dan Universitas Airlangga", 
        year: "2025", 
        type: "Pengabdian",
        imgUrl: "imgexper/sertifikat-nslsm.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1B6I9RALJTMXs-y_kSQSL-9Whp4VohS0o/view?usp=drive_link"
    },
    { 
        title: "Sahabat Dahlan Muda - P2K FAST", 
        org: "Universitas Ahmad Dahlan", 
        year: "2025", 
        type: "Pengabdian",
        imgUrl: "imgexper/sertifikat-sahabat-dahlan-muda-p2k.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1FbZenOouGj8fnlABpNrfnByE0-vIJwYM/view?usp=drive_link"
    },
    { 
        title: "SEO Content Writer & Web Design Intern", 
        org: "PT Dieng Cyber Indonesia", 
        year: "2024", 
        type: "Internship",
        imgUrl: "imgexper/sertifikat-magang-pt-diengcyber.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1bXF3pL3aKLHG1C6ELJATeblON9zLRDHt/view?usp=drive_link"
    },
    { 
        title: "Pembelajaran Industri BOC Indonesia", 
        org: "BOC Indonesia", 
        year: "2023", 
        type: "Internship",
        imgUrl: "imgexper/sertifikat-ki.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1yD6dl-k4NQPCWevG7d8bIkCNsUsi95iO/view?usp=drive_link"
    },
    { 
        title: "Ketua & Penanggung Jawab Dewan Ambalan", 
        org: "SMKN 1 Wadaslintang", 
        year: "2023", 
        type: "Leadership",
        imgUrl: "imgexper/sertifikat-da.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1YgZhwy57N30OmLYHw3s-0AKN3izV1OH3/view?usp=drive_link"
    },
    { 
        title: "Ketua Rohani Islam", 
        org: "SMKN 1 Wadaslintang", 
        year: "2023", 
        type: "Leadership",
        imgUrl: "imgexper/sertifikat-rohani-islam.jpg", 
        credentialUrl: "https://drive.google.com/file/d/1uRWua00iMAQrfFxHzVkaRB8lHTNQygYV/view?usp=drive_link"
    }
];

// Data Prestasi (Achievements)
let achievements = [
    { 
        title: "Juara 1 Esai Terbaik (Teknologi Kelas I)", 
        event: "Kompetisi Esai #2 Tingkat Nasional — BKA UAD", 
        level: "National", 
        year: "2026",
        credentialUrl: "https://drive.google.com/file/d/1ZSA52nDKL8NOUDBeEEvG5r04F3k_NyaW/view?usp=drive_link"
    },
    { 
        title: "Juara Harapan 1 Presenter (Teknologi Kelas I)", 
        event: "Kompetisi Esai #2 Tingkat Nasional — BKA UAD", 
        level: "National", 
        year: "2026",
        credentialUrl: "https://drive.google.com/file/d/1AHE2TgslUJoAp5V3WYngqUdjLWvHzb3y/view?usp=drive_link"
    },
    { 
        title: "Juara 1 Output Esai (Poster)", 
        event: "Writing Contest FOMUNY — Universitas Negeri Yogyakarta", 
        level: "National", 
        year: "2026",
        credentialUrl: "https://drive.google.com/file/d/15TxEWt2gjkxS36_BxbBeeI5vOILibbBx/view?usp=drive_link"
    },
    { 
        title: "Juara 1 Lomba Esai Nasional", 
        event: "PIKIR 2026 — LKIM-PENA Univ. Muhammadiyah Makassar", 
        level: "National", 
        year: "2026",
        credentialUrl: "https://drive.google.com/file/d/1OfbmMtyN8B7pzCJaY10wXbcX7j2NU__1/view?usp=sharing"
    },
    { 
        title: "Top 18 Mahasiswa Berprestasi Universitas", 
        event: "Universitas Ahmad Dahlan", 
        level: "Lokal", 
        year: "2026",
        credentialUrl: "https://drive.google.com/drive/folders/1zJe4uiqLu4DiKSqGwNRIdz-rkwmCS_5v?usp=drive_link"
    }, 
    { 
        title: "1st Mahasiswa Berprestasi Fakultas Sains dan Teknologi Terapan", 
        event: "Universitas Ahmad Dahlan", 
        level: "Lokal", 
        year: "2026",
        credentialUrl: "https://drive.google.com/drive/folders/1zJe4uiqLu4DiKSqGwNRIdz-rkwmCS_5v?usp=drive_link"
    }, 
    { 
        title: "Rank 2 Best Use of Data/Reference", 
        event: "Ahmad Dahlan International Youth Camp", 
        level: "International", 
        year: "2025",
        credentialUrl: "https://kumparan.com/universitas-ahmad-dahlan/mahasiswa-uad-ukir-prestasi-di-kancah-nasional-dan-global-27J3oLbStf9"
    }, 
    { 
        title: "Rank 3 Dancing Category", 
        event: "International Art Competition", 
        level: "International", 
        year: "2025",
        credentialUrl: "https://drive.google.com/drive/folders/1zJe4uiqLu4DiKSqGwNRIdz-rkwmCS_5v?usp=drive_link"
    }, 
    { 
        title: "3rd Winner Essay Competition", 
        event: "Ahmad Dahlan International Seminar #3", 
        level: "International", 
        year: "2025",
        credentialUrl: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/mahasiswa-uad-sabet-beragam-penghargaan-nasional-dan-internasional"
    }, 
    { 
        title: "1st Place Poster (Technology Category)", 
        event: "National Poster Competition #3", 
        level: "National", 
        year: "2025",
        credentialUrl: "https://drive.google.com/drive/folders/1zJe4uiqLu4DiKSqGwNRIdz-rkwmCS_5v?usp=drive_link"
    }, 
    { 
        title: "1st Place Photography (Negative Space)", 
        event: "National Photography Competition", 
        level: "National", 
        year: "2024",
        credentialUrl: "https://drive.google.com/file/d/1VH4YQvAi2rcUtZ9vULmgAhIPRrKmczHY/view?usp=drive_link"
    }, 
    { 
        title: "2nd Winner Presenter", 
        event: "Ahmad Dahlan Youth Camp", 
        level: "International", 
        year: "2024",
        credentialUrl: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/pengumuman-best-article-dan-best-presenter-adyc-2024"
    }, 
    { 
        title: "3rd Winner Article", 
        event: "Ahmad Dahlan Youth Camp", 
        level: "International", 
        year: "2024",
        credentialUrl: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/pengumuman-best-article-dan-best-presenter-adyc-2024"
    }, 
    { 
        title: "Selected Participant", 
        event: "Raimuna Nasional XII", 
        level: "National", 
        year: "2023",
        credentialUrl: "https://drive.google.com/drive/folders/1zJe4uiqLu4DiKSqGwNRIdz-rkwmCS_5v?usp=drive_link"
    } 
];

// Data Sertifikasi Profesional
let certs = [
    { 
        title: "Pelatihan Penulisan Esai #2 Tahun 2026", 
        issuer: "Nasional - Biro Kemahasiswaan dan Alumni (BKA) UAD", 
        year: "November 2026",
        imgUrl: "imgcertif/pelatihan-esai-bka-2026.jpg",
        credentialUrl: "https://drive.google.com/file/d/10la3C9481fmW13_NHIbuZxa-7CCWmpiO/view?usp=drive_link"
    },
    { 
        title: "Serah Terima Beasiswa & Seminar Pengembangan Soft Skill Mahasiswa", 
        issuer: "Lokal - BKA UAD & Bank Syariah Indonesia (BSI)", 
        year: "November 2026",
        imgUrl: "imgcertif/seminar-softskill-bsi-2026.jpg",
        credentialUrl: "https://drive.google.com/file/d/1hq-QjXh22i_gRLzzy-NFT9xa7ObP1BBx/view?usp=drive_link"
    },
    { 
        title: "Preliminary Samsung Solve for Tomorrow 2026", 
        issuer: "Nasional - Samsung Electronics Indonesia", 
        year: "Juli 2026",
        imgUrl: "imgcertif/samsung-solve-for-tomorrow.jpg",
        credentialUrl: "https://drive.google.com/file/d/1t2L1XIrXXMzkS3Q62gjTwZkXrN8BAGEg/view?usp=drive_link"
    },
    { 
        title: "Gemini Certified Educator", 
        issuer: "Nasional - Google for Education", 
        year: "April 2026",
        imgUrl: "imgcertif/4-google.jpg",
        credentialUrl: "https://edu.google.accredible.com/a3ebc8f5-e7f7-4cac-b482-a529fdd6495b#acc.R04Ttl9L"
    },
    { 
        title: "Gemini Certified Faculty", 
        issuer: "Nasional - Google for Education", 
        year: "April 2026",
        imgUrl: "imgcertif/3-google.jpg",
        credentialUrl: "https://edu.google.accredible.com/50464396-e594-439c-95b6-0fe44d83fc01?key=57eb4ede734141197ee0537797e94f32f2e74ff58da768a5bb4e70c595327e34"
    },
    { 
        title: "Gemini Certified University Student ", 
        issuer: "Nasional - Google for Education", 
        year: "April 2026",
        imgUrl: "imgcertif/2-google.jpg",
        credentialUrl: "https://edu.google.accredible.com/592f7c82-2b45-4469-a948-871de52af3f4#acc.kmTPSctI"
    },
    { 
        title: "Next-Level Google Tools Hacks & Must Have Google Certifications", 
        issuer: "Nasional - Google for Education and Commissioned by Google Indonesia", 
        year: "April 2026",
        imgUrl: "imgcertif/1-google.jpg",
        credentialUrl: "https://drive.google.com/file/d/1xxU8yAzSrUzoVoflcjAVIp0hQt2un25T/view?usp=drive_link"
    },
    { 
        title: "Pengenalan Keamanan Siber", 
        issuer: "Nasional - Cisco Networking Academy & IDCamp", 
        year: "Maret 2026",
        imgUrl: "imgcertif/cybersecurity_certificate.jpg",
        credentialUrl: "https://drive.google.com/file/d/1CimmaU1WwAMSj-eu6E7L0Cj5WpAh8uFo/view?usp=drive_link"
    },
    { 
        title: "Pelatihan GIG Economy untuk Gen z di DIY", 
        issuer: "Nasional - Badan Perencanaan Pembangunan, Riset, dan Inovasi Daerah Daerah Istimewa Yogyakarta", 
        year: "Januari 2026",
        imgUrl: "imgcertif/pelatihan-gig-economy.jpg",
        credentialUrl: "https://drive.google.com/file/d/1OM4AhUarHN-C2bCW-Rz9ZbQq9Nqg7UOa/view?usp=drive_link"
    },
    { 
        title: "Belajar Dasar AI", 
        issuer: "Nasional - Dicoding Indonesia", 
        year: "Januari 2026",
        imgUrl: "imgcertif/sertifikat_course_belajar-dasar-ai.jpg",
        credentialUrl: "https://www.dicoding.com/certificates/0LZ050853X65" 
    },
    { 
        title: "Pelatihan Essai Ahmad Dahlan International Youth Camp", 
        issuer: "International - UAD", 
        year: "Oktober 2025",
        imgUrl: "imgcertif/sertifikat-pelatihan-esai-adiyc.jpg",
        credentialUrl: "https://drive.google.com/file/d/1qarMRnZsmJkGkO0tAbgjEa20HZEd5ScJ/view?usp=sharing"
    },
    { 
        title: "Pelatihan Publikasi Ilmiah", 
        issuer: "Nasional - UAD", 
        year: "Juli 2025",
        imgUrl: "imgcertif/sertifikat-pelatihan-publikasi-ilmiah.jpg",
        credentialUrl: "https://drive.google.com/file/d/1xSTSdcSMIKc1tahBABXCqpOs5dET9E1p/view?usp=sharing" 
    },
    { 
        title: "Branding Product By Canva", 
        issuer: "Nasional - UAD", 
        year: "Mei 2025",
        imgUrl: "imgcertif/sertifikat-branding-product-by-canva.jpg",
        credentialUrl: "https://drive.google.com/file/d/12a4r5CcBA9OPebUXuohhzY2S6W2VibD2/view?usp=drive_link"
    },
    { 
        title: "Training K3 Future Leader Programe TKBT", 
        issuer: "Nasional - Mutiara Mutu Sertifikasi", 
        year: "April 2025",
        imgUrl: "imgcertif/sertifikat-pelatihan-flp.jpg",
        credentialUrl: "https://drive.google.com/file/d/1wU6EC9Ze5ALyX8b5vdpwoIVOzeqwI9L4/view?usp=sharing"
    },
    { 
        title: "Business Model Canvas for Beginners", 
        issuer: "Nasional - UAD", 
        year: "Mei 2025",
        imgUrl: "imgcertif/sertifikat-pelatihan-business-model-canvas.jpg",
        credentialUrl: "https://drive.google.com/file/d/1uDhJ6CMEalUqrS7Se4gIKvsM4q7XHGEs/view?usp=sharing" 
    },
    { 
        title: "Video Kreatif Wirausaha Mahasiswa", 
        issuer: "Nasional - UAD", 
        year: "Mei 2025",
        imgUrl: "imgcertif/sertifikat-pelatihan-video-kreatif-wirausaha-mahasiswa.jpg",
        credentialUrl: "https://drive.google.com/file/d/1L6xOy3ZFX7fatWIPs6ivS8E0FRIgxXkE/view?usp=sharing" 
    },
    { 
        title: "Maxy Talks", 
        issuer: "Nasional - Maxy Academy", 
        year: "April 2025",
        imgUrl: "imgcertif/sertifikat-maxy-talks.jpg",
        credentialUrl: "https://drive.google.com/file/d/10kDDlg6KJoJtv9s6ph5pT1rC4jRH_DQW/view?usp=drive_link" 
    },
    { 
        title: "Future Entrepreneur Summit", 
        issuer: "Nasional - FESt Management & BEM-KM UMY & BEM-KM FPB UMY", 
        year: "Desember 2024",
        imgUrl: "imgcertif/certificate-future-entrepreneur-summit.jpg",
        credentialUrl: "https://drive.google.com/file/d/1idCxIJOAKgvFb809la1TVgRVD2S-_gNF/view?usp=sharing" 
    },
    { 
        title: "Training Public Speaking ", 
        issuer: "Nasional - GROW PROJECT & BEM-KM UMY & BEM-KM FPB UMY", 
        year: "Desember 2024",
        imgUrl: "imgcertif/certificate-training-public-speaking.jpg",
        credentialUrl: "https://drive.google.com/file/d/1iCfAkH3UwUNb5ocQPVh92SBR_Wr7_mfQ/view?usp=sharing" 
    },
    { 
        title: "FEST GOROWORLD ASIA FUTUREPRENEUR SELECTION PROGRAM", 
        issuer: "Nasional - FESt Goroworld & BEM-KM UMY & BEM-KM FPB UMY", 
        year: "Desember 2024",
        imgUrl: "imgcertif/certificate-FEST-GOROWORLD-ASIA.jpg",
        credentialUrl: "https://drive.google.com/file/d/11FSKJ_FXQpszRjAM-XxpQrSEWmxg2kvD/view?usp=drive_link" 
    },
    { 
        title: "Training Entrepreneurship", 
        issuer: "Nasional - FESt Management & BEM-KM UMY & BEM-KM FPB UMY", 
        year: "Desember 2024",
        imgUrl: "imgcertif/certificate-entrepreneurship.jpg",
        credentialUrl: "https://drive.google.com/file/d/1G1X6gz0y5ZcAe92lOPoUQRgIGAVYmd53/view?usp=drive_link" 
    },
    { 
        title: "International Conference Educations", 
        issuer: "International - BEM FKIP UAD", 
        year: "November 2024",
        imgUrl: "imgcertif/Sertifikat-ICE.jpg",
        credentialUrl: "https://drive.google.com/file/d/1maYRJjzVdljlKnVoH8T3bOmhWGXhCkNO/view?usp=drive_link" 
    },
    { 
        title: "Motret Dasar", 
        issuer: "Nasional - Kelas Belajar Motret & UAD", 
        year: "November 2024",
        imgUrl: "imgcertif/sertifikat-kompetisi-motret.jpg",
        credentialUrl: "https://drive.google.com/file/d/1VH4YQvAi2rcUtZ9vULmgAhIPRrKmczHY/view?usp=drive_link" 
    },
    { 
        title: "Uji Kompetensi Keahlian Rekayasa Perangkat Lunak", 
        issuer: "Lokal - SMKN 1 Wadaslintang", 
        year: "April 2024",
        imgUrl: "imgcertif/sertifikat-ukk.jpg",
        credentialUrl: "https://drive.google.com/file/d/1okRc8GTp4Y2-W3JceAwSKclNQ27Hfv-a/view?usp=drive_link" 
    }
];

// Data Artikel Ilmiah / Berita
let articles = [
    { 
        title: "Terpilih menjadi Google Student Ambassador", 
        event: "Google Student Ambassador Program",
        year: "2026",
        link: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/mahasiswa-uad-tembus-gsa-2026"
    },
    { 
        title: "1st Presenter", 
        event: "Ahmad Dahlan International Youth Camp #3", 
        year: "2025",
        link: "https://news.uad.ac.id/mahasiswa-uad-borong-penghargaan-di-kompetisi-nasional-hingga-internasional/"
    },
    { 
        title: "Rank 2 Best Use of Data/Reference", 
        event: "Ahmad Dahlan International Youth Camp #3", 
        year: "2025",
        link: "https://kumparan.com/universitas-ahmad-dahlan/mahasiswa-uad-ukir-prestasi-di-kancah-nasional-dan-global-27J3oLbStf9"
    },
    { 
        title: "3rd Winner Essay", 
        event: "Ahmad Dahlan International Seminar #3", 
        year: "2025",
        link: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/mahasiswa-uad-sabet-beragam-penghargaan-nasional-dan-internasional"
    },
    { 
        title: "Honorable Mention 1st Presenter", 
        event: "Ahmad Dahlan International Seminar #3", 
        year: "2025",
        link: "https://www.kompasiana.com/universitasahmaddahlan/69f2cfc8c925c411bb2ec642/mahasiswa-uad-borong-prestasi-nasional-hingga-internasional"
    },
    { 
        title: "Juara Output Essay Nasional", 
        event: "Witing Contest Family of Mahasiswa KIP-K UNY", 
        year: "2025",
        link: "https://news.uad.ac.id/mahasiswa-uad-borong-penghargaan-di-kompetisi-nasional-hingga-internasional/"
    },
    { 
        title: "Delegasi dan Finalis", 
        event: "The 5th National Student Leaders on Sustainability Meeting oleh UI GreenMetric dan Universitas Airlangga", 
        year: "2025",
        link: "https://www.instagram.com/p/DPG1Rc8ku0H/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA=="
    },
    { 
        title: "2nd Winner Presenter", 
        event: "Ahmad Dahlan Youth Camp #2", 
        year: "2024",
        link: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/pengumuman-best-article-dan-best-presenter-adyc-2024"
    },
    { 
        title: "3rd Winner Article", 
        event: "Ahmad Dahlan Youth Camp #2", 
        year: "2024",
        link: "https://lldikti5.kemdiktisaintek.go.id/home/detailpost/pengumuman-best-article-dan-best-presenter-adyc-2024"
    }
];

// Data Projects (Technical Projects)
let projects = [
    {
        title: "Website Resmi Padukuhan Kebonagung",
        desc: "Platform portal informasi dan layanan digital resmi Padukuhan Kebonagung, Tridadi, Sleman, D.I. Yogyakarta. Berfungsi untuk transparansi kegiatan warga, publikasi agenda kemasyarakatan, potensi lokal, serta pelayanan administrasi digital.",
        tags: ["Front End", "Back End", "Web Development", "Management"],
        icon: "fas fa-globe",
        year: "2026",
        role: "Front End, Back End, & Pengelola",
        githubUrl: "",
        webUrl: "https://jelajah-kebonagung.vercel.app/"
    },
    {
        title: "Asem Dream Team Manager",
        desc: "Aplikasi web manajemen tim kolaboratif (Dream Team Manager) yang dirancang khusus untuk memantau performa, koordinasi tugas, dan kolaborasi tim akademik maupun pengembangan secara terpadu.",
        tags: ["React", "Vite", "Tailwind CSS", "ESLint"],
        icon: "fas fa-users-gear",
        year: "2026",
        role: "Front End & UI Designer",
        githubUrl: "https://github.com/Diolutviandr3/Asem-Dream-Team-Manager"
    },
    {
        title: "E-Recycle Platform",
        desc: "Platform digital pengelolaan sampah anorganik yang menghubungkan pengguna dengan pengepul terdekat. Fitur meliputi jadwal penjemputan sampah, harga pasar real-time, dan sistem poin reward.",
        tags: ["HTML5", "CSS3", "JavaScript", "Responsive Design"],
        icon: "fas fa-recycle",
        year: "2025",
        role: "Front End, Back End, & UI Designer",
        githubUrl: "https://github.com/Diolutviandr3/E-Recycle"
    },
    {
        title: "DENTECH - Prediksi DBD DIY",
        desc: "Aplikasi analisis dan prediksi penyebaran penyakit Demam Berdarah Dengue (DBD) di Daerah Istimewa Yogyakarta berbasis data cuaca real-time yang bersumber dari BMKG & BPBD.",
        tags: ["HTML5", "CSS3", "JavaScript", "Data Visualization"],
        icon: "fas fa-laptop-medical",
        year: "2025",
        role: "Front End, Back End, & UI Designer",
        githubUrl: "https://github.com/Diolutviandr3/dentech-app"
    },
    {
        title: "Selaras Truck System Dashboard",
        desc: "Dashboard sistem pemantauan real-time untuk inovasi truk sampah hibrida pintar (Smart Hybrid) yang dilengkapi sistem sensor pendeteksi, pemilah, dan penghancur sampah terintegrasi.",
        tags: ["HTML5", "CSS3", "JavaScript", "IoT Integration"],
        icon: "fas fa-truck-ramp-box",
        year: "2025",
        role: "Front End, Back End, & UI Designer",
        githubUrl: "https://github.com/Diolutviandr3/Selaras-Truck_Universitas-Ahmad-Dahlan"
    },
    {
        title: "iBIN - Inovasi Tempat Sampah Cerdas",
        desc: "Sistem dashboard monitoring tempat sampah pintar berbasis IoT untuk pengelolaan sampah kota (Municipal Solid Waste). Menampilkan data sensor kapasitas wadah, pemilahan jenis sampah otomatis (plastik, logam, organik), dan konektivitas WiFi.",
        tags: ["HTML5", "CSS3", "JavaScript", "IoT", "Dashboard"],
        icon: "fas fa-trash-can-arrow-up",
        year: "2025",
        role: "Front End, Back End, & UI Designer",
        githubUrl: "https://github.com/Diolutviandr3/iBIN-Inovasi-Tempat-Sampah-Cerdas"
    },
    {
        title: "DED-Kost - Kost Finder",
        desc: "Aplikasi web pencarian dan manajemen kamar kos (boarding house) di Indonesia. Membantu mahasiswa/pencari kos menemukan hunian terbaik dengan filter fasilitas, harga, dan lokasi terintegrasi.",
        tags: ["React", "Vite", "Tailwind CSS", "Shadcn UI"],
        icon: "fas fa-house-chimney-window",
        year: "2024",
        role: "Front End",
        githubUrl: "https://github.com/inthumaktics/DED-kost_Project_TEKWEB"
    },
    {
        title: "ReFocus App",
        desc: "Aplikasi asisten produktivitas digital berbasis Flutter yang dirancang untuk melacak waktu layar (screen time), membatasi kecanduan media sosial, serta melatih kedisiplinan diri secara interaktif melalui metode gamifikasi.",
        tags: ["Flutter", "Dart", "Android", "iOS", "Gamification"],
        icon: "fas fa-clock-rotate-left",
        year: "2025",
        role: "Front End",
        githubUrl: "https://github.com/Refocus-Team/ReFocus"
    },
    {
        title: "NUSA Project",
        desc: "Pengembangan logo dan identitas visual komprehensif untuk brand Nusantara. Fokus pada pembuatan aset grafis modern yang mencerminkan keragaman budaya Indonesia dengan pendekatan visual minimalis dan futuristik.",
        tags: ["Design", "Branding", "Creative"],
        icon: "fas fa-crop-simple",
        year: "2025",
        role: "Brand Identity Designer",
        githubUrl: ""
    },
    {
        title: "Food Business Innovation",
        desc: "Proyek inkubasi bisnis pangan inovatif yang berfokus pada pemanfaatan Talas Pratama sebagai bahan utama. Mengembangkan visual marketing, branding, kemasan produk, dan strategi pemasaran terpadu.",
        tags: ["Business", "Innovation", "Visual Design"],
        icon: "fas fa-seedling",
        year: "2025",
        role: "Creative Business Incubation",
        githubUrl: ""
    }
];

// Snapshot data bawaan untuk fallback & migrasi awal ke Supabase
const defaultPortfolioSnapshot = {
    skills: JSON.parse(JSON.stringify(skillGroups)),
    experiences: JSON.parse(JSON.stringify(experiences)),
    achievements: JSON.parse(JSON.stringify(achievements)),
    certifications: JSON.parse(JSON.stringify(certs)),
    articles: JSON.parse(JSON.stringify(articles)),
    projects: JSON.parse(JSON.stringify(projects))
};

function getAdminCardActionsHTML(section, index) {
    const hiddenClass = isAdmin ? '' : 'hidden';
    return `
        <div class="admin-only ${hiddenClass} flex items-center gap-1.5 ml-auto">
            <button type="button" onclick="event.stopPropagation(); openAdminModal('${section}', ${index})" title="Edit"
                class="w-6 h-6 rounded-md bg-zinc-800 hover:bg-blue-600/30 text-zinc-300 hover:text-blue-400 border border-zinc-700/60 flex items-center justify-center transition text-[10px]">
                <i class="fas fa-pen"></i>
            </button>
            <button type="button" onclick="event.stopPropagation(); deletePortfolioItem('${section}', ${index})" title="Hapus"
                class="w-6 h-6 rounded-md bg-zinc-800 hover:bg-red-600/30 text-zinc-300 hover:text-red-400 border border-zinc-700/60 flex items-center justify-center transition text-[10px]">
                <i class="fas fa-trash"></i>
            </button>
        </div>`;
}

// FILTERING & SEARCH LOGIC UNTUK SERTIFIKASI & PROYEK
let currentCertFilter = 'Semua';
let currentCertSearch = '';
let currentProjectSearch = '';

function setCertFilter(filter) {
    currentCertFilter = filter;
    
    // Update filter buttons UI
    const buttons = document.querySelectorAll('.cert-filter-btn');
    buttons.forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white', 'border-blue-600');
        btn.classList.add('bg-zinc-900', 'text-zinc-400', 'border-zinc-800', 'hover:border-zinc-700');
        
        if (btn.innerText.trim().toLowerCase() === filter.toLowerCase()) {
            btn.classList.add('bg-blue-600', 'text-white', 'border-blue-600');
            btn.classList.remove('bg-zinc-900', 'text-zinc-400', 'border-zinc-800');
        }
    });

    renderCertifications();
}

function setCertSearch(query) {
    currentCertSearch = query.trim().toLowerCase();
    renderCertifications();
}

function setProjectSearch(query) {
    currentProjectSearch = query.trim().toLowerCase();
    renderProjects();
}

// RENDER SERTIFIKASI SECARA DYNAMIC DENGAN FILTER & PENCARIAN
function renderCertifications() {
    const certDiv = document.getElementById('cert-render');
    if (!certDiv) return;

    certDiv.className = "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4.5";
    certDiv.innerHTML = '';
    
    const filteredCerts = certs.filter(item => {
        const issuerLower = item.issuer.toLowerCase();
        let matchesCategory = true;

        if (currentCertFilter === 'Internasional') {
            matchesCategory = issuerLower.includes('international') || issuerLower.includes('internasional');
        } else if (currentCertFilter === 'Nasional') {
            matchesCategory = issuerLower.includes('nasional') || (!issuerLower.includes('international') && !issuerLower.includes('internasional') && !issuerLower.includes('lokal'));
        } else if (currentCertFilter === 'Lokal') {
            matchesCategory = issuerLower.includes('lokal');
        }

        if (!matchesCategory) return false;

        if (currentCertSearch) {
            const haystack = `${item.title} ${item.issuer} ${item.year}`.toLowerCase();
            return haystack.includes(currentCertSearch);
        }

        return true;
    });

    if (filteredCerts.length === 0) {
        certDiv.innerHTML = `
            <div class="col-span-full py-12 text-center text-zinc-500 text-sm">
                <i class="fas fa-certificate text-3xl mb-3 opacity-50 block"></i>
                Tidak ada sertifikasi yang cocok dengan filter atau kata kunci pencarian.
            </div>`;
        return;
    }

    filteredCerts.forEach((item, index) => {
        const origIndex = certs.indexOf(item);
        certDiv.innerHTML += `
            <div class="glass-card tilt-element rounded-xl sm:rounded-2xl overflow-hidden group flex flex-col justify-between reveal delay-${(index % 3) * 100}">
                <div>
                    <div onclick="openCertLightbox(${origIndex})" title="Klik untuk perbesar sertifikat" class="h-28 sm:h-36 md:h-40 overflow-hidden bg-zinc-950 relative border-b border-zinc-800/50 cursor-pointer">
                        <img src="${item.imgUrl}" alt="${item.title}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-700">
                        <div class="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-60"></div>
                        <span class="absolute bottom-2 right-2 w-7 h-7 rounded-lg bg-zinc-950/75 border border-zinc-700/50 text-zinc-300 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <i class="fas fa-expand text-[10px]"></i>
                        </span>
                    </div>
                    <div class="p-3 sm:p-4">
                        <span class="text-[8px] sm:text-[9px] font-bold tracking-widest text-blue-500 uppercase line-clamp-1">
                            ${item.issuer.split(' - ')[0] || 'Sertifikasi'}
                        </span>
                        <h4 class="font-bold text-white text-xs sm:text-sm mt-1 line-clamp-2 leading-snug group-hover:text-blue-400 transition-colors">${item.title}</h4>
                        <p class="text-[10px] sm:text-xs text-zinc-500 mt-1 sm:mt-1.5 flex items-center gap-1">
                            <i class="far fa-calendar-alt text-[9px]"></i> ${item.year}
                        </p>
                    </div>
                </div>
                <div class="px-3 sm:px-4 pb-3 sm:pb-4 pt-1">
                    <div class="border-t border-zinc-850 pt-2.5 flex items-center justify-between gap-2">
                        <a href="${item.credentialUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-blue-500 hover:text-blue-400 transition-all hover:translate-x-0.5">
                            Kredensial <i class="fas fa-arrow-up-right-from-square text-[8px] sm:text-[9px]"></i>
                        </a>
                        ${getAdminCardActionsHTML('certifications', origIndex)}
                    </div>
                </div>
            </div>`;
    });

    // Re-initialize reveals since new elements were injected
    initScrollReveal();
}

// RENDER ALL DATA
function renderAll() {
    // 1. Render Skills (Terkategorisasi)
    const skillDiv = document.getElementById('skills-render');
    if (skillDiv) {
        skillDiv.className = "grid md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full";
        skillDiv.innerHTML = '';
        skillGroups.forEach((group, gIndex) => {
            const pillsHTML = group.items.map((s, sIndex) => `
                <span class="bg-zinc-950/70 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold border border-zinc-800 hover:border-blue-500/50 hover:text-white transition-all cursor-default shadow-sm inline-flex items-center gap-2">
                    <span>${s}</span>
                    <button type="button" onclick="deleteSkillItem(${gIndex}, ${sIndex})" title="Hapus skill" class="admin-only ${isAdmin ? '' : 'hidden'} text-zinc-500 hover:text-red-400 text-[10px]">
                        <i class="fas fa-times"></i>
                    </button>
                </span>`).join('');

            skillDiv.innerHTML += `
                <div class="glass-card p-5 sm:p-6 rounded-2xl reveal delay-${gIndex * 100}">
                    <div class="flex items-center gap-2.5 mb-4 pb-3 border-b border-zinc-850">
                        <div class="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center text-xs">
                            <i class="${group.icon}"></i>
                        </div>
                        <h3 class="text-sm sm:text-base font-bold text-white tracking-tight">${group.category}</h3>
                    </div>
                    <div class="flex flex-wrap gap-2.5">
                        ${pillsHTML}
                    </div>
                </div>`;
        });
    }

    // 2. Render Experiences (2 kolom di mobile, compact cards)
    const expDiv = document.getElementById('experience-render');
    if (expDiv) {
        expDiv.className = "grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4.5";
        expDiv.innerHTML = ''; 
        
        experiences.forEach((item, index) => {
            expDiv.innerHTML += `
                <div class="glass-card tilt-element rounded-xl sm:rounded-2xl overflow-hidden p-3 sm:p-4 md:p-5 flex flex-col justify-between group reveal delay-${(index % 2) * 100}">
                    <div>
                        <div onclick="openExpLightbox(${index})" title="Klik untuk perbesar foto" class="w-full h-24 sm:h-32 md:h-36 rounded-lg overflow-hidden bg-zinc-950 mb-2.5 relative border border-zinc-800/80 shadow-sm cursor-pointer">
                            <img src="${item.imgUrl}" alt="${item.title}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                            <span class="absolute top-2 left-2 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider bg-zinc-950/85 backdrop-blur-md text-blue-400 rounded-md border border-blue-500/20">
                                ${item.type}
                            </span>
                            <span class="absolute bottom-2 right-2 w-6 h-6 rounded-md bg-zinc-950/75 border border-zinc-700/50 text-zinc-300 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <i class="fas fa-expand text-[9px]"></i>
                            </span>
                        </div>
                        <h3 class="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">${item.title}</h3>
                        <p class="text-[10px] sm:text-xs text-zinc-400 mt-1 line-clamp-1 font-medium">${item.org}</p>
                        <p class="text-[9px] sm:text-[10px] text-zinc-500 mt-0.5 flex items-center gap-1">
                            <i class="far fa-calendar-alt text-[8px] sm:text-[9px]"></i> ${item.year}
                        </p>
                    </div>

                    <div class="mt-3 pt-2.5 border-t border-zinc-850 flex flex-wrap items-center gap-2">
                        <a href="${item.credentialUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-blue-500 hover:text-blue-400 transition-all hover:translate-x-0.5">
                            <i class="fas fa-certificate text-[9px] sm:text-[10px]"></i> Kredensial
                        </a>
                        ${item.postUrl ? `
                        <a href="${item.postUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[9px] sm:text-[11px] font-medium text-zinc-400 hover:text-white transition-all hover:translate-x-0.5">
                            <i class="fab fa-instagram text-[10px] text-pink-500"></i> Publikasi
                        </a>` : ''}
                        ${getAdminCardActionsHTML('experiences', index)}
                    </div>
                </div>`;
        });
    }

    // 3. Render Achievements (2 kolom di mobile, compact cards)
    const achDiv = document.getElementById('achievement-render');
    if (achDiv) {
        achDiv.className = "grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4.5";
        achDiv.innerHTML = ''; 

        achievements.forEach((item, index) => {
            const isInternational = item.level === 'International';
            achDiv.innerHTML += `
                <div class="glass-card tilt-element p-3 sm:p-4.5 rounded-xl sm:rounded-2xl relative overflow-hidden group flex flex-col justify-between reveal delay-${(index % 2) * 100}">
                    <!-- Glow background effect inside card on hover -->
                    <div class="absolute -right-16 -top-16 w-28 h-28 bg-blue-600/5 rounded-full blur-2xl group-hover:bg-blue-600/10 transition-all duration-500"></div>
                    
                    <div>
                        <div class="flex items-start gap-2 sm:gap-3 mb-2 sm:mb-2.5">
                            <div class="p-1.5 sm:p-2 bg-blue-600/10 rounded-lg sm:rounded-xl text-blue-400 border border-blue-500/10 group-hover:bg-blue-600/20 group-hover:text-blue-300 transition-colors flex-shrink-0">
                                <i class="fas fa-trophy text-xs sm:text-base"></i>
                            </div>
                            <div class="flex-1 min-w-0">
                                <span class="text-[8px] sm:text-[9px] font-bold ${isInternational ? 'text-amber-400 bg-amber-400/10 border-amber-500/20' : 'text-zinc-400 bg-zinc-800/40 border-zinc-700/20'} px-1.5 py-0.5 rounded border uppercase tracking-wider inline-block">
                                    ${item.level}
                                </span>
                                <h3 class="text-xs sm:text-sm font-bold text-white mt-1 group-hover:text-blue-400 transition-colors leading-snug line-clamp-2">${item.title}</h3>
                            </div>
                        </div>
                        
                        <p class="text-[10px] sm:text-xs text-zinc-400 font-medium line-clamp-1">${item.event} • ${item.year}</p>
                    </div>
                    
                    <div class="mt-3 pt-2.5 border-t border-zinc-850 flex items-center justify-between gap-2">
                        <a href="${item.credentialUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-blue-500 hover:text-blue-400 transition-all hover:translate-x-0.5">
                            <i class="fas fa-certificate text-[9px] sm:text-[10px]"></i> Sertifikat <i class="fas fa-chevron-right text-[7px] opacity-70 ml-0.5"></i>
                        </a>
                        ${getAdminCardActionsHTML('achievements', index)}
                    </div>
                </div>`;
        });
    }

    // 4. Render Certifications (First load, filter 'Semua')
    renderCertifications();

    // 5. Render Articles (2 kolom di mobile, compact cards)
    const artDiv = document.getElementById('article-render');
    if (artDiv) {
        artDiv.className = "grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4.5";
        artDiv.innerHTML = ''; 
        articles.forEach((item, index) => {
            artDiv.innerHTML += `
                <div class="border-l-2 sm:border-l-4 border-blue-500 p-3 sm:p-4 bg-zinc-900/30 rounded-r-xl sm:rounded-r-2xl border-y border-r border-zinc-800/40 hover:border-blue-500/40 hover:bg-zinc-900/60 transition-all duration-300 flex flex-col justify-between reveal delay-${(index % 2) * 100}">
                    <div>
                        <h4 class="font-bold text-white text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-blue-400 transition-colors">${item.title}</h4>
                        <p class="text-[10px] sm:text-xs text-zinc-400 font-medium mt-1 line-clamp-1">${item.event} • ${item.year}</p>
                    </div>
                    <div class="mt-2.5 pt-2 border-t border-zinc-850/60 flex items-center justify-between gap-2">
                        <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-blue-500 hover:text-blue-400 transition-all hover:translate-x-0.5">
                            Lihat Berita <i class="fas fa-arrow-up-right-from-square text-[8px] sm:text-[9px]"></i>
                        </a>
                        ${getAdminCardActionsHTML('articles', index)}
                    </div>
                </div>`;
        });
    }

    // 6. Render Projects (2 kolom di mobile, compact cards + Search)
    renderProjects();
}

function renderProjects() {
    const projectDiv = document.getElementById('project-render');
    if (!projectDiv) return;

    projectDiv.className = "grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4.5";
    projectDiv.innerHTML = '';

    const filteredProjects = projects.filter(item => {
        if (!currentProjectSearch) return true;
        const haystack = `${item.title} ${item.desc} ${item.role || ''} ${item.year} ${item.tags.join(' ')}`.toLowerCase();
        return haystack.includes(currentProjectSearch);
    });

    if (filteredProjects.length === 0) {
        projectDiv.innerHTML = `
            <div class="col-span-full py-12 text-center text-zinc-500 text-sm">
                <i class="fas fa-folder-open text-3xl mb-3 opacity-50 block"></i>
                Tidak ada proyek yang cocok dengan kata kunci pencarian.
            </div>`;
        return;
    }

    filteredProjects.forEach((item, index) => {
        const origIndex = projects.indexOf(item);
        let tagsHTML = '';
        item.tags.forEach(t => {
            tagsHTML += `<span class="text-[8px] sm:text-[9px] font-medium bg-zinc-850 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-800">${t}</span>`;
        });

        let linkHTML = '';
        if (item.webUrl) {
            linkHTML += `
                <a href="${item.webUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-blue-500 hover:text-blue-400 transition-all hover:translate-x-0.5">
                    Kunjungi Web <i class="fas fa-arrow-up-right-from-square text-[8px] sm:text-[9px]"></i>
                </a>`;
        }
        if (item.githubUrl) {
            linkHTML += `
                <a href="${item.githubUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-blue-500 hover:text-blue-400 transition-all hover:translate-x-0.5">
                    GitHub <i class="fab fa-github"></i>
                </a>`;
        }
        if (!linkHTML) {
            linkHTML = `
                <span class="text-[9px] sm:text-[10px] text-zinc-500 flex items-center gap-1">
                    <i class="fas fa-circle-check text-blue-500/80 text-[8px]"></i> Active Project
                </span>`;
        }

        let roleHTML = '';
        if (item.role) {
            roleHTML = `
                <p class="text-[8px] sm:text-[9px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
                    Peran: <span class="text-blue-400">${item.role}</span>
                </p>`;
        }

        projectDiv.innerHTML += `
            <div class="glass-card tilt-element p-3 sm:p-4.5 rounded-xl sm:rounded-2xl relative overflow-hidden group flex flex-col justify-between reveal delay-${(index % 2) * 100}">
                <!-- Glow background effect inside card on hover -->
                <div class="absolute -right-16 -top-16 w-28 h-28 bg-blue-600/5 rounded-full blur-2xl group-hover:bg-blue-600/10 transition-all duration-500"></div>
                
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/10 flex items-center justify-center text-xs sm:text-sm group-hover:bg-blue-600/20 group-hover:text-blue-300 transition-colors">
                            <i class="${item.icon}"></i>
                        </div>
                        <span class="text-[10px] sm:text-xs text-zinc-500 font-bold">${item.year}</span>
                    </div>
                    
                    <h3 class="text-xs sm:text-sm md:text-base font-bold text-white mt-1 group-hover:text-blue-400 transition-colors leading-snug line-clamp-1 sm:line-clamp-2">${item.title}</h3>
                    
                    <div class="mt-1 mb-2">
                        ${roleHTML}
                        <p class="text-[10px] sm:text-xs text-zinc-400 leading-relaxed line-clamp-3 sm:line-clamp-4 text-left">${item.desc}</p>
                    </div>
                    
                    <div class="flex flex-wrap gap-1 mb-2.5">
                        ${tagsHTML}
                    </div>
                </div>
                
                <div class="border-t border-zinc-850 pt-2 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-3">${linkHTML}</div>
                    ${getAdminCardActionsHTML('projects', origIndex)}
                </div>
            </div>`;
    });

    initScrollReveal();
}

// ANIMASI ROLL-UP ANGKA DI HERO STATS (OTOMATIS DIHITUNG DARI DATA ARRAY)
function animateCounters() {
    const statsGrid = document.querySelector('#home .grid');
    if (!statsGrid) return;
    
    // Set target numbers secara dinamis berdasarkan jumlah item dari masing-masing halaman
    const counters = [
        { id: 'counter-certs', target: certs.length, suffix: '+' },
        { id: 'counter-projects', target: projects.length, suffix: '+' },
        { id: 'counter-years', target: experiences.length, suffix: '+' },
        { id: 'counter-achievements', target: achievements.length, suffix: '+' }
    ];

    counters.forEach(c => {
        const el = document.getElementById(c.id);
        if (!el) return;
        
        // Jika sudah pernah dianimasikan, pastikan angka tetap sinkron dengan target terbaru
        if (el.dataset.animated === 'true') {
            el.innerText = `${c.target}${c.suffix}`;
            return;
        }

        if (c.target <= 0) {
            el.innerText = `0${c.suffix}`;
            el.dataset.animated = 'true';
            return;
        }

        let current = 0;
        const duration = 1200; // ms
        const steps = c.target;
        const stepTime = Math.max(Math.floor(duration / steps), 20);
        
        el.innerText = `0${c.suffix}`;
        el.dataset.animated = 'true';
        
        const timer = setInterval(() => {
            current += 1;
            el.innerText = `${current}${c.suffix}`;
            if (current >= c.target) {
                clearInterval(timer);
                el.innerText = `${c.target}${c.suffix}`;
            }
        }, stepTime);
    });
}

// SCROLL REVEAL UTILITY MENGGUNAKAN INTERSECTION OBSERVER
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target); // Hanya animasikan sekali
                }
            });
        }, {
            threshold: 0.05,
            rootMargin: '0px 0px -40px 0px'
        });

        reveals.forEach(r => observer.observe(r));
    } else {
        // Fallback jika browser tidak support IntersectionObserver
        reveals.forEach(r => r.classList.add('revealed'));
    }
}

// TYPING SUBHEADLINE ANIMATION DI HERO
const typingWords = ["Google Student Ambassador", "Professional Protokoler", "UI/UX & Web Designer", "Front-End Developer"];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typeTimeout;

function typeEffect() {
    const el = document.getElementById('typing-text');
    if (!el) return;

    const currentWord = typingWords[wordIndex];
    
    if (isDeleting) {
        el.innerText = currentWord.substring(0, charIndex - 1);
        charIndex--;
    } else {
        el.innerText = currentWord.substring(0, charIndex + 1);
        charIndex++;
    }

    let typeSpeed = isDeleting ? 30 : 65;

    if (!isDeleting && charIndex === currentWord.length) {
        typeSpeed = 2200; // Pause at end of word
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % typingWords.length;
        typeSpeed = 400; // Pause before typing next word
    }

    typeTimeout = setTimeout(typeEffect, typeSpeed);
}

// LISTENER UNTUK NAVIGASI TOMBOL BACK / FORWARD BROWSER
window.addEventListener('popstate', () => {
    const currentHash = window.location.hash.replace('#', '') || 'home';
    showPage(currentHash, false);
});

window.addEventListener('hashchange', () => {
    const currentHash = window.location.hash.replace('#', '') || 'home';
    showPage(currentHash, false);
});

// DOM LOADED INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    // Render all items (default data terlebih dahulu agar instan)
    renderAll();
    
    // Deteksi target page dari URL hash saat pertama kali dibuka / refresh
    const initialHash = window.location.hash.replace('#', '');
    const startPage = validPages.includes(initialHash) ? initialHash : 'home';
    
    // Tampilkan halaman target (false agar tidak membuat history state ganda di awal)
    showPage(startPage, false); 
    
    // Start Typing Effect
    typeEffect();

    // Inisialisasi Supabase (Auth + Load Data Terbaru)
    initSupabase();
});

// HANDLING FORM CONTACT (FORMSPREE INTEGRATION)
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        
        const FORMSPREE_ID = "xreyylrz"; 
        const formData = new FormData(contactForm);
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fas fa-spinner animate-spin"></i> Sending...`;
        formStatus.innerText = "";
        formStatus.className = "text-center text-sm font-medium mt-4 opacity-0 transition-opacity duration-300";

        try {
            const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
                method: "POST",
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            formStatus.classList.remove('opacity-0');
            if (response.ok) {
                formStatus.innerHTML = `
                    <div class="p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl text-center flex items-center justify-center gap-2">
                        <i class="fas fa-circle-check"></i> Pesan terkirim! Saya akan membalas ke email Anda segera.
                    </div>`;
                contactForm.reset(); 
            } else {
                formStatus.innerHTML = `
                    <div class="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center flex items-center justify-center gap-2">
                        <i class="fas fa-circle-exclamation"></i> Gagal mengirim. Coba lagi dalam beberapa saat.
                    </div>`;
            }
        } catch (error) {
            formStatus.classList.remove('opacity-0');
            formStatus.innerHTML = `
                <div class="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center flex items-center justify-center gap-2">
                    <i class="fas fa-wifi"></i> Terjadi kesalahan koneksi internet.
                </div>`;
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> Send Message`;
        }
    });
}

// ==================== EFEK 3D TILT CARD (DELEGATED EVENTS) ====================
let activeTiltCard = null;

document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.tilt-element');
    
    if (activeTiltCard && activeTiltCard !== card) {
        // Reset card lama saat keluar
        activeTiltCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        activeTiltCard = null;
    }
    
    if (!card) return;
    
    activeTiltCard = card;
    
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Sensitivitas rotasi 3D (Maksimal 8 derajat untuk visual yang rapi)
    const rotateX = ((centerY - y) / centerY) * 8; 
    const rotateY = ((x - centerX) / centerX) * 8;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
});

document.addEventListener('mouseleave', () => {
    if (activeTiltCard) {
        activeTiltCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        activeTiltCard = null;
    }
}, true);

// ==================== FLOATING BACK TO TOP BUTTON LOGIC ====================
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleBackToTopVisibility() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    
    if (window.scrollY > 300) {
        btn.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
        btn.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
    } else {
        btn.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
        btn.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
    }
}

window.addEventListener('scroll', handleBackToTopVisibility, { passive: true });

// ==================== LIGHTBOX PREVIEW MODAL ====================
function openLightbox(imgUrl, title, subtitle = '', credentialUrl = '') {
    const modal = document.getElementById('image-lightbox');
    const img = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const subtitleEl = document.getElementById('lightbox-subtitle');
    const linkEl = document.getElementById('lightbox-link');
    if (!modal || !img) return;

    img.src = imgUrl;
    img.alt = title;
    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;

    if (linkEl) {
        if (credentialUrl) {
            linkEl.href = credentialUrl;
            linkEl.classList.remove('hidden');
        } else {
            linkEl.classList.add('hidden');
        }
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        modal.classList.add('opacity-100');
    });
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const modal = document.getElementById('image-lightbox');
    if (!modal) return;
    modal.classList.remove('opacity-100');
    modal.classList.add('opacity-0');
    setTimeout(() => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
    }, 250);
}

function openCertLightbox(index) {
    const item = certs[index];
    if (!item) return;
    openLightbox(item.imgUrl, item.title, `${item.issuer} • ${item.year}`, item.credentialUrl);
}

function openExpLightbox(index) {
    const item = experiences[index];
    if (!item) return;
    openLightbox(item.imgUrl, item.title, `${item.org} • ${item.year}`, item.credentialUrl);
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeLightbox();
        closeAdminLoginModal();
        closeAdminModal();
    }
});

// ==================== SUPABASE AUTH, DATABASE & ADMIN CRUD ====================
let adminEditingState = { section: null, index: null, dbId: null };

async function initSupabase() {
    if (!isSupabaseConfigured()) return;

    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const { data: { session } } = await supabaseClient.auth.getSession();
    applyAdminSession(session);

    supabaseClient.auth.onAuthStateChange((_event, newSession) => {
        applyAdminSession(newSession);
    });

    await loadPortfolioFromSupabase();
}

function applyAdminSession(session) {
    isAdmin = Boolean(session && session.user);
    currentAdminEmail = isAdmin ? (session.user.email || 'Admin') : '';

    const statusBar = document.getElementById('admin-status-bar');
    const emailEl = document.getElementById('admin-user-email');
    const footerBtn = document.getElementById('footer-admin-btn');

    if (statusBar) {
        statusBar.classList.toggle('hidden', !isAdmin);
    }
    if (emailEl) {
        emailEl.textContent = currentAdminEmail;
    }
    if (footerBtn) {
        footerBtn.innerHTML = isAdmin
            ? '<i class="fas fa-unlock text-[9px] text-emerald-400"></i> Admin Aktif'
            : '<i class="fas fa-lock text-[9px]"></i> Admin Login';
    }

    updateSyncButtonVisibility();
    renderAll();

    // Tampilkan/sembunyikan tombol "+ Tambah" & kontrol admin statis di HTML
    document.querySelectorAll('.admin-only').forEach(el => {
        el.classList.toggle('hidden', !isAdmin);
    });
}

function updateSyncButtonVisibility() {
    const syncBtn = document.getElementById('admin-sync-btn');
    if (!syncBtn) return;
    const allSections = ['skills', 'experiences', 'achievements', 'projects', 'certifications', 'articles'];
    const hasUnsynced = allSections.some(s => !dbSeededSections.has(s));
    syncBtn.classList.toggle('hidden', !(isAdmin && hasUnsynced));
}

async function loadPortfolioFromSupabase() {
    if (!supabaseClient) return;

    const { data, error } = await supabaseClient
        .from('portfolio_items')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Gagal memuat data Supabase:', error.message);
        return;
    }

    const grouped = {
        skills: [],
        experiences: [],
        achievements: [],
        certifications: [],
        articles: [],
        projects: []
    };

    (data || []).forEach(row => {
        if (grouped[row.section]) {
            grouped[row.section].push({ ...row.data, _dbId: row.id, _sortOrder: row.sort_order });
        }
    });

    dbSeededSections.clear();

    if (grouped.experiences.length > 0) {
        experiences = grouped.experiences;
        dbSeededSections.add('experiences');
    }
    if (grouped.achievements.length > 0) {
        achievements = grouped.achievements;
        dbSeededSections.add('achievements');
    }
    if (grouped.certifications.length > 0) {
        certs = grouped.certifications;
        dbSeededSections.add('certifications');
    }
    if (grouped.articles.length > 0) {
        articles = grouped.articles;
        dbSeededSections.add('articles');
    }
    if (grouped.projects.length > 0) {
        projects = grouped.projects;
        dbSeededSections.add('projects');
    }
    if (grouped.skills.length > 0) {
        const tech = grouped.skills.filter(s => s.category === 'Technical Skills').map(s => s.name);
        const soft = grouped.skills.filter(s => s.category !== 'Technical Skills').map(s => s.name);
        skillGroups = [
            { category: "Technical Skills", icon: "fas fa-code", items: tech },
            { category: "Soft Skills & Creative", icon: "fas fa-lightbulb", items: soft }
        ];
        dbSeededSections.add('skills');
    }

    updateSyncButtonVisibility();
    renderAll();
    animateCounters();
}

async function ensureSectionSeeded(section) {
    if (!supabaseClient || dbSeededSections.has(section)) return;

    const rowsToInsert = [];
    if (section === 'skills') {
        let order = 0;
        defaultPortfolioSnapshot.skills.forEach(group => {
            group.items.forEach(name => {
                rowsToInsert.push({ section: 'skills', data: { category: group.category, name }, sort_order: order++ });
            });
        });
    } else if (defaultPortfolioSnapshot[section]) {
        defaultPortfolioSnapshot[section].forEach((item, idx) => {
            rowsToInsert.push({ section, data: item, sort_order: idx });
        });
    }

    if (rowsToInsert.length > 0) {
        const { error } = await supabaseClient.from('portfolio_items').insert(rowsToInsert);
        if (error) throw new Error(error.message);
        await loadPortfolioFromSupabase();
    }
}

async function seedDefaultDataToSupabase() {
    if (!supabaseClient || !isAdmin) return;
    const btn = document.getElementById('admin-sync-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner animate-spin mr-1"></i> Menyinkronkan...';
    }
    try {
        const sections = ['skills', 'experiences', 'achievements', 'projects', 'certifications', 'articles'];
        for (const sec of sections) {
            await ensureSectionSeeded(sec);
        }
        alert('Seluruh data bawaan berhasil disinkronkan ke Supabase!');
    } catch (err) {
        alert('Gagal sinkronisasi: ' + err.message);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-cloud-arrow-up mr-1"></i> Sync Data Awal';
        }
        updateSyncButtonVisibility();
    }
}

// --- LOGIN / LOGOUT MODAL ---
function openAdminLoginModal() {
    if (isAdmin) {
        showPage('certifications');
        return;
    }
    const modal = document.getElementById('admin-login-modal');
    const warning = document.getElementById('supabase-config-warning');
    const status = document.getElementById('admin-login-status');
    if (warning) warning.classList.toggle('hidden', isSupabaseConfigured());
    if (status) status.innerHTML = '';
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeAdminLoginModal() {
    const modal = document.getElementById('admin-login-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function adminLogout() {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
    applyAdminSession(null);
}

const adminLoginForm = document.getElementById('admin-login-form');
if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const status = document.getElementById('admin-login-status');
        const submitBtn = document.getElementById('admin-login-submit');

        if (!isSupabaseConfigured() || !supabaseClient) {
            if (status) status.innerHTML = '<span class="text-amber-400">Isi SUPABASE_URL dan SUPABASE_ANON_KEY di script.js terlebih dahulu.</span>';
            return;
        }

        const email = document.getElementById('admin-email-input').value.trim();
        const password = document.getElementById('admin-password-input').value;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner animate-spin"></i> Memverifikasi...';
        if (status) status.innerHTML = '';

        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Masuk sebagai Admin';

        if (error) {
            if (status) status.innerHTML = `<span class="text-red-400">Login gagal: ${error.message}</span>`;
            return;
        }

        applyAdminSession(data.session);
        closeAdminLoginModal();
        adminLoginForm.reset();
    });
}

// --- MODAL TAMBAH / EDIT DATA ---
const adminFieldInputClass = "w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white outline-none focus:border-blue-500";
const adminLabelClass = "text-[11px] font-bold text-zinc-400 uppercase block mb-1";

function openAdminModal(section, index = null) {
    if (!isAdmin) {
        openAdminLoginModal();
        return;
    }

    const modal = document.getElementById('admin-item-modal');
    const titleEl = document.getElementById('admin-modal-title');
    const fieldsEl = document.getElementById('admin-form-fields');
    const statusEl = document.getElementById('admin-item-status');
    if (!modal || !fieldsEl) return;

    const isEdit = index !== null && index !== undefined;
    let item = {};
    if (isEdit) {
        if (section === 'certifications') item = certs[index] || {};
        else if (section === 'experiences') item = experiences[index] || {};
        else if (section === 'achievements') item = achievements[index] || {};
        else if (section === 'projects') item = projects[index] || {};
        else if (section === 'articles') item = articles[index] || {};
    }

    adminEditingState = { section, index, dbId: item._dbId || null };

    const sectionNames = {
        certifications: 'Sertifikasi',
        experiences: 'Pengalaman',
        achievements: 'Prestasi',
        projects: 'Proyek',
        articles: 'Artikel / Berita',
        skills: 'Skill'
    };

    if (titleEl) titleEl.textContent = `${isEdit ? 'Edit' : 'Tambah'} ${sectionNames[section] || section}`;
    if (statusEl) statusEl.innerHTML = '';

    const esc = (v) => String(v || '').replace(/"/g, '&quot;');

    if (section === 'certifications') {
        fieldsEl.innerHTML = `
            <div>
                <label class="${adminLabelClass}">Judul Sertifikat *</label>
                <input type="text" name="title" required value="${esc(item.title)}" placeholder="Contoh: Preliminary Samsung Solve for Tomorrow 2026" class="${adminFieldInputClass}">
            </div>
            <div>
                <label class="${adminLabelClass}">Penyelenggara (Awali Nasional - / International - / Lokal -) *</label>
                <input type="text" name="issuer" required value="${esc(item.issuer)}" placeholder="Nasional - Samsung Electronics Indonesia" class="${adminFieldInputClass}">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="${adminLabelClass}">Bulan & Tahun *</label>
                    <input type="text" name="year" required value="${esc(item.year)}" placeholder="Juli 2026" class="${adminFieldInputClass}">
                </div>
                <div>
                    <label class="${adminLabelClass}">Link Kredensial *</label>
                    <input type="url" name="credentialUrl" required value="${esc(item.credentialUrl)}" placeholder="https://drive.google.com/..." class="${adminFieldInputClass}">
                </div>
            </div>
            <div>
                <label class="${adminLabelClass}">Upload Gambar Sertifikat (Opsional)</label>
                <input type="file" id="admin-file-input" accept="image/*" class="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-600/20 file:text-blue-400 file:font-bold hover:file:bg-blue-600/30">
            </div>
            <div>
                <label class="${adminLabelClass}">Atau URL / Path Gambar</label>
                <input type="text" name="imgUrl" value="${esc(item.imgUrl)}" placeholder="imgcertif/nama-file.jpg atau URL gambar" class="${adminFieldInputClass}">
            </div>`;
    } else if (section === 'experiences') {
        const types = ['Ambassador', 'Internship', 'Organisasi', 'Pengabdian', 'Leadership'];
        const typeOpts = types.map(t => `<option value="${t}" ${item.type === t ? 'selected' : ''}>${t}</option>`).join('');
        fieldsEl.innerHTML = `
            <div>
                <label class="${adminLabelClass}">Peran / Jabatan *</label>
                <input type="text" name="title" required value="${esc(item.title)}" placeholder="Contoh: Google Student Ambassador" class="${adminFieldInputClass}">
            </div>
            <div>
                <label class="${adminLabelClass}">Instansi / Organisasi *</label>
                <input type="text" name="org" required value="${esc(item.org)}" placeholder="Team Google Indonesia" class="${adminFieldInputClass}">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="${adminLabelClass}">Kategori *</label>
                    <select name="type" class="${adminFieldInputClass}">${typeOpts}</select>
                </div>
                <div>
                    <label class="${adminLabelClass}">Tahun *</label>
                    <input type="text" name="year" required value="${esc(item.year)}" placeholder="2026" class="${adminFieldInputClass}">
                </div>
            </div>
            <div>
                <label class="${adminLabelClass}">Link Kredensial *</label>
                <input type="url" name="credentialUrl" required value="${esc(item.credentialUrl)}" placeholder="https://drive.google.com/..." class="${adminFieldInputClass}">
            </div>
            <div>
                <label class="${adminLabelClass}">Link Publikasi Instagram (Opsional)</label>
                <input type="url" name="postUrl" value="${esc(item.postUrl)}" placeholder="https://www.instagram.com/p/..." class="${adminFieldInputClass}">
            </div>
            <div>
                <label class="${adminLabelClass}">Upload Foto Dokumentasi / Sertifikat</label>
                <input type="file" id="admin-file-input" accept="image/*" class="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-blue-600/20 file:text-blue-400 file:font-bold hover:file:bg-blue-600/30">
            </div>
            <div>
                <label class="${adminLabelClass}">Atau URL / Path Gambar</label>
                <input type="text" name="imgUrl" value="${esc(item.imgUrl)}" placeholder="imgexper/nama-file.jpg atau URL gambar" class="${adminFieldInputClass}">
            </div>`;
    } else if (section === 'achievements') {
        const levels = ['International', 'National', 'Lokal'];
        const levelOpts = levels.map(l => `<option value="${l}" ${item.level === l ? 'selected' : ''}>${l}</option>`).join('');
        fieldsEl.innerHTML = `
            <div>
                <label class="${adminLabelClass}">Judul Penghargaan *</label>
                <input type="text" name="title" required value="${esc(item.title)}" placeholder="Contoh: 1st Winner ..." class="${adminFieldInputClass}">
            </div>
            <div>
                <label class="${adminLabelClass}">Nama Acara / Penyelenggara *</label>
                <input type="text" name="event" required value="${esc(item.event)}" placeholder="Universitas Ahmad Dahlan" class="${adminFieldInputClass}">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="${adminLabelClass}">Tingkat *</label>
                    <select name="level" class="${adminFieldInputClass}">${levelOpts}</select>
                </div>
                <div>
                    <label class="${adminLabelClass}">Tahun *</label>
                    <input type="text" name="year" required value="${esc(item.year)}" placeholder="2026" class="${adminFieldInputClass}">
                </div>
            </div>
            <div>
                <label class="${adminLabelClass}">Link Sertifikat / Bukti *</label>
                <input type="url" name="credentialUrl" required value="${esc(item.credentialUrl)}" placeholder="https://..." class="${adminFieldInputClass}">
            </div>`;
    } else if (section === 'projects') {
        fieldsEl.innerHTML = `
            <div>
                <label class="${adminLabelClass}">Judul Proyek *</label>
                <input type="text" name="title" required value="${esc(item.title)}" placeholder="Contoh: Website Resmi ..." class="${adminFieldInputClass}">
            </div>
            <div>
                <label class="${adminLabelClass}">Deskripsi Singkat *</label>
                <textarea name="desc" required rows="3" placeholder="Jelaskan fitur & tujuan proyek..." class="${adminFieldInputClass}">${item.desc || ''}</textarea>
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="${adminLabelClass}">Peran Anda *</label>
                    <input type="text" name="role" required value="${esc(item.role)}" placeholder="Front End, Back End" class="${adminFieldInputClass}">
                </div>
                <div>
                    <label class="${adminLabelClass}">Tahun *</label>
                    <input type="text" name="year" required value="${esc(item.year)}" placeholder="2026" class="${adminFieldInputClass}">
                </div>
            </div>
            <div>
                <label class="${adminLabelClass}">Teknologi / Tags (Pisahkan dengan koma) *</label>
                <input type="text" name="tags" required value="${esc((item.tags || []).join(', '))}" placeholder="HTML5, Tailwind CSS, JavaScript" class="${adminFieldInputClass}">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="${adminLabelClass}">Icon FontAwesome</label>
                    <input type="text" name="icon" value="${esc(item.icon || 'fas fa-code')}" placeholder="fas fa-globe" class="${adminFieldInputClass}">
                </div>
                <div>
                    <label class="${adminLabelClass}">Link Website (Opsional)</label>
                    <input type="url" name="webUrl" value="${esc(item.webUrl)}" placeholder="https://..." class="${adminFieldInputClass}">
                </div>
            </div>
            <div>
                <label class="${adminLabelClass}">Link GitHub (Opsional)</label>
                <input type="url" name="githubUrl" value="${esc(item.githubUrl)}" placeholder="https://github.com/..." class="${adminFieldInputClass}">
            </div>`;
    } else if (section === 'articles') {
        fieldsEl.innerHTML = `
            <div>
                <label class="${adminLabelClass}">Judul Prestasi / Berita *</label>
                <input type="text" name="title" required value="${esc(item.title)}" placeholder="Contoh: Terpilih menjadi ..." class="${adminFieldInputClass}">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="${adminLabelClass}">Nama Acara / Media *</label>
                    <input type="text" name="event" required value="${esc(item.event)}" placeholder="Google Student Ambassador Program" class="${adminFieldInputClass}">
                </div>
                <div>
                    <label class="${adminLabelClass}">Tahun *</label>
                    <input type="text" name="year" required value="${esc(item.year)}" placeholder="2026" class="${adminFieldInputClass}">
                </div>
            </div>
            <div>
                <label class="${adminLabelClass}">Link Berita *</label>
                <input type="url" name="link" required value="${esc(item.link)}" placeholder="https://..." class="${adminFieldInputClass}">
            </div>`;
    } else if (section === 'skills') {
        fieldsEl.innerHTML = `
            <div>
                <label class="${adminLabelClass}">Kategori *</label>
                <select name="category" class="${adminFieldInputClass}">
                    <option value="Technical Skills">Technical Skills</option>
                    <option value="Soft Skills & Creative">Soft Skills & Creative</option>
                </select>
            </div>
            <div>
                <label class="${adminLabelClass}">Nama Skill *</label>
                <input type="text" name="name" required placeholder="Contoh: Supabase, Event Management" class="${adminFieldInputClass}">
            </div>`;
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeAdminModal() {
    const modal = document.getElementById('admin-item-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function uploadImageToSupabase(file, folder) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${folder}/${Date.now()}-${safeName}`;
    const { error } = await supabaseClient.storage.from(SUPABASE_BUCKET).upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
    });
    if (error) throw new Error('Upload gambar gagal: ' + error.message);

    const { data } = supabaseClient.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
}

const adminItemForm = document.getElementById('admin-item-form');
if (adminItemForm) {
    adminItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!supabaseClient || !isAdmin) return;

        const { section, index, dbId } = adminEditingState;
        const submitBtn = document.getElementById('admin-item-submit');
        const statusEl = document.getElementById('admin-item-status');
        const formData = new FormData(adminItemForm);

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner animate-spin"></i> Menyimpan...';
        if (statusEl) statusEl.innerHTML = '';

        try {
            // Pastikan section sudah termigrasi ke Supabase agar data lama tidak tertimpa
            await ensureSectionSeeded(section);

            const payload = {};
            formData.forEach((val, key) => {
                payload[key] = typeof val === 'string' ? val.trim() : val;
            });

            if (section === 'projects' && typeof payload.tags === 'string') {
                payload.tags = payload.tags.split(',').map(t => t.trim()).filter(Boolean);
            }

            // Cek apakah ada file gambar yang diupload
            const fileInput = document.getElementById('admin-file-input');
            if (fileInput && fileInput.files && fileInput.files[0]) {
                payload.imgUrl = await uploadImageToSupabase(fileInput.files[0], section);
            }

            // Validasi minimal imgUrl untuk certs & experiences
            if ((section === 'certifications' || section === 'experiences') && !payload.imgUrl) {
                throw new Error('Silakan upload gambar atau masukkan URL/path gambar.');
            }

            let targetDbId = dbId;
            if (index !== null && !targetDbId) {
                // Setelah ensureSectionSeeded, ambil _dbId dari array yang baru di-load
                const mapArr = { certifications: certs, experiences, achievements, projects, articles };
                if (mapArr[section] && mapArr[section][index]) {
                    targetDbId = mapArr[section][index]._dbId;
                }
            }

            if (targetDbId) {
                const { error } = await supabaseClient
                    .from('portfolio_items')
                    .update({ data: payload })
                    .eq('id', targetDbId);
                if (error) throw new Error(error.message);
            } else {
                // Item baru diletakkan di urutan teratas (sort_order paling kecil)
                const mapArr = { certifications: certs, experiences, achievements, projects, articles };
                const existing = mapArr[section] || [];
                const minOrder = existing.reduce((min, it) => Math.min(min, it._sortOrder ?? 0), 0) - 1;
                const { error } = await supabaseClient
                    .from('portfolio_items')
                    .insert([{ section, data: payload, sort_order: minOrder }]);
                if (error) throw new Error(error.message);
            }

            await loadPortfolioFromSupabase();
            closeAdminModal();
        } catch (err) {
            if (statusEl) statusEl.innerHTML = `<span class="text-red-400">${err.message}</span>`;
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-save"></i> Simpan Data';
        }
    });
}

async function deletePortfolioItem(section, index) {
    if (!supabaseClient || !isAdmin) return;
    if (!confirm('Yakin ingin menghapus item ini dari portofolio?')) return;

    try {
        await ensureSectionSeeded(section);
        const mapArr = { certifications: certs, experiences, achievements, projects, articles };
        const targetItem = mapArr[section] && mapArr[section][index];
        if (!targetItem || !targetItem._dbId) {
            alert('Item tidak ditemukan di database.');
            return;
        }

        const { error } = await supabaseClient
            .from('portfolio_items')
            .delete()
            .eq('id', targetItem._dbId);

        if (error) throw new Error(error.message);
        await loadPortfolioFromSupabase();
    } catch (err) {
        alert('Gagal menghapus: ' + err.message);
    }
}

async function deleteSkillItem(groupIndex, skillIndex) {
    if (!supabaseClient || !isAdmin) return;
    const group = skillGroups[groupIndex];
    const skillName = group?.items?.[skillIndex];
    if (!skillName) return;
    if (!confirm(`Hapus skill "${skillName}"?`)) return;

    try {
        await ensureSectionSeeded('skills');
        const { data: rows, error: fetchErr } = await supabaseClient
            .from('portfolio_items')
            .select('id, data')
            .eq('section', 'skills');
        if (fetchErr) throw new Error(fetchErr.message);

        const match = (rows || []).find(r => r.data?.name === skillName && r.data?.category === group.category);
        if (match) {
            const { error } = await supabaseClient.from('portfolio_items').delete().eq('id', match.id);
            if (error) throw new Error(error.message);
            await loadPortfolioFromSupabase();
        }
    } catch (err) {
        alert('Gagal menghapus skill: ' + err.message);
    }
}