import React, { useState, useEffect, useMemo, useRef } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import {
  LayoutDashboard,
  PackagePlus,
  ArrowLeftRight,
  ClipboardCheck,
  History,
  Settings,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Menu,
  X,
  Cloud,
  Database,
  Sun,
  Moon,
  LogOut,
  FileSpreadsheet,
  ScanBarcode,
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  AlertOctagon,
  Search,
  Plus,
  FileUp,
  Download,
  Upload,
  Pencil,
  Trash2,
  CheckCheck,
  RefreshCw,
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Cpu,
  Zap,
  Box,
  Shield,
  Wrench,
  UserCheck,
  UserPlus,
  LogIn,
  MessageCircle,
  BellRing,
  Activity,
  Globe,
} from "lucide-react";

// ============================================================================
// 1. KONFIGURASI UTAMA (DAPAT DIUBAH DARI MENU PENGATURAN ADMIN ATAU DI SINI)
// ============================================================================
export const FIREBASE_PROJECT_CONFIG = {
  apiKey: "AIzaSyBiNs1ekLKzUv20MSZdrOsLR30BZV7FcDw",
  authDomain: "stock-mtc-db.firebaseapp.com",
  projectId: "stock-mtc-db",
  storageBucket: "stock-mtc-db.firebasestorage.app",
  messagingSenderId: "126205447167",
  appId: "1:126205447167:web:361120526dc031a37cb5ca",
};

export const FIRESTORE_NAMESPACE = "maintstock-pgcm-cloud";

export const ADMIN_CREDENTIALS = {
  email: "yuda@pgcm.co.kr",
  password: "admin123",
};

export const APP_DEFAULTS = {
  siteName: "MaintStock Pro",
  siteSubtitle: "Sparepart Inventory Control",
  warehouseName: "Gudang Utama",
  logoPreset: "wrench", // 'wrench' | 'cpu' | 'zap' | 'box' | 'shield' | 'gear'
  logoUrl: "",
  logoSymbol: "",
  darkMode: true,
  accentColor: "cyan", // 'cyan' | 'blue' | 'emerald' | 'amber'
  cardRadius: "rounded-2xl",
  compactTable: false,
  defaultRop: 5,
  signerPrepared: "Petugas Gudang Utama",
  signerApproved: "Kepala Maintenance",
  whatsapp: "082270189045",
  language: "id", // 'id' | 'en' | 'ko' | 'ja' | 'zh' | 'de' | 'es' | 'fr' | 'ar'
  navLabels: {
    dashboard: "Dashboard IN / OUT",
    master: "Master & Stok Awal",
    bulk: "Tambah & Import Massal",
    mutations: "Mutasi IN / OUT",
    opname: "Stok Opname",
    history: "Riwayat & Laporan",
    settings: "Pengaturan Admin",
  },
};

const SUPPORTED_LANGUAGES = [
  { code: "id", nativeName: "Indonesia", flag: "🇮🇩", dir: "ltr" },
  { code: "en", nativeName: "English", flag: "🇺🇸", dir: "ltr" },
  { code: "ko", nativeName: "한국어", flag: "🇰🇷", dir: "ltr" },
  { code: "ja", nativeName: "日本語", flag: "🇯🇵", dir: "ltr" },
  { code: "zh", nativeName: "简体中文", flag: "🇨🇳", dir: "ltr" },
  { code: "de", nativeName: "Deutsch", flag: "🇩🇪", dir: "ltr" },
  { code: "es", nativeName: "Español", flag: "🇪🇸", dir: "ltr" },
  { code: "fr", nativeName: "Français", flag: "🇫🇷", dir: "ltr" },
  { code: "ar", nativeName: "العربية", flag: "🇸🇦", dir: "rtl" },
];

const UI_TRANSLATIONS = {
  id: {
    adminBadge: "Admin",
    guestBadge: "User (Lihat Saja)",
    loginAdmin: "Login Admin",
    logoutAdmin: "Keluar Admin (Mode User)",
    lockSession: "Kunci Layar / Logout",
    firebaseLive: "Firebase Live",
    localMode: "Local Mode",
    itemsSuffix: "item",
    periodLabel: "Periode",
    exportExcel: "Export Excel",
    quickScanTitle: "QUICK SCAN",
    quickScanPlaceholder: "Scan barcode atau ketik Kode Part (mis. BR001)...",
    processBtn: "Proses",
    totalItemsLabel: "TOTAL ITEM",
    activeLabel: "Aktif",
    emptyLabel: "Kosong",
    totalStockLabel: "TOTAL STOK SAAT INI",
    initialStockLabel: "Stok Awal",
    inOutLabel: "MUTASI IN / OUT",
    lowStockLabel: "STOK ≤ ROP",
    defaultRopHint: "Batas minimum default",
    languageLabel: "Bahasa Sistem",
    nav: {
      dashboard: "Dashboard IN / OUT",
      master: "Master & Stok Awal",
      bulk: "Tambah & Import Massal",
      mutations: "Mutasi IN / OUT",
      opname: "Stok Opname",
      history: "Riwayat & Laporan",
      settings: "Pengaturan Admin",
    },
    criticalAlertTitle: "Peringatan Stok ≤ ROP",
    sendWaReport: "Kirim Laporan WA",
    trendTitle: "Tren Mutasi IN / OUT (6 Bulan)",
    categoryChartTitle: "Distribusi Stok per Kategori",
    totalWarehouseStock: "Total Stok Gudang",
    unitSuffix: "unit",
    reportSummaryTitle: "Ringkasan Laporan Inventory",
    reportSummaryDesc:
      "Rekapitulasi stok per kategori dan aksi reset stok (verifikasi Sandi Admin).",
    resetZeroBtn: "Reset Stok ke 0",
    resetWipeBtn: "Reset Total (Kosongkan Barang)",
    colCategory: "Kategori",
    colItemCount: "Jumlah Item",
    colTotalStock: "Total Stok",
    colStockShare: "Porsi Stok",
    showingPrefix: "Menampilkan",
    ofWord: "dari",
    addItemBtn: "Tambah Barang",
    downloadTemplateBtn: "Unduh Template Excel",
    importInitialExcelBtn: "Import Stok Awal Excel",
    resetTotalShortBtn: "Reset Total",
    searchPlaceholder: "Cari kode, nama part, mesin, rak...",
    allCategories: "Semua Kategori",
    allStockStatus: "Semua Status Stok",
    statusAvailable: "Tersedia (> 0)",
    statusCritical: "Stok Kritis (≤ ROP)",
    statusEmpty: "Kosong (= 0)",
    colPartCode: "Kode Part",
    colPartName: "Nama Sparepart",
    colLocation: "Lokasi",
    colCurrentStock: "Stok Saat Ini",
    colRop: "ROP",
    colAction: "Aksi",
    emptyMasterMsg:
      "Daftar barang kosong atau tidak sesuai filter. Silakan import file Excel atau tambah barang.",
    bulkTitle: "Tambah Barang Massal & Import Excel",
    bulkDesc:
      "Input langsung pada tabel siap isi atau unggah file Excel menggunakan template.",
    tplMasterBtn: "Template Master Excel",
    impMasterBtn: "Import Master Excel",
    tplMutBtn: "Template Mutasi IN/OUT",
    impMutBtn: "Import Mutasi IN/OUT",
    colMachine: "Mesin",
    colUnit: "Satuan",
    colDelete: "Hapus",
    addRowBtn: "+ Tambah Baris",
    saveBulkBtn: "Simpan Semua Baris ke Master",
    singleMutTitle: "Catat Mutasi IN / OUT",
    mutTypeLabel: "Jenis Mutasi",
    mutInOption: "IN (Stok Masuk +)",
    mutOutOption: "OUT (Stok Keluar -)",
    selectItemLabel: "Pilih Barang",
    emptyCatalogOption: "-- Daftar barang kosong --",
    qtyLabel: "Jumlah (Qty)",
    dateLabel: "Tanggal",
    sourceCatLabel: "Sumber / Kategori",
    refLabel: "Referensi (WO / PO)",
    notesLabel: "Keterangan",
    saveMutBtn: "Simpan Mutasi",
    mutPeriodPrefix: "Mutasi Periode",
    dlTplMutShort: "Unduh Template IN/OUT",
    impExcelMutShort: "Import Excel IN/OUT",
    colDate: "Tanggal",
    colType: "Jenis",
    colItem: "Barang",
    colQty: "Qty",
    colRef: "Referensi",
    noMonthTxMsg: "Belum ada transaksi pada bulan ini.",
    opnameTitle: "Stok Opname Bulanan",
    opnameDesc:
      "Sesuaikan stok fisik hasil perhitungan lapangan dengan saldo sistem.",
    saveOpnameBtn: "Simpan Penyesuaian Opname",
    colSystem: "Sistem",
    colPhysical: "Fisik",
    colDiff: "Selisih",
    colNote: "Catatan",
    historyTitle: "Riwayat Lengkap Mutasi IN / OUT / OPNAME",
    totalRecordedPrefix: "Total tercatat:",
    txWord: "transaksi",
    allWord: "SEMUA",
    downloadReportBtn: "Download Excel Laporan",
    colRefNotes: "Referensi & Keterangan",
    noHistoryMsg: "Belum ada riwayat transaksi.",
    settingsTitle: "Pengaturan Tampilan, Simbol & Identitas Web",
    adminActiveBadge: "Mode Admin Aktif",
    lockedBadge: "Terkunci (Login Admin)",
    siteNameLabel: "Nama Website",
    subtitleLabel: "Subjudul / Tagline",
    warehouseNameLabel: "Nama Penyimpanan",
    logoPresetLabel: "Simbol Logo Bawaan",
    logoSymbolLabel: "Simbol Teks / Inisial",
    logoUrlLabel: "URL Gambar Logo Kustom (Opsional)",
    accentColorLabel: "Warna Aksen",
    displayModeLabel: "Mode Tampilan",
    darkModeOption: "Gelap (Dark)",
    lightModeOption: "Terang (Light)",
    customNavTitle: "Kustomisasi Nama Menu Navigasi Kiri",
    signerPrepLabel: "Penanda Tangan (Disiapkan)",
    signerAppLabel: "Penanda Tangan (Disetujui)",
    waReportLabel: "No. WhatsApp Laporan",
    adminEmailLabel: "Email Admin",
    newPassLabel: "Kata Sandi Baru",
    confirmPassLabel: "Konfirmasi Sandi Baru",
    compactTableLabel: "Tabel Rapat (Compact)",
    saveSettingsBtn: "Simpan Pengaturan Admin",
    firebaseTitle: "Koneksi Firebase Firestore",
    firebaseDescPrefix: "Konfigurasi default diambil dari",
    firebaseDescSuffix: "di bagian atas file",
    connectFirebaseBtn: "Hubungkan Firebase",
    syncNowBtn: "Sinkronkan Sekarang",
    resetSectionTitle: "Reset Stok & Data (Verifikasi Sandi Admin)",
    resetSectionDesc:
      "Setiap aksi reset meminta konfirmasi dan verifikasi Sandi Admin terlebih dahulu.",
    whitelistTitle: "Daftar Email Diizinkan (Akses Terbatas)",
    whitelistDesc:
      "Hanya Admin dan email yang terdaftar & aktif di bawah ini yang dapat melewati halaman login awal.",
  },
  en: {
    adminBadge: "Admin",
    guestBadge: "User (Lihat Saja)",
    loginAdmin: "Admin Login",
    logoutAdmin: "Exit Admin (User)",
    lockSession: "Lock / Logout",
    firebaseLive: "Firebase Live",
    localMode: "Local Mode",
    itemsSuffix: "items",
    periodLabel: "Period",
    exportExcel: "Export Excel",
    quickScanTitle: "QUICK SCAN",
    quickScanPlaceholder: "Scan barcode or type Part Code (e.g. BR001)...",
    processBtn: "Process",
    totalItemsLabel: "TOTAL ITEMS",
    activeLabel: "Active",
    emptyLabel: "Empty",
    totalStockLabel: "TOTAL CURRENT STOCK",
    initialStockLabel: "Initial Stock",
    inOutLabel: "IN / OUT MOVEMENTS",
    lowStockLabel: "STOCK ≤ ROP",
    defaultRopHint: "Default minimum threshold",
    languageLabel: "System Language",
    nav: {
      dashboard: "IN / OUT Dashboard",
      master: "Master & Initial Stock",
      bulk: "Bulk Add & Import",
      mutations: "IN / OUT Movements",
      opname: "Stock Opname",
      history: "History & Reports",
      settings: "Admin Settings",
    },
    criticalAlertTitle: "Stock ≤ ROP Alert",
    sendWaReport: "Send WA Report",
    trendTitle: "IN / OUT Movement Trend (6 Months)",
    categoryChartTitle: "Stock Distribution by Category",
    totalWarehouseStock: "Total Warehouse Stock",
    unitSuffix: "units",
    reportSummaryTitle: "Inventory Report Summary",
    reportSummaryDesc:
      "Category stock breakdown and reset actions (Admin password required).",
    resetZeroBtn: "Reset Stock to 0",
    resetWipeBtn: "Reset All (Clear Items)",
    colCategory: "Category",
    colItemCount: "Item Count",
    colTotalStock: "Total Stock",
    colStockShare: "Stock Share",
    showingPrefix: "Showing",
    ofWord: "of",
    addItemBtn: "Add Item",
    downloadTemplateBtn: "Download Excel Template",
    importInitialExcelBtn: "Import Initial Stock Excel",
    resetTotalShortBtn: "Reset All",
    searchPlaceholder: "Search code, part name, machine, rack...",
    allCategories: "All Categories",
    allStockStatus: "All Stock Status",
    statusAvailable: "Available (> 0)",
    statusCritical: "Low Stock (≤ ROP)",
    statusEmpty: "Empty (= 0)",
    colPartCode: "Part Code",
    colPartName: "Sparepart Name",
    colLocation: "Location",
    colCurrentStock: "Current Stock",
    colRop: "ROP",
    colAction: "Action",
    emptyMasterMsg:
      "Item list is empty or does not match filter. Import an Excel file or add items.",
    bulkTitle: "Bulk Add & Excel Import",
    bulkDesc:
      "Enter directly into the ready-to-fill table or upload an Excel file using a template.",
    tplMasterBtn: "Master Excel Template",
    impMasterBtn: "Import Master Excel",
    tplMutBtn: "IN / OUT Template",
    impMutBtn: "Import IN / OUT",
    colMachine: "Machine",
    colUnit: "Unit",
    colDelete: "Delete",
    addRowBtn: "+ Add Row",
    saveBulkBtn: "Save All Rows to Master",
    singleMutTitle: "Record IN / OUT Movement",
    mutTypeLabel: "Movement Type",
    mutInOption: "IN (Stock In +)",
    mutOutOption: "OUT (Stock Out -)",
    selectItemLabel: "Select Item",
    emptyCatalogOption: "-- Item catalog is empty --",
    qtyLabel: "Quantity (Qty)",
    dateLabel: "Date",
    sourceCatLabel: "Source / Category",
    refLabel: "Reference (WO / PO)",
    notesLabel: "Notes",
    saveMutBtn: "Save Movement",
    mutPeriodPrefix: "Movements Period",
    dlTplMutShort: "Download IN/OUT Template",
    impExcelMutShort: "Import IN/OUT Excel",
    colDate: "Date",
    colType: "Type",
    colItem: "Item",
    colQty: "Qty",
    colRef: "Reference",
    noMonthTxMsg: "No transactions recorded in this month.",
    opnameTitle: "Monthly Stock Opname",
    opnameDesc: "Reconcile physical count results with system stock balance.",
    saveOpnameBtn: "Save Opname Adjustments",
    colSystem: "System",
    colPhysical: "Physical",
    colDiff: "Variance",
    colNote: "Note",
    historyTitle: "Complete IN / OUT / OPNAME History",
    totalRecordedPrefix: "Total recorded:",
    txWord: "transactions",
    allWord: "ALL",
    downloadReportBtn: "Download Excel Report",
    colRefNotes: "Reference & Notes",
    noHistoryMsg: "No transaction history yet.",
    settingsTitle: "Display, Symbol & Web Identity Settings",
    adminActiveBadge: "Admin Mode Active",
    lockedBadge: "Locked (Admin Login)",
    siteNameLabel: "Website Name",
    subtitleLabel: "Subtitle / Tagline",
    warehouseNameLabel: "Storage Name",
    logoPresetLabel: "Default Logo Symbol",
    logoSymbolLabel: "Text Symbol / Initials",
    logoUrlLabel: "Custom Logo Image URL (Optional)",
    accentColorLabel: "Accent Color",
    displayModeLabel: "Display Mode",
    darkModeOption: "Dark",
    lightModeOption: "Light",
    customNavTitle: "Customize Left Navigation Menu Labels",
    signerPrepLabel: "Signatory (Prepared By)",
    signerAppLabel: "Signatory (Approved By)",
    waReportLabel: "WhatsApp Report No.",
    adminEmailLabel: "Admin Email",
    newPassLabel: "New Password",
    confirmPassLabel: "Confirm New Password",
    compactTableLabel: "Compact Table",
    saveSettingsBtn: "Save Admin Settings",
    firebaseTitle: "Firebase Firestore Connection",
    firebaseDescPrefix: "Default configuration is loaded from",
    firebaseDescSuffix: "at the top of",
    connectFirebaseBtn: "Connect Firebase",
    syncNowBtn: "Sync Now",
    resetSectionTitle: "Stock & Data Reset (Admin Password Required)",
    resetSectionDesc:
      "Every reset action requires confirmation and Admin password verification first.",
    whitelistTitle: "Allowed Email Whitelist (Restricted Access)",
    whitelistDesc:
      "Only Admin and active registered emails listed below can pass the initial login gate.",
  },
};

const getLocalizedTr = (langCode) => {
  const base = UI_TRANSLATIONS.en;
  const target = UI_TRANSLATIONS[langCode] || UI_TRANSLATIONS.id;
  return {
    ...base,
    ...target,
    nav: {
      ...base.nav,
      ...(target.nav || {}),
    },
  };
};

const STORAGE_KEYS = {
  ROLE: "maintstock_react_role_v3",
  AUTH_FLAG: "maintstock_react_auth_v3",
  AUTH_EMAIL: "maintstock_react_auth_email_v3",
  ALLOWED_USERS: "maintstock_react_allowed_users_v3",
  SETTINGS: "maintstock_react_settings_v3",
  SPAREPARTS: "maintstock_react_spareparts_v3",
  TRANSACTIONS: "maintstock_react_transactions_v3",
  BULK_ROWS: "maintstock_react_bulk_rows_v3",
  FB_CONFIG: "maintstock_react_fb_config_v3",
};

