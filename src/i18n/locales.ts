export type Language = 'id' | 'en';

export interface LocaleDict {
  appTitle: string;
  appSubtitle: string;
  play: string;
  settings: string;
  language: string;
  langId: string;
  langEn: string;
  skip: string;
  close: string;
  resume: string;
  restart: string;
  toTitle: string;
  pause: string;
  confirm: string;
  cancel: string;
  continueBtn: string;
  departNow: string;
  returnToVan: string;
  keepDriving: string;
  rotateHint: string;
  controlHintPc: string;

  // Settings & Graphics
  graphicsPreset: string;
  presetLow: string;
  presetCinematic: string;
  presetUltra: string;
  resolutionScale: string;
  exposure: string;
  fovLabel: string;
  volumetricFog: string;
  aoMode: string;
  aoOff: string;
  aoBaked: string;
  aoSsao: string;
  bokehFlare: string;
  filmGrain: string;
  sporeDensity: string;
  audioVolume: string;
  mute: string;
  unmute: string;
  sensitivity: string;
  touchMode: string;
  touchAuto: string;
  touchOn: string;
  touchOff: string;
  telemetryToggle: string;
  off: string;
  on: string;
  low: string;
  high: string;

  // HUD & Contextual actions
  phaseEvac: string;
  phaseCabin: string;
  phaseDrive: string;
  phaseTrunk: string;
  phaseExplore: string;
  phaseNight: string;
  dayLabel: string;
  kmLabel: string;
  seasonMonsoon: string;
  seasonDry: string;
  fuel: string;
  engine: string;
  tires: string;
  seal: string;
  cargo: string;
  slots: string;
  hands: string;
  emptyHands: string;
  carrying: string;
  energy: string;
  health: string;
  hunger: string;
  thirst: string;
  morale: string;
  sporeLoad: string;
  noise: string;
  battery: string;

  actTake: string;
  actCarry: string;
  actDrop: string;
  actOpen: string;
  actDepart: string;
  actLoadVan: string;
  actCrouch: string;
  actStand: string;
  actLight: string;
  actUseSynergy: string;
  actReturnVan: string;

  // Morning Cabin Actions
  cabinTitle: string;
  cabinDesc: string;
  giveWater: string;
  giveFood: string;
  giveMeds: string;
  giveFirstAid: string;
  giveMorale: string;
  patchSeal: string;
  repairEngine: string;
  changeTire: string;
  isolateMember: string;
  unisolateMember: string;
  leaveBehindMember: string;
  leaveBehindConfirm: string;
  noStock: string;
  boilWater: string;
  rawWaterWarning: string;

  // Travel Phase
  journalTitle: string;
  journalDesc: string;
  fuelCost: string;
  estEnergy: string;
  skipCostHint: string;
  stopHintSafe: string;
  stopHintDanger: string;

  // Trunk Prep
  trunkTitle: string;
  trunkDesc: string;
  chooseExplorer: string;
  chooseGear: string;
  needEnergy: string;
  launchExplore: string;
  petSlotNote: string;
  petWarnSpore: string;
  petWarnCreature: string;
  petWarnFood: string;

  // Night Watch
  nightTitle: string;
  nightDesc: string;
  chooseWatch: string;
  nightActionWatch: string;
  nightActionLightsOff: string;
  nightActionRadio: string;
  nightActionBarricade: string;
  nightActionBurn: string;
  nightResultTitle: string;

  // Crew Conditions
  condHealthy: string;
  condTired: string;
  condWounded: string;
  condFever: string;
  condSpore1: string;
  condSpore2: string;
  condSpore3: string;
  condGrieving: string;
  condIsolated: string;
  condMissing: string;
  condDead: string;

  // Crew Names & Roles
  crew: Record<string, { name: string; role: string; trait: string; missingNote: string; deathPrefix: string }>;

  // Items
  items: Record<string, { name: string; desc: string }>;

  // Locations
  locations: Record<string, { name: string; hints: string[]; synergyHint: string }>;

  // Synergy Prompts & Results
  synergy: Record<string, { prompt: string; success: string; fail: string }>;

  // Cutscenes & Events
  introLines: string[];
  evacTimeoutLine: string;
  evacEarlyLine: string;
  evacEmergencyFuel: string;
  milestones: Record<string, { title: string; body: string; choiceA: string; choiceB: string; resultA: string; resultB: string }>;
  nightEvents: Record<string, { title: string; body: string }>;
  missingReturn: {
    title: string;
    bodyHuman: string;
    bodyInfected: string;
    accept: string;
    refuse: string;
    resultAcceptHuman: string;
    resultAcceptInfected: string;
    resultRefuse: string;
  };
  journalLog: {
    evacSaved: string;
    evacMissed: string;
    dayStart: string;
    sporeSpread: string;
    rainCollected: string;
    overheat: string;
    coughNotice: string;
    deliriumNotice: string;
    petDied: string;
    memberDied: string;
    memberLeft: string;
    foodSpoiled: string;
    waterBoiled: string;
    sealPatched: string;
    engineFixed: string;
    tireFixed: string;
    isolatedNote: string;
    exploredFound: string;
    creatureHit: string;
    sporeCloud: string;
  };

  // Death causes
  deathCauses: Record<string, string>;

  // Chronicle Ending
  chronicleTitle: string;
  chronicleSubtitle: string;
  totalDays: string;
  totalKm: string;
  stopsVisited: string;
  rescuedList: string;
  leftBehindList: string;
  fallenLedger: string;
  causeOfDeath: string;
  none: string;
  farewellQuotes: string[];
  playAgain: string;
  evacHUDHint: string;
  exploreHUDHint: string;
  vanZoneLabel: string;
  driverDoorLabel: string;
  telemetryLabel: string;
  overgrownNote: string;
  statsLabel: string;
  soundHint: string;
  noChoiceLeft: string;
}

