/**
 * public.js — Modul tampilan interaktif Website Publik (Tahap 4 Bagian 2):
 * - Katalog 15 kategori Layanan Hukum
 * - Pencarian Kamus Hukum (read-only dari Google Sheets)
 * - Pencarian & akordeon FAQ Hukum (read-only dari Google Sheets)
 * - Profil CV & Dokumentasi (empty state jujur bila belum diisi Owner)
 */
(function () {
  const SERVICE_CATEGORIES = [
    'Hukum Pidana',
    'Hukum Perdata',
    'Hukum Pertanahan dan Agraria',
    'Hukum Keluarga',
    'Hukum Bisnis dan Perusahaan',
    'Hukum Tata Usaha Negara',
    'Hukum Tata Negara dan Konstitusi',
    'Hukum Ketenagakerjaan',
    'Hukum Lingkungan',
    'Hukum Pertambangan dan Energi',
    'Hukum Administrasi Pemerintahan dan Pengadaan',
    'Hak Kekayaan Intelektual',
    'Hukum Perlindungan Konsumen',
    'Hukum Teknologi dan Informasi',
    'Penyelesaian Sengketa dan Layanan Hukum Umum'
  ];

  const DEFAULT_DICTIONARY = [
    // Profesi & Layanan Hukum
    { TERM: 'Advokat', CATEGORY: 'Profesi Hukum', DEFINITION: 'Orang yang berprofesi memberi jasa hukum, baik di dalam maupun di luar pengadilan yang memenuhi persyaratan berdasarkan ketentuan undang-undang.', LEGAL_BASIS: 'UU No. 18 Tahun 2003 tentang Advokat' },
    { TERM: 'Bantuan Hukum', CATEGORY: 'Profesi Hukum', DEFINITION: 'Jasa hukum yang diberikan oleh pemberi bantuan hukum secara cuma-cuma kepada penerima bantuan hukum yang tidak mampu.', LEGAL_BASIS: 'UU No. 16 Tahun 2011 tentang Bantuan Hukum' },
    { TERM: 'Legal Opinion', CATEGORY: 'Layanan Hukum', DEFINITION: 'Pendapat hukum tertulis yang disusun oleh advokat atau konsultan hukum berdasarkan fakta dan peraturan perundang-undangan yang berlaku.', LEGAL_BASIS: 'Praktik Profesi Advokat' },
    { TERM: 'Legal Due Diligence', CATEGORY: 'Layanan Hukum', DEFINITION: 'Pemeriksaan atau uji tuntas dari segi hukum terhadap dokumen, aset, kontrak, dan kepatuhan suatu badan hukum atau transaksi.', LEGAL_BASIS: 'Praktik Profesi Advokat' },
    { TERM: 'Surat Kuasa Khusus', CATEGORY: 'Hukum Acara', DEFINITION: 'Pemberian kuasa tertulis dari pemberi kuasa kepada penerima kuasa (seperti advokat) untuk mewakili kepentingan hukum dalam suatu perkara atau tindakan hukum tertentu.', LEGAL_BASIS: 'KUHPerdata & HIR/RBg' },
    { TERM: 'Litigasi', CATEGORY: 'Penyelesaian Sengketa', DEFINITION: 'Proses penyelesaian sengketa hukum melalui lembaga peradilan resmi.', LEGAL_BASIS: 'HIR / RBg / KUHAP' },
    { TERM: 'Nonlitigasi', CATEGORY: 'Penyelesaian Sengketa', DEFINITION: 'Proses penyelesaian sengketa atau pendampingan hukum di luar pengadilan, seperti negosiasi, mediasi, konsiliasi, dan arbitrase.', LEGAL_BASIS: 'UU No. 30 Tahun 1999' },
    { TERM: 'Mediasi', CATEGORY: 'Penyelesaian Sengketa', DEFINITION: 'Cara penyelesaian sengketa melalui proses perundingan untuk memperoleh kesepakatan para pihak dengan dibantu oleh mediator yang netral.', LEGAL_BASIS: 'PERMA tentang Prosedur Mediasi di Pengadilan' },
    { TERM: 'Arbitrase', CATEGORY: 'Penyelesaian Sengketa', DEFINITION: 'Cara penyelesaian sengketa perdata di luar peradilan umum yang didasarkan pada perjanjian arbitrase secara tertulis oleh para pihak.', LEGAL_BASIS: 'UU No. 30 Tahun 1999' },

    // Hukum Perdata & Perjanjian
    { TERM: 'Somasi', CATEGORY: 'Hukum Perdata', DEFINITION: 'Peringatan atau teguran tertulis kepada pihak tertentu agar memenuhi kewajiban prestasinya dalam jangka waktu tertentu sebelum ditempuh jalur hukum.', LEGAL_BASIS: 'KUHPerdata (Buku III)' },
    { TERM: 'Wanprestasi', CATEGORY: 'Hukum Perdata', DEFINITION: 'Keadaan ketika salah satu pihak dalam perjanjian tidak melaksanakan kewajiban, terlambat melaksanakan, atau melaksanakan tidak sesuai perjanjian.', LEGAL_BASIS: 'KUHPerdata (Buku III)' },
    { TERM: 'Perbuatan Melawan Hukum (PMH)', CATEGORY: 'Hukum Perdata', DEFINITION: 'Setiap perbuatan yang melanggar hukum dan menimbulkan kerugian bagi orang lain sehingga mewajibkan pelaku mengganti kerugian tersebut.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Force Majeure', CATEGORY: 'Hukum Perdata', DEFINITION: 'Keadaan memaksa di luar kendali para pihak yang menghalangi pemenuhan kewajiban perjanjian tanpa kesalahan pihak tersebut.', LEGAL_BASIS: 'KUHPerdata (Buku III)' },
    { TERM: 'Perikatan', CATEGORY: 'Hukum Perdata', DEFINITION: 'Hubungan hukum antara dua pihak atau lebih yang menimbulkan hak dan kewajiban tertentu.', LEGAL_BASIS: 'KUHPerdata (Buku III)' },
    { TERM: 'Perjanjian', CATEGORY: 'Hukum Perdata', DEFINITION: 'Perbuatan hukum ketika satu orang atau lebih mengikatkan dirinya terhadap satu orang lain atau lebih.', LEGAL_BASIS: 'KUHPerdata (Buku III)' },
    { TERM: 'Akta Autentik', CATEGORY: 'Hukum Perdata', DEFINITION: 'Akta yang dibuat dalam bentuk yang ditentukan undang-undang oleh atau di hadapan pejabat umum yang berwenang (misalnya Notaris atau PPAT).', LEGAL_BASIS: 'KUHPerdata & UU Jabatan Notaris' },
    { TERM: 'Akta di Bawah Tangan', CATEGORY: 'Hukum Perdata', DEFINITION: 'Akta atau surat perjanjian yang dibuat dan ditandatangani oleh para pihak sendiri tanpa dibuat di hadapan pejabat umum.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Hipotek / Hak Tanggungan', CATEGORY: 'Hukum Perdata', DEFINITION: 'Hak jaminan yang dibebankan pada hak atas tanah untuk pelunasan utang tertentu yang memberikan kedudukan diutamakan bagi kreditur.', LEGAL_BASIS: 'UU No. 4 Tahun 1996' },
    { TERM: 'Fidusia', CATEGORY: 'Hukum Perdata', DEFINITION: 'Pengalihan hak kepemilikan suatu benda atas dasar kepercayaan dengan ketentuan benda tersebut tetap dalam penguasaan pemilik semula.', LEGAL_BASIS: 'UU No. 42 Tahun 1999' },
    { TERM: 'Gadai', CATEGORY: 'Hukum Perdata', DEFINITION: 'Hak yang diperoleh kreditur atas suatu barang bergerak yang diserahkan oleh debitur sebagai jaminan utang.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Daluwarsa', CATEGORY: 'Hukum Umum', DEFINITION: 'Lewatnya jangka waktu tertentu menurut undang-undang yang dapat menimbulkan hak atau menghapuskan hak untuk menuntut hukum.', LEGAL_BASIS: 'KUHPerdata & KUHP' },
    { TERM: 'Cessie', CATEGORY: 'Hukum Perdata', DEFINITION: 'Pengalihan piutang atas nama dari kreditur lama kepada kreditur baru melalui akta.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Subrogasi', CATEGORY: 'Hukum Perdata', DEFINITION: 'Penggantian hak-hak kreditur oleh pihak ketiga yang telah membayar utang debitur kepada kreditur.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Novasi', CATEGORY: 'Hukum Perdata', DEFINITION: 'Pembaruan utang dengan mengganti perikatan lama dengan perikatan baru sehingga perikatan lama menjadi hapus.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Kompensasi (Perjumpaan Utang)', CATEGORY: 'Hukum Perdata', DEFINITION: 'Penghapusan utang apabila dua orang saling memiliki utang satu sama lain yang memenuhi syarat menurut undang-undang.', LEGAL_BASIS: 'KUHPerdata' },
    { TERM: 'Sita Jaminan (Conservatoir Beslag)', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Penyitaan sementara atas harta kekayaan tergugat agar tidak dialihkan atau disembunyikan selama proses pemeriksaan perkara berlangsung.', LEGAL_BASIS: 'HIR / RBg' },

    // Hukum Acara Perdata & Pidana
    { TERM: 'Gugatan', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Permohonan yang diajukan penggugat kepada pengadilan agar memeriksa dan memutus sengketa perdata terhadap tergugat.', LEGAL_BASIS: 'HIR / RBg' },
    { TERM: 'Gugatan Rekonvensi', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Gugatan balik yang diajukan oleh tergugat terhadap penggugat dalam perkara yang sama.', LEGAL_BASIS: 'HIR / RBg' },
    { TERM: 'Eksepsi', CATEGORY: 'Hukum Acara', DEFINITION: 'Tangkisan atau keberatan formal terhadap gugatan atau dakwaan tanpa langsung menyentuh pokok perkara.', LEGAL_BASIS: 'HIR / RBg / KUHAP' },
    { TERM: 'Replik', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Tanggapan penggugat atas jawaban yang diajukan oleh tergugat.', LEGAL_BASIS: 'Hukum Acara Perdata' },
    { TERM: 'Duplik', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Tanggapan tergugat atas replik yang diajukan oleh penggugat.', LEGAL_BASIS: 'Hukum Acara Perdata' },
    { TERM: 'Kesimpulan (Konklusi)', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Rangkuman dalil, fakta persidangan, dan alat bukti yang disampaikan para pihak sebelum hakim menjatuhkan putusan.', LEGAL_BASIS: 'Hukum Acara Perdata' },
    { TERM: 'Putusan Verstek', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Putusan pengadilan yang dijatuhkan tanpa hadirnya tergugat meskipun telah dipanggil secara sah dan patut.', LEGAL_BASIS: 'HIR / RBg' },
    { TERM: 'Verzet', CATEGORY: 'Hukum Acara Perdata', DEFINITION: 'Upaya perlawanan yang diajukan tergugat terhadap putusan verstek.', LEGAL_BASIS: 'HIR / RBg' },
    { TERM: 'Banding', CATEGORY: 'Hukum Acara', DEFINITION: 'Upaya hukum biasa ke pengadilan tinggi terhadap putusan pengadilan tingkat pertama.', LEGAL_BASIS: 'KUHAP & Hukum Acara Perdata' },
    { TERM: 'Kasasi', CATEGORY: 'Hukum Acara', DEFINITION: 'Upaya hukum biasa ke Mahkamah Agung terhadap putusan pengadilan tingkat banding.', LEGAL_BASIS: 'UU Mahkamah Agung & KUHAP' },
    { TERM: 'Peninjauan Kembali (PK)', CATEGORY: 'Hukum Acara', DEFINITION: 'Upaya hukum luar biasa kepada Mahkamah Agung terhadap putusan pengadilan yang telah berkekuatan hukum tetap.', LEGAL_BASIS: 'UU Mahkamah Agung & KUHAP' },
    { TERM: 'Putusan Inkracht', CATEGORY: 'Hukum Acara', DEFINITION: 'Putusan pengadilan yang telah memperoleh kekuatan hukum tetap sehingga tidak dapat lagi diajukan upaya hukum biasa.', LEGAL_BASIS: 'KUHAP & Hukum Acara Perdata' },
    { TERM: 'Eksekusi', CATEGORY: 'Hukum Acara', DEFINITION: 'Pelaksanaan putusan pengadilan yang telah berkekuatan hukum tetap secara paksa apabila pihak yang kalah tidak melaksanakannya secara sukarela.', LEGAL_BASIS: 'HIR / RBg / KUHAP' },
    { TERM: 'Ne Bis In Idem', CATEGORY: 'Hukum Acara', DEFINITION: 'Asas yang melarang seseorang dituntut atau diadili dua kali atas perbuatan atau perkara yang sama setelah putusan berkekuatan hukum tetap.', LEGAL_BASIS: 'KUHP & Hukum Acara' },

    // Hukum Pidana
    { TERM: 'Tindak Pidana', CATEGORY: 'Hukum Pidana', DEFINITION: 'Perbuatan yang dilarang oleh aturan hukum pidana dan diancam dengan sanksi pidana bagi siapa saja yang melanggarnya.', LEGAL_BASIS: 'KUHP' },
    { TERM: 'Praduga Tak Bersalah', CATEGORY: 'Hukum Pidana', DEFINITION: 'Asas bahwa setiap orang wajib dianggap tidak bersalah sampai ada putusan pengadilan yang berkekuatan hukum tetap.', LEGAL_BASIS: 'UU Kekuasaan Kehakiman & KUHAP' },
    { TERM: 'Asas Legalitas', CATEGORY: 'Hukum Pidana', DEFINITION: 'Asas bahwa suatu perbuatan hanya dapat dipidana apabila sebelumnya telah diatur dalam peraturan perundang-undangan pidana.', LEGAL_BASIS: 'KUHP' },
    { TERM: 'Penyelidikan', CATEGORY: 'Hukum Pidana', DEFINITION: 'Serangkaian tindakan penyelidik untuk mencari dan menemukan suatu peristiwa yang diduga sebagai tindak pidana.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'Penyidikan', CATEGORY: 'Hukum Pidana', DEFINITION: 'Serangkaian tindakan penyidik untuk mencari serta mengumpulkan bukti guna membuat terang tindak pidana dan menemukan tersangkanya.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'Tersangka', CATEGORY: 'Hukum Pidana', DEFINITION: 'Seseorang yang karena perbuatannya atau keadaannya, berdasarkan bukti permulaan patut diduga sebagai pelaku tindak pidana.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'Terdakwa', CATEGORY: 'Hukum Pidana', DEFINITION: 'Seorang tersangka yang dituntut, diperiksa, dan diadili di sidang pengadilan.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'Terpidana', CATEGORY: 'Hukum Pidana', DEFINITION: 'Seorang yang dipidana berdasarkan putusan pengadilan yang telah memperoleh kekuatan hukum tetap.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'Praperadilan', CATEGORY: 'Hukum Acara Pidana', DEFINITION: 'Wewenang pengadilan negeri untuk memeriksa dan memutus sah atau tidaknya penangkapan, penahanan, penghentian penyidikan/penuntutan, serta ganti kerugian dan rehabilitasi.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'SP3', CATEGORY: 'Hukum Acara Pidana', DEFINITION: 'Surat Perintah Penghentian Penyidikan yang diterbitkan penyidik apabila tidak terdapat cukup bukti, peristiwa bukan tindak pidana, atau penyidikan dihentikan demi hukum.', LEGAL_BASIS: 'KUHAP' },
    { TERM: 'Restorative Justice', CATEGORY: 'Hukum Pidana', DEFINITION: 'Pendekatan penyelesaian perkara tindak pidana yang menekankan pemulihan kembali pada keadaan semula dan keseimbangan kepentingan korban serta pelaku.', LEGAL_BASIS: 'Ketentuan Peradilan Pidana yang Berlaku' },
    { TERM: 'Grasi', CATEGORY: 'Hukum Pidana', DEFINITION: 'Pengampunan berupa perubahan, peringanan, pengurangan, atau penghapusan pelaksanaan pidana kepada terpidana oleh Presiden.', LEGAL_BASIS: 'UUD NRI 1945 & UU Grasi' },
    { TERM: 'Amnesti', CATEGORY: 'Hukum Tata Negara', DEFINITION: 'Pengampunan atau penghapusan akibat hukum pidana terhadap seseorang atau sekelompok orang yang diberikan Presiden dengan memperhatikan pertimbangan DPR.', LEGAL_BASIS: 'UUD NRI 1945' },
    { TERM: 'Abolisi', CATEGORY: 'Hukum Tata Negara', DEFINITION: 'Penghapusan proses penuntutan pidana yang sedang berjalan oleh Presiden dengan memperhatikan pertimbangan DPR.', LEGAL_BASIS: 'UUD NRI 1945' },
    { TERM: 'Rehabilitasi', CATEGORY: 'Hukum Pidana', DEFINITION: 'Hak seseorang untuk mendapat pemulihan haknya dalam kemampuan, kedudukan, serta harkat dan martabatnya.', LEGAL_BASIS: 'KUHAP & UUD NRI 1945' },

    // Hukum Tata Negara & TUN
    { TERM: 'Judicial Review', CATEGORY: 'Hukum Tata Negara', DEFINITION: 'Pengujian peraturan perundang-undangan terhadap norma hukum yang lebih tinggi oleh Mahkamah Konstitusi atau Mahkamah Agung.', LEGAL_BASIS: 'UUD NRI 1945' },
    { TERM: 'Keputusan Tata Usaha Negara (KTUN)', CATEGORY: 'Hukum TUN', DEFINITION: 'Penetapan tertulis yang dikeluarkan badan atau pejabat tata usaha negara yang bersifat konkret, individual, dan final serta menimbulkan akibat hukum.', LEGAL_BASIS: 'UU Peradilan Tata Usaha Negara' },
    { TERM: 'Asas-Asas Umum Pemerintahan yang Baik (AUPB)', CATEGORY: 'Hukum Administrasi', DEFINITION: 'Prinsip yang menjadi acuan penggunaan wewenang bagi pejabat pemerintahan agar sesuai dengan hukum dan kepatutan.', LEGAL_BASIS: 'UU No. 30 Tahun 2014 tentang Administrasi Pemerintahan' },
    { TERM: 'Diskresi', CATEGORY: 'Hukum Administrasi', DEFINITION: 'Keputusan dan/atau tindakan yang ditetapkan pejabat pemerintahan untuk mengatasi persoalan konkret yang tidak diatur jelas dalam peraturan.', LEGAL_BASIS: 'UU No. 30 Tahun 2014' },
    { TERM: 'Fiktif Positif', CATEGORY: 'Hukum Administrasi', DEFINITION: 'Mekanisme hukum ketika permohonan masyarakat yang tidak dijawab pejabat pemerintahan dalam tenggat waktu tertentu dianggap dikabulkan menurut ketentuan yang berlaku.', LEGAL_BASIS: 'UU Administrasi Pemerintahan' },

    // Pertanahan, Keluarga, Bisnis, Ketenagakerjaan & ITE
    { TERM: 'Hak Milik', CATEGORY: 'Hukum Agraria', DEFINITION: 'Hak turun-temurun, terkuat, dan terpenuh yang dapat dipunyai orang atas tanah dengan fungsi sosial.', LEGAL_BASIS: 'UU No. 5 Tahun 1960 (UUPA)' },
    { TERM: 'Hak Guna Bangunan (HGB)', CATEGORY: 'Hukum Agraria', DEFINITION: 'Hak untuk mendirikan dan mempunyai bangunan di atas tanah yang bukan miliknya sendiri dalam jangka waktu tertentu.', LEGAL_BASIS: 'UUPA' },
    { TERM: 'Hak Guna Usaha (HGU)', CATEGORY: 'Hukum Agraria', DEFINITION: 'Hak untuk mengusahakan tanah yang dikuasai langsung oleh negara untuk usaha pertanian, perikanan, atau peternakan.', LEGAL_BASIS: 'UUPA' },
    { TERM: 'Harta Bersama (Gono-Gini)', CATEGORY: 'Hukum Keluarga', DEFINITION: 'Harta benda yang diperoleh selama berlangsungnya perkawinan dan menjadi milik bersama suami istri.', LEGAL_BASIS: 'UU Perkawinan' },
    { TERM: 'Isbat Nikah', CATEGORY: 'Hukum Keluarga', DEFINITION: 'Permohonan pengesahan perkawinan kepada Pengadilan Agama bagi perkawinan yang belum tercatat.', LEGAL_BASIS: 'Kompilasi Hukum Islam (KHI)' },
    { TERM: 'Kepailitan', CATEGORY: 'Hukum Bisnis', DEFINITION: 'Sita umum atas semua kekayaan debitur pailit yang pengurusan dan pemberesannya dilakukan oleh Kurator di bawah pengawasan Hakim Pengawas.', LEGAL_BASIS: 'UU No. 37 Tahun 2004' },
    { TERM: 'PKPU', CATEGORY: 'Hukum Bisnis', DEFINITION: 'Penundaan Kewajiban Pembayaran Utang sebagai mekanisme restrukturisasi utang bagi debitur agar dapat mencapai perdamaian dengan kreditur.', LEGAL_BASIS: 'UU No. 37 Tahun 2004' },
    { TERM: 'PHK', CATEGORY: 'Hukum Ketenagakerjaan', DEFINITION: 'Pemutusan Hubungan Kerja adalah pengakhiran hubungan kerja karena suatu hal tertentu yang mengakibatkan berakhirnya hak dan kewajiban antara pekerja dan pengusaha.', LEGAL_BASIS: 'UU Ketenagakerjaan' },
    { TERM: 'Hak Cipta', CATEGORY: 'HKI', DEFINITION: 'Hak eksklusif pencipta yang timbul secara otomatis setelah suatu ciptaan diwujudkan dalam bentuk nyata.', LEGAL_BASIS: 'UU No. 28 Tahun 2014' },
    { TERM: 'Merek', CATEGORY: 'HKI', DEFINITION: 'Tanda yang dapat ditampilkan secara grafis untuk membedakan barang atau jasa yang diproduksi oleh orang atau badan hukum.', LEGAL_BASIS: 'UU No. 20 Tahun 2016' },
    { TERM: 'Paten', CATEGORY: 'HKI', DEFINITION: 'Hak eksklusif yang diberikan negara kepada inventor atas hasil invensinya di bidang teknologi selama waktu tertentu.', LEGAL_BASIS: 'UU Paten' },
    { TERM: 'Data Pribadi', CATEGORY: 'Hukum Teknologi', DEFINITION: 'Data tentang orang perseorangan yang teridentifikasi atau dapat diidentifikasi secara tersendiri atau dikombinasikan dengan informasi lainnya.', LEGAL_BASIS: 'UU No. 27 Tahun 2022 (UU PDP)' },
    { TERM: 'Sengketa Konsumen', CATEGORY: 'Perlindungan Konsumen', DEFINITION: 'Sengketa antara pelaku usaha dan konsumen terkait barang atau jasa yang dirugikan haknya menurut undang-undang.', LEGAL_BASIS: 'UU No. 8 Tahun 1999 (UUPK)' }
  ];

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function renderServicesCatalogue(items) {
    const container = document.getElementById('services-list');
    if (!container) return;
    container.textContent = '';

    const hasLive = Array.isArray(items) && items.length > 0;
    const list = hasLive
      ? items
      : SERVICE_CATEGORIES.map(function (name) {
          return { NAME: name, CATEGORY: name, STATUS: 'DRAFT', SHORT_DESCRIPTION: 'Katalog informasi. Status ketersediaan diatur oleh Owner melalui Dashboard.' };
        });

    const grid = createEl('div', 'mini-grid');
    list.forEach(function (svc) {
      const card = createEl('div', 'mini-card');
      const title = createEl('strong', 'mini-card-title', svc.NAME || svc.CATEGORY);
      const statusText = String(svc.STATUS || 'DRAFT').toUpperCase();
      const status = createEl('span', 'mini-badge ' + (statusText === 'ACTIVE' ? 'is-active' : 'is-draft'), statusText === 'ACTIVE' ? 'AKTIF' : statusText);
      const desc = createEl('p', 'mini-card-desc', svc.SHORT_DESCRIPTION || 'Informasi ruang lingkup akan dilengkapi oleh Owner.');
      card.appendChild(title);
      card.appendChild(status);
      card.appendChild(desc);
      grid.appendChild(card);
    });
    container.appendChild(grid);
  }

  function renderDictionary(items, query) {
    const container = document.getElementById('dictionary-results');
    if (!container) return;
    container.textContent = '';

    if (!Array.isArray(items) || items.length === 0) {
      const msg = query
        ? 'Istilah "' + query + '" belum ditemukan pada Kamus Hukum publik.'
        : 'Belum ada istilah Kamus Hukum yang diterbitkan oleh Owner.';
      container.appendChild(createEl('p', 'placeholder-note', msg));
      return;
    }

    const list = createEl('div', 'mini-list');
    items.slice(0, 100).forEach(function (item) {
      const row = createEl('div', 'mini-card');
      row.appendChild(createEl('strong', 'mini-card-title', item.TERM));
      if (item.CATEGORY) row.appendChild(createEl('span', 'mini-badge', item.CATEGORY));
      row.appendChild(createEl('p', 'mini-card-desc', item.DEFINITION || item.SIMPLE_EXPLANATION || ''));
      if (item.LEGAL_BASIS) {
        row.appendChild(createEl('small', 'mini-meta', 'Dasar hukum: ' + item.LEGAL_BASIS));
      }
      list.appendChild(row);
    });
    container.appendChild(list);
  }

  function renderFaq(items, query) {
    const container = document.getElementById('faq-results');
    if (!container) return;
    container.textContent = '';

    if (!Array.isArray(items) || items.length === 0) {
      const msg = query
        ? 'Pertanyaan terkait "' + query + '" belum ditemukan.'
        : 'Belum ada FAQ Hukum yang diterbitkan oleh Owner.';
      container.appendChild(createEl('p', 'placeholder-note', msg));
      return;
    }

    const list = createEl('div', 'faq-list');
    items.slice(0, 12).forEach(function (item) {
      const details = createEl('details', 'faq-item');
      const summary = createEl('summary', 'faq-question', item.QUESTION);
      const body = createEl('div', 'faq-answer');
      body.appendChild(createEl('p', '', item.ANSWER || ''));
      if (item.LEGAL_REFERENCES) {
        body.appendChild(createEl('small', 'mini-meta', 'Referensi: ' + item.LEGAL_REFERENCES));
      }
      details.appendChild(summary);
      details.appendChild(body);
      list.appendChild(details);
    });
    container.appendChild(list);
  }

  async function loadPublicModules() {
    renderServicesCatalogue([]);
    renderDictionary(DEFAULT_DICTIONARY, '');

    if (!window.ApiClient || !window.ApiClient.isConfigured()) return;

    const [svcRes, dictRes, faqRes] = await Promise.all([
      window.ApiClient.getPublicServices(),
      window.ApiClient.getPublicDictionary(''),
      window.ApiClient.getPublicFaq('')
    ]);

    if (svcRes && svcRes.ok) renderServicesCatalogue(svcRes.data);
    if (dictRes && dictRes.ok && Array.isArray(dictRes.data) && dictRes.data.length > 0) {
      renderDictionary(dictRes.data, '');
    }
    if (faqRes && faqRes.ok) renderFaq(faqRes.data, '');
  }

  function filterDefaultDictionary(query) {
    const q = String(query || '').toLowerCase();
    if (!q) return DEFAULT_DICTIONARY;
    return DEFAULT_DICTIONARY.filter(function (item) {
      return String(item.TERM || '').toLowerCase().indexOf(q) !== -1 ||
        String(item.DEFINITION || '').toLowerCase().indexOf(q) !== -1 ||
        String(item.CATEGORY || '').toLowerCase().indexOf(q) !== -1;
    });
  }

  function initSearchForms() {
    const dictForm = document.getElementById('dictionary-search-form');
    const dictInput = document.getElementById('dictionary-search-input');
    if (dictForm && dictInput) {
      dictForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const q = dictInput.value.trim();
        const container = document.getElementById('dictionary-results');
        if (container) container.textContent = 'Mencari istilah...';
        const res = await window.ApiClient.getPublicDictionary(q);
        if (res && res.ok && Array.isArray(res.data) && res.data.length > 0) renderDictionary(res.data, q);
        else renderDictionary(filterDefaultDictionary(q), q);
      });
    }

    const faqForm = document.getElementById('faq-search-form');
    const faqInput = document.getElementById('faq-search-input');
    if (faqForm && faqInput) {
      faqForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const q = faqInput.value.trim();
        const container = document.getElementById('faq-results');
        if (container) container.textContent = 'Mencari FAQ...';
        const res = await window.ApiClient.getPublicFaq(q);
        if (res && res.ok) renderFaq(res.data, q);
        else renderFaq([], q);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSearchForms();
    loadPublicModules();
  });
})();