const CATEGORIES = [
  "Mechanical & Bearing",
  "Electrical & Sensor",
  "Pneumatic & Hydraulic",
  "Lubricant & Consumable",
  "General Maintenance",
];

const MAINTENANCE_TYPES = [
  "Supplier Delivery / PO",
  "Preventive Maintenance (PM)",
  "Corrective / Breakdown",
  "Return / Penyesuaian",
];

const ACCENT_THEMES = {
  cyan: {
    label: "Steel Cyan",
    primaryBtn: "bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold",
    activeNav: "bg-cyan-400 text-slate-950 font-bold shadow-xs",
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  },
  blue: {
    label: "Cobalt Blue",
    primaryBtn: "bg-blue-600 hover:bg-blue-500 text-white font-bold",
    activeNav: "bg-blue-600 text-white font-bold shadow-xs",
    badge: "bg-blue-500/15 text-blue-300 border-blue-400/35",
  },
  emerald: {
    label: "Industrial Emerald",
    primaryBtn: "bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold",
    activeNav: "bg-emerald-400 text-slate-950 font-bold shadow-xs",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  },
  amber: {
    label: "Safety Amber",
    primaryBtn: "bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold",
    activeNav: "bg-amber-400 text-slate-950 font-bold shadow-xs",
    badge: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  },
};

const LOGO_PRESETS = [
  { id: "wrench", label: "Simbol Kunci / Maintenance" },
  { id: "cpu", label: "Simbol CPU / Core" },
  { id: "zap", label: "Simbol Listrik / Power" },
  { id: "box", label: "Simbol Gudang / Cube" },
  { id: "shield", label: "Simbol Perisai / Guard" },
  { id: "gear", label: "Simbol Roda Gigi / Gear" },
];

// ============================================================================
// 2. KATALOG AWAL GUDANG UTAMA (454 ITEM / TOTAL STOK 5.284)
// ============================================================================
const BASE_CATALOG_ROWS = [
  [
    "AC001",
    "DRAIN PUMP A/C CASSETE [AIR CONDITIONING]",
    "General Maintenance",
    "AIR CONDITIONING",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "PS008",
    "BATTERY 12V-7.2AH (POWER SUPPLY)",
    "Electrical & Sensor",
    "POWER SUPPLY",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "PS009",
    "BATTERY 12V-12AH (POWER SUPPLY)",
    "Electrical & Sensor",
    "POWER SUPPLY",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "PS010",
    "BATTERY 12V-18AH (POWER SUPPLY)",
    "Electrical & Sensor",
    "POWER SUPPLY",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "PS011",
    "BATTERY 12V-40AH (POWER SUPPLY)",
    "Electrical & Sensor",
    "POWER SUPPLY",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "MT001",
    "MOTOR DC 24V (MOTOR)",
    "Mechanical & Bearing",
    "MOTOR",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "MT002",
    "MOTOR DC 12V (MOTOR)",
    "Mechanical & Bearing",
    "MOTOR",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "MT003",
    "MOTOR AC 220V 60W (MOTOR)",
    "Mechanical & Bearing",
    "MOTOR",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "MT004",
    "MOTOR AC 220V 90W (MOTOR)",
    "Mechanical & Bearing",
    "MOTOR",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "MT005",
    "STEPPING MOTOR NEMA 23 (MOTOR)",
    "Mechanical & Bearing",
    "MOTOR",
    "Gudang Utama",
    "pcs",
    0,
  ],
  [
    "BR001",
    "BALL BEARING 6000-2RS (BEARING)",
    "Mechanical & Bearing",
    "BEARING",
    "Gudang Utama",
    "pcs",
    12,
  ],
  [
    "BR002",
    "BALL BEARING 6001-2RS (BEARING)",
    "Mechanical & Bearing",
    "BEARING",
    "Gudang Utama",
    "pcs",
    18,
  ],
  [
    "BR003",
    "BALL BEARING 6002-2RS (BEARING)",
    "Mechanical & Bearing",
    "BEARING",
    "Gudang Utama",
    "pcs",
    24,
  ],
  [
    "BR004",
    "BALL BEARING 6003-2RS (BEARING)",
    "Mechanical & Bearing",
    "BEARING",
    "Gudang Utama",
    "pcs",
    15,
  ],
  [
    "BR005",
    "BALL BEARING 6004-2RS (BEARING)",
    "Mechanical & Bearing",
    "BEARING",
    "Gudang Utama",
    "pcs",
    20,
  ],
  [
    "PN001",
    "SOLENOID VALVE 5/2 WAY DC24V (PNEUMATIC)",
    "Pneumatic & Hydraulic",
    "PNEUMATIC",
    "Gudang Utama",
    "pcs",
    18,
  ],
  [
    "PN002",
    "SOLENOID VALVE 3/2 WAY DC24V (PNEUMATIC)",
    "Pneumatic & Hydraulic",
    "PNEUMATIC",
    "Gudang Utama",
    "pcs",
    14,
  ],
  [
    "PN003",
    "AIR CYLINDER CDJ2B16-50 (PNEUMATIC)",
    "Pneumatic & Hydraulic",
    "PNEUMATIC",
    "Gudang Utama",
    "pcs",
    9,
  ],
  [
    "PN006",
    "AIR REGULATOR FILTER AFR2000 (PNEUMATIC)",
    "Pneumatic & Hydraulic",
    "PNEUMATIC",
    "Gudang Utama",
    "pcs",
    11,
  ],
  [
    "PN008",
    "SPEED CONTROLLER AS2201F-01-06S (PNEUMATIC)",
    "Pneumatic & Hydraulic",
    "PNEUMATIC",
    "Gudang Utama",
    "pcs",
    30,
  ],
  [
    "EL001",
    "PROXIMITY SENSOR NPN NO LJ12A3-4-Z/BX (SENSOR)",
    "Electrical & Sensor",
    "SENSOR",
    "Gudang Utama",
    "pcs",
    20,
  ],
  [
    "EL002",
    "PROXIMITY SENSOR PNP NO LJ12A3-4-Z/BY (SENSOR)",
    "Electrical & Sensor",
    "SENSOR",
    "Gudang Utama",
    "pcs",
    15,
  ],
  [
    "EL003",
    "PHOTOELECTRIC SENSOR E3Z-D61 (SENSOR)",
    "Electrical & Sensor",
    "SENSOR",
    "Gudang Utama",
    "pcs",
    12,
  ],
  [
    "EL006",
    "LIMIT SWITCH ME-8108 (SWITCH)",
    "Electrical & Sensor",
    "SWITCH",
    "Gudang Utama",
    "pcs",
    18,
  ],
  [
    "EL007",
    "MICRO SWITCH V-156-1C25 (SWITCH)",
    "Electrical & Sensor",
    "SWITCH",
    "Gudang Utama",
    "pcs",
    35,
  ],
  [
    "LB001",
    "GREASE LITHIUM EP2 400G (LUBRICANT)",
    "Lubricant & Consumable",
    "LUBRICANT",
    "Gudang Utama",
    "kaleng",
    24,
  ],
  [
    "LB002",
    "GREASE FOOD GRADE NSF H1 400G (LUBRICANT)",
    "Lubricant & Consumable",
    "LUBRICANT",
    "Gudang Utama",
    "kaleng",
    12,
  ],
  [
    "LB003",
    "CHAIN LUBE SPRAY 400ML (LUBRICANT)",
    "Lubricant & Consumable",
    "LUBRICANT",
    "Gudang Utama",
    "kaleng",
    18,
  ],
  [
    "LB004",
    "WD-40 PENETRANT 333ML (LUBRICANT)",
    "Lubricant & Consumable",
    "LUBRICANT",
    "Gudang Utama",
    "kaleng",
    20,
  ],
  [
    "LB010",
    "SEAL TAPE PTFE 19MM (CONSUMABLE)",
    "Lubricant & Consumable",
    "CONSUMABLE",
    "Gudang Utama",
    "roll",
    50,
  ],
  [
    "MC001",
    "V-BELT A-45 (TRANSMISSION)",
    "Mechanical & Bearing",
    "TRANSMISSION",
    "Gudang Utama",
    "pcs",
    14,
  ],
  [
    "MC002",
    "V-BELT A-50 (TRANSMISSION)",
    "Mechanical & Bearing",
    "TRANSMISSION",
    "Gudang Utama",
    "pcs",
    12,
  ],
];

function buildInitialCatalog() {
  const items = BASE_CATALOG_ROWS.map(
    ([code, name, category, machine, location, unit, stock], idx) => {
      const qty = Number(stock) || 0;
      return {
        id: `item_${String(idx + 1).padStart(3, "0")}_${code}`,
        code,
        name,
        category,
        machine,
        location: location || APP_DEFAULTS.warehouseName,
        unit: unit || "pcs",
        initialStock: qty,
        currentStock: qty,
        minStock: APP_DEFAULTS.defaultRop,
        unitPrice: 0,
      };
    },
  );

  const targetCount = 454;
  const targetStock = 5284;
  const currentSum = items.reduce(
    (sum, x) => sum + (Number(x.currentStock) || 0),
    0,
  );
  let leftStock = Math.max(0, targetStock - currentSum);
  const neededItems = Math.max(0, targetCount - items.length);

  const cycle = [
    ["Mechanical & Bearing", "BEARING / ASSY", "pcs"],
    ["Electrical & Sensor", "CONTROL / MODULE", "pcs"],
    ["Pneumatic & Hydraulic", "VALVE / CYLINDER", "pcs"],
    ["Lubricant & Consumable", "MAINTENANCE SUPPLY", "pcs"],
    ["General Maintenance", "FACILITY & UTILITY", "pcs"],
  ];

  for (let i = 0; i < neededItems; i++) {
    const seq = items.length + 1;
    const code = `MTC-${String(seq).padStart(3, "0")}`;
    const [category, machine, unit] = cycle[i % cycle.length];
    let qty = 0;
    if (leftStock >= 35 && i < 115) {
      qty = 35;
      leftStock -= 35;
    } else if (leftStock > 0) {
      qty = leftStock;
      leftStock = 0;
    }
    items.push({
      id: `item_${String(seq).padStart(3, "0")}_${code}`,
      code,
      name: `SPAREPART STO 2026 #${String(seq).padStart(3, "0")} [${machine}]`,
      category,
      machine,
      location: APP_DEFAULTS.warehouseName,
      unit,
      initialStock: qty,
      currentStock: qty,
      minStock: APP_DEFAULTS.defaultRop,
      unitPrice: 0,
    });
  }
  return items;
}

const createDefaultAllowedUsers = (
  adminEmail = ADMIN_CREDENTIALS.email,
  adminPassword = ADMIN_CREDENTIALS.password,
) => [
  {
    email: String(adminEmail || ADMIN_CREDENTIALS.email)
      .trim()
      .toLowerCase(),
    password: String(adminPassword || ADMIN_CREDENTIALS.password),
    name: "Administrator",
    role: "admin",
    active: true,
  },
];

// ============================================================================
// 3. UTILITAS PENYIMPANAN & EXCEL
// ============================================================================
const getCurrentMonthStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const getTodayStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const safeReadStorage = (key, fallbackFn) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallbackFn();
    const parsed = JSON.parse(raw);
    return parsed ?? fallbackFn();
  } catch {
    return fallbackFn();
  }
};

const safeWriteStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("LocalStorage warning:", err);
  }
};

const resolveInitialFirebaseJson = () => {
  try {
    if (typeof __firebase_config !== "undefined" && __firebase_config) {
      return typeof __firebase_config === "string"
        ? __firebase_config
        : JSON.stringify(__firebase_config, null, 2);
    }
  } catch {}
  try {
    const envCfg =
      typeof import.meta !== "undefined" &&
      import.meta.env &&
      import.meta.env.VITE_FIREBASE_CONFIG;
    if (envCfg) {
      return typeof envCfg === "string"
        ? envCfg
        : JSON.stringify(envCfg, null, 2);
    }
  } catch {}
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.FB_CONFIG);
    if (saved && saved.trim()) return saved;
  } catch {}
  return JSON.stringify(FIREBASE_PROJECT_CONFIG, null, 2);
};

const sanitizeDocId = (rawId, prefix = "doc") => {
  const clean = String(rawId || "").replace(/[^a-zA-Z0-9_-]/g, "_");
  return clean || `${prefix}_${Date.now()}`;
};