export const locales: Record<Language, LocaleDict> = {
  id: {
    appTitle: 'Perjalanan Tanpa Arah',
    appSubtitle: 'Tidak ada obat. Tidak ada tujuan. Hanya bertahan.',
    play: 'Mulai Perjalanan',
    settings: 'Pengaturan',
    language: 'Bahasa',
    langId: 'Bahasa Indonesia',
    langEn: 'English',
    skip: 'Lewati',
    close: 'Tutup',
    resume: 'Lanjutkan',
    restart: 'Ulangi dari Awal',
    toTitle: 'Layar Judul',
    pause: 'Jeda',
    confirm: 'Ya, Lakukan',
    cancel: 'Batal',
    continueBtn: 'Lanjutkan',
    departNow: 'Berangkat Sekarang',
    returnToVan: 'Kembali ke Van',
    keepDriving: 'Teruskan Berkendara',
    rotateHint: 'Putar perangkat ke mode lanskap untuk kenyamanan bermain.',
    controlHintPc: 'WASD Gerak · Mouse Lihat · E Ambil/Interaksi · Shift Lari · C Jongkok · F Senter · Esc Jeda',

    graphicsPreset: 'Kualitas Grafis',
    presetLow: 'Ringan',
    presetCinematic: 'Sinematik',
    presetUltra: 'Penuh',
    resolutionScale: 'Skala Resolusi',
    exposure: 'Eksposur ACES',
    fovLabel: 'Sudut Pandang (FOV)',
    volumetricFog: 'Kabut Spora Tebal',
    aoMode: 'Bayangan Kontak (AO)',
    aoOff: 'Mati',
    aoBaked: 'Dasar',
    aoSsao: 'Halus',
    bokehFlare: 'Bokeh Oval & Flare',
    filmGrain: 'Tekstur Film (Grain)',
    sporeDensity: 'Kepadatan Spora',
    audioVolume: 'Volume Suara',
    mute: 'Bisukan',
    unmute: 'Nyalakan Suara',
    sensitivity: 'Sensitivitas Kamera',
    touchMode: 'Kontrol Sentuh',
    touchAuto: 'Otomatis',
    touchOn: 'Selalu Aktif',
    touchOff: 'Mati',
    telemetryToggle: 'Info Performa',
    off: 'Mati',
    on: 'Aktif',
    low: 'Rendah',
    high: 'Tinggi',

    phaseEvac: 'Evakuasi 60 Detik',
    phaseCabin: 'Pagi di Kabin',
    phaseDrive: 'Perjalanan',
    phaseTrunk: 'Persiapan Bagasi',
    phaseExplore: 'Eksplorasi',
    phaseNight: 'Jaga Malam',
    dayLabel: 'Hari',
    kmLabel: 'km',
    seasonMonsoon: 'Musim Hujan',
    seasonDry: 'Musim Kemarau',
    fuel: 'Bensin',
    engine: 'Mesin',
    tires: 'Ban',
    seal: 'Segel Kabin',
    cargo: 'Bagasi',
    slots: 'slot',
    hands: 'Tangan',
    emptyHands: 'Kosong',
    carrying: 'Membawa',
    energy: 'Energi',
    health: 'Sehat',
    hunger: 'Lapar',
    thirst: 'Haus',
    morale: 'Moral',
    sporeLoad: 'Spora',
    noise: 'Bising',
    battery: 'Senter',

    actTake: 'AMBIL',
    actCarry: 'GENDONG',
    actDrop: 'TARUH',
    actOpen: 'BUKA',
    actDepart: 'BERANGKAT',
    actLoadVan: 'MASUKKAN',
    actCrouch: 'JONGKOK',
    actStand: 'BERDIRI',
    actLight: 'SENTER',
    actUseSynergy: 'GUNAKAN',
    actReturnVan: 'KE VAN',

    cabinTitle: 'Pagi di Dalam Kabin',
    cabinDesc: 'Bagikan jatah tipis sebelum mesin kembali dinyalakan.',
    giveWater: 'Air',
    giveFood: 'Makan',
    giveMeds: 'Antijamur',
    giveFirstAid: 'P3K',
    giveMorale: 'Hiburan',
    patchSeal: 'Tambal Segel (Terpal)',
    repairEngine: 'Perbaiki Mesin (Perkakas)',
    changeTire: 'Ganti Ban Cadangan',
    isolateMember: 'Isolasi (Terpal)',
    unisolateMember: 'Buka Isolasi',
    leaveBehindMember: 'Tinggalkan di Jalan',
    leaveBehindConfirm: 'Yakin meninggalkan anggota ini di pinggir jalan berkabut?',
    noStock: 'Stok habis',
    boilWater: 'Rebus Air Mentah (Korek)',
    rawWaterWarning: 'Air mentah berisiko spora jika tidak direbus.',

    journalTitle: 'Jurnal Perjalanan',
    journalDesc: 'Pilih tempat berhenti di balik kabut atau lanjut terus.',
    fuelCost: 'Bensin',
    estEnergy: 'Energi',
    skipCostHint: 'Lewati Pemberhentian: boros bensin, tanpa risiko eksplorasi.',
    stopHintSafe: 'Relatif sepi',
    stopHintDanger: 'Bahaya spora tinggi',

    trunkTitle: 'Persiapan Bagasi',
    trunkDesc: 'Pilih 1 penjelajah dan hingga 2 barang atau hewan peliharaan.',
    chooseExplorer: 'Pilih Penjelajah (min. 2 Energi)',
    chooseGear: 'Pilih Barang Bawaan (maks. 2)',
    needEnergy: 'Terlalu lelah',
    launchExplore: 'Turun Eksplorasi',
    petSlotNote: 'Hewan peliharaan memperingatkan bahaya sejak jauh.',
    petWarnSpore: 'Mengeram pelan... ada kantong spora di dekat sini!',
    petWarnCreature: 'Mendesis panik! Sesuatu bergerak di balik gelap!',
    petWarnFood: 'Mengendus curiga... makanan itu tampak berjamur.',

    nightTitle: 'Jaga Malam',
    nightDesc: 'Suara asing merayap di luar kaca yang mulai berembun.',
    chooseWatch: 'Siapa yang berjaga?',
    nightActionWatch: 'Awasi dalam Diam',
    nightActionLightsOff: 'Matikan Lampu & Tahan Napas',
    nightActionRadio: 'Putar Sinyal Radio',
    nightActionBarricade: 'Ganjal Pintu (Parang)',
    nightActionBurn: 'Bakar Spora di Dekat Van (Bensin)',
    nightResultTitle: 'Catatan Malam',

    condHealthy: 'Sehat',
    condTired: 'Lelah',
    condWounded: 'Luka',
    condFever: 'Demam',
    condSpore1: 'Spora Thp 1',
    condSpore2: 'Spora Thp 2',
    condSpore3: 'Spora Thp 3',
    condGrieving: 'Berduka',
    condIsolated: 'Terisolasi',
    condMissing: 'Tertinggal',
    condDead: 'Gugur',

    crew: {
      father: {
        name: 'Ayah',
        role: 'Sopir',
        trait: 'Pengemudi utama dan pengangkut terkuat.',
        missingNote: 'Tidak pernah meninggalkan kemudi.',
        deathPrefix: 'Ayah',
      },
      mother: {
        name: 'Ibu',
        role: 'Perawat',
        trait: 'Hemat obat/P3K dan menenangkan demam keluarga.',
        missingNote: 'Tertinggal di rumah. Perawatan kini jauh lebih boros.',
        deathPrefix: 'Ibu',
      },
      teen: {
        name: 'Raka',
        role: 'Mekanik',
        trait: 'Perbaikan van efisien dan irit energi saat eksplorasi.',
        missingNote: 'Tertinggal di rumah. Mesin van cepat menghabiskan perkakas.',
        deathPrefix: 'Raka',
      },
      child: {
        name: 'Sari',
        role: 'Bungsu',
        trait: 'Hanya butuh setengah porsi makan/air dan menjaga harapan.',
        missingNote: 'Tertinggal di rumah. Rasa bersalah menghantui kabin.',
        deathPrefix: 'Sari',
      },
      elder: {
        name: 'Kakek',
        role: 'Penunjuk Jalan',
        trait: 'Hemat bensin & peka mengenali makanan berjamur. Berat digendong.',
        missingNote: 'Tertinggal di rumah. Rute terasa jauh dan boros bensin.',
        deathPrefix: 'Kakek',
      },
      pet: {
        name: 'Belang',
        role: 'Kucing Kampung',
        trait: 'Radar alami: mendesis bila ada spora, makanan busuk, atau makhluk jamur.',
        missingNote: 'Tertinggal di teras. Tidak ada lagi peringatan dini di gelap.',
        deathPrefix: 'Belang',
      },
    },

    items: {
      fuel: { name: 'Jeriken Bensin', desc: 'Mengisi tangki van atau membakar barikade spora.' },
      water: { name: 'Galon Air', desc: 'Air bersih harian. Penting saat demam & batuk.' },
      raw_water: { name: 'Air Sungai Mentah', desc: 'Perlu direbus dengan korek api sebelum diminum.' },
      food: { name: 'Sarden & Mie', desc: 'Pangan kaleng dan mie instan untuk kabin.' },
      mask: { name: 'Masker N95', desc: 'Menahan laju naiknya spora saat eksplorasi.' },
      antifungal: { name: 'Obat Antijamur', desc: 'Menahan infeksi sementara & menurunkan demam.' },
      firstaid: { name: 'Kotak P3K', desc: 'Menutup luka cakaran atau jatuh.' },
      tarp: { name: 'Terpal & Lakban', desc: 'Tambal segel kaca van atau isolasi penumpang.' },
      tools: { name: 'Perkakas & Oli', desc: 'Memperbaiki mesin serta kelistrikan van.' },
      tire: { name: 'Ban Cadangan', desc: 'Mengganti ban bocor atau barter penyintas.' },
      flashlight: { name: 'Senter Cas', desc: 'Menerangi gelap, tapi bisa menarik makhluk jamur.' },
      machete: { name: 'Parang', desc: 'Buka papan terkunci, tebas sulur, jaga diri.' },
      rope: { name: 'Tali Tambang', desc: 'Turun ke ruang bawah/sumur tersembunyi.' },
      map: { name: 'Peta Kertas', desc: 'Buka rute pintas & dialog rahasia di pos ronda.' },
      coffee: { name: 'Kopi & Kartu', desc: 'Naikkan moral malam hari atau barter hangat.' },
      lighter: { name: 'Korek & Kompor', desc: 'Rebus air sungai mentah & hangatkan kabin.' },
    },

    locations: {
      warung: {
        name: 'Warung Pojok',
        hints: [
          'Rolling door setengah terbuka. Aroma mie basah dan tanah berlumut.',
          'Lampu etalase mati, tapi suara kaleng jatuh terdengar dari rak belakang.',
          'Tulisannya pudar: "Tutup sementara". Ada jejak sepatu menuju dalam.',
        ],
        synergyHint: 'Gudang belakang terkunci papan — butuh Parang.',
      },
      spbu: {
        name: 'Bengkel & SPBU Mini',
        hints: [
          'Bau bensin bercampur spora lembap. Seng bergetar tertiup angin.',
          'Sebuah motor tua tergeletak dengan tangki terbuka di samping pompa.',
          'Bengkel gelap di sudut halaman mungkin masih menyimpan perkakas.',
        ],
        synergyHint: 'Sumur oli bawah lantai — butuh Tali Tambang.',
      },
      puskesmas: {
        name: 'Puskesmas Desa',
        hints: [
          'Kabut ungu-amber menggumpal di balik kaca depan. Sangat rawan spora.',
          'Brankar di teras ditumbuhi benang putih. Ruang obat masih tertutup.',
          'Di papan pengumuman tertulis: "TIDAK ADA VAKSIN".',
        ],
        synergyHint: 'Loker obat berpalang kayu — butuh Parang atau Senter.',
      },
      house: {
        name: 'Rumah Warga',
        hints: [
          'Pagar bambu roboh. Jemuran masih tergantung di tengah hujan spora.',
          'Gudang tani di samping rumah menyimpan gulungan terpal biru.',
          'Sunyi sekali, seperti penghuninya pergi terburu-buru.',
        ],
        synergyHint: 'Loteng/gudang bawah gelap — butuh Tali Tambang.',
      },
      posronda: {
        name: 'Pos Ronda Hutan',
        hints: [
          'Kentongan masih tergantung. Ada cahaya kecil berkedip dari dalam gardu.',
          'Radio rusak berdesis samar memanggil kode desa sebelah.',
          'Tanda kapur baru di tiang kayu: "Bawa kopi atau peta."',
        ],
        synergyHint: 'Penyintas di gardu mau berbagi bila bawa Peta/Kopi/Kucing.',
      },
      bridge: {
        name: 'Jembatan Kayu',
        hints: [
          'Air sungai kecokelatan mengalir deras di bawah papan lapuk.',
          'Tempat paling cepat mengisi air mentah sebelum direbus.',
          'Rawa di tepi jembatan menumbuhkan kantong spora basah.',
        ],
        synergyHint: 'Ambil air sungai; butuh Korek untuk merebusnya di van.',
      },
    },

    synergy: {
      plank_door: {
        prompt: 'Pintu papan terkunci — Tebas dengan Parang',
        success: 'Parang membelah papan lapuk! Kamu menemukan simpanan langka di dalam.',
        fail: 'Pintu terlalu rapat. Coba bawa Parang lain kali.',
      },
      cellar_hole: {
        prompt: 'Lubang ruang bawah gelap — Turun dengan Tali',
        success: 'Dengan tali tambang, kamu mengangkat tas persediaan yang tersembunyi.',
        fail: 'Terlalu dalam dan licin tanpa Tali Tambang.',
      },
      pos_survivor: {
        prompt: 'Penyintas berjaga di balik kayu — Ajak Bicara',
        success: 'Ia tersenyum letih melihat barangmu, lalu menyerahkan perbekalan & rute pintas.',
        fail: 'Ia hanya diam di balik bayangan. Mungkin ia mau Peta, Kopi, atau ditemani hewan.',
      },
      river_draw: {
        prompt: 'Ambil Air Sungai Mentah',
        success: 'Dua botol air sungai terisi. Jangan lupa rebus di kabin dengan Korek.',
        fail: 'Sudah cukup air sungai untuk kali ini.',
      },
    },

    introLines: [
      'Sore itu, kentongan pos ronda berbunyi tanpa henti.',
      'Kabut kuning-kelabu turun dari perbukitan. Bukan asap... spora.',
      'Radio desa hanya mengulang satu kalimat: "Tidak ada obat. Tinggalkan rumah."',
      'Kau punya 60 detik. Bawa mereka yang sempat ke dalam van.',
    ],
    evacTimeoutLine: 'Waktu habis! Ayah melompat ke kursi sopir saat kabut spora menelan teras.',
    evacEarlyLine: 'Pintu sopir dibanting. Van tua meraung menembus kabut.',
    evacEmergencyFuel: 'Sisa cadangan bensin darurat 15% menjaga mesin tetap hidup.',

    milestones: {
      birthday: {
        title: 'Ulang Tahun di Tengah Kabut',
        body: 'Di bawah suara hujan di atap seng van, seseorang mengingat hari lahir Sari. Hanya ada setengah kaleng sarden dan sebatang korek.',
        choiceA: 'Nyalakan korek sebagai lilin',
        choiceB: 'Simpan korek, bernyanyi pelan saja',
        resultA: 'Cahaya kecil memantul di kaca berembun. Semua tersenyum sebentar. Moral naik besar.',
        resultB: 'Nyanyian pelan menghangatkan kabin yang sesak. Rasa takut mereda.',
      },
      rainy_quiet: {
        title: 'Malam Tenang di Bawah Hujan',
        body: 'Untuk pertama kalinya sejak meninggalkan kampung, tidak ada suara langkah di luar. Hanya air menetes ke talang mobil.',
        choiceA: 'Buka sedikit jendela untuk menampung air',
        choiceB: 'Biarkan jendela rapat demi segel kabin',
        resultA: 'Air hujan mengisi 2 botol bersih, meski segel sedikit lembap.',
        resultB: 'Kabin tetap kedap dan kering. Semua tidur lebih nyenyak.',
      },
      old_photo: {
        title: 'Foto Retak di Dashboard',
        body: 'Sari menemukan foto keluarga sebelum wabah di laci mobil. Kacanya retak tepat di tengah. Lumut tipis mulai tumbuh di sudut kaca depan.',
        choiceA: 'Tempel di dekat kemudi sebagai pengingat',
        choiceB: 'Simpan rapat di tas agar tidak lembap',
        resultA: 'Setiap kali menatap jalan, foto itu mengingatkan mengapa kemudi tetap dipegang.',
        resultB: 'Foto tersimpan aman, tapi kabin terasa sedikit lebih sunyi.',
      },
      radio_voice: {
        title: 'Siaran Terakhir dari Utara',
        body: 'Radio tua menangkap suara perempuan terputus-putus: "...jangan ke kota... menara sudah gelap... tetap bergerak..."',
        choiceA: 'Dengarkan sampai habis',
        choiceB: 'Matikan sebelum menarik perhatian',
        resultA: 'Suara itu memberi petunjuk arah jalan bebas spora (+12 km).',
        resultB: 'Keheningan kembali. Van tetap tersembunyi di balik kabut.',
      },
    },

    nightEvents: {
      knock: {
        title: 'Ketukan di Kaca Belakang',
        body: 'Tiga ketukan pelan terdengar dari pintu belakang van. Ketika dilihat lewat celah, tidak ada bayangan... hanya jejak benang pucat di kaca.',
      },
      stalker: {
        title: 'Langkah Berderak di Luar',
        body: 'Siluet dengan kepala mekar berhenti tepat di dekat lampu van. Ia tidak melihat—tapi ia mendengarkan.',
      },
      rain_leak: {
        title: 'Rembesan Hujan & Spora',
        body: 'Angin malam membawa bau tanah busuk masuk melalui celah karet jendela yang mulai getas.',
      },
      calm: {
        title: 'Kabut yang Tidur',
        body: 'Malam terasa terlalu sepi. Jangkrik sudah tidak berbunyi sejak dua minggu lalu.',
      },
      stray_radio: {
        title: 'Sinyal Kentongan di Radio',
        body: 'Dari frekuensi AM terdengar bunyi kentongan tiga kali berulang—tanda bahaya kampung yang dulu kita kenal.',
      },
    },

    missingReturn: {
      title: 'Sosok di Tepi Jalan',
      bodyHuman: 'Di balik kabut depan van, seseorang melambaikan tangan. Jaket itu sangat familiar... {name}.',
      bodyInfected: 'Sosok itu berdiri kaku di tepi aspal. Wajahnya tertutup benang jamur pucat, tapi pakaiannya milik {name}.',
      accept: 'Buka Pintu Van',
      refuse: 'Tancap Gas Pergi',
      resultAcceptHuman: '{name} masuk sambil terengah-engah! Kalian saling berpelukan dalam diam.',
      resultAcceptInfected: 'Terlambat... ia sudah dikuasai jamur. Spora menyembur masuk sebelum pintu tertutup!',
      resultRefuse: 'Kaca spion memantulkan siluet yang perlahan ditelan kabut. Moral kabin jatuh.',
    },

    journalLog: {
      evacSaved: '{name} berhasil naik ke van.',
      evacMissed: '{name} tertinggal di belakang.',
      dayStart: 'Hari {day} — {season}.',
      sporeSpread: 'Spora kabin bocor merayap ke penumpang.',
      rainCollected: 'Hujan semalam mengisi +1 air.',
      overheat: 'Mesin agak panas di cuaca kemarau (-mesin).',
      coughNotice: '{name} mulai terbatuk kering.',
      deliriumNotice: '{name} mengigau semalaman. Kabin gelisah.',
      petDied: 'Belang tidak lagi bernapas di bawah kursi.',
      memberDied: '{name} telah pergi.',
      memberLeft: '{name} ditinggalkan di pinggir jalan berkabut.',
      foodSpoiled: 'Sebagian makanan ternyata berjamur!',
      waterBoiled: 'Air sungai berhasil direbus menjadi air bersih.',
      sealPatched: 'Karet kaca & celah van ditambal dengan terpal.',
      engineFixed: 'Mesin van kembali terdengar lebih stabil.',
      tireFixed: 'Ban cadangan terpasang.',
      isolatedNote: 'Tirai terpal dipasang memisahkan {name}.',
      exploredFound: 'Menemukan {item} di lokasi.',
      creatureHit: 'Makhluk jamur mencakar! Luka cukup dalam.',
      sporeCloud: 'Kantong spora pecah tepat di depanmu!',
    },

    deathCauses: {
      spore: 'Ditelan infeksi jamur parasit',
      starvation: 'Kelaparan dan kehausan di perjalanan',
      wounds: 'Kehilangan darah akibat luka berat',
      creature: 'Diserang makhluk jamur di dalam gelap',
      abandoned: 'Ditinggalkan di tepi jalan berkabut',
      evac_left: 'Tidak sempat dievakuasi dalam 60 detik',
      fuel_stranded: 'Van mogok kehabisan bensin di tengah zona spora',
    },

    chronicleTitle: 'Kronik Akhir Hayat',
    chronicleSubtitle: 'Tidak ada akhir yang menang. Hanya jejak yang tertinggal.',
    totalDays: 'Total Hari Bertahan',
    totalKm: 'Jarak Ditempuh',
    stopsVisited: 'Lokasi Disinggahi',
    rescuedList: 'Berhasil Dievakuasi',
    leftBehindList: 'Tertinggal / Hilang',
    fallenLedger: 'Catatan Kepergian',
    causeOfDeath: 'Sebab',
    none: 'Tidak ada',
    farewellQuotes: [
      'Van tua itu akhirnya berhenti di tepi jalan berkabut. Lumut menumbuhi kaca depannya perlahan, seperti hutan yang akhirnya pulang.',
      'Di laci dashboard, coretan kapur penghitung hari berhenti. Namun foto keluarga yang retak masih menghadap ke depan.',
      'Hujan tetap turun sore itu. Tidak ada yang tersisa untuk menutup jendela.',
    ],
    playAgain: 'Mulai Cerita Baru',
    evacHUDHint: 'Ambil barang & gendong keluarga ke pintu belakang van.',
    exploreHUDHint: 'Jongkok (C) & redupkan senter (F) di dekat makhluk jamur.',
    vanZoneLabel: 'BAGASI VAN',
    driverDoorLabel: 'PINTU SOPIR',
    telemetryLabel: 'Performa',
    overgrownNote: 'Kabin ditumbuhi lumut',
    statsLabel: 'Status Kru',
    soundHint: 'Audio prosedural aktif saat interaksi pertama.',
    noChoiceLeft: 'Tidak cukup bensin untuk memilih.',
  },

  en: {
    appTitle: 'The Aimless Drive',
    appSubtitle: 'No cure. No destination. Only endurance.',
    play: 'Start Journey',
    settings: 'Settings',
    language: 'Language',
    langId: 'Bahasa Indonesia',
    langEn: 'English',
    skip: 'Skip',
    close: 'Close',
    resume: 'Resume',
    restart: 'Restart',
    toTitle: 'Title Screen',
    pause: 'Paused',
    confirm: 'Confirm',
    cancel: 'Cancel',
    continueBtn: 'Continue',
    departNow: 'Depart Now',
    returnToVan: 'Return to Van',
    keepDriving: 'Keep Driving',
    rotateHint: 'Rotate device to landscape for the best experience.',
    controlHintPc: 'WASD Move · Mouse Look · E Interact · Shift Run · C Crouch · F Light · Esc Pause',

    graphicsPreset: 'Graphics Quality',
    presetLow: 'Low',
    presetCinematic: 'Cinematic',
    presetUltra: 'High',
    resolutionScale: 'Resolution Scale',
    exposure: 'ACES Exposure',
    fovLabel: 'Field of View',
    volumetricFog: 'Dense Spore Fog',
    aoMode: 'Contact Shadows (AO)',
    aoOff: 'Off',
    aoBaked: 'Basic',
    aoSsao: 'Soft',
    bokehFlare: 'Oval Bokeh & Flare',
    filmGrain: 'Film Grain',
    sporeDensity: 'Spore Density',
    audioVolume: 'Audio Volume',
    mute: 'Mute',
    unmute: 'Unmute',
    sensitivity: 'Look Sensitivity',
    touchMode: 'Touch Controls',
    touchAuto: 'Auto',
    touchOn: 'Always On',
    touchOff: 'Off',
    telemetryToggle: 'Performance Info',
    off: 'Off',
    on: 'On',
    low: 'Low',
    high: 'High',

    phaseEvac: '60s Evacuation',
    phaseCabin: 'Morning Cabin',
    phaseDrive: 'On The Road',
    phaseTrunk: 'Trunk Loadout',
    phaseExplore: 'Exploration',
    phaseNight: 'Night Watch',
    dayLabel: 'Day',
    kmLabel: 'km',
    seasonMonsoon: 'Monsoon',
    seasonDry: 'Dry Season',
    fuel: 'Fuel',
    engine: 'Engine',
    tires: 'Tires',
    seal: 'Cabin Seal',
    cargo: 'Trunk',
    slots: 'slots',
    hands: 'Hands',
    emptyHands: 'Empty',
    carrying: 'Holding',
    energy: 'Energy',
    health: 'Health',
    hunger: 'Hunger',
    thirst: 'Thirst',
    morale: 'Morale',
    sporeLoad: 'Spore',
    noise: 'Noise',
    battery: 'Light',

    actTake: 'TAKE',
    actCarry: 'CARRY',
    actDrop: 'DROP',
    actOpen: 'OPEN',
    actDepart: 'LEAVE',
    actLoadVan: 'LOAD VAN',
    actCrouch: 'CROUCH',
    actStand: 'STAND',
    actLight: 'LIGHT',
    actUseSynergy: 'USE',
    actReturnVan: 'TO VAN',

    cabinTitle: 'Morning Inside the Van',
    cabinDesc: 'Ration what little remains before turning the key.',
    giveWater: 'Water',
    giveFood: 'Food',
    giveMeds: 'Antifungal',
    giveFirstAid: 'First Aid',
    giveMorale: 'Comfort',
    patchSeal: 'Patch Seal (Tarp)',
    repairEngine: 'Repair Engine (Tools)',
    changeTire: 'Replace Spare Tire',
    isolateMember: 'Isolate (Tarp)',
    unisolateMember: 'Remove Curtain',
    leaveBehindMember: 'Leave on Roadside',
    leaveBehindConfirm: 'Leave them behind in the spore mist?',
    noStock: 'Out of stock',
    boilWater: 'Boil Raw Water (Lighter)',
    rawWaterWarning: 'Raw river water carries spores unless boiled.',

    journalTitle: 'Travel Journal',
    journalDesc: 'Pick a stop through the fog or press onward.',
    fuelCost: 'Fuel',
    estEnergy: 'Energy',
    skipCostHint: 'Skip Stop: spends fuel, avoids exploration danger.',
    stopHintSafe: 'Relatively quiet',
    stopHintDanger: 'Heavy spore risk',

    trunkTitle: 'Trunk Preparation',
    trunkDesc: 'Choose 1 explorer and up to 2 supplies or the pet.',
    chooseExplorer: 'Choose Explorer (min 2 Energy)',
    chooseGear: 'Select Gear (max 2)',
    needEnergy: 'Too exhausted',
    launchExplore: 'Enter Location',
    petSlotNote: 'The cat hisses near hidden spores, rot, and threats.',
    petWarnSpore: 'Low growl... a spore sac is close!',
    petWarnCreature: 'Fierce hiss! Something shifts in the dark!',
    petWarnFood: 'Sniffs suspiciously... that food looks moldy.',

    nightTitle: 'Night Watch',
    nightDesc: 'Something scrapes beyond the misted glass.',
    chooseWatch: 'Who takes watch?',
    nightActionWatch: 'Watch in Silence',
    nightActionLightsOff: 'Kill Lights & Hold Breath',
    nightActionRadio: 'Scan Radio Frequency',
    nightActionBarricade: 'Brace Door (Machete)',
    nightActionBurn: 'Burn Outside Spores (Fuel)',
    nightResultTitle: 'Night Log',

    condHealthy: 'Well',
    condTired: 'Tired',
    condWounded: 'Wounded',
    condFever: 'Fever',
    condSpore1: 'Spore Stg 1',
    condSpore2: 'Spore Stg 2',
    condSpore3: 'Spore Stg 3',
    condGrieving: 'Grieving',
    condIsolated: 'Isolated',
    condMissing: 'Left Behind',
    condDead: 'Lost',

    crew: {
      father: {
        name: 'Father',
        role: 'Driver',
        trait: 'Primary driver and strongest carrier.',
        missingNote: 'Never leaves the wheel.',
        deathPrefix: 'Father',
      },
      mother: {
        name: 'Mother',
        role: 'Nurse',
        trait: 'Conserves meds and eases fever across the cabin.',
        missingNote: 'Left behind. Healing now costs far more.',
        deathPrefix: 'Mother',
      },
      teen: {
        name: 'Raka',
        role: 'Mechanic',
        trait: 'Cheaper van repairs and lower exploration fatigue.',
        missingNote: 'Left behind. Engine upkeep burns through tools.',
        deathPrefix: 'Raka',
      },
      child: {
        name: 'Sari',
        role: 'Youngest',
        trait: 'Uses only half rations and lifts the cabin’s hope.',
        missingNote: 'Left behind. Heavy guilt haunts the van.',
        deathPrefix: 'Sari',
      },
      elder: {
        name: 'Grandpa',
        role: 'Pathfinder',
        trait: 'Saves fuel and spots moldy food. Heavy to carry.',
        missingNote: 'Left behind. Roads burn fuel faster.',
        deathPrefix: 'Grandpa',
      },
      pet: {
        name: 'Belang',
        role: 'Village Cat',
        trait: 'Natural radar: hisses at spores, rot, and blind hunters.',
        missingNote: 'Left on the porch. No early warnings in the dark.',
        deathPrefix: 'Belang',
      },
    },

    items: {
      fuel: { name: 'Fuel Jerrycan', desc: 'Refuels the van or burns spore barricades.' },
      water: { name: 'Clean Water', desc: 'Daily hydration. Vital against fever.' },
      raw_water: { name: 'Raw River Water', desc: 'Boil with a lighter before drinking.' },
      food: { name: 'Canned Food', desc: 'Sardines and noodles for the cabin.' },
      mask: { name: 'N95 Mask', desc: 'Slows spore intake during scavenging.' },
      antifungal: { name: 'Antifungal Meds', desc: 'Delays infection and lowers fever.' },
      firstaid: { name: 'First Aid Kit', desc: 'Treats physical wounds and bleeding.' },
      tarp: { name: 'Tarp & Tape', desc: 'Seals cracked glass or isolates a passenger.' },
      tools: { name: 'Tools & Oil', desc: 'Repairs engine wear and wiring.' },
      tire: { name: 'Spare Tire', desc: 'Fixes blowouts or trades with survivors.' },
      flashlight: { name: 'Torchlight', desc: 'Cuts darkness, but attracts blind stalkers.' },
      machete: { name: 'Machete', desc: 'Breaks boarded doors and clears vines.' },
      rope: { name: 'Climbing Rope', desc: 'Descends into hidden cellars and pits.' },
      map: { name: 'Paper Map', desc: 'Unlocks shortcuts and watchpost events.' },
      coffee: { name: 'Coffee & Cards', desc: 'Eases morale at night or trades warmly.' },
      lighter: { name: 'Lighter & Stove', desc: 'Boils river water and warms the van.' },
    },

    locations: {
      warung: {
        name: 'Corner Stall',
        hints: [
          'Half-drawn shutter. Smell of damp noodles and wet moss.',
          'Dead display bulbs. A tin clatters from the back aisle.',
          'Faded sign: "Closed briefly". Muddy tracks lead inside.',
        ],
        synergyHint: 'Boarded back stockroom — requires Machete.',
      },
      spbu: {
        name: 'Mini Garage & Fuel',
        hints: [
          'Fuel fumes tangled with wet spore mist. Tin sheets rattle.',
          'A rusted motorbike leans beside the idle pump.',
          'The dark corner bay might still hold tools.',
        ],
        synergyHint: 'Sunken oil pit — requires Rope.',
      },
      puskesmas: {
        name: 'Village Clinic',
        hints: [
          'Amber-violet fog pools behind the glass. Severe spore load.',
          'Pale threads climb across the porch stretcher.',
          'Pinned note on the wall: "NO VACCINE".',
        ],
        synergyHint: 'Boarded pharmacy locker — bring Machete or Light.',
      },
      house: {
        name: 'Abandoned House',
        hints: [
          'Collapsed bamboo fence. Laundry hangs motionless in spore rain.',
          'A garden shed holds folded blue tarp.',
          'Too quiet, as if everyone ran out mid-sentence.',
        ],
        synergyHint: 'Dark cellar hatch — requires Rope.',
      },
      posronda: {
        name: 'Forest Watchpost',
        hints: [
          'A bamboo chime hangs still. A dim flame flickers inside.',
          'Static hiss repeats a faded village callsign.',
          'Fresh chalk on the pillar: "Bring coffee or a map."',
        ],
        synergyHint: 'Watchman opens up for Map, Coffee, or the Cat.',
      },
      bridge: {
        name: 'Timber Bridge',
        hints: [
          'Muddy river rushes beneath rotting planks.',
          'Fastest place to fill raw water bottles before boiling.',
          'Wet spore sacs bloom along the riverbank reeds.',
        ],
        synergyHint: 'Fill raw water; boil inside the van using a Lighter.',
      },
    },

    synergy: {
      plank_door: {
        prompt: 'Boarded door — Pry open with Machete',
        success: 'The machete splinters the boards! Rare supplies sit inside.',
        fail: 'Too tight. Bring a Machete next time.',
      },
      cellar_hole: {
        prompt: 'Dark cellar pit — Descend with Rope',
        success: 'Using the rope, you haul up a forgotten supply pack.',
        fail: 'Too steep and slick without a Rope.',
      },
      pos_survivor: {
        prompt: 'Watchman in the shadow — Approach',
        success: 'A tired nod at what you brought. They share supplies and a shortcut.',
        fail: 'Silence from the shadow. Try bringing a Map, Coffee, or the Cat.',
      },
      river_draw: {
        prompt: 'Collect Raw River Water',
        success: 'Filled two bottles of river water. Boil it inside the van with a Lighter.',
        fail: 'You already gathered enough river water here.',
      },
    },

    introLines: [
      'That afternoon, the village warning chime refused to stop.',
      'Yellow-gray fog rolled off the hills. Not smoke... spores.',
      'The radio repeated one sentence: "No cure. Leave your homes."',
      'You have 60 seconds. Carry whoever you can to the van.',
    ],
    evacTimeoutLine: 'Time is up! Father slams into the driver seat as spore mist swallows the porch.',
    evacEarlyLine: 'The door shuts hard. The old van roars into the fog.',
    evacEmergencyFuel: 'Emergency reserve fuel (15%) keeps the engine turning.',

    milestones: {
      birthday: {
        title: 'A Birthday in the Fog',
        body: 'Beneath the rain drumming on tin, someone remembers Sari’s birthday. All you have is half a can of sardines and a single match.',
        choiceA: 'Light the match as a candle',
        choiceB: 'Save the match, hum quietly',
        resultA: 'Warm light trembles on fogged glass. Everyone smiles for a breath.',
        resultB: 'Quiet humming warms the cramped van. Fear softens.',
      },
      rainy_quiet: {
        title: 'Quiet Night Under Rain',
        body: 'For the first time since leaving home, no footsteps circle outside. Only rainwater ticks down the gutter.',
        choiceA: 'Crack the window to collect water',
        choiceB: 'Keep it sealed tight against spores',
        resultA: 'Two clean bottles filled, though dampness creeps into the seal.',
        resultB: 'The cabin stays dry and tight. Everyone rests easier.',
      },
      old_photo: {
        title: 'Cracked Photo on the Dash',
        body: 'Sari pulls an old family photo from the glovebox. The glass is split across the center. Moss threads trace the corner of the windshield.',
        choiceA: 'Pin it near the wheel',
        choiceB: 'Tuck it away safely in a bag',
        resultA: 'Every mile forward remembers who you drove for.',
        resultB: 'Kept safe from dampness, though the cab feels quieter.',
      },
      radio_voice: {
        title: 'Last Broadcast North',
        body: 'Static resolves into a broken voice: "...avoid the cities... towers went dark... keep moving..."',
        choiceA: 'Listen until it fades',
        choiceB: 'Cut the power before drawing notice',
        resultA: 'Her warning marks a clearer road ahead (+12 km).',
        resultB: 'Silence returns. The van stays hidden in the mist.',
      },
    },

    nightEvents: {
      knock: {
        title: 'Three Knocks on Rear Glass',
        body: 'Three soft knocks tap the tailgate. Beyond the misted pane stands nothing—only pale thread smears on glass.',
      },
      stalker: {
        title: 'Slow Steps Outside',
        body: 'A blooming silhouette pauses by the headlight. It cannot see—only listen.',
      },
      rain_leak: {
        title: 'Seeping Rain & Spores',
        body: 'Night wind pushes earthy rot through aging rubber window seals.',
      },
      calm: {
        title: 'Sleeping Fog',
        body: 'Too quiet. No crickets have sung in two weeks.',
      },
      stray_radio: {
        title: 'Chime on AM Static',
        body: 'Three hollow chime strikes echo across dead radio waves—an old village warning.',
      },
    },

    missingReturn: {
      title: 'Figure on the Roadside',
      bodyHuman: 'Through the mist ahead, someone waves. That jacket is unmistakable... {name}.',
      bodyInfected: 'A figure stands rigid by the asphalt. Pale threads veil the face, but the clothes belong to {name}.',
      accept: 'Open the Van Door',
      refuse: 'Drive Past',
      resultAcceptHuman: '{name} scrambles inside, breathless. Silence holds you all together.',
      resultAcceptInfected: 'Too late... the fungus took them. Spores burst inside before the door shuts!',
      resultRefuse: 'The mirror swallows the silhouette into the fog. Morale sinks.',
    },

    journalLog: {
      evacSaved: '{name} made it into the van.',
      evacMissed: '{name} was left behind.',
      dayStart: 'Day {day} — {season}.',
      sporeSpread: 'Cabin leak lets spores seep onto passengers.',
      rainCollected: 'Overnight rain added +1 clean water.',
      overheat: 'Dry heat strains the engine.',
      coughNotice: '{name} starts coughing softly.',
      deliriumNotice: '{name} murmurs through the night. Tension rises.',
      petDied: 'Belang stops breathing beneath the seat.',
      memberDied: '{name} is gone.',
      memberLeft: '{name} was left along the foggy road.',
      foodSpoiled: 'Some food turned out moldy!',
      waterBoiled: 'River water boiled into clean drinking water.',
      sealPatched: 'Window gaps patched with tarp and tape.',
      engineFixed: 'The engine idles steadier now.',
      tireFixed: 'Spare tire mounted.',
      isolatedNote: 'A tarp curtain separates {name}.',
      exploredFound: 'Recovered {item}.',
      creatureHit: 'A blind stalker strikes hard!',
      sporeCloud: 'A spore sac bursts right in front of you!',
    },

    deathCauses: {
      spore: 'Consumed by parasitic fungus',
      starvation: 'Starvation and dehydration on the road',
      wounds: 'Lost to untreated wounds',
      creature: 'Attacked by a blind stalker in the dark',
      abandoned: 'Left behind on a foggy road',
      evac_left: 'Missed the 60-second evacuation',
      fuel_stranded: 'Van ran dry deep inside the spore zone',
    },

    chronicleTitle: 'Final Chronicle',
    chronicleSubtitle: 'No victory waits. Only the tracks left behind.',
    totalDays: 'Days Survived',
    totalKm: 'Distance Traveled',
    stopsVisited: 'Stops Explored',
    rescuedList: 'Rescued',
    leftBehindList: 'Left Behind',
    fallenLedger: 'Record of Loss',
    causeOfDeath: 'Cause',
    none: 'None',
    farewellQuotes: [
      'The old van finally rests beside the fogged road. Moss crawls over the windshield slowly, as if the forest came home.',
      'Chalk day-marks end on the dash. Still, the cracked family photo faces the horizon.',
      'Rain fell softly that afternoon. Nobody remained to roll the window up.',
    ],
    playAgain: 'Begin Again',
    evacHUDHint: 'Grab supplies and carry family to the open rear van door.',
    exploreHUDHint: 'Crouch (C) and kill your light (F) near blind stalkers.',
    vanZoneLabel: 'VAN TRUNK',
    driverDoorLabel: 'DRIVER DOOR',
    telemetryLabel: 'Performance',
    overgrownNote: 'Cabin overgrown with moss',
    statsLabel: 'Crew Status',
    soundHint: 'Procedural audio unlocks on first interaction.',
    noChoiceLeft: 'Not enough fuel to stop.',
  },
};
