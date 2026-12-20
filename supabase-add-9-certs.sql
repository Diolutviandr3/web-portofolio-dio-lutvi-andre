-- ============================================================================
-- OPSIONAL: Jalankan di Supabase SQL Editor HANYA JIKA Anda sebelumnya sudah
-- menekan tombol "Sync Data Awal" di panel Admin.
-- (Jika belum pernah Sync Data Awal, Anda TIDAK perlu menjalankan file ini
-- karena seluruh data di bawah sudah otomatis masuk ke script.js).
-- ============================================================================

insert into public.portfolio_items (section, sort_order, data) values
-- 4 Achievements
('achievements', -4, '{"title":"Juara 1 Esai Terbaik (Teknologi Kelas I)","event":"Kompetisi Esai #2 Tingkat Nasional — BKA UAD","level":"National","year":"2026","credentialUrl":"https://drive.google.com/file/d/1ZSA52nDKL8NOUDBeEEvG5r04F3k_NyaW/view?usp=drive_link"}'::jsonb),
('achievements', -3, '{"title":"Juara Harapan 1 Presenter (Teknologi Kelas I)","event":"Kompetisi Esai #2 Tingkat Nasional — BKA UAD","level":"National","year":"2026","credentialUrl":"https://drive.google.com/file/d/1AHE2TgslUJoAp5V3WYngqUdjLWvHzb3y/view?usp=drive_link"}'::jsonb),
('achievements', -2, '{"title":"Juara 1 Output Esai (Poster)","event":"Writing Contest FOMUNY — Universitas Negeri Yogyakarta","level":"National","year":"2026","credentialUrl":"https://drive.google.com/file/d/15TxEWt2gjkxS36_BxbBeeI5vOILibbBx/view?usp=drive_link"}'::jsonb),
('achievements', -1, '{"title":"Juara 1 Lomba Esai Nasional","event":"PIKIR 2026 — LKIM-PENA Univ. Muhammadiyah Makassar","level":"National","year":"2026","credentialUrl":"https://drive.google.com/file/d/1OfbmMtyN8B7pzCJaY10wXbcX7j2NU__1/view?usp=sharing"}'::jsonb),

-- 3 Experiences
('experiences', -3, '{"title":"Narasumber Seminar Nasional Mahasiswa","org":"Forum Bidikmisi KIP-Kuliah & BKA Universitas Ahmad Dahlan","year":"November 2026","type":"Pengabdian","imgUrl":"imgexper/narasumber-kipk-2026.jpg","credentialUrl":"https://drive.google.com/file/d/1H9m-1IvSMqWoIi1xUOobSXCIeDa-NWeL/view?usp=drive_link"}'::jsonb),
('experiences', -2, '{"title":"Presenter Kompetisi Esai #2 Tingkat Nasional","org":"Biro Kemahasiswaan dan Alumni (BKA) Universitas Ahmad Dahlan","year":"November 2026","type":"Kompetisi","imgUrl":"imgexper/presenter-esai-nasional-2026.jpg","credentialUrl":"https://drive.google.com/file/d/1aCG1DijDx9Dvw2y82cU6s6W-EgCIxclA/view?usp=drive_link"}'::jsonb),
('experiences', -1, '{"title":"Pemateri Mudik Sekolah Sosialisasi PMB UAD 2026","org":"Biro Akademik dan Admisi (BAA) Universitas Ahmad Dahlan","year":"April 2026","type":"Pengabdian","imgUrl":"imgexper/pemateri-mudik-sekolah-2026.jpg","credentialUrl":"https://drive.google.com/file/d/1ipnntA3QIEV3PGiwtYSXega82mpxzdRn/view?usp=drive_link"}'::jsonb),

-- 2 Certifications
('certifications', -2, '{"title":"Pelatihan Penulisan Esai #2 Tahun 2026","issuer":"Nasional - Biro Kemahasiswaan dan Alumni (BKA) UAD","year":"November 2026","imgUrl":"imgcertif/pelatihan-esai-bka-2026.jpg","credentialUrl":"https://drive.google.com/file/d/10la3C9481fmW13_NHIbuZxa-7CCWmpiO/view?usp=drive_link"}'::jsonb),
('certifications', -1, '{"title":"Serah Terima Beasiswa & Seminar Pengembangan Soft Skill Mahasiswa","issuer":"Lokal - BKA UAD & Bank Syariah Indonesia (BSI)","year":"November 2026","imgUrl":"imgcertif/seminar-softskill-bsi-2026.jpg","credentialUrl":"https://drive.google.com/file/d/1hq-QjXh22i_gRLzzy-NFT9xa7ObP1BBx/view?usp=drive_link"}'::jsonb);