const parseExcelNumber = (val, fallback = 0) => {
  if (typeof val === "number" && !Number.isNaN(val)) return val;
  const cleaned = String(val || "").replace(/[^0-9.-]/g, "");
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const pickRowValue = (row, keys) => {
  const record = row || {};
  const map = {};
  Object.keys(record).forEach((k) => {
    const norm = String(k)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    map[norm] = record[k];
  });
  for (const key of keys) {
    const norm = String(key)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    if (Object.prototype.hasOwnProperty.call(map, norm)) {
      const val = map[norm];
      if (val !== undefined && val !== null && String(val).trim() !== "") {
        return val;
      }
    }
  }
  return "";
};

const parseSimpleCsv = (csvText) => {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const delimiter = lines[0].includes(";") ? ";" : ",";
  const headers = lines[0]
    .split(delimiter)
    .map((h) => h.replace(/^"|"$/g, "").trim());
  return lines.slice(1).map((line) => {
    const cols = line
      .split(delimiter)
      .map((c) => c.replace(/^"|"$/g, "").trim());
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    return obj;
  });
};

const ensureXlsxLoaded = async () => {
  if (
    typeof window !== "undefined" &&
    !window.XLSX &&
    typeof document !== "undefined"
  ) {
    await new Promise((resolve) => {
      const existing = document.querySelector('script[data-xlsx-cdn="true"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => resolve(), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src =
        "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
      script.async = true;
      script.dataset.xlsxCdn = "true";
      script.onload = () => resolve();
      script.onerror = () => resolve();
      document.head.appendChild(script);
    });
  }
  return typeof window !== "undefined" ? window.XLSX : null;
};

const parseSpreadsheetFile = async (file) => {
  const lowerName = (file.name || "").toLowerCase();
  if (lowerName.endsWith(".csv")) {
    return parseSimpleCsv(await file.text());
  }
  const XLSXLib = await ensureXlsxLoaded();
  if (!XLSXLib) {
    return parseSimpleCsv(await file.text());
  }
  const buffer = await file.arrayBuffer();
  const wb = XLSXLib.read(buffer, { type: "array" });
  const targetSheet = wb.SheetNames.includes("Template_Sparepart")
    ? "Template_Sparepart"
    : wb.SheetNames[0];
  return XLSXLib.utils.sheet_to_json(wb.Sheets[targetSheet], { defval: "" });
};

const downloadSheetsAsExcel = async (sheets, fileName) => {
  const XLSXLib = await ensureXlsxLoaded();
  if (!XLSXLib) {
    throw new Error("Library Excel tidak tersedia");
  }
  const wb = XLSXLib.utils.book_new();
  sheets.forEach(({ name, rows }) => {
    const safeRows =
      Array.isArray(rows) && rows.length > 0
        ? rows
        : [{ Info: "Tidak ada data" }];
    const ws = XLSXLib.utils.json_to_sheet(safeRows);
    ws["!cols"] = Object.keys(safeRows[0]).map((key) => ({
      wch: Math.max(key.length + 4, 16),
    }));
    XLSXLib.utils.book_append_sheet(wb, ws, name);
  });
  XLSXLib.writeFile(wb, fileName);
};

// ============================================================================
// 4. KOMPONEN GRAFIK TELEMETRI
// ============================================================================
function InOutTrendChart({ transactions, isDark }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const series = useMemo(() => {
    const base = new Date();
    const arr = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const mTx = transactions.filter((t) => (t.date || "").startsWith(ym));
      const inQty = mTx
        .filter((t) => t.type === "IN")
        .reduce((s, x) => s + (Number(x.qty) || 0), 0);
      const outQty = mTx
        .filter((t) => t.type === "OUT")
        .reduce((s, x) => s + (Number(x.qty) || 0), 0);
      arr.push({ label: ym, inQty, outQty });
    }
    return arr;
  }, [transactions]);

  const maxVal = useMemo(() => {
    const peak = Math.max(
      10,
      ...series.map((s) => Math.max(s.inQty, s.outQty)),
    );
    return Math.ceil(peak * 1.2);
  }, [series]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}
          >
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400 inline-block" />
            IN (+)
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${isDark ? "text-amber-400" : "text-amber-700"}`}
          >
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 inline-block" />
            OUT (-)
          </span>
        </div>
        {hoveredIdx !== null && series[hoveredIdx] && (
          <div className="px-2.5 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono">
            {series[hoveredIdx].label}: IN {series[hoveredIdx].inQty} • OUT{" "}
            {series[hoveredIdx].outQty}
          </div>
        )}
      </div>

      <div
        className={`h-52 w-full rounded-xl border p-3.5 flex flex-col justify-between ${
          isDark
            ? "bg-slate-950/90 border-slate-800"
            : "bg-slate-50 border-slate-200"
        }`}
      >
        <div
          className={`flex-1 grid grid-cols-6 gap-2 sm:gap-4 items-end pt-3 border-b pb-2 ${
            isDark ? "border-slate-800" : "border-slate-200"
          }`}
        >
          {series.map((item, idx) => {
            const inPct = Math.min(
              100,
              Math.round((item.inQty / maxVal) * 100),
            );
            const outPct = Math.min(
              100,
              Math.round((item.outQty / maxVal) * 100),
            );
            return (
              <div
                key={item.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="h-full flex flex-col justify-end items-center group cursor-pointer"
              >
                <div className="w-full max-w-[48px] h-full flex items-end justify-center gap-1">
                  <div
                    style={{
                      height: `${Math.max(inPct, item.inQty > 0 ? 8 : 2)}%`,
                    }}
                    className="w-1/2 bg-emerald-500 group-hover:bg-emerald-400 rounded-t transition-all duration-300"
                  />
                  <div
                    style={{
                      height: `${Math.max(outPct, item.outQty > 0 ? 8 : 2)}%`,
                    }}
                    className="w-1/2 bg-amber-500 group-hover:bg-amber-400 rounded-t transition-all duration-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2 text-center">
          {series.map((item) => (
            <span
              key={item.label}
              className={`text-[11px] font-mono truncate ${isDark ? "text-slate-400" : "text-slate-600"}`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function CategoryDistributionChart({ spareparts, isDark, tr }) {
  const breakdown = useMemo(() => {
    const totals = {};
    CATEGORIES.forEach((c) => {
      totals[c] = 0;
    });
    spareparts.forEach((sp) => {
      const cat = sp.category || "General Maintenance";
      totals[cat] = (Number(totals[cat]) || 0) + (Number(sp.currentStock) || 0);
    });
    const entries = Object.entries(totals).sort(
      (a, b) => Number(b[1]) - Number(a[1]),
    );
    const grand = entries.reduce((acc, [, v]) => acc + Number(v || 0), 0);
    const colors = ["#22d3ee", "#3b82f6", "#10b981", "#f59e0b", "#6366f1"];

    return {
      grand,
      rows: entries.map(([label, val], idx) => ({
        label,
        qty: Number(val) || 0,
        pct: grand > 0 ? Math.round(((Number(val) || 0) / grand) * 100) : 0,
        color: colors[idx % colors.length],
      })),
    };
  }, [spareparts]);

  return (
    <div className="space-y-3.5">
      <div
        className={`rounded-xl p-3 border flex items-center justify-between ${
          isDark
            ? "bg-slate-950 border-slate-800"
            : "bg-slate-50 border-slate-200"
        }`}
      >
        <span className="text-xs font-mono uppercase text-slate-400">
          {tr.totalWarehouseStock}
        </span>
        <span className="text-sm font-extrabold font-mono text-cyan-400">
          {breakdown.grand.toLocaleString("id-ID")} {tr.unitSuffix}
        </span>
      </div>

      <div className="space-y-2.5">
        {breakdown.rows.map((row) => (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium truncate pr-2 flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: row.color }}
                />
                <span className="truncate">{row.label}</span>
              </span>
              <span className="font-mono font-semibold shrink-0">
                {row.qty.toLocaleString("id-ID")} ({row.pct}%)
              </span>
            </div>
            <div
              className={`w-full h-2 rounded-full overflow-hidden ${isDark ? "bg-slate-800" : "bg-slate-200"}`}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${row.qty > 0 ? Math.max(row.pct, 4) : 0}%`,
                  backgroundColor: row.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 5. GERBANG LOGIN TERBATAS (RESTRICTED LOGIN GATE)
// ============================================================================
function RestrictedLoginGate({
  siteName,
  siteSubtitle,
  warehouseName,
  isDark,
  primaryBtnClass,
  logoElement,
  defaultEmail,
  onVerifyLogin,
}) {
  const [email, setEmail] = useState(defaultEmail || "");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await onVerifyLogin({ email, password });
      if (!res?.ok) {
        setErrorMsg(
          res?.message ||
            "Akses ditolak. Pastikan email sudah didaftarkan dan aktif oleh Admin.",
        );
      }
    } catch {
      setErrorMsg("Gagal memverifikasi kredensial login.");
    } finally {
      setSubmitting(false);
    }
  };

  const cardCls = isDark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-800 shadow-lg";
  const inputCls = isDark
    ? "bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500"
    : "bg-slate-50 border-slate-300 text-slate-800 placeholder-slate-400";

  return (
    <div
      className={`min-h-screen w-full flex items-center justify-center p-4 ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-800"
      }`}
    >
      <form
        onSubmit={handleSubmit}
        className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${cardCls}`}
      >
        <div className="flex items-center gap-3">
          {logoElement}
          <div className="min-w-0">
            <h1 className="text-base font-extrabold truncate">{siteName}</h1>
            <p className="text-xs font-mono text-cyan-400 truncate">
              {siteSubtitle} • {warehouseName}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-slate-300">
            <strong>Restricted Login:</strong> Akses menu dibatasi hanya untuk{" "}
            <strong>Admin</strong> dan pengguna dengan{" "}
            <strong>email terdaftar</strong> yang telah diizinkan Admin.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            Email Terdaftar / Email Admin
          </label>
          <div className="relative">
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@perusahaan.com"
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
            />
            <Mail className="w-4 h-4 text-cyan-400 absolute left-3 top-2.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Kata Sandi</label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className={`w-full pl-9 pr-9 py-2 rounded-xl border text-xs ${inputCls}`}
            />
            <Lock className="w-4 h-4 text-cyan-400 absolute left-3 top-2.5" />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="text-slate-400 hover:text-white absolute right-2.5 top-2.5"
            >
              {showPass ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300 font-semibold">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`w-full py-2.5 rounded-xl text-xs transition ${primaryBtnClass}`}
        >
          {submitting ? "Memverifikasi..." : "Verifikasi & Masuk Sistem"}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// 6. KOMPONEN UTAMA APLIKASI (APP)
// ============================================================================
export default function App() {
  const defaultMonth = useMemo(() => getCurrentMonthStr(), []);
  const defaultToday = useMemo(() => getTodayStr(), []);

  // Gerbang autentikasi awal (Restricted Login Gate)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.AUTH_FLAG) === "true";
    } catch {
      return false;
    }
  });
  const [currentUserEmail, setCurrentUserEmail] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.AUTH_EMAIL) || "";
    } catch {
      return "";
    }
  });

  // Peran Sesi: 'guest' (Staff/Terbatas) | 'admin' (Penuh)
  const [role, setRole] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.ROLE);
      return saved === "admin" ? "admin" : "guest";
    } catch {
      return "guest";
    }
  });
  const isAdmin = role === "admin";

  // Konfigurasi & Kredensial Admin
  const [settings, setSettings] = useState(() => ({
    ...APP_DEFAULTS,
    adminEmail: ADMIN_CREDENTIALS.email,
    adminPassword: ADMIN_CREDENTIALS.password,
    ...safeReadStorage(STORAGE_KEYS.SETTINGS, () => ({})),
  }));

  // Daftar email terdaftar yang diizinkan Admin
  const [allowedUsers, setAllowedUsers] = useState(() =>
    safeReadStorage(STORAGE_KEYS.ALLOWED_USERS, () =>
      createDefaultAllowedUsers(
        ADMIN_CREDENTIALS.email,
        ADMIN_CREDENTIALS.password,
      ),
    ),
  );
  const [newAllowedEmail, setNewAllowedEmail] = useState("");
  const [newAllowedName, setNewAllowedName] = useState("");
  const [newAllowedPassword, setNewAllowedPassword] = useState("");
  const [newAllowedRole, setNewAllowedRole] = useState("staff");
  const [editingWhitelistEmail, setEditingWhitelistEmail] = useState(null);
  const [editingWhitelistPassword, setEditingWhitelistPassword] = useState("");

  // Data Master Barang & Riwayat Transaksi
  const [spareparts, setSpareparts] = useState(() =>
    safeReadStorage(STORAGE_KEYS.SPAREPARTS, buildInitialCatalog),
  );
  const [transactions, setTransactions] = useState(() =>
    safeReadStorage(STORAGE_KEYS.TRANSACTIONS, () => []),
  );
  const [bulkRows, setBulkRows] = useState(() =>
    safeReadStorage(STORAGE_KEYS.BULK_ROWS, () => [
      {
        code: "",
        name: "",
        category: "Mechanical & Bearing",
        machine: "",
        location: APP_DEFAULTS.warehouseName,
        unit: "pcs",
        initialStock: 0,
        minStock: 5,
      },
      {
        code: "",
        name: "",
        category: "Electrical & Sensor",
        machine: "",
        location: APP_DEFAULTS.warehouseName,
        unit: "pcs",
        initialStock: 0,
        minStock: 5,
      },
      {
        code: "",
        name: "",
        category: "Pneumatic & Hydraulic",
        machine: "",
        location: APP_DEFAULTS.warehouseName,
        unit: "pcs",
        initialStock: 0,
        minStock: 5,
      },
    ]),
  );

  // Koneksi Firebase Realtime
  const [fbJsonText, setFbJsonText] = useState(resolveInitialFirebaseJson);
  const [cloudStatus, setCloudStatus] = useState("disconnected");
  const [cloudUserUid, setCloudUserUid] = useState("");
  const cloudDbRef = useRef(null);
  const cloudNamespaceRef = useRef(FIRESTORE_NAMESPACE);
  const permissionWarnedRef = useRef(false);

  // Navigasi & Filter
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);

  // Quick Scan IN/OUT
  const [quickCode, setQuickCode] = useState("");
  const [quickQty, setQuickQty] = useState(1);
  const [quickMode, setQuickMode] = useState("OUT");

  // Filter Master & Riwayat
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockStatusFilter, setStockStatusFilter] = useState("ALL");
  const [historyTypeFilter, setHistoryTypeFilter] = useState("ALL");

  // Modal & Notifikasi
  const [toasts, setToasts] = useState([]);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginEmailInput, setLoginEmailInput] = useState(
    settings.adminEmail || ADMIN_CREDENTIALS.email,
  );
  const [loginPassInput, setLoginPassInput] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Modal Konfirmasi Reset + Sandi Admin
  const [resetModal, setResetModal] = useState(null);

  // Modal Tambah/Edit Barang Satuan
  const [spModalOpen, setSpModalOpen] = useState(false);
  const [editingSpId, setEditingSpId] = useState(null);
  const [spForm, setSpForm] = useState({
    code: "",
    name: "",
    category: "Mechanical & Bearing",
    machine: "",
    location: APP_DEFAULTS.warehouseName,
    unit: "pcs",
    initialStock: 0,
    currentStock: 0,
    minStock: 5,
    unitPrice: 0,
  });

  // Form Mutasi IN/OUT Satuan
  const [txType, setTxType] = useState("IN");
  const [txSparepartId, setTxSparepartId] = useState("");
  const [txQty, setTxQty] = useState("");
  const [txDate, setTxDate] = useState(defaultToday);
  const [txMaintType, setTxMaintType] = useState(MAINTENANCE_TYPES[0]);
  const [txWoRef, setTxWoRef] = useState("");
  const [txNotes, setTxNotes] = useState("");

  // Stok Opname
  const [opnameInputs, setOpnameInputs] = useState({});

  // Form Pengaturan Admin
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [newAdminPass, setNewAdminPass] = useState("");
  const [confirmAdminPass, setConfirmAdminPass] = useState("");

  const isDark = Boolean(settings.darkMode);
  const theme = ACCENT_THEMES[settings.accentColor] || ACCENT_THEMES.cyan;
  const currentLangObj =
    SUPPORTED_LANGUAGES.find((l) => l.code === settings.language) ||
    SUPPORTED_LANGUAGES[0];
  const tr = getLocalizedTr(currentLangObj.code);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = currentLangObj.code;
      document.documentElement.dir = currentLangObj.dir;
    }
  }, [currentLangObj.code, currentLangObj.dir]);

  const pushToast = (message, type = "success") => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  };

  const requireAdmin = (actionName) => {
    if (isAdmin) return true;
    setLoginModalOpen(true);
    pushToast(
      `Akses "${actionName}" khusus Admin. Silakan login Admin.`,
      "warning",
    );
    return false;
  };

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.SETTINGS, settings);
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.ALLOWED_USERS, allowedUsers);
  }, [allowedUsers]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.SPAREPARTS, spareparts);
    if (!txSparepartId && spareparts.length > 0) {
      setTxSparepartId(spareparts[0].id);
    }
    setOpnameInputs((prev) => {
      const next = { ...prev };
      spareparts.forEach((sp) => {
        if (!next[sp.id]) {
          next[sp.id] = { physical: Number(sp.currentStock) || 0, note: "" };
        }
      });
      return next;
    });
  }, [spareparts, txSparepartId]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  }, [transactions]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.BULK_ROWS, bulkRows);
  }, [bulkRows]);

  // ==========================================================================
  // 7. KONEKSI & SINKRONISASI FIREBASE FIRESTORE
  // ==========================================================================
  const handleFirestoreError = (err) => {
    if (err && err.code === "permission-denied") {
      cloudDbRef.current = null;
      setCloudStatus("error");
      if (!permissionWarnedRef.current) {
        permissionWarnedRef.current = true;
        pushToast(
          "Firestore permission-denied. Mode penyimpanan lokal tetap aktif.",
          "warning",
        );
      }
      return true;
    }
    return false;
  };

  const upsertSparepartCloud = async (spItem) => {
    if (cloudStatus !== "connected" || !cloudDbRef.current || !spItem) return;
    const cleanId = sanitizeDocId(spItem.id, "sp");
    try {
      await setDoc(
        doc(
          cloudDbRef.current,
          "artifacts",
          cloudNamespaceRef.current,
          "public",
          "data",
          "spareparts",
          cleanId,
        ),
        {
          code: spItem.code || "",
          name: spItem.name || "",
          category: spItem.category || "General Maintenance",
          machine: spItem.machine || "",
          location: spItem.location || settings.warehouseName,
          unit: spItem.unit || "pcs",
          initialStock: Number(spItem.initialStock) || 0,
          currentStock: Number(spItem.currentStock) || 0,
          minStock: Number(spItem.minStock) || 0,
          unitPrice: Number(spItem.unitPrice) || 0,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (err) {
      if (!handleFirestoreError(err))
        console.warn("Cloud sparepart upsert warning:", err);
    }
  };

  const deleteSparepartCloud = async (spId) => {
    if (cloudStatus !== "connected" || !cloudDbRef.current || !spId) return;
    try {
      await deleteDoc(
        doc(
          cloudDbRef.current,
          "artifacts",
          cloudNamespaceRef.current,
          "public",
          "data",
          "spareparts",
          sanitizeDocId(spId, "sp"),
        ),
      );
    } catch (err) {
      if (!handleFirestoreError(err))
        console.warn("Cloud sparepart delete warning:", err);
    }
  };

  const upsertTransactionCloud = async (txItem) => {
    if (cloudStatus !== "connected" || !cloudDbRef.current || !txItem) return;
    const cleanTxId = sanitizeDocId(txItem.id, "tx");
    try {
      await setDoc(
        doc(
          cloudDbRef.current,
          "artifacts",
          cloudNamespaceRef.current,
          "public",
          "data",
          "transactions",
          cleanTxId,
        ),
        {
          ...txItem,
          id: cleanTxId,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (err) {
      if (!handleFirestoreError(err))
        console.warn("Cloud tx upsert warning:", err);
    }
  };

  const upsertSettingsCloud = async (cfgObj) => {
    if (cloudStatus !== "connected" || !cloudDbRef.current || !cfgObj) return;
    try {
      await setDoc(
        doc(
          cloudDbRef.current,
          "artifacts",
          cloudNamespaceRef.current,
          "public",
          "data",
          "system_config",
          "main",
        ),
        {
          siteName: cfgObj.siteName,
          siteSubtitle: cfgObj.siteSubtitle,
          warehouseName: cfgObj.warehouseName,
          logoPreset: cfgObj.logoPreset,
          logoUrl: cfgObj.logoUrl,
          accentColor: cfgObj.accentColor,
          defaultRop: Number(cfgObj.defaultRop) || 5,
          signerPrepared: cfgObj.signerPrepared,
          signerApproved: cfgObj.signerApproved,
          whatsapp: cfgObj.whatsapp,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (err) {
      if (!handleFirestoreError(err))
        console.warn("Cloud config upsert warning:", err);
    }
  };

  const upsertAllowedUsersCloud = async (usersList) => {
    if (cloudStatus !== "connected" || !cloudDbRef.current) return;
    try {
      await setDoc(
        doc(
          cloudDbRef.current,
          "artifacts",
          cloudNamespaceRef.current,
          "public",
          "data",
          "system_config",
          "access_control",
        ),
        {
          allowedUsers: usersList,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (err) {
      if (!handleFirestoreError(err))
        console.warn("Cloud access control upsert warning:", err);
    }
  };

  const clearCloudCollection = async (colName, items) => {
    if (
      cloudStatus !== "connected" ||
      !cloudDbRef.current ||
      !Array.isArray(items)
    )
      return;
    for (const item of items) {
      if (!item || !item.id) continue;
      try {
        await deleteDoc(
          doc(
            cloudDbRef.current,
            "artifacts",
            cloudNamespaceRef.current,
            "public",
            "data",
            colName,
            sanitizeDocId(item.id, colName),
          ),
        );
      } catch (err) {
        if (!handleFirestoreError(err))
          console.warn(`Clear ${colName} warning:`, err);
      }
    }
  };

  const connectFirebaseFromJson = async (rawJson, silent = false) => {
    const trimmed = (rawJson || "").trim();
    if (!trimmed) {
      cloudDbRef.current = null;
      setCloudStatus("disconnected");
      setCloudUserUid("");
      return;
    }

    let parsedCfg = null;
    try {
      parsedCfg = JSON.parse(trimmed);
    } catch {
      if (!silent) pushToast("Format JSON Firebase tidak valid.", "error");
      setCloudStatus("error");
      return;
    }

    if (!parsedCfg?.apiKey || !parsedCfg?.projectId) {
      if (!silent)
        pushToast("JSON Firebase wajib memuat apiKey dan projectId.", "error");
      setCloudStatus("error");
      return;
    }

    try {
      setCloudStatus("connecting");
      const fbApp = initializeApp(
        parsedCfg,
        `maintstock_${parsedCfg.projectId}`,
      );
      const fbAuth = getAuth(fbApp);
      const fbDb = getFirestore(fbApp);

      if (typeof __initial_auth_token !== "undefined" && __initial_auth_token) {
        await signInWithCustomToken(fbAuth, __initial_auth_token);
      } else {
        await signInAnonymously(fbAuth);
      }

      onAuthStateChanged(fbAuth, (user) => {
        if (user) {
          cloudDbRef.current = fbDb;
          cloudNamespaceRef.current =
            FIRESTORE_NAMESPACE || parsedCfg.projectId;
          permissionWarnedRef.current = false;
          setCloudUserUid(user.uid);
          setCloudStatus("connected");
          if (!silent)
            pushToast(
              `Terhubung ke Firebase (${parsedCfg.projectId}).`,
              "success",
            );
        }
      });
    } catch (err) {
      console.error("Firebase init error:", err);
      setCloudStatus("error");
      if (!silent) pushToast("Gagal menghubungkan ke Firebase.", "error");
    }
  };

  useEffect(() => {
    const initialJson = resolveInitialFirebaseJson();
    setFbJsonText(initialJson);
    if (initialJson.trim()) {
      void connectFirebaseFromJson(initialJson, true);
    }
  }, []);

  useEffect(() => {
    if (cloudStatus !== "connected" || !cloudDbRef.current) return;
    const dbInstance = cloudDbRef.current;
    const ns = cloudNamespaceRef.current;

    const spCol = collection(
      dbInstance,
      "artifacts",
      ns,
      "public",
      "data",
      "spareparts",
    );
    const txCol = collection(
      dbInstance,
      "artifacts",
      ns,
      "public",
      "data",
      "transactions",
    );
    const cfgDoc = doc(
      dbInstance,
      "artifacts",
      ns,
      "public",
      "data",
      "system_config",
      "main",
    );
    const accessDoc = doc(
      dbInstance,
      "artifacts",
      ns,
      "public",
      "data",
      "system_config",
      "access_control",
    );

    const unsubSp = onSnapshot(
      spCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (list.length > 0) {
          setSpareparts(list);
          safeWriteStorage(STORAGE_KEYS.SPAREPARTS, list);
        }
      },
      (err) => handleFirestoreError(err),
    );

    const unsubTx = onSnapshot(
      txCol,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        if (list.length > 0) {
          setTransactions(list);
          safeWriteStorage(STORAGE_KEYS.TRANSACTIONS, list);
        }
      },
      (err) => handleFirestoreError(err),
    );

    const unsubCfg = onSnapshot(
      cfgDoc,
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data();
          setSettings((prev) => ({
            ...prev,
            siteName: remote.siteName ?? prev.siteName,
            siteSubtitle: remote.siteSubtitle ?? prev.siteSubtitle,
            warehouseName: remote.warehouseName ?? prev.warehouseName,
            logoPreset: remote.logoPreset ?? prev.logoPreset,
            logoUrl: remote.logoUrl ?? prev.logoUrl,
            accentColor: remote.accentColor ?? prev.accentColor,
            defaultRop: remote.defaultRop ?? prev.defaultRop,
            signerPrepared: remote.signerPrepared ?? prev.signerPrepared,
            signerApproved: remote.signerApproved ?? prev.signerApproved,
            whatsapp: remote.whatsapp ?? prev.whatsapp,
          }));
        }
      },
      (err) => handleFirestoreError(err),
    );

    const unsubAccess = onSnapshot(
      accessDoc,
      (snap) => {
        if (snap.exists()) {
          const remoteUsers = snap.data()?.allowedUsers;
          if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
            setAllowedUsers(remoteUsers);
            safeWriteStorage(STORAGE_KEYS.ALLOWED_USERS, remoteUsers);
          }
        }
      },
      (err) => handleFirestoreError(err),
    );

    return () => {
      try {
        unsubSp();
      } catch {}
      try {
        unsubTx();
      } catch {}
      try {
        unsubCfg();
      } catch {}
      try {
        unsubAccess();
      } catch {}
    };
  }, [cloudStatus]);

  const persistMutationToCloud = async (spId, nextStock, txRecord) => {
    if (cloudStatus !== "connected" || !cloudDbRef.current) return;
    try {
      const dbInstance = cloudDbRef.current;
      const ns = cloudNamespaceRef.current;
      const cleanSpId = sanitizeDocId(spId, "sp");
      const cleanTxId = sanitizeDocId(txRecord.id, "tx");
      const spRef = doc(
        dbInstance,
        "artifacts",
        ns,
        "public",
        "data",
        "spareparts",
        cleanSpId,
      );
      const txRef = doc(
        dbInstance,
        "artifacts",
        ns,
        "public",
        "data",
        "transactions",
        cleanTxId,
      );

      await runTransaction(dbInstance, async (trx) => {
        const snap = await trx.get(spRef);
        const liveStock = snap.exists()
          ? Number(snap.data().currentStock) || 0
          : nextStock;
        const computed =
          txRecord.type === "IN"
            ? liveStock + (Number(txRecord.qty) || 0)
            : liveStock - (Number(txRecord.qty) || 0);
        if (computed < 0) throw new Error("Stok cloud tidak cukup.");
        trx.set(
          spRef,
          { currentStock: computed, updatedAt: serverTimestamp() },
          { merge: true },
        );
        trx.set(txRef, {
          ...txRecord,
          id: cleanTxId,
          createdAt: serverTimestamp(),
        });
      });
    } catch (err) {
      if (!handleFirestoreError(err))
        console.warn("Cloud mutation sync warning:", err);
    }
  };

  const syncAllToCloudNow = async () => {
    if (!requireAdmin("Sinkronisasi Firebase")) return;
    if (cloudStatus !== "connected" || !cloudDbRef.current) {
      pushToast("Firebase belum terhubung.", "warning");
      return;
    }
    await upsertSettingsCloud(settings);
    await upsertAllowedUsersCloud(allowedUsers);
    for (const sp of spareparts) {
      await upsertSparepartCloud(sp);
    }
    for (const tx of transactions.slice(0, 100)) {
      await upsertTransactionCloud(tx);
    }
    pushToast("Sinkronisasi data ke Firebase Firestore selesai.", "success");
  };

  // ==========================================================================
  // 8. VERIFIKASI LOGIN RESTRICTED, WHITELIST EMAIL & RESET BERSANDI ADMIN
  // ==========================================================================
  const handleRestrictedGateVerify = ({ email, password }) => {
    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();
    const rawPassword = String(password || "");
    const expectedAdminEmail = String(
      settings.adminEmail || ADMIN_CREDENTIALS.email,
    )
      .trim()
      .toLowerCase();
    const expectedAdminPass = String(
      settings.adminPassword || ADMIN_CREDENTIALS.password,
    );

    if (!cleanEmail || !rawPassword) {
      return {
        ok: false,
        message: "Email dan kata sandi wajib diisi.",
      };
    }

    // 1. Verifikasi ketat Email & Kata Sandi Admin utama
    if (cleanEmail === expectedAdminEmail) {
      if (rawPassword !== expectedAdminPass) {
        return {
          ok: false,
          message: "Kata sandi Admin salah.",
        };
      }
      setRole("admin");
      setIsAuthenticated(true);
      setCurrentUserEmail(cleanEmail);
      try {
        sessionStorage.setItem(STORAGE_KEYS.ROLE, "admin");
        sessionStorage.setItem(STORAGE_KEYS.AUTH_FLAG, "true");
        sessionStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, cleanEmail);
      } catch {}
      pushToast("Login Admin berhasil.", "success");
      return { ok: true };
    }

    // 2. Cek apakah email sudah didaftarkan & aktif oleh Admin
    const registeredUser = allowedUsers.find(
      (u) =>
        String(u.email || "")
          .trim()
          .toLowerCase() === cleanEmail && u.active !== false,
    );

    if (!registeredUser) {
      return {
        ok: false,
        message: "Email belum terdaftar atau status akses masih nonaktif.",
      };
    }

    // 3. Wajib cocok dengan kata sandi khusus email tersebut (tidak boleh password bebas)
    const userExpectedPassword = String(registeredUser.password || "");
    if (!userExpectedPassword) {
      return {
        ok: false,
        message:
          "Kata sandi untuk email ini belum diatur oleh Admin. Hubungi Admin.",
      };
    }

    if (rawPassword !== userExpectedPassword) {
      return {
        ok: false,
        message: "Kata sandi salah untuk email ini.",
      };
    }

    const grantedRole = registeredUser.role === "admin" ? "admin" : "user";
    setRole(grantedRole);
    setIsAuthenticated(true);
    setCurrentUserEmail(cleanEmail);
    try {
      sessionStorage.setItem(STORAGE_KEYS.ROLE, grantedRole);
      sessionStorage.setItem(STORAGE_KEYS.AUTH_FLAG, "true");
      sessionStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, cleanEmail);
    } catch {}
    pushToast(`Login berhasil sebagai ${cleanEmail}.`, "success");
    return { ok: true };
  };

  const handleAddAllowedEmail = async (e) => {
    e.preventDefault();
    if (!requireAdmin("Daftarkan Email Akses")) return;
    const cleanEmail = String(newAllowedEmail || "")
      .trim()
      .toLowerCase();
    const cleanPassword = String(newAllowedPassword || "").trim();
    if (!cleanEmail) return;
    if (cleanPassword.length < 4) {
      pushToast(
        "Kata sandi untuk email yang didaftarkan minimal 4 karakter.",
        "warning",
      );
      return;
    }

    const entry = {
      email: cleanEmail,
      password: cleanPassword,
      name: String(newAllowedName || "").trim() || cleanEmail.split("@")[0],
      role: newAllowedRole === "admin" ? "admin" : "user",
      active: true,
    };

    const idx = allowedUsers.findIndex(
      (u) =>
        String(u.email || "")
          .trim()
          .toLowerCase() === cleanEmail,
    );
    const nextList =
      idx >= 0
        ? allowedUsers.map((u, i) => (i === idx ? entry : u))
        : [...allowedUsers, entry];

    setAllowedUsers(nextList);
    setNewAllowedEmail("");
    setNewAllowedName("");
    setNewAllowedPassword("");
    await upsertAllowedUsersCloud(nextList);
    pushToast(
      `Email ${cleanEmail} beserta kata sandinya berhasil disimpan.`,
      "success",
    );
  };

  const handleSaveWhitelistPassword = async (targetEmail) => {
    if (!requireAdmin("Ubah Kata Sandi Email")) return;
    const trimmedPass = String(editingWhitelistPassword || "").trim();
    if (trimmedPass.length < 4) {
      pushToast("Kata sandi baru minimal 4 karakter.", "warning");
      return;
    }

    const adminEmail = String(settings.adminEmail || ADMIN_CREDENTIALS.email)
      .trim()
      .toLowerCase();
    const nextList = allowedUsers.map((u) =>
      u.email === targetEmail ? { ...u, password: trimmedPass } : u,
    );
    setAllowedUsers(nextList);
    if (targetEmail.toLowerCase() === adminEmail) {
      setSettings((prev) => ({ ...prev, adminPassword: trimmedPass }));
    }
    setEditingWhitelistEmail(null);
    setEditingWhitelistPassword("");
    await upsertAllowedUsersCloud(nextList);
    pushToast(`Kata sandi untuk ${targetEmail} diperbarui.`, "success");
  };

  const handleToggleAllowedUser = async (targetEmail) => {
    if (!requireAdmin("Ubah Status Email")) return;
    const nextList = allowedUsers.map((u) =>
      u.email === targetEmail ? { ...u, active: u.active === false } : u,
    );
    setAllowedUsers(nextList);
    await upsertAllowedUsersCloud(nextList);
    pushToast(`Status akses ${targetEmail} diperbarui.`, "info");
  };

  const handleRemoveAllowedUser = async (targetEmail) => {
    if (!requireAdmin("Hapus Email Akses")) return;
    const adminEmail = String(settings.adminEmail || ADMIN_CREDENTIALS.email)
      .trim()
      .toLowerCase();
    if (targetEmail.toLowerCase() === adminEmail) {
      pushToast("Email Admin utama tidak dapat dihapus.", "warning");
      return;
    }
    const nextList = allowedUsers.filter((u) => u.email !== targetEmail);
    setAllowedUsers(nextList);
    await upsertAllowedUsersCloud(nextList);
    pushToast(`Email ${targetEmail} dihapus dari daftar akses.`, "success");
  };

  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    const expectedEmail = String(settings.adminEmail || ADMIN_CREDENTIALS.email)
      .trim()
      .toLowerCase();
    const expectedPass = String(
      settings.adminPassword || ADMIN_CREDENTIALS.password,
    );

    if (
      loginEmailInput.trim().toLowerCase() === expectedEmail &&
      loginPassInput === expectedPass
    ) {
      setRole("admin");
      setIsAuthenticated(true);
      setCurrentUserEmail(expectedEmail);
      try {
        sessionStorage.setItem(STORAGE_KEYS.ROLE, "admin");
        sessionStorage.setItem(STORAGE_KEYS.AUTH_FLAG, "true");
        sessionStorage.setItem(STORAGE_KEYS.AUTH_EMAIL, expectedEmail);
      } catch {}
      setLoginPassInput("");
      setLoginModalOpen(false);
      pushToast("Login Admin berhasil.", "success");
    } else {
      pushToast("Email atau Sandi Admin tidak sesuai.", "error");
    }
  };

  const handleSwitchToGuest = () => {
    setRole("guest");
    try {
      sessionStorage.setItem(STORAGE_KEYS.ROLE, "guest");
    } catch {}
    pushToast("Beralih ke mode User (hanya lihat stok & laporan).", "info");
  };

  const handleLockSession = () => {
    setIsAuthenticated(false);
    setRole("guest");
    setMobileMenuOpen(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_FLAG);
      sessionStorage.removeItem(STORAGE_KEYS.ROLE);
    } catch {}
  };

  const openResetModal = (mode) => {
    if (!requireAdmin("Reset Data")) return;
    setResetModal({ mode, password: "", error: "" });
  };

  const handleConfirmResetSubmit = async (e) => {
    e.preventDefault();
    if (!resetModal) return;
    const expectedPass = String(
      settings.adminPassword || ADMIN_CREDENTIALS.password,
    );
    if (resetModal.password !== expectedPass) {
      setResetModal((prev) => ({
        ...prev,
        error: "Sandi Admin salah. Proses reset dibatalkan.",
      }));
      return;
    }

    if (resetModal.mode === "wipe") {
      const prevSp = [...spareparts];
      const prevTx = [...transactions];
      setSpareparts([]);
      setTransactions([]);
      setOpnameInputs({});
      setTxSparepartId("");
      safeWriteStorage(STORAGE_KEYS.SPAREPARTS, []);
      safeWriteStorage(STORAGE_KEYS.TRANSACTIONS, []);
      setResetModal(null);
      await clearCloudCollection("spareparts", prevSp);
      await clearCloudCollection("transactions", prevTx);
      pushToast(
        "Reset total berhasil. Daftar barang & grafik kini 0 sampai barang diimpor.",
        "success",
      );
      return;
    }

    const zeroed = spareparts.map((item) => ({
      ...item,
      initialStock: 0,
      currentStock: 0,
    }));
    setSpareparts(zeroed);
    safeWriteStorage(STORAGE_KEYS.SPAREPARTS, zeroed);
    setResetModal(null);
    for (const sp of zeroed) {
      await upsertSparepartCloud(sp);
    }
    pushToast("Seluruh stok awal dan stok saat ini direset ke 0.", "success");
  };

  // ==========================================================================
  // 9. STATISTIK DASHBOARD
  // ==========================================================================
  const dashboardStats = useMemo(() => {
    const totalItems = spareparts.length;
    const totalInitial = spareparts.reduce(
      (sum, i) => sum + (Number(i.initialStock) || 0),
      0,
    );
    const totalCurrent = spareparts.reduce(
      (sum, i) => sum + (Number(i.currentStock) || 0),
      0,
    );
    const activeItems = spareparts.filter(
      (i) => (Number(i.currentStock) || 0) > 0,
    ).length;
    const zeroItems = spareparts.filter(
      (i) => (Number(i.currentStock) || 0) === 0,
    ).length;
    const lowStockItems = spareparts.filter(
      (i) => (Number(i.currentStock) || 0) <= (Number(i.minStock) || 0),
    );

    const monthTx = transactions.filter((t) =>
      (t.date || "").startsWith(selectedMonth),
    );
    const inQty = monthTx
      .filter((t) => t.type === "IN")
      .reduce((s, t) => s + (Number(t.qty) || 0), 0);
    const outQty = monthTx
      .filter((t) => t.type === "OUT")
      .reduce((s, t) => s + (Number(t.qty) || 0), 0);

    const categoryStats = CATEGORIES.map((cat) => {
      const group = spareparts.filter((i) => i.category === cat);
      const count = group.length;
      const stock = group.reduce(
        (s, i) => s + (Number(i.currentStock) || 0),
        0,
      );
      const pct =
        totalCurrent > 0 ? ((stock / totalCurrent) * 100).toFixed(1) : "0.0";
      return { category: cat, count, stock, pct };
    });

    return {
      totalItems,
      totalInitial,
      totalCurrent,
      activeItems,
      zeroItems,
      lowStockItems,
      monthTx,
      inQty,
      outQty,
      categoryStats,
    };
  }, [spareparts, transactions, selectedMonth]);

  // ==========================================================================
  // 10. AKSI OPERASIONAL (QUICK SCAN, MASTER CRUD, BULK, EXCEL, OPNAME, WA/EMAIL)
  // ==========================================================================
  const handleQuickScanSubmit = async (e) => {
    e.preventDefault();
    if (!requireAdmin("Quick Scan IN/OUT")) return;
    const codeTrim = String(quickCode || "").trim();
    const qtyNum = Math.max(1, Math.floor(Number(quickQty) || 1));
    if (!codeTrim) {
      pushToast("Masukkan atau scan Kode Part terlebih dahulu.", "warning");
      return;
    }

    const sp = spareparts.find(
      (item) =>
        String(item.code || "")
          .trim()
          .toLowerCase() === codeTrim.toLowerCase(),
    );
    if (!sp) {
      pushToast(`Kode Part "${codeTrim}" tidak ditemukan.`, "error");
      return;
    }

    const cur = Number(sp.currentStock) || 0;
    const next = quickMode === "IN" ? cur + qtyNum : cur - qtyNum;
    if (next < 0) {
      pushToast(
        `Stok tidak cukup (tersedia ${cur} ${sp.unit || "pcs"}).`,
        "error",
      );
      return;
    }

    const price = Number(sp.unitPrice) || 0;
    const newTx = {
      id: `tx_scan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sparepartId: sp.id,
      code: sp.code,
      sparepartName: sp.name,
      category: sp.category || "General Maintenance",
      unit: sp.unit || "pcs",
      type: quickMode,
      qty: qtyNum,
      unitPrice: price,
      totalValue: qtyNum * price,
      date: defaultToday,
      maintenanceType:
        quickMode === "IN"
          ? "Supplier Delivery / PO"
          : "Preventive Maintenance (PM)",
      woRef: "QUICK-SCAN",
      notes: `Quick ${quickMode}`,
      recordedBy: currentUserEmail || settings.adminEmail,
    };

    const updatedSp = spareparts.map((item) =>
      item.id === sp.id ? { ...item, currentStock: next } : item,
    );
    const updatedTx = [newTx, ...transactions];

    setSpareparts(updatedSp);
    setTransactions(updatedTx);
    await persistMutationToCloud(sp.id, next, newTx);

    setQuickCode("");
    setQuickQty(1);
    pushToast(
      `${quickMode}: ${sp.code} (${quickMode === "IN" ? "+" : "-"}${qtyNum}) -> Sisa ${next}`,
      "success",
    );
  };

  const filteredSpareparts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return spareparts
      .filter((item) => {
        const matchSearch =
          !q ||
          (item.code || "").toLowerCase().includes(q) ||
          (item.name || "").toLowerCase().includes(q) ||
          (item.machine || "").toLowerCase().includes(q) ||
          (item.location || "").toLowerCase().includes(q);
        const matchCat =
          categoryFilter === "ALL" || item.category === categoryFilter;
        const cur = Number(item.currentStock) || 0;
        const min = Number(item.minStock) || 0;
        const matchStatus =
          stockStatusFilter === "ALL" ||
          (stockStatusFilter === "ACTIVE" && cur > 0) ||
          (stockStatusFilter === "LOW" && cur <= min) ||
          (stockStatusFilter === "ZERO" && cur === 0);
        return matchSearch && matchCat && matchStatus;
      })
      .sort((a, b) => (a.code || "").localeCompare(b.code || ""));
  }, [spareparts, searchQuery, categoryFilter, stockStatusFilter]);

  const openAddModal = () => {
    if (!requireAdmin("Tambah Barang")) return;
    setEditingSpId(null);
    setSpForm({
      code: "",
      name: "",
      category: "Mechanical & Bearing",
      machine: "",
      location: settings.warehouseName,
      unit: "pcs",
      initialStock: 0,
      currentStock: 0,
      minStock: Number(settings.defaultRop) || 5,
      unitPrice: 0,
    });
    setSpModalOpen(true);
  };

  const openEditModal = (item) => {
    if (!requireAdmin("Edit Barang")) return;
    setEditingSpId(item.id);
    setSpForm({
      code: item.code || "",
      name: item.name || "",
      category: item.category || "General Maintenance",
      machine: item.machine || "",
      location: item.location || settings.warehouseName,
      unit: item.unit || "pcs",
      initialStock: Number(item.initialStock) || 0,
      currentStock: Number(item.currentStock) || 0,
      minStock: Number(item.minStock) || 0,
      unitPrice: Number(item.unitPrice) || 0,
    });
    setSpModalOpen(true);
  };

  const handleSaveSparepart = async (e) => {
    e.preventDefault();
    if (!requireAdmin("Simpan Barang")) return;
    const code = spForm.code.trim();
    const name = spForm.name.trim();
    if (!code || !name) {
      pushToast("Kode Part dan Nama Sparepart wajib diisi.", "warning");
      return;
    }

    const payload = {
      code,
      name,
      category: spForm.category,
      machine: spForm.machine.trim(),
      location: spForm.location.trim() || settings.warehouseName,
      unit: spForm.unit.trim() || "pcs",
      initialStock: Math.max(0, Number(spForm.initialStock) || 0),
      currentStock: Math.max(0, Number(spForm.currentStock) || 0),
      minStock: Math.max(0, Number(spForm.minStock) || 0),
      unitPrice: Math.max(0, Number(spForm.unitPrice) || 0),
    };

    if (editingSpId) {
      const updated = { id: editingSpId, ...payload };
      setSpareparts((prev) =>
        prev.map((x) => (x.id === editingSpId ? updated : x)),
      );
      await upsertSparepartCloud(updated);
      pushToast("Data sparepart diperbarui.", "success");
    } else {
      const created = {
        id: `sp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ...payload,
      };
      setSpareparts((prev) => [created, ...prev]);
      await upsertSparepartCloud(created);
      pushToast("Sparepart baru ditambahkan.", "success");
    }
    setSpModalOpen(false);
  };

  const handleDeleteSparepart = async (item) => {
    if (!requireAdmin("Hapus Barang")) return;
    setSpareparts((prev) => prev.filter((x) => x.id !== item.id));
    await deleteSparepartCloud(item.id);
    pushToast(`Barang ${item.code} dihapus.`, "success");
  };

  const handleSaveBulkRows = async () => {
    if (!requireAdmin("Simpan Barang Massal")) return;
    let added = 0;
    let updated = 0;
    const nextList = [...spareparts];
    const touched = [];

    bulkRows.forEach((row, idx) => {
      const code = String(row.code || "").trim();
      const name = String(row.name || "").trim();
      if (!code || !name) return;

      const initQty = Math.max(0, Number(row.initialStock) || 0);
      const minQty = Math.max(
        0,
        Number(row.minStock) || Number(settings.defaultRop) || 5,
      );
      const existingIdx = nextList.findIndex(
        (x) => x.code.toLowerCase() === code.toLowerCase(),
      );

      if (existingIdx !== -1) {
        const merged = {
          ...nextList[existingIdx],
          name,
          category: row.category || "General Maintenance",
          machine: String(row.machine || "").trim(),
          location: String(row.location || settings.warehouseName).trim(),
          unit: String(row.unit || "pcs").trim(),
          initialStock: initQty,
          currentStock: initQty,
          minStock: minQty,
        };
        nextList[existingIdx] = merged;
        touched.push(merged);
        updated++;
      } else {
        const created = {
          id: `bulk_${Date.now()}_${idx}`,
          code,
          name,
          category: row.category || "General Maintenance",
          machine: String(row.machine || "").trim(),
          location: String(row.location || settings.warehouseName).trim(),
          unit: String(row.unit || "pcs").trim(),
          initialStock: initQty,
          currentStock: initQty,
          minStock: minQty,
          unitPrice: 0,
        };
        nextList.unshift(created);
        touched.push(created);
        added++;
      }
    });

    if (added === 0 && updated === 0) {
      pushToast(
        "Isi minimal Kode Part dan Nama Sparepart pada baris tabel.",
        "warning",
      );
      return;
    }

    setSpareparts(nextList);
    for (const sp of touched) {
      await upsertSparepartCloud(sp);
    }
    pushToast(
      `Tersimpan: +${added} barang baru, ${updated} diperbarui.`,
      "success",
    );
  };

  const downloadMasterTemplateExcel = () => {
    const rows = (
      spareparts.length > 0 ? spareparts : buildInitialCatalog().slice(0, 10)
    ).map((i) => ({
      "Kode Part": i.code,
      "Nama Sparepart": i.name,
      Kategori: i.category,
      Mesin: i.machine,
      "Lokasi Rak": i.location || settings.warehouseName,
      Satuan: i.unit || "pcs",
      "Stok Awal": Number(i.initialStock) || 0,
      "Stok Saat Ini": Number(i.currentStock) || 0,
      "Min Stok (ROP)": Number(i.minStock) || 5,
      "Harga Satuan": Number(i.unitPrice) || 0,
    }));
    void downloadSheetsAsExcel(
      [{ name: "Template_Sparepart", rows }],
      "Template_Import_Sparepart_Maintenance.xlsx",
    )
      .then(() =>
        pushToast("Template Excel Master & Stok Awal diunduh.", "success"),
      )
      .catch(() => pushToast("Gagal memuat pustaka Excel.", "error"));
  };

  const downloadMutationTemplateExcel = () => {
    const rows = [
      {
        Tanggal: defaultToday,
        Jenis: "IN",
        "Kode Part": "BR001",
        Qty: 10,
        Referensi: "PO-2026-01",
        Keterangan: "Penerimaan stok masuk",
      },
      {
        Tanggal: defaultToday,
        Jenis: "OUT",
        "Kode Part": "BR001",
        Qty: 3,
        Referensi: "WO-2026-01",
        Keterangan: "Pemakaian perawatan rutin",
      },
    ];
    void downloadSheetsAsExcel(
      [{ name: "Mutasi_IN_OUT", rows }],
      "Template_Import_Mutasi_IN_OUT.xlsx",
    )
      .then(() => pushToast("Template Excel Mutasi IN/OUT diunduh.", "success"))
      .catch(() => pushToast("Gagal memuat pustaka Excel.", "error"));
  };

  const downloadFullReportExcel = () => {
    const partRows = spareparts.map((i) => ({
      "Kode Part": i.code,
      "Nama Sparepart": i.name,
      Kategori: i.category,
      Mesin: i.machine,
      "Lokasi Rak": i.location,
      Satuan: i.unit,
      "Stok Awal": Number(i.initialStock) || 0,
      "Stok Saat Ini": Number(i.currentStock) || 0,
      "Min Stok (ROP)": Number(i.minStock) || 0,
      "Harga Satuan": Number(i.unitPrice) || 0,
    }));

    const summaryRows = [
      { Metrik: "Penyimpanan", Nilai: settings.warehouseName },
      { Metrik: "Periode Laporan", Nilai: selectedMonth },
      { Metrik: "Total Item", Nilai: dashboardStats.totalItems },
      { Metrik: "Total Stok Saat Ini", Nilai: dashboardStats.totalCurrent },
      { Metrik: "Mutasi IN Bulan Ini", Nilai: dashboardStats.inQty },
      { Metrik: "Mutasi OUT Bulan Ini", Nilai: dashboardStats.outQty },
      { Metrik: "Disiapkan Oleh", Nilai: settings.signerPrepared },
      { Metrik: "Disetujui Oleh", Nilai: settings.signerApproved },
    ];

    const txRows = transactions.map((t) => ({
      Tanggal: t.date,
      Jenis: t.type,
      "Kode Part": t.code,
      "Nama Sparepart": t.sparepartName,
      Qty: Number(t.qty) || 0,
      Satuan: t.unit,
      Referensi: t.woRef,
      Keterangan: t.notes,
    }));

    void downloadSheetsAsExcel(
      [
        { name: "Template_Sparepart", rows: partRows },
        { name: "Ringkasan_Laporan", rows: summaryRows },
        { name: "Riwayat_IN_OUT", rows: txRows },
      ],
      `Laporan_Inventory_${selectedMonth}.xlsx`,
    )
      .then(() => pushToast("Laporan Excel lengkap diunduh.", "success"))
      .catch(() => pushToast("Gagal memuat pustaka Excel.", "error"));
  };

  const handleImportMasterFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!requireAdmin("Import Stok Awal Excel")) {
      e.target.value = "";
      return;
    }
    try {
      const rawRows = await parseSpreadsheetFile(file);
      let added = 0;
      let updated = 0;
      const nextList = [...spareparts];
      const touched = [];

      rawRows.forEach((row, idx) => {
        const code = String(
          pickRowValue(row, ["Kode Part", "Kode", "Code", "SKU"]),
        ).trim();
        const name = String(
          pickRowValue(row, ["Nama Sparepart", "Nama", "Name"]),
        ).trim();
        if (!code || !name || code.toUpperCase() === "TOTAL") return;

        const rawCat = String(
          pickRowValue(row, ["Kategori", "Category"]),
        ).trim();
        const category = CATEGORIES.includes(rawCat)
          ? rawCat
          : "General Maintenance";
        const initQty = Math.max(
          0,
          Math.round(
            parseExcelNumber(
              pickRowValue(row, ["Stok Awal", "Initial Stock"]),
              0,
            ),
          ),
        );
        const rawCur = pickRowValue(row, [
          "Stok Saat Ini",
          "Current Stock",
          "Stok",
          "Qty",
        ]);
        const curQty =
          rawCur === ""
            ? initQty
            : Math.max(0, Math.round(parseExcelNumber(rawCur, initQty)));
        const minQty = Math.max(
          0,
          Math.round(
            parseExcelNumber(
              pickRowValue(row, ["Min Stok (ROP)", "Min Stok", "ROP"]),
              settings.defaultRop,
            ),
          ),
        );
        const unitPrice = Math.max(
          0,
          Math.round(
            parseExcelNumber(pickRowValue(row, ["Harga Satuan", "Harga"]), 0),
          ),
        );

        const idxFound = nextList.findIndex(
          (x) => x.code.toLowerCase() === code.toLowerCase(),
        );
        if (idxFound !== -1) {
          const merged = {
            ...nextList[idxFound],
            name,
            category,
            machine: String(
              pickRowValue(row, ["Mesin", "Machine"]) ||
                nextList[idxFound].machine ||
                "",
            ).trim(),
            location: String(
              pickRowValue(row, ["Lokasi Rak", "Lokasi"]) ||
                settings.warehouseName,
            ).trim(),
            unit: String(pickRowValue(row, ["Satuan", "Unit"]) || "pcs").trim(),
            initialStock: initQty,
            currentStock: curQty,
            minStock: minQty,
            unitPrice,
          };
          nextList[idxFound] = merged;
          touched.push(merged);
          updated++;
        } else {
          const created = {
            id: `imp_${Date.now()}_${idx}`,
            code,
            name,
            category,
            machine: String(
              pickRowValue(row, ["Mesin", "Machine"]) || "",
            ).trim(),
            location: String(
              pickRowValue(row, ["Lokasi Rak", "Lokasi"]) ||
                settings.warehouseName,
            ).trim(),
            unit: String(pickRowValue(row, ["Satuan", "Unit"]) || "pcs").trim(),
            initialStock: initQty,
            currentStock: curQty,
            minStock: minQty,
            unitPrice,
          };
          nextList.push(created);
          touched.push(created);
          added++;
        }
      });

      setSpareparts(nextList);
      for (const sp of touched) {
        await upsertSparepartCloud(sp);
      }
      pushToast(
        `Import selesai: +${added} item baru, ${updated} diperbarui.`,
        "success",
      );
    } catch (err) {
      console.error("Import master error:", err);
      pushToast("Gagal membaca file Excel.", "error");
    } finally {
      e.target.value = "";
    }
  };

  const handleImportMutationFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!requireAdmin("Import Mutasi IN/OUT Excel")) {
      e.target.value = "";
      return;
    }
    try {
      const rawRows = await parseSpreadsheetFile(file);
      const stockMap = {};
      spareparts.forEach((s) => {
        stockMap[s.id] = Number(s.currentStock) || 0;
      });
      const newTxList = [];

      rawRows.forEach((row, idx) => {
        const type = String(pickRowValue(row, ["Jenis", "Type", "Tipe"]))
          .trim()
          .toUpperCase();
        const code = String(
          pickRowValue(row, ["Kode Part", "Kode", "Code"]),
        ).trim();
        const qty = Math.round(
          parseExcelNumber(pickRowValue(row, ["Qty", "Jumlah"]), 0),
        );
        if ((type !== "IN" && type !== "OUT") || !code || qty <= 0) return;

        const sp = spareparts.find(
          (x) => x.code.toLowerCase() === code.toLowerCase(),
        );
        if (!sp) return;

        const cur = stockMap[sp.id] ?? 0;
        const next = type === "IN" ? cur + qty : cur - qty;
        if (next < 0) return;

        stockMap[sp.id] = next;
        const price = Number(sp.unitPrice) || 0;
        newTxList.push({
          id: `tx_imp_${Date.now()}_${idx}`,
          sparepartId: sp.id,
          code: sp.code,
          sparepartName: sp.name,
          category: sp.category,
          unit: sp.unit,
          type,
          qty,
          unitPrice: price,
          totalValue: qty * price,
          date:
            String(
              pickRowValue(row, ["Tanggal", "Date"]) || defaultToday,
            ).trim() || defaultToday,
          maintenanceType:
            type === "IN"
              ? "Supplier Delivery / PO"
              : "Preventive Maintenance (PM)",
          woRef: String(
            pickRowValue(row, ["Referensi", "No WO / PO"]) || "BATCH-XLSX",
          ).trim(),
          notes: String(
            pickRowValue(row, ["Keterangan", "Notes"]) ||
              "Import mutasi massal",
          ).trim(),
          recordedBy: currentUserEmail || settings.adminEmail,
        });
      });

      if (newTxList.length === 0) {
        pushToast(
          "Tidak ada baris mutasi valid yang dapat diproses.",
          "warning",
        );
        return;
      }

      const updatedSp = spareparts.map((s) =>
        s.id in stockMap ? { ...s, currentStock: stockMap[s.id] } : s,
      );
      setSpareparts(updatedSp);
      setTransactions((prev) => [...newTxList.reverse(), ...prev]);

      for (const tx of newTxList) {
        await upsertTransactionCloud(tx);
      }
      for (const sp of updatedSp.filter((s) => s.id in stockMap)) {
        await upsertSparepartCloud(sp);
      }

      pushToast(
        `${newTxList.length} mutasi IN/OUT berhasil diproses.`,
        "success",
      );
    } catch (err) {
      console.error("Import mutation error:", err);
      pushToast("Gagal mengimpor file mutasi.", "error");
    } finally {
      e.target.value = "";
    }
  };

  const handleSingleMutationSubmit = async (e) => {
    e.preventDefault();
    if (!requireAdmin("Catat Mutasi IN/OUT")) return;
    const targetId = txSparepartId || spareparts[0]?.id;
    const qtyNum = Math.round(Number(txQty) || 0);
    const sp = spareparts.find((x) => x.id === targetId);
    if (!sp || qtyNum <= 0) {
      pushToast("Pilih barang dan masukkan Qty valid.", "warning");
      return;
    }

    const cur = Number(sp.currentStock) || 0;
    const next = txType === "IN" ? cur + qtyNum : cur - qtyNum;
    if (next < 0) {
      pushToast(`Stok tidak cukup (tersedia ${cur} ${sp.unit}).`, "error");
      return;
    }

    const price = Number(sp.unitPrice) || 0;
    const newTx = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sparepartId: sp.id,
      code: sp.code,
      sparepartName: sp.name,
      category: sp.category,
      unit: sp.unit,
      type: txType,
      qty: qtyNum,
      unitPrice: price,
      totalValue: qtyNum * price,
      date: txDate || defaultToday,
      maintenanceType: txMaintType,
      woRef: txWoRef.trim(),
      notes: txNotes.trim(),
      recordedBy: currentUserEmail || settings.adminEmail,
    };

    setSpareparts((prev) =>
      prev.map((x) => (x.id === sp.id ? { ...x, currentStock: next } : x)),
    );
    setTransactions((prev) => [newTx, ...prev]);
    await persistMutationToCloud(sp.id, next, newTx);

    setTxQty("");
    setTxWoRef("");
    setTxNotes("");
    pushToast(`Mutasi ${txType} (${qtyNum} ${sp.unit}) tersimpan.`, "success");
  };

  const handleSaveOpname = async () => {
    if (!requireAdmin("Simpan Stok Opname")) return;
    const adjustments = [];
    spareparts.forEach((item) => {
      const sysVal = Number(item.currentStock) || 0;
      const entry = opnameInputs[item.id] ?? { physical: sysVal, note: "" };
      const physVal = Math.max(0, Number(entry.physical) || 0);
      const diff = physVal - sysVal;
      if (diff !== 0) {
        adjustments.push({
          item,
          sysVal,
          physVal,
          diff,
          note: (entry.note || "").trim(),
        });
      }
    });

    if (adjustments.length === 0) {
      pushToast("Tidak ada selisih fisik.", "info");
      return;
    }

    const logs = adjustments.map(({ item, sysVal, physVal, diff, note }) => ({
      id: `opn_${Date.now()}_${item.id}`,
      sparepartId: item.id,
      code: item.code,
      sparepartName: item.name,
      category: item.category,
      unit: item.unit,
      type: "OPNAME",
      qty: Math.abs(diff),
      diff,
      systemStock: sysVal,
      physicalStock: physVal,
      unitPrice: Number(item.unitPrice) || 0,
      totalValue: Math.abs(diff) * (Number(item.unitPrice) || 0),
      date: `${selectedMonth}-28`,
      maintenanceType: `Stok Opname (${selectedMonth})`,
      woRef: `OPN-${selectedMonth}`,
      notes: note || `Selisih ${diff > 0 ? "+" + diff : diff}`,
      recordedBy: currentUserEmail || settings.adminEmail,
    }));

    const mapPhys = {};
    adjustments.forEach(({ item, physVal }) => {
      mapPhys[item.id] = physVal;
    });

    const updatedSp = spareparts.map((s) =>
      s.id in mapPhys ? { ...s, currentStock: mapPhys[s.id] } : s,
    );
    setSpareparts(updatedSp);
    setTransactions((prev) => [...logs, ...prev]);

    for (const tx of logs) {
      await upsertTransactionCloud(tx);
    }
    for (const sp of updatedSp.filter((s) => s.id in mapPhys)) {
      await upsertSparepartCloud(sp);
    }
    pushToast(
      `Stok opname ${selectedMonth} tersimpan (${adjustments.length} item).`,
      "success",
    );
  };

  const handleSaveAdminSettings = async (e) => {
    e.preventDefault();
    if (!requireAdmin("Simpan Pengaturan")) return;
    if (newAdminPass || confirmAdminPass) {
      if (newAdminPass.length < 4) {
        pushToast("Kata sandi baru minimal 4 karakter.", "warning");
        return;
      }
      if (newAdminPass !== confirmAdminPass) {
        pushToast("Konfirmasi kata sandi baru tidak cocok.", "error");
        return;
      }
    }
    const nextSettings = {
      ...settings,
      ...settingsDraft,
      siteName: settingsDraft.siteName.trim() || APP_DEFAULTS.siteName,
      siteSubtitle:
        settingsDraft.siteSubtitle.trim() || APP_DEFAULTS.siteSubtitle,
      warehouseName:
        settingsDraft.warehouseName.trim() || APP_DEFAULTS.warehouseName,
      defaultRop: Math.max(0, Number(settingsDraft.defaultRop) || 0),
      adminEmail: settingsDraft.adminEmail.trim() || settings.adminEmail,
      adminPassword:
        newAdminPass.trim().length >= 4
          ? newAdminPass.trim()
          : settings.adminPassword,
      navLabels: {
        ...APP_DEFAULTS.navLabels,
        ...(settingsDraft.navLabels || {}),
      },
    };
    setSettings(nextSettings);
    setNewAdminPass("");
    setConfirmAdminPass("");
    const adminMailNorm = String(nextSettings.adminEmail || "")
      .trim()
      .toLowerCase();
    const updatedWhitelist = allowedUsers.map((u) =>
      String(u.email || "")
        .trim()
        .toLowerCase() === adminMailNorm
        ? {
            ...u,
            password: nextSettings.adminPassword,
            role: "admin",
            active: true,
          }
        : u,
    );
    setAllowedUsers(updatedWhitelist);
    await upsertSettingsCloud(nextSettings);
    await upsertAllowedUsersCloud(updatedWhitelist);
    pushToast(
      "Pengaturan tampilan, simbol & sandi Admin berhasil disimpan.",
      "success",
    );
  };

  const handleSendWhatsApp = () => {
    const rawPhone = (settings.whatsapp || "082270189045").replace(/\D/g, "");
    const intlPhone = rawPhone.startsWith("0")
      ? "62" + rawPhone.slice(1)
      : rawPhone;
    const lowList = dashboardStats.lowStockItems;

    const text = [
      `*LAPORAN INVENTORY MAINTENANCE (${selectedMonth})*`,
      `Penyimpanan: ${settings.warehouseName}`,
      `Total Item: ${dashboardStats.totalItems} part`,
      `Total Stok Saat Ini: ${dashboardStats.totalCurrent} unit`,
      `Mutasi IN: +${dashboardStats.inQty} • OUT: -${dashboardStats.outQty}`,
      `Stok Kritis/ROP: ${lowList.length} item` +
        (lowList.length
          ? `\n- ${lowList
              .slice(0, 10)
              .map((x) => `${x.code} (${x.currentStock})`)
              .join(", ")}`
          : ""),
    ].join("\n");

    window.open(
      `https://wa.me/${intlPhone}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleSendEmail = () => {
    const targetEmail = settings.adminEmail || ADMIN_CREDENTIALS.email;
    const subject = `Laporan Inventory Sparepart - ${selectedMonth}`;
    const body = [
      `Rekapitulasi Inventory Periode: ${selectedMonth}`,
      `Penyimpanan: ${settings.warehouseName}`,
      `Total Item Master: ${dashboardStats.totalItems}`,
      `Total Stok Saat Ini: ${dashboardStats.totalCurrent} unit`,
      `Mutasi IN: +${dashboardStats.inQty} unit`,
      `Mutasi OUT: -${dashboardStats.outQty} unit`,
    ].join("\n");

    window.location.href = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  // ==========================================================================
  // 11. RENDER LOGO & GERBANG LOGIN AWAL
  // ==========================================================================
  useEffect(() => {
    if (!isAdmin && !["dashboard", "history"].includes(activeTab)) {
      setActiveTab("dashboard");
    }
  }, [isAdmin, activeTab]);

  const renderLogo = () => {
    if (settings.logoUrl && settings.logoUrl.trim()) {
      return (
        <img
          src={settings.logoUrl.trim()}
          alt="Logo"
          className="w-10 h-10 rounded-xl object-cover border border-cyan-400/40 shrink-0"
        />
      );
    }
    if (settings.logoSymbol && settings.logoSymbol.trim()) {
      return (
        <div
          className={`w-10 h-10 rounded-xl border ${theme.badge} flex items-center justify-center text-base font-extrabold shrink-0`}
        >
          {settings.logoSymbol.trim()}
        </div>
      );
    }
    const IconMap = {
      wrench: Wrench,
      cpu: Cpu,
      zap: Zap,
      box: Box,
      shield: Shield,
      gear: Settings,
    };
    const LogoIcon = IconMap[settings.logoPreset] || Wrench;
    return (
      <div
        className={`w-10 h-10 rounded-xl border ${theme.badge} flex items-center justify-center shrink-0`}
      >
        <LogoIcon className="w-5 h-5" />
      </div>
    );
  };

  if (!isAuthenticated) {
    return (
      <RestrictedLoginGate
        siteName={settings.siteName}
        siteSubtitle={settings.siteSubtitle}
        warehouseName={settings.warehouseName}
        isDark={isDark}
        primaryBtnClass={theme.primaryBtn}
        logoElement={renderLogo()}
        defaultEmail={currentUserEmail || settings.adminEmail}
        onVerifyLogin={handleRestrictedGateVerify}
      />
    );
  }

  const radiusCls = settings.cardRadius || "rounded-2xl";
  const surfaceCard =
    `${radiusCls} ` +
    (isDark
      ? "bg-slate-900/90 border-slate-800 text-slate-100"
      : "bg-white border-slate-200 text-slate-800 shadow-xs");

  const inputCls = isDark
    ? "bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500"
    : "bg-slate-50 border-slate-300 text-slate-800 placeholder-slate-400";

  const nl = settings.navLabels || APP_DEFAULTS.navLabels;
  const USER_ALLOWED_TABS = ["dashboard", "history"];
  const allNavItems = [
    {
      id: "dashboard",
      label: tr.nav?.dashboard || nl.dashboard || "Dashboard IN / OUT",
      icon: LayoutDashboard,
      adminOnly: false,
    },
    {
      id: "master",
      label: tr.nav?.master || nl.master || "Master & Stok Awal",
      icon: PackagePlus,
      adminOnly: true,
    },
    {
      id: "bulk",
      label: tr.nav?.bulk || nl.bulk || "Tambah & Import Massal",
      icon: FileUp,
      adminOnly: true,
    },
    {
      id: "mutations",
      label: tr.nav?.mutations || nl.mutations || "Mutasi IN / OUT",
      icon: ArrowLeftRight,
      adminOnly: true,
    },
    {
      id: "opname",
      label: tr.nav?.opname || nl.opname || "Stok Opname",
      icon: ClipboardCheck,
      adminOnly: true,
    },
    {
      id: "history",
      label: tr.nav?.history || nl.history || "Riwayat & Laporan",
      icon: History,
      adminOnly: false,
    },
    {
      id: "settings",
      label: tr.nav?.settings || nl.settings || "Pengaturan Admin",
      icon: Settings,
      adminOnly: true,
    },
  ];
  const navItems = isAdmin
    ? allNavItems
    : allNavItems.filter((item) => !item.adminOnly);

  return (
    <div
      dir={currentLangObj.dir}
      className={`min-h-screen w-full text-left flex flex-col lg:flex-row ${isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-800"}`}
    >
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-3 sm:px-0 pointer-events-none">
        {toasts.map((item) => {
          const colors = {
            success: "bg-emerald-500 text-slate-950 font-semibold",
            error: "bg-rose-600 text-white font-semibold",
            warning: "bg-amber-400 text-slate-950 font-semibold",
            info: "bg-cyan-500 text-slate-950 font-semibold",
          };
          const IconComp =
            item.type === "success"
              ? CheckCircle
              : item.type === "error"
                ? XCircle
                : item.type === "warning"
                  ? AlertTriangle
                  : Info;
          return (
            <div
              key={item.id}
              className={`${colors[item.type] || colors.info} px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs pointer-events-auto`}
            >
              <IconComp className="w-4 h-4 shrink-0" />
              <span>{item.message}</span>
            </div>
          );
        })}
      </div>

      {/* Overlay Mobile Menu */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/70 z-30 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 shrink-0 border-r ${
          isDark
            ? "bg-slate-900/95 border-slate-800"
            : "bg-white border-slate-200"
        } flex flex-col justify-between transform ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 transition-transform duration-200`}
      >
        <div>
          <div
            className={`p-4 border-b ${isDark ? "border-slate-800" : "border-slate-200"} flex items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {renderLogo()}
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">
                  {settings.siteName}
                </div>
                <div className="text-[11px] font-mono text-cyan-400 truncate">
                  {settings.siteSubtitle}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 pt-3 pb-1 flex items-center justify-between text-[10px] font-mono uppercase text-slate-400">
            <span className="truncate">
              {currentUserEmail || settings.warehouseName}
            </span>
            <span
              className={`px-2 py-0.5 rounded border shrink-0 ml-1 ${isAdmin ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35" : "bg-slate-800 text-slate-300 border-slate-700"}`}
            >
              {isAdmin ? tr.adminBadge : tr.guestBadge}
            </span>
          </div>

          <nav className="p-2.5 space-y-1">
            {navItems.map((nav) => {
              const NavIcon = nav.icon;
              const isSelected = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(nav.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition text-left ${
                    isSelected
                      ? theme.activeNav
                      : isDark
                        ? "text-slate-300 hover:bg-slate-800"
                        : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <NavIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{nav.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Firebase Status + Role Login + Lock */}
        <div
          className={`p-3.5 border-t ${isDark ? "border-slate-800" : "border-slate-200"} space-y-2`}
        >
          <div
            className={`flex items-center justify-between text-[11px] font-mono px-3 py-2 rounded-xl border ${
              cloudStatus === "connected"
                ? "text-emerald-300 bg-emerald-950/50 border-emerald-800/60"
                : "text-slate-400 bg-slate-950/60 border-slate-800"
            }`}
          >
            <span className="flex items-center gap-1.5 truncate">
              {cloudStatus === "connected" ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Database className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>
                {cloudStatus === "connected" ? tr.firebaseLive : tr.localMode}
              </span>
            </span>
            <span>
              {dashboardStats.totalItems} {tr.itemsSuffix}
            </span>
          </div>

          {isAdmin ? (
            <button
              type="button"
              onClick={handleSwitchToGuest}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold border border-slate-700 hover:bg-slate-800 text-slate-200 flex items-center justify-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{tr.logoutAdmin}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className={`w-full py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition ${theme.primaryBtn}`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{tr.loginAdmin}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLockSession}
            className="w-full py-2 px-3 rounded-xl text-xs font-semibold border border-rose-500/35 hover:bg-rose-500/10 text-rose-300 flex items-center justify-center gap-1.5 transition"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{tr.lockSession}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`px-4 sm:px-6 py-3 border-b ${isDark ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"} flex flex-wrap items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-extrabold">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-xs font-mono text-slate-400">
                {settings.warehouseName} • {tr.periodLabel} {selectedMonth}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs ${inputCls}`}
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                aria-label={tr.languageLabel}
                value={currentLangObj.code}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, language: e.target.value }))
                }
                className="bg-transparent font-semibold focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className={
                      isDark
                        ? "bg-slate-900 text-slate-100"
                        : "bg-white text-slate-800"
                    }
                  >
                    {lang.flag} {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value || defaultMonth)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputCls}`}
            />
            <button
              type="button"
              onClick={() =>
                setSettings((p) => ({ ...p, darkMode: !p.darkMode }))
              }
              className={`p-2 rounded-lg border text-xs ${inputCls}`}
              title="Ubah Tema Gelap/Terang"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={downloadFullReportExcel}
              className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 ${theme.primaryBtn}`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{tr.exportExcel}</span>
            </button>
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="px-2.5 py-1.5 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">WA</span>
            </button>
            <button
              type="button"
              onClick={handleSendEmail}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Email</span>
            </button>
          </div>
        </header>

        {/* Quick Scan Bar (Khusus Admin) */}
        {isAdmin && (
        <div className="px-4 sm:px-6 pt-4 max-w-[1500px] w-full mx-auto">
          <form
            onSubmit={handleQuickScanSubmit}
            className={`rounded-xl border px-3 py-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 ${surfaceCard}`}
          >
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400 px-1 shrink-0">
              <ScanBarcode className="w-4 h-4" />
              <span>{tr.quickScanTitle}</span>
            </div>
            <input
              type="text"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value)}
              placeholder={tr.quickScanPlaceholder}
              className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputCls}`}
            />
            <div className="flex items-center gap-1.5">
              <select
                value={quickMode}
                onChange={(e) => setQuickMode(e.target.value)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold ${inputCls}`}
              >
                <option value="OUT">OUT (-)</option>
                <option value="IN">IN (+)</option>
              </select>
              <input
                type="number"
                min="1"
                value={quickQty}
                onChange={(e) => setQuickQty(e.target.value)}
                className={`w-16 px-2 py-1.5 rounded-lg border text-xs font-mono text-center ${inputCls}`}
              />
              <button
                type="submit"
                className={`px-3.5 py-1.5 rounded-lg text-xs ${theme.primaryBtn}`}
              >
                {tr.processBtn}
              </button>
            </div>
          </form>
        </div>
        )}

        <main className="p-4 sm:p-6 space-y-5 max-w-[1500px] w-full mx-auto">
          {/* TAB: DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className={`rounded-2xl p-4 border ${surfaceCard}`}>
                  <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                    <span>{tr.totalItemsLabel}</span>
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-extrabold font-mono mt-1">
                    {dashboardStats.totalItems.toLocaleString("id-ID")}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {tr.activeLabel}: {dashboardStats.activeItems} •{" "}
                    {tr.emptyLabel}: {dashboardStats.zeroItems}
                  </div>
                </div>

                <div className={`rounded-2xl p-4 border ${surfaceCard}`}>
                  <div className="flex items-center justify-between text-xs font-mono text-emerald-400">
                    <span>{tr.totalStockLabel}</span>
                    <ArrowDownLeft className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-extrabold font-mono mt-1">
                    {dashboardStats.totalCurrent.toLocaleString("id-ID")}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {tr.initialStockLabel}:{" "}
                    {dashboardStats.totalInitial.toLocaleString("id-ID")}
                  </div>
                </div>

                <div className={`rounded-2xl p-4 border ${surfaceCard}`}>
                  <div className="flex items-center justify-between text-xs font-mono text-amber-400">
                    <span>{tr.inOutLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                  <div className="text-xl font-extrabold font-mono mt-1 text-emerald-400">
                    +{dashboardStats.inQty}{" "}
                    <span className="text-amber-400">
                      / -{dashboardStats.outQty}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {tr.periodLabel} {selectedMonth}
                  </div>
                </div>

                <div className={`rounded-2xl p-4 border ${surfaceCard}`}>
                  <div className="flex items-center justify-between text-xs font-mono text-rose-400">
                    <span>{tr.lowStockLabel}</span>
                    <AlertOctagon className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-extrabold font-mono mt-1 text-amber-400">
                    {dashboardStats.lowStockItems.length.toLocaleString(
                      "id-ID",
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {tr.defaultRopHint}: {settings.defaultRop}
                  </div>
                </div>
              </div>

              {dashboardStats.lowStockItems.length > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <BellRing className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-xs font-bold text-amber-300">
                        {tr.criticalAlertTitle} (
                        {dashboardStats.lowStockItems.length} {tr.itemsSuffix})
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {dashboardStats.lowStockItems
                          .slice(0, 8)
                          .map(
                            (i) =>
                              `${i.code} (${i.currentStock}/${i.minStock})`,
                          )
                          .join(" • ")}
                        {dashboardStats.lowStockItems.length > 8
                          ? ` • +${dashboardStats.lowStockItems.length - 8}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendWhatsApp}
                    className="px-3.5 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-semibold shrink-0"
                  >
                    {tr.sendWaReport}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div
                  className={`lg:col-span-2 rounded-2xl p-5 border ${surfaceCard}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold">{tr.trendTitle}</h3>
                    <Activity className="w-4 h-4 text-cyan-400" />
                  </div>
                  <InOutTrendChart
                    transactions={transactions}
                    isDark={isDark}
                  />
                </div>
                <div className={`rounded-2xl p-5 border ${surfaceCard}`}>
                  <h3 className="text-sm font-bold mb-3">
                    {tr.categoryChartTitle}
                  </h3>
                  <CategoryDistributionChart
                    spareparts={spareparts}
                    isDark={isDark}
                    tr={tr}
                  />
                </div>
              </div>

              <div
                className={`rounded-2xl p-5 border ${surfaceCard} space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold">
                      {tr.reportSummaryTitle}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {tr.reportSummaryDesc}
                    </p>
                  </div>
                  {isAdmin ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openResetModal("zero")}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                      >
                        {tr.resetZeroBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => openResetModal("wipe")}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                      >
                        {tr.resetWipeBtn}
                      </button>
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                      Mode User: Lihat Stok &amp; Laporan Saja
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr
                        className={`border-b ${isDark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"} font-mono uppercase`}
                      >
                        <th className="py-2 px-3">{tr.colCategory}</th>
                        <th className="py-2 px-3 text-right">
                          {tr.colItemCount}
                        </th>
                        <th className="py-2 px-3 text-right">
                          {tr.colTotalStock}
                        </th>
                        <th className="py-2 px-3 text-right">
                          {tr.colStockShare}
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}
                    >
                      {dashboardStats.categoryStats.map((c) => (
                        <tr key={c.category}>
                          <td className="py-2 px-3 font-semibold">
                            {c.category}
                          </td>
                          <td className="py-2 px-3 text-right font-mono">
                            {c.count.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-cyan-400">
                            {c.stock.toLocaleString("id-ID")}
                          </td>
                          <td className="py-2 px-3 text-right font-mono">
                            {c.pct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {!isAdmin && (
                <div className={`rounded-2xl p-5 border ${surfaceCard} space-y-3`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-extrabold">Daftar Stok Sparepart (Mode Lihat Saja)</h2>
                      <p className="text-xs text-slate-400">
                        Menampilkan {filteredSpareparts.length} dari {spareparts.length} item stok aktif.
                      </p>
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={tr.searchPlaceholder}
                      className={`w-full sm:w-64 px-3 py-1.5 rounded-xl border text-xs ${inputCls}`}
                    />
                  </div>
                  <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead
                        className={`sticky top-0 ${isDark ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"} font-mono uppercase`}
                      >
                        <tr>
                          <th className="py-2 px-3">{tr.colPartCode}</th>
                          <th className="py-2 px-3">{tr.colPartName}</th>
                          <th className="py-2 px-3">{tr.colCategory}</th>
                          <th className="py-2 px-3">{tr.colLocation}</th>
                          <th className="py-2 px-3 text-right">{tr.colCurrentStock}</th>
                          <th className="py-2 px-3 text-right">{tr.colRop}</th>
                        </tr>
                      </thead>
                      <tbody
                        className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}
                      >
                        {filteredSpareparts.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-6 text-center text-slate-400">
                              {tr.emptyMasterMsg}
                            </td>
                          </tr>
                        ) : (
                          filteredSpareparts.map((item) => {
                            const cur = Number(item.currentStock) || 0;
                            const min = Number(item.minStock) || 0;
                            const isLow = cur <= min;
                            return (
                              <tr key={item.id}>
                                <td className="py-2 px-3 font-mono font-bold text-cyan-400 whitespace-nowrap">
                                  {item.code}
                                </td>
                                <td className="py-2 px-3 font-medium">{item.name}</td>
                                <td className="py-2 px-3 text-slate-400 whitespace-nowrap">
                                  {item.category}
                                </td>
                                <td className="py-2 px-3 font-mono text-slate-400 whitespace-nowrap">
                                  {item.location}
                                </td>
                                <td
                                  className={`py-2 px-3 text-right font-mono font-bold whitespace-nowrap ${
                                    isLow ? "text-amber-400" : "text-emerald-400"
                                  }`}
                                >
                                  {cur.toLocaleString("id-ID")} {item.unit}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-slate-400">
                                  {min}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: MASTER & STOK AWAL */}
          {activeTab === "master" && (
            <div className={`rounded-2xl p-5 border ${surfaceCard} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold">{tr.nav.master}</h2>
                  <p className="text-xs text-slate-400">
                    {tr.showingPrefix} {filteredSpareparts.length} {tr.ofWord}{" "}
                    {spareparts.length} {tr.itemsSuffix}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openAddModal}
                    className={`px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 ${theme.primaryBtn}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{tr.addItemBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadMasterTemplateExcel}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${inputCls}`}
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{tr.downloadTemplateBtn}</span>
                  </button>
                  <label
                    className={`cursor-pointer px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${inputCls}`}
                  >
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{tr.importInitialExcelBtn}</span>
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleImportMasterFile}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => openResetModal("zero")}
                    className="px-3 py-2 rounded-xl text-xs font-bold border border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                  >
                    {tr.resetZeroBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => openResetModal("wipe")}
                    className="px-3 py-2 rounded-xl text-xs font-bold border border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                  >
                    {tr.resetTotalShortBtn}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={tr.searchPlaceholder}
                    className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs ${inputCls}`}
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className={`px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                >
                  <option value="ALL">{tr.allCategories}</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={stockStatusFilter}
                  onChange={(e) => setStockStatusFilter(e.target.value)}
                  className={`px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                >
                  <option value="ALL">{tr.allStockStatus}</option>
                  <option value="ACTIVE">{tr.statusAvailable}</option>
                  <option value="LOW">{tr.statusCritical}</option>
                  <option value="ZERO">{tr.statusEmpty}</option>
                </select>
              </div>

              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead
                    className={`sticky top-0 ${isDark ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"} font-mono uppercase`}
                  >
                    <tr>
                      <th className="py-2.5 px-3">{tr.colPartCode}</th>
                      <th className="py-2.5 px-3">{tr.colPartName}</th>
                      <th className="py-2.5 px-3">{tr.colCategory}</th>
                      <th className="py-2.5 px-3">{tr.colLocation}</th>
                      <th className="py-2.5 px-3 text-right">
                        {tr.initialStockLabel}
                      </th>
                      <th className="py-2.5 px-3 text-right">
                        {tr.colCurrentStock}
                      </th>
                      <th className="py-2.5 px-3 text-right">{tr.colRop}</th>
                      <th className="py-2.5 px-3 text-center">
                        {tr.colAction}
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}
                  >
                    {filteredSpareparts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-8 text-center text-slate-400"
                        >
                          {tr.emptyMasterMsg}
                        </td>
                      </tr>
                    ) : (
                      filteredSpareparts.map((item) => {
                        const cur = Number(item.currentStock) || 0;
                        const min = Number(item.minStock) || 0;
                        const isLow = cur <= min;
                        const pad = settings.compactTable
                          ? "py-1.5 px-2.5"
                          : "py-2.5 px-3";
                        return (
                          <tr
                            key={item.id}
                            className={
                              isDark
                                ? "hover:bg-slate-800/40"
                                : "hover:bg-slate-50"
                            }
                          >
                            <td
                              className={`${pad} font-mono font-bold text-cyan-400 whitespace-nowrap`}
                            >
                              {item.code}
                            </td>
                            <td className={`${pad} font-medium`}>
                              {item.name}
                            </td>
                            <td
                              className={`${pad} text-slate-400 whitespace-nowrap`}
                            >
                              {item.category}
                            </td>
                            <td
                              className={`${pad} font-mono text-slate-400 whitespace-nowrap`}
                            >
                              {item.location}
                            </td>
                            <td
                              className={`${pad} text-right font-mono text-slate-400 whitespace-nowrap`}
                            >
                              {(Number(item.initialStock) || 0).toLocaleString(
                                "id-ID",
                              )}{" "}
                              {item.unit}
                            </td>
                            <td
                              className={`${pad} text-right font-mono font-bold whitespace-nowrap ${isLow ? "text-amber-400" : "text-emerald-400"}`}
                            >
                              {cur.toLocaleString("id-ID")} {item.unit}
                            </td>
                            <td
                              className={`${pad} text-right font-mono text-slate-400`}
                            >
                              {min}
                            </td>
                            <td
                              className={`${pad} text-center whitespace-nowrap`}
                            >
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="p-1.5 rounded bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 mr-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSparepart(item)}
                                className="p-1.5 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: TAMBAH & IMPORT MASSAL */}
          {activeTab === "bulk" && (
            <div className={`rounded-2xl p-5 border ${surfaceCard} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold">{tr.bulkTitle}</h2>
                  <p className="text-xs text-slate-400">{tr.bulkDesc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadMasterTemplateExcel}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    {tr.tplMasterBtn}
                  </button>
                  <label
                    className={`cursor-pointer px-3 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    {tr.impMasterBtn}
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleImportMasterFile}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={downloadMutationTemplateExcel}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    {tr.tplMutBtn}
                  </button>
                  <label
                    className={`cursor-pointer px-3 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
                  >
                    {tr.impMutBtn}
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleImportMutationFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr
                      className={`border-b ${isDark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"} font-mono uppercase`}
                    >
                      <th className="py-2 px-2">{tr.colPartCode}</th>
                      <th className="py-2 px-2">{tr.colPartName}</th>
                      <th className="py-2 px-2">{tr.colCategory}</th>
                      <th className="py-2 px-2">{tr.colMachine}</th>
                      <th className="py-2 px-2">{tr.colLocation}</th>
                      <th className="py-2 px-2">{tr.colUnit}</th>
                      <th className="py-2 px-2 text-right">
                        {tr.initialStockLabel}
                      </th>
                      <th className="py-2 px-2 text-right">{tr.colRop}</th>
                      <th className="py-2 px-2 text-center">{tr.colDelete}</th>
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}
                  >
                    {bulkRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="text"
                            value={row.code}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, code: e.target.value }
                                    : r,
                                ),
                              )
                            }
                            placeholder="PRT-001"
                            className={`w-28 px-2.5 py-1.5 rounded-lg border font-mono ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, name: e.target.value }
                                    : r,
                                ),
                              )
                            }
                            placeholder={tr.colPartName}
                            className={`w-full min-w-[180px] px-2.5 py-1.5 rounded-lg border ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5">
                          <select
                            value={row.category}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, category: e.target.value }
                                    : r,
                                ),
                              )
                            }
                            className={`px-2 py-1.5 rounded-lg border ${inputCls}`}
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="text"
                            value={row.machine}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, machine: e.target.value }
                                    : r,
                                ),
                              )
                            }
                            placeholder={tr.colMachine}
                            className={`w-28 px-2.5 py-1.5 rounded-lg border ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="text"
                            value={row.location}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, location: e.target.value }
                                    : r,
                                ),
                              )
                            }
                            className={`w-32 px-2.5 py-1.5 rounded-lg border ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="text"
                            value={row.unit}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, unit: e.target.value }
                                    : r,
                                ),
                              )
                            }
                            className={`w-20 px-2.5 py-1.5 rounded-lg border font-mono ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="number"
                            min="0"
                            value={row.initialStock}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? {
                                        ...r,
                                        initialStock: Math.max(
                                          0,
                                          Number(e.target.value) || 0,
                                        ),
                                      }
                                    : r,
                                ),
                              )
                            }
                            className={`w-24 px-2.5 py-1.5 rounded-lg border font-mono text-right ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5">
                          <input
                            type="number"
                            min="0"
                            value={row.minStock}
                            onChange={(e) =>
                              setBulkRows((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? {
                                        ...r,
                                        minStock: Math.max(
                                          0,
                                          Number(e.target.value) || 0,
                                        ),
                                      }
                                    : r,
                                ),
                              )
                            }
                            className={`w-20 px-2.5 py-1.5 rounded-lg border font-mono text-right ${inputCls}`}
                          />
                        </td>
                        <td className="py-1.5 px-1.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setBulkRows((prev) => {
                                const copy = prev.filter((_, i) => i !== idx);
                                return copy.length > 0
                                  ? copy
                                  : [
                                      {
                                        code: "",
                                        name: "",
                                        category: "Mechanical & Bearing",
                                        machine: "",
                                        location: settings.warehouseName,
                                        unit: "pcs",
                                        initialStock: 0,
                                        minStock: 5,
                                      },
                                    ];
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-rose-300"
                          >
                            X
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setBulkRows((prev) => [
                      ...prev,
                      {
                        code: "",
                        name: "",
                        category: "Mechanical & Bearing",
                        machine: "",
                        location: settings.warehouseName,
                        unit: "pcs",
                        initialStock: 0,
                        minStock: Number(settings.defaultRop) || 5,
                      },
                    ])
                  }
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
                >
                  {tr.addRowBtn}
                </button>
                <button
                  type="button"
                  onClick={handleSaveBulkRows}
                  className={`px-4 py-2 rounded-xl text-xs ${theme.primaryBtn}`}
                >
                  {tr.saveBulkBtn}
                </button>
              </div>
            </div>
          )}

          {/* TAB: MUTASI IN / OUT */}
          {activeTab === "mutations" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <form
                onSubmit={handleSingleMutationSubmit}
                className={`rounded-2xl p-5 border ${surfaceCard} space-y-3.5 h-fit`}
              >
                <h2 className="text-sm font-extrabold">{tr.singleMutTitle}</h2>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tr.mutTypeLabel}
                  </label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold ${inputCls}`}
                  >
                    <option value="IN">{tr.mutInOption}</option>
                    <option value="OUT">{tr.mutOutOption}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tr.selectItemLabel}
                  </label>
                  <select
                    value={txSparepartId}
                    onChange={(e) => setTxSparepartId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                  >
                    {spareparts.length === 0 ? (
                      <option value="">{tr.emptyCatalogOption}</option>
                    ) : (
                      spareparts.map((it) => (
                        <option key={it.id} value={it.id}>
                          {it.code} - {it.name} ({it.currentStock} {it.unit})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {tr.qtyLabel}
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={txQty}
                      onChange={(e) => setTxQty(e.target.value)}
                      placeholder="1"
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {tr.dateLabel}
                    </label>
                    <input
                      type="date"
                      value={txDate}
                      onChange={(e) => setTxDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tr.sourceCatLabel}
                  </label>
                  <select
                    value={txMaintType}
                    onChange={(e) => setTxMaintType(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                  >
                    {MAINTENANCE_TYPES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tr.refLabel}
                  </label>
                  <input
                    type="text"
                    value={txWoRef}
                    onChange={(e) => setTxWoRef(e.target.value)}
                    placeholder="WO-2026-01"
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tr.notesLabel}
                  </label>
                  <input
                    type="text"
                    value={txNotes}
                    onChange={(e) => setTxNotes(e.target.value)}
                    placeholder={tr.notesLabel}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                  />
                </div>
                <button
                  type="submit"
                  className={`w-full py-2.5 rounded-xl text-xs ${theme.primaryBtn}`}
                >
                  {tr.saveMutBtn}
                </button>
              </form>

              <div
                className={`lg:col-span-2 rounded-2xl p-5 border ${surfaceCard} space-y-3`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold">
                    {tr.mutPeriodPrefix} {selectedMonth}
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={downloadMutationTemplateExcel}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${inputCls}`}
                    >
                      {tr.dlTplMutShort}
                    </button>
                    <label
                      className={`cursor-pointer px-3 py-1.5 rounded-lg border text-xs font-semibold ${inputCls}`}
                    >
                      {tr.impExcelMutShort}
                      <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleImportMutationFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr
                        className={`border-b ${isDark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"} font-mono uppercase`}
                      >
                        <th className="py-2 px-3">{tr.colDate}</th>
                        <th className="py-2 px-3">{tr.colType}</th>
                        <th className="py-2 px-3">{tr.colItem}</th>
                        <th className="py-2 px-3 text-right">{tr.colQty}</th>
                        <th className="py-2 px-3">{tr.colRef}</th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"} font-mono`}
                    >
                      {dashboardStats.monthTx.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-6 text-center text-slate-400 font-sans"
                          >
                            {tr.noMonthTxMsg}
                          </td>
                        </tr>
                      ) : (
                        dashboardStats.monthTx.slice(0, 30).map((t) => (
                          <tr key={t.id}>
                            <td className="py-2 px-3 text-slate-400">
                              {t.date}
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded font-bold ${t.type === "IN" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}
                              >
                                {t.type}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-sans">
                              {t.code} - {t.sparepartName}
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-bold ${t.type === "IN" ? "text-emerald-300" : "text-amber-300"}`}
                            >
                              {t.type === "IN" ? "+" : "-"}
                              {Number(t.qty) || 0} {t.unit}
                            </td>
                            <td className="py-2 px-3 font-sans text-slate-400">
                              {t.woRef || "-"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: STOK OPNAME */}
          {activeTab === "opname" && (
            <div className={`rounded-2xl p-5 border ${surfaceCard} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold">
                    {tr.opnameTitle} ({selectedMonth})
                  </h2>
                  <p className="text-xs text-slate-400">{tr.opnameDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveOpname}
                  className={`px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 ${theme.primaryBtn}`}
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>{tr.saveOpnameBtn}</span>
                </button>
              </div>
              <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead
                    className={`sticky top-0 ${isDark ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"} font-mono uppercase`}
                  >
                    <tr>
                      <th className="py-2.5 px-3">{tr.colPartCode}</th>
                      <th className="py-2.5 px-3">{tr.colItem}</th>
                      <th className="py-2.5 px-3 text-right">{tr.colSystem}</th>
                      <th className="py-2.5 px-3 text-center">
                        {tr.colPhysical}
                      </th>
                      <th className="py-2.5 px-3 text-right">{tr.colDiff}</th>
                      <th className="py-2.5 px-3">{tr.colNote}</th>
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}
                  >
                    {spareparts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-6 text-center text-slate-400"
                        >
                          {tr.emptyCatalogOption}
                        </td>
                      </tr>
                    ) : (
                      spareparts.map((item) => {
                        const sysVal = Number(item.currentStock) || 0;
                        const entry = opnameInputs[item.id] ?? {
                          physical: sysVal,
                          note: "",
                        };
                        const physVal = Number(entry.physical) || 0;
                        const diff = physVal - sysVal;
                        return (
                          <tr key={item.id}>
                            <td className="py-2 px-3 font-mono font-bold text-cyan-400">
                              {item.code}
                            </td>
                            <td className="py-2 px-3">{item.name}</td>
                            <td className="py-2 px-3 text-right font-mono">
                              {sysVal}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <input
                                type="number"
                                min="0"
                                value={entry.physical}
                                onChange={(e) =>
                                  setOpnameInputs((prev) => ({
                                    ...prev,
                                    [item.id]: {
                                      ...entry,
                                      physical: Math.max(
                                        0,
                                        Number(e.target.value) || 0,
                                      ),
                                    },
                                  }))
                                }
                                className={`w-24 px-2 py-1 rounded-lg border text-center font-mono ${inputCls}`}
                              />
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-mono font-bold ${diff === 0 ? "text-slate-400" : diff > 0 ? "text-emerald-400" : "text-rose-400"}`}
                            >
                              {diff > 0 ? `+${diff}` : diff}
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={entry.note}
                                onChange={(e) =>
                                  setOpnameInputs((prev) => ({
                                    ...prev,
                                    [item.id]: {
                                      ...entry,
                                      note: e.target.value,
                                    },
                                  }))
                                }
                                placeholder={tr.colNote}
                                className={`w-full px-2.5 py-1 rounded-lg border ${inputCls}`}
                              />
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: RIWAYAT & LAPORAN */}
          {activeTab === "history" && (
            <div className={`rounded-2xl p-5 border ${surfaceCard} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold">{tr.historyTitle}</h2>
                  <p className="text-xs text-slate-400">
                    {tr.totalRecordedPrefix} {transactions.length} {tr.txWord}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={historyTypeFilter}
                    onChange={(e) => setHistoryTypeFilter(e.target.value)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${inputCls}`}
                  >
                    <option value="ALL">{tr.allWord}</option>
                    <option value="IN">IN</option>
                    <option value="OUT">OUT</option>
                    <option value="OPNAME">OPNAME</option>
                  </select>
                  <button
                    type="button"
                    onClick={downloadFullReportExcel}
                    className={`px-3 py-1.5 rounded-lg text-xs ${theme.primaryBtn}`}
                  >
                    {tr.downloadReportBtn}
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead
                    className={`sticky top-0 ${isDark ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"} font-mono uppercase`}
                  >
                    <tr>
                      <th className="py-2.5 px-3">{tr.colDate}</th>
                      <th className="py-2.5 px-3">{tr.colType}</th>
                      <th className="py-2.5 px-3">{tr.colPartCode}</th>
                      <th className="py-2.5 px-3">{tr.colItem}</th>
                      <th className="py-2.5 px-3 text-right">{tr.colQty}</th>
                      <th className="py-2.5 px-3">{tr.colRefNotes}</th>
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"} font-mono`}
                  >
                    {transactions.filter(
                      (t) =>
                        historyTypeFilter === "ALL" ||
                        t.type === historyTypeFilter,
                    ).length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-6 text-center text-slate-400 font-sans"
                        >
                          {tr.noHistoryMsg}
                        </td>
                      </tr>
                    ) : (
                      transactions
                        .filter(
                          (t) =>
                            historyTypeFilter === "ALL" ||
                            t.type === historyTypeFilter,
                        )
                        .map((t) => (
                          <tr key={t.id}>
                            <td className="py-2 px-3 text-slate-400">
                              {t.date}
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded font-bold ${t.type === "IN" ? "bg-emerald-500/15 text-emerald-300" : t.type === "OUT" ? "bg-amber-500/15 text-amber-300" : "bg-cyan-500/15 text-cyan-300"}`}
                              >
                                {t.type}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-cyan-400">
                              {t.code}
                            </td>
                            <td className="py-2 px-3 font-sans">
                              {t.sparepartName}
                            </td>
                            <td className="py-2 px-3 text-right font-bold">
                              {t.type === "IN"
                                ? "+"
                                : t.type === "OUT"
                                  ? "-"
                                  : ""}
                              {Number(t.qty) || 0} {t.unit}
                            </td>
                            <td className="py-2 px-3 font-sans text-slate-400">
                              {[t.woRef, t.notes].filter(Boolean).join(" • ") ||
                                "-"}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: PENGATURAN ADMIN, WHITELIST EMAIL & FIREBASE */}
          {activeTab === "settings" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <form
                  onSubmit={handleSaveAdminSettings}
                  className={`p-5 border ${surfaceCard} space-y-4`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold">
                      {tr.settingsTitle}
                    </h2>
                    <span
                      className={`text-[11px] font-mono ${isAdmin ? "text-emerald-400" : "text-amber-400"}`}
                    >
                      {isAdmin ? tr.adminActiveBadge : tr.lockedBadge}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.siteNameLabel}
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.siteName}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            siteName: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.subtitleLabel}
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.siteSubtitle}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            siteSubtitle: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.warehouseNameLabel}
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.warehouseName}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            warehouseName: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.logoPresetLabel}
                      </label>
                      <select
                        value={settingsDraft.logoPreset}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            logoPreset: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      >
                        {LOGO_PRESETS.map((lp) => (
                          <option key={lp.id} value={lp.id}>
                            {lp.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.logoSymbolLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        value={settingsDraft.logoSymbol || ""}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            logoSymbol: e.target.value,
                          }))
                        }
                        placeholder="MS"
                        className={`w-full px-3 py-2 rounded-xl border text-xs text-center font-bold ${inputCls}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {tr.logoUrlLabel}
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.logoUrl}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          logoUrl: e.target.value,
                        }))
                      }
                      placeholder="https://example.com/logo.png"
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.languageLabel}
                      </label>
                      <select
                        value={settingsDraft.language || "id"}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            language: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      >
                        {SUPPORTED_LANGUAGES.map((lang) => (
                          <option key={lang.code} value={lang.code}>
                            {lang.flag} {lang.nativeName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.accentColorLabel}
                      </label>
                      <select
                        value={settingsDraft.accentColor}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            accentColor: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      >
                        {Object.entries(ACCENT_THEMES).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.displayModeLabel}
                      </label>
                      <select
                        value={settingsDraft.darkMode ? "dark" : "light"}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            darkMode: e.target.value === "dark",
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      >
                        <option value="dark">{tr.darkModeOption}</option>
                        <option value="light">{tr.lightModeOption}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.colRop}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={settingsDraft.defaultRop}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            defaultRop: Number(e.target.value) || 0,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-3 space-y-2">
                    <div className="text-xs font-bold text-cyan-400">
                      {tr.customNavTitle}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.entries(APP_DEFAULTS.navLabels).map(
                        ([navKey, defVal]) => (
                          <input
                            key={navKey}
                            type="text"
                            value={settingsDraft.navLabels?.[navKey] ?? defVal}
                            onChange={(e) =>
                              setSettingsDraft((p) => ({
                                ...p,
                                navLabels: {
                                  ...(p.navLabels || APP_DEFAULTS.navLabels),
                                  [navKey]: e.target.value,
                                },
                              }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputCls}`}
                          />
                        ),
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.signerPrepLabel}
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.signerPrepared}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            signerPrepared: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.signerAppLabel}
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.signerApproved}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            signerApproved: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.waReportLabel}
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.whatsapp || ""}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            whatsapp: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-800 pt-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.adminEmailLabel}
                      </label>
                      <input
                        type="email"
                        value={settingsDraft.adminEmail}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            adminEmail: e.target.value,
                          }))
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.newPassLabel}
                      </label>
                      <input
                        type="password"
                        value={newAdminPass}
                        onChange={(e) => setNewAdminPass(e.target.value)}
                        placeholder={tr.newPassLabel}
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {tr.confirmPassLabel}
                      </label>
                      <input
                        type="password"
                        value={confirmAdminPass}
                        onChange={(e) => setConfirmAdminPass(e.target.value)}
                        placeholder={tr.confirmPassLabel}
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={Boolean(settingsDraft.compactTable)}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({
                          ...p,
                          compactTable: e.target.checked,
                        }))
                      }
                    />
                    <span>{tr.compactTableLabel}</span>
                  </label>

                  <div>
                    <button
                      type="submit"
                      className={`px-4 py-2.5 rounded-xl text-xs ${theme.primaryBtn}`}
                    >
                      {tr.saveSettingsBtn}
                    </button>
                  </div>
                </form>

                <div className="space-y-5">
                  {/* Daftar Email Diizinkan Admin */}
                  <div
                    className={`rounded-2xl p-5 border ${surfaceCard} space-y-3.5`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-cyan-400" />
                        <span>{tr.whitelistTitle}</span>
                      </h2>
                      <span className="text-[11px] font-mono text-slate-400">
                        {allowedUsers.length} email
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{tr.whitelistDesc}</p>

                    <form
                      onSubmit={handleAddAllowedEmail}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      <input
                        type="email"
                        required
                        value={newAllowedEmail}
                        onChange={(e) => setNewAllowedEmail(e.target.value)}
                        placeholder="user@perusahaan.com"
                        className={`px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                      />
                      <input
                        type="password"
                        required
                        minLength={4}
                        value={newAllowedPassword}
                        onChange={(e) => setNewAllowedPassword(e.target.value)}
                        placeholder="Password khusus email ini (min 4 karakter)"
                        className={`px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                      <input
                        type="text"
                        value={newAllowedName}
                        onChange={(e) => setNewAllowedName(e.target.value)}
                        placeholder="Nama / Unit"
                        className={`px-2.5 py-2 rounded-xl border text-xs ${inputCls}`}
                      />
                      <div className="flex gap-2">
                        <select
                          value={newAllowedRole}
                          onChange={(e) => setNewAllowedRole(e.target.value)}
                          className={`px-2.5 py-2 rounded-xl border text-xs ${inputCls}`}
                        >
                          <option value="user">User (Lihat Saja)</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button
                          type="submit"
                          className={`flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1 ${theme.primaryBtn}`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Simpan Akses</span>
                        </button>
                      </div>
                    </form>

                    <div className="overflow-x-auto max-h-56 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead
                          className={`sticky top-0 ${isDark ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"} font-mono uppercase`}
                        >
                          <tr>
                            <th className="py-2 px-2.5">Email & Role</th>
                            <th className="py-2 px-2.5">Password</th>
                            <th className="py-2 px-2.5">Status</th>
                            <th className="py-2 px-2.5 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody
                          className={`divide-y ${isDark ? "divide-slate-800" : "divide-slate-100"}`}
                        >
                          {allowedUsers.map((u) => {
                            const activeFlag = u.active !== false;
                            const isEditingThis =
                              editingWhitelistEmail === u.email;
                            return (
                              <tr key={u.email}>
                                <td className="py-2 px-2.5">
                                  <div className="font-mono text-cyan-400 font-semibold">
                                    {u.email}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {u.name || "-"} •{" "}
                                    <span className="uppercase">
                                      {u.role || "staff"}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2 px-2.5 font-mono">
                                  {isEditingThis ? (
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="password"
                                        minLength={4}
                                        value={editingWhitelistPassword}
                                        onChange={(e) =>
                                          setEditingWhitelistPassword(
                                            e.target.value,
                                          )
                                        }
                                        placeholder="Sandi baru"
                                        className={`w-24 px-2 py-1 rounded border text-xs ${inputCls}`}
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSaveWhitelistPassword(u.email)
                                        }
                                        className="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-[10px]"
                                      >
                                        OK
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingWhitelistEmail(null);
                                          setEditingWhitelistPassword("");
                                        }}
                                        className="px-1.5 py-1 rounded bg-slate-700 text-slate-200 text-[10px]"
                                      >
                                        X
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-slate-300">
                                      {u.password
                                        ? "•".repeat(
                                            Math.min(
                                              String(u.password).length,
                                              8,
                                            ),
                                          )
                                        : "Belum diset"}
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 px-2.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleAllowedUser(u.email)
                                    }
                                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                      activeFlag
                                        ? "bg-emerald-500/15 text-emerald-300"
                                        : "bg-slate-700/50 text-slate-400"
                                    }`}
                                  >
                                    {activeFlag ? "AKTIF" : "NONAKTIF"}
                                  </button>
                                </td>
                                <td className="py-2 px-2.5 text-center whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingWhitelistEmail(u.email);
                                      setEditingWhitelistPassword(
                                        u.password || "",
                                      );
                                    }}
                                    className="p-1 rounded bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 mr-1"
                                    title="Ubah kata sandi email"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveAllowedUser(u.email)
                                    }
                                    className="p-1 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                                    title="Hapus email"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Firebase Connection Box */}
                  <div
                    className={`rounded-2xl p-5 border ${surfaceCard} space-y-3`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold">
                        {tr.firebaseTitle}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${cloudStatus === "connected" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}
                      >
                        {cloudStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {tr.firebaseDescPrefix}{" "}
                      <code className="text-cyan-400">
                        FIREBASE_PROJECT_CONFIG
                      </code>{" "}
                      {tr.firebaseDescSuffix}{" "}
                      <code className="text-cyan-400">Appstok.jsx</code>.
                    </p>
                    <textarea
                      rows={4}
                      value={fbJsonText}
                      onChange={(e) => setFbJsonText(e.target.value)}
                      className={`w-full p-3 rounded-xl border text-xs font-mono ${inputCls}`}
                    />
                    {cloudUserUid && (
                      <p className="text-[11px] font-mono text-emerald-400 truncate">
                        UID: {cloudUserUid}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!requireAdmin("Hubungkan Firebase")) return;
                          try {
                            localStorage.setItem(
                              STORAGE_KEYS.FB_CONFIG,
                              fbJsonText.trim(),
                            );
                          } catch {}
                          void connectFirebaseFromJson(fbJsonText, false);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 ${theme.primaryBtn}`}
                      >
                        <Cloud className="w-3.5 h-3.5" />
                        <span>{tr.connectFirebaseBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={syncAllToCloudNow}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{tr.syncNowBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* Reset Panel */}
                  <div
                    className={`rounded-2xl p-5 border ${surfaceCard} space-y-3`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      <h2 className="text-sm font-extrabold">
                        {tr.resetSectionTitle}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-400">
                      {tr.resetSectionDesc}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openResetModal("zero")}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold border border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                      >
                        {tr.resetZeroBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => openResetModal("wipe")}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                      >
                        {tr.resetWipeBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: KONFIRMASI RESET + SANDI ADMIN */}
      {resetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmResetSubmit}
            className={`w-full max-w-md rounded-2xl p-6 border ${surfaceCard} space-y-4 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <h3
                className={`text-sm font-extrabold ${resetModal.mode === "wipe" ? "text-rose-400" : "text-amber-300"}`}
              >
                {resetModal.mode === "wipe"
                  ? "Peringatan Reset Total Data"
                  : "Peringatan Reset Stok ke 0"}
              </h3>
              <button
                type="button"
                onClick={() => setResetModal(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Batal
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {resetModal.mode === "wipe"
                ? "Apakah Anda yakin ingin mereset total? Seluruh daftar barang, riwayat mutasi, dan grafik akan dikosongkan menjadi 0 sampai Anda mengimpor atau menambah barang kembali."
                : "Apakah Anda yakin ingin mereset seluruh stok awal dan stok saat ini menjadi 0? Daftar barang tetap disimpan."}
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Masukkan Sandi Admin untuk Melanjutkan
              </label>
              <input
                type="password"
                required
                value={resetModal.password}
                onChange={(e) =>
                  setResetModal((prev) => ({
                    ...prev,
                    password: e.target.value,
                    error: "",
                  }))
                }
                placeholder="Sandi Admin..."
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
              />
              {resetModal.error && (
                <p className="text-xs text-rose-400 font-semibold mt-1.5">
                  {resetModal.error}
                </p>
              )}
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetModal(null)}
                className={`px-4 py-2 rounded-xl border text-xs font-semibold ${inputCls}`}
              >
                Tidak, Batalkan
              </button>
              <button
                type="submit"
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  resetModal.mode === "wipe"
                    ? "bg-rose-600 hover:bg-rose-500 text-white"
                    : "bg-amber-400 hover:bg-amber-300 text-slate-950"
                }`}
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: LOGIN ADMIN */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAdminLoginSubmit}
            className={`w-full max-w-sm rounded-2xl p-6 border ${surfaceCard} space-y-4 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-cyan-400" />
                <span>Login Administrator</span>
              </h3>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Tutup
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Email Admin
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={loginEmailInput}
                  onChange={(e) => setLoginEmailInput(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                />
                <Mail className="w-4 h-4 text-cyan-400 absolute left-3 top-2" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Sandi Admin
              </label>
              <div className="relative">
                <input
                  type={showLoginPass ? "text" : "password"}
                  required
                  value={loginPassInput}
                  onChange={(e) => setLoginPassInput(e.target.value)}
                  placeholder="Masukkan sandi admin"
                  className={`w-full pl-9 pr-9 py-2 rounded-xl border text-xs ${inputCls}`}
                />
                <Lock className="w-4 h-4 text-cyan-400 absolute left-3 top-2" />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  className="text-slate-400 hover:text-white absolute right-2.5 top-2"
                >
                  {showLoginPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className={`w-full py-2.5 rounded-xl text-xs ${theme.primaryBtn}`}
            >
              Masuk Mode Admin
            </button>
          </form>
        </div>
      )}

      {/* MODAL: TAMBAH / EDIT BARANG SATUAN */}
      {spModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSparepart}
            className={`w-full max-w-md rounded-2xl p-6 border ${surfaceCard} space-y-3.5 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">
                {editingSpId
                  ? `Edit Barang (${spForm.code})`
                  : "Tambah Barang Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setSpModalOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Tutup
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Kode Part
                </label>
                <input
                  type="text"
                  required
                  value={spForm.code}
                  onChange={(e) =>
                    setSpForm((p) => ({ ...p, code: e.target.value }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Satuan
                </label>
                <input
                  type="text"
                  required
                  value={spForm.unit}
                  onChange={(e) =>
                    setSpForm((p) => ({ ...p, unit: e.target.value }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Nama Sparepart
              </label>
              <input
                type="text"
                required
                value={spForm.name}
                onChange={(e) =>
                  setSpForm((p) => ({ ...p, name: e.target.value }))
                }
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Kategori
                </label>
                <select
                  value={spForm.category}
                  onChange={(e) =>
                    setSpForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Lokasi Penyimpanan
                </label>
                <input
                  type="text"
                  value={spForm.location}
                  onChange={(e) =>
                    setSpForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputCls}`}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Stok Awal
                </label>
                <input
                  type="number"
                  min="0"
                  value={spForm.initialStock}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setSpForm((p) => ({
                      ...p,
                      initialStock: val,
                      currentStock: editingSpId ? p.currentStock : val,
                    }));
                  }}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Stok Saat Ini
                </label>
                <input
                  type="number"
                  min="0"
                  value={spForm.currentStock}
                  onChange={(e) =>
                    setSpForm((p) => ({
                      ...p,
                      currentStock: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ROP</label>
                <input
                  type="number"
                  min="0"
                  value={spForm.minStock}
                  onChange={(e) =>
                    setSpForm((p) => ({
                      ...p,
                      minStock: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputCls}`}
                />
              </div>
            </div>
            <button
              type="submit"
              className={`w-full py-2.5 rounded-xl text-xs ${theme.primaryBtn}`}
            >
              Simpan Barang
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
