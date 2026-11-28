import { KhatabookLang } from './types';

export interface KhatabookTranslations {
  appName: string;
  tagline: string;
  orderBook: string;
  backToOrderBook: string;

  // Bottom navigation
  navParties: string;
  navDaybook: string;
  navMore: string;

  // Tabs & summary
  customers: string;
  suppliers: string;
  youWillGet: string;
  youWillGive: string;
  settled: string;
  netBalance: string;

  // Search & Actions
  searchPlaceholder: string;
  addCustomer: string;
  addSupplier: string;
  noPartiesTitle: string;
  noPartiesHint: string;
  noSearchMatches: string;
  clearSearch: string;

  // Party Ledger
  back: string;
  youGave: string;
  youGot: string;
  remind: string;
  pdfStatement: string;
  entriesHeader: string;
  balShort: string;
  noEntriesYet: string;
  noEntriesHint: string;
  viewBill: string;
  billPhoto: string;
  editParty: string;
  deleteParty: string;
  confirmDeleteParty: string;
  confirmDeleteEntry: string;
  confirm: string;
  cancel: string;
  delete: string;
  save: string;
  edit: string;

  // Modals
  addPartyTitleCustomer: string;
  addPartyTitleSupplier: string;
  editPartyTitle: string;
  partyNameLabel: string;
  partyNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  partyTypeLabel: string;

  addGaveTitle: string;
  addGotTitle: string;
  amountLabel: string;
  amountPlaceholder: string;
  noteLabel: string;
  notePlaceholder: string;
  dateLabel: string;
  attachBillPhoto: string;
  changeBillPhoto: string;
  removePhoto: string;
  compressingPhoto: string;

  // Daybook
  daybookTitle: string;
  today: string;
  totalGave: string;
  totalGot: string;
  entriesCount: string;
  noDaybookEntries: string;
  noDaybookHint: string;

  // More & Settings
  moreTitle: string;
  languageTitle: string;
  languageDesc: string;
  reportsAndBackup: string;
  exportCsvTitle: string;
  exportCsvDesc: string;
  exportCsvBtn: string;
  backupJsonTitle: string;
  backupJsonDesc: string;
  backupJsonBtn: string;
  restoreJsonTitle: string;
  restoreJsonDesc: string;
  restoreJsonBtn: string;
  cloudSyncTitle: string;
  cloudSyncConnected: string;
  cloudSyncLocal: string;
  signInSync: string;
  signOut: string;
  securityTitle: string;
  lockNow: string;
  changePin: string;
  registeredPhone: string;
  installAppTitle: string;
  installAppDesc: string;

  // PIN Lock Screen
  setupTitle: string;
  setupSubtitle: string;
  unlockTitle: string;
  unlockSubtitle: string;
  mobileNumberLabel: string;
  createPinLabel: string;
  enterPinLabel: string;
  createPinBtn: string;
  wrongPinError: string;
  invalidPhoneError: string;
  invalidPinError: string;
  forgotPin: string;
  resetPinPrompt: string;
  resetPinConfirm: string;

  // Toasts & Messages
  toastPartyAdded: string;
  toastPartyUpdated: string;
  toastPartyDeleted: string;
  toastEntrySaved: string;
  toastEntryDeleted: string;
  toastCsvExported: string;
  toastBackupSaved: string;
  toastBackupRestored: string;
  toastPdfShared: string;
  toastPdfDownloaded: string;
  toastPinCreated: string;
  toastLocked: string;
  toastWhatsAppOpening: string;
}

export const KHATABOOK_STRINGS: Record<KhatabookLang, KhatabookTranslations> = {
  en: {
    appName: 'Khatabook',
    tagline: 'Digital Udhaar & Hisab-Kitab',
    orderBook: 'Order Book',
    backToOrderBook: 'Back to Order Book',

    navParties: 'Parties',
    navDaybook: 'Daybook',
    navMore: 'More',

    customers: 'Customers',
    suppliers: 'Suppliers',
    youWillGet: 'You will get',
    youWillGive: 'You will give',
    settled: 'Settled',
    netBalance: 'Net Balance',

    searchPlaceholder: 'Search customer or supplier by name or phone...',
    addCustomer: 'Add Customer',
    addSupplier: 'Add Supplier',
    noPartiesTitle: 'No parties yet',
    noPartiesHint: 'Add your first customer or supplier to start tracking udhaar.',
    noSearchMatches: 'No matching party found',
    clearSearch: 'Clear',

    back: 'Back',
    youGave: 'YOU GAVE',
    youGot: 'YOU GOT',
    remind: 'Remind',
    pdfStatement: 'PDF',
    entriesHeader: 'Entries',
    balShort: 'Bal.',
    noEntriesYet: 'No entries yet',
    noEntriesHint: 'Tap YOU GAVE (red) or YOU GOT (green) below to record a transaction.',
    viewBill: 'Bill',
    billPhoto: 'Bill Photo',
    editParty: 'Edit Party',
    deleteParty: 'Delete Party',
    confirmDeleteParty: 'Delete this party and all its ledger entries?',
    confirmDeleteEntry: 'Delete this entry?',
    confirm: 'Delete',
    cancel: 'Cancel',
    delete: 'Delete',
    save: 'Save',
    edit: 'Edit',

    addPartyTitleCustomer: 'Add Customer',
    addPartyTitleSupplier: 'Add Supplier',
    editPartyTitle: 'Edit Party',
    partyNameLabel: 'Party Name',
    partyNamePlaceholder: 'e.g. Rajesh Patel, Ambica Dairy',
    phoneLabel: 'Phone Number',
    phonePlaceholder: '10-digit mobile number',
    partyTypeLabel: 'Party Type',

    addGaveTitle: 'You Gave (Udhaar)',
    addGotTitle: 'You Got (Received)',
    amountLabel: 'Amount (₹)',
    amountPlaceholder: 'Enter amount',
    noteLabel: 'Note / Item Details',
    notePlaceholder: 'e.g. Bill #104, Milk supply, Cash received',
    dateLabel: 'Date',
    attachBillPhoto: 'Attach Bill Photo (Optional)',
    changeBillPhoto: 'Change Bill Photo',
    removePhoto: 'Remove',
    compressingPhoto: 'Optimizing photo...',

    daybookTitle: 'Daybook',
    today: 'Today',
    totalGave: 'Total Gave',
    totalGot: 'Total Got',
    entriesCount: 'entries',
    noDaybookEntries: 'No entries on this day',
    noDaybookHint: 'Transactions you add for any party on this date appear here.',

    moreTitle: 'More & Settings',
    languageTitle: 'Language / भाषा / ભાષા',
    languageDesc: 'Switch Khatabook display & WhatsApp reminder language.',
    reportsAndBackup: 'Export, Backup & Restore',
    exportCsvTitle: 'Export to Excel / CSV',
    exportCsvDesc: 'Download all parties and entries as an Excel-ready CSV file.',
    exportCsvBtn: 'Export CSV',
    backupJsonTitle: 'Backup All Data',
    backupJsonDesc: 'Save a full JSON backup file to your phone or computer.',
    backupJsonBtn: 'Download Backup',
    restoreJsonTitle: 'Restore from Backup',
    restoreJsonDesc: 'Import a previously saved Khatabook JSON backup file.',
    restoreJsonBtn: 'Restore Backup',
    cloudSyncTitle: 'Firebase Cloud Sync',
    cloudSyncConnected: 'Synced with Google Cloud & available offline',
    cloudSyncLocal: 'Sign in with Google to sync Khatabook across devices',
    signInSync: 'Sign in to Sync',
    signOut: 'Sign out',
    securityTitle: 'PIN Lock & Security',
    lockNow: 'Lock Khatabook',
    changePin: 'Reset Phone & PIN',
    registeredPhone: 'Registered mobile',
    installAppTitle: 'Install App (PWA)',
    installAppDesc: 'Add to your home screen for fast offline access.',

    setupTitle: 'Secure Your Khatabook',
    setupSubtitle: 'Enter your mobile number and create a 4-digit PIN to protect your udhaar ledger.',
    unlockTitle: 'Enter 4-Digit PIN',
    unlockSubtitle: 'Unlock your Khatabook ledger',
    mobileNumberLabel: 'Mobile Number (+91)',
    createPinLabel: 'Create 4-Digit PIN',
    enterPinLabel: '4-Digit PIN',
    createPinBtn: 'Set PIN & Open Khatabook',
    wrongPinError: 'Incorrect PIN. Please try again.',
    invalidPhoneError: 'Enter a valid 10-digit mobile number.',
    invalidPinError: 'Enter a 4-digit numeric PIN.',
    forgotPin: 'Reset PIN?',
    resetPinPrompt: 'Resetting PIN will let you set a new phone & 4-digit PIN. Your ledger data stays safe.',
    resetPinConfirm: 'Reset PIN',

    toastPartyAdded: 'Party added.',
    toastPartyUpdated: 'Party updated.',
    toastPartyDeleted: 'Party deleted.',
    toastEntrySaved: 'Entry saved.',
    toastEntryDeleted: 'Entry deleted.',
    toastCsvExported: 'Excel/CSV exported.',
    toastBackupSaved: 'Backup file downloaded.',
    toastBackupRestored: 'Backup restored successfully.',
    toastPdfShared: 'PDF statement ready to share.',
    toastPdfDownloaded: 'PDF statement downloaded.',
    toastPinCreated: 'PIN lock set. Welcome to Khatabook.',
    toastLocked: 'Khatabook locked.',
    toastWhatsAppOpening: 'Opening WhatsApp reminder...',
  },

  hi: {
    appName: 'खाताबुक',
    tagline: 'डिजिटल उधार और हिसाब-किताब',
    orderBook: 'ऑर्डर बुक',
    backToOrderBook: 'ऑर्डर बुक पर वापस जाएं',

    navParties: 'पार्टियां',
    navDaybook: 'डेबुक',
    navMore: 'अधिक',

    customers: 'ग्राहक',
    suppliers: 'सप्लायर',
    youWillGet: 'आपको मिलेंगे',
    youWillGive: 'आपको देने हैं',
    settled: 'हिसाब चुकता',
    netBalance: 'कुल बाकी',

    searchPlaceholder: 'नाम या फोन नंबर से खोजें...',
    addCustomer: 'ग्राहक जोड़ें',
    addSupplier: 'सप्लायर जोड़ें',
    noPartiesTitle: 'अभी कोई पार्टी नहीं है',
    noPartiesHint: 'उधार हिसाब शुरू करने के लिए ग्राहक या सप्लायर जोड़ें।',
    noSearchMatches: 'कोई पार्टी नहीं मिली',
    clearSearch: 'हटाएं',

    back: 'वापस',
    youGave: 'आपने दिए',
    youGot: 'आपको मिले',
    remind: 'रिमाइंडर',
    pdfStatement: 'PDF',
    entriesHeader: 'एंट्रीज़',
    balShort: 'बाकी',
    noEntriesYet: 'अभी कोई एंट्री नहीं',
    noEntriesHint: 'लेन-देन जोड़ने के लिए नीचे "आपने दिए" या "आपको मिले" दबाएं।',
    viewBill: 'बिल',
    billPhoto: 'बिल की फोटो',
    editParty: 'पार्टी बदलें',
    deleteParty: 'पार्टी हटाएं',
    confirmDeleteParty: 'क्या इस पार्टी और इसकी सभी एंट्रीज़ को हटाना है?',
    confirmDeleteEntry: 'क्या यह एंट्री हटानी है?',
    confirm: 'हटाएं',
    cancel: 'रद्द करें',
    delete: 'हटाएं',
    save: 'सेव करें',
    edit: 'बदलें',

    addPartyTitleCustomer: 'नया ग्राहक जोड़ें',
    addPartyTitleSupplier: 'नया सप्लायर जोड़ें',
    editPartyTitle: 'पार्टी जानकारी बदलें',
    partyNameLabel: 'पार्टी का नाम',
    partyNamePlaceholder: 'जैसे: राजेश पटेल, अंबिका डेयरी',
    phoneLabel: 'मोबाइल नंबर',
    phonePlaceholder: '10 अंकों का मोबाइल नंबर',
    partyTypeLabel: 'पार्टी का प्रकार',

    addGaveTitle: 'आपने दिए (उधार)',
    addGotTitle: 'आपको मिले (जमा)',
    amountLabel: 'राशि (₹)',
    amountPlaceholder: 'राशि दर्ज करें',
    noteLabel: 'विवरण / नोट',
    notePlaceholder: 'जैसे: बिल #104, दूध सप्लाई, नकद प्राप्त',
    dateLabel: 'तारीख',
    attachBillPhoto: 'बिल की फोटो जोड़ें (वैकल्पिक)',
    changeBillPhoto: 'बिल की फोटो बदलें',
    removePhoto: 'हटाएं',
    compressingPhoto: 'फोटो तैयार हो रही है...',

    daybookTitle: 'डेबुक (आज का हिसाब)',
    today: 'आज',
    totalGave: 'कुल दिए',
    totalGot: 'कुल मिले',
    entriesCount: 'एंट्रीज़',
    noDaybookEntries: 'इस तारीख को कोई एंट्री नहीं',
    noDaybookHint: 'किसी भी पार्टी की इस दिन की सभी एंट्रीज़ यहां दिखेंगी।',

    moreTitle: 'अधिक और सेटिंग्स',
    languageTitle: 'भाषा / Language / ભાષા',
    languageDesc: 'खाताबुक और व्हाट्सएप रिमाइंडर की भाषा चुनें।',
    reportsAndBackup: 'एक्सपोर्ट, बैकअप और रीस्टोर',
    exportCsvTitle: 'Excel / CSV एक्सपोर्ट',
    exportCsvDesc: 'सभी पार्टियों और एंट्रीज़ को Excel CSV में डाउनलोड करें।',
    exportCsvBtn: 'CSV एक्सपोर्ट',
    backupJsonTitle: 'पूरा डेटा बैकअप',
    backupJsonDesc: 'अपने फोन या कंप्यूटर में JSON बैकअप सेव करें।',
    backupJsonBtn: 'बैकअप डाउनलोड',
    restoreJsonTitle: 'बैकअप से रीस्टोर करें',
    restoreJsonDesc: 'पहले से सेव खाताबुक JSON बैकअप फाइल चुनें।',
    restoreJsonBtn: 'बैकअप रीस्टोर',
    cloudSyncTitle: 'Firebase क्लाउड सिंक',
    cloudSyncConnected: 'Google क्लाउड से सिंक और ऑफलाइन उपलब्ध',
    cloudSyncLocal: 'दूसरे फोन पर सिंक करने के लिए Google से साइन इन करें',
    signInSync: 'सिंक के लिए साइन इन',
    signOut: 'साइन आउट',
    securityTitle: 'PIN लॉक और सुरक्षा',
    lockNow: 'खाताबुक लॉक करें',
    changePin: 'फोन और PIN रीसेट करें',
    registeredPhone: 'रजिस्टर्ड मोबाइल',
    installAppTitle: 'ऐप इंस्टॉल करें (PWA)',
    installAppDesc: 'तेज़ और ऑफलाइन उपयोग के लिए होम स्क्रीन पर जोड़ें।',

    setupTitle: 'अपना खाताबुक सुरक्षित करें',
    setupSubtitle: 'अपने उधार खाते की सुरक्षा के लिए मोबाइल नंबर और 4-अंकों का PIN सेट करें।',
    unlockTitle: '4-अंकों का PIN दर्ज करें',
    unlockSubtitle: 'खाताबुक खोलने के लिए PIN डालें',
    mobileNumberLabel: 'मोबाइल नंबर (+91)',
    createPinLabel: '4-अंकों का PIN बनाएं',
    enterPinLabel: '4-अंकों का PIN',
    createPinBtn: 'PIN सेट करें और खोलें',
    wrongPinError: 'गलत PIN। कृपया फिर से कोशिश करें।',
    invalidPhoneError: 'सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
    invalidPinError: '4 अंकों का नंबर PIN दर्ज करें।',
    forgotPin: 'PIN रीसेट करें?',
    resetPinPrompt: 'PIN रीसेट करने पर आप नया नंबर और PIN सेट कर सकते हैं। आपका डेटा सुरक्षित रहेगा।',
    resetPinConfirm: 'PIN रीसेट करें',

    toastPartyAdded: 'पार्टी जोड़ दी गई।',
    toastPartyUpdated: 'पार्टी अपडेट हो गई।',
    toastPartyDeleted: 'पार्टी हटा दी गई।',
    toastEntrySaved: 'एंट्री सेव हो गई।',
    toastEntryDeleted: 'एंट्री हटा दी गई।',
    toastCsvExported: 'Excel/CSV डाउनलोड हो गया।',
    toastBackupSaved: 'बैकअप फाइल डाउनलोड हो गई।',
    toastBackupRestored: 'बैकअप सफलतापूर्वक रीस्टोर हो गया।',
    toastPdfShared: 'PDF स्टेटमेंट शेयर के लिए तैयार है।',
    toastPdfDownloaded: 'PDF स्टेटमेंट डाउनलोड हो गया।',
    toastPinCreated: 'PIN सेट हो गया। खाताबुक में स्वागत है।',
    toastLocked: 'खाताबुक लॉक हो गया।',
    toastWhatsAppOpening: 'WhatsApp रिमाइंडर खुल रहा है...',
  },

  gu: {
    appName: 'ખાતાબુક',
    tagline: 'ડિજિટલ ઉધાર અને હિસાબ-કિતાબ',
    orderBook: 'ઓર્ડર બુક',
    backToOrderBook: 'ઓર્ડર બુક પર પાછા જાઓ',

    navParties: 'પાર્ટીઓ',
    navDaybook: 'ડેબુક',
    navMore: 'વધુ',

    customers: 'ગ્રાહકો',
    suppliers: 'સપ્લાયર્સ',
    youWillGet: 'તમારે લેવાના',
    youWillGive: 'તમારે આપવાના',
    settled: 'હિસાબ પૂરો',
    netBalance: 'કુલ બાકી',

    searchPlaceholder: 'નામ અથવા ફોન નંબરથી શોધો...',
    addCustomer: 'ગ્રાહક ઉમેરો',
    addSupplier: 'સપ્લાયર ઉમેરો',
    noPartiesTitle: 'હજી કોઈ પાર્ટી નથી',
    noPartiesHint: 'ઉધાર હિસાબ શરૂ કરવા માટે ગ્રાહક અથવા સપ્લાયર ઉમેરો.',
    noSearchMatches: 'કોઈ પાર્ટી મળી નથી',
    clearSearch: 'દૂર કરો',

    back: 'પાછા',
    youGave: 'તમે આપ્યા',
    youGot: 'તમને મળ્યા',
    remind: 'રિમાઇન્ડર',
    pdfStatement: 'PDF',
    entriesHeader: 'એન્ટ્રીઓ',
    balShort: 'બાકી',
    noEntriesYet: 'હજી કોઈ એન્ટ્રી નથી',
    noEntriesHint: 'વ્યવહાર નોંધવા માટે નીચે "તમે આપ્યા" અથવા "તમને મળ્યા" દબાવો.',
    viewBill: 'બિલ',
    billPhoto: 'બિલનો ફોટો',
    editParty: 'પાર્ટી સુધારો',
    deleteParty: 'પાર્ટી કાઢો',
    confirmDeleteParty: 'શું આ પાર્ટી અને તેની બધી એન્ટ્રીઓ કાઢી નાખવી છે?',
    confirmDeleteEntry: 'શું આ એન્ટ્રી કાઢી નાખવી છે?',
    confirm: 'કાઢી નાખો',
    cancel: 'રદ કરો',
    delete: 'કાઢો',
    save: 'સેવ કરો',
    edit: 'સુધારો',

    addPartyTitleCustomer: 'નવો ગ્રાહક ઉમેરો',
    addPartyTitleSupplier: 'નવો સપ્લાયર ઉમેરો',
    editPartyTitle: 'પાર્ટી વિગત સુધારો',
    partyNameLabel: 'પાર્ટીનું નામ',
    partyNamePlaceholder: 'દા.ત. રાજેશ પટેલ, અંબિકા ડેરી',
    phoneLabel: 'મોબાઇલ નંબર',
    phonePlaceholder: '10 અંકનો મોબાઇલ નંબર',
    partyTypeLabel: 'પાર્ટીનો પ્રકાર',

    addGaveTitle: 'તમે આપ્યા (ઉધાર)',
    addGotTitle: 'તમને મળ્યા (જમા)',
    amountLabel: 'રકમ (₹)',
    amountPlaceholder: 'રકમ દાખલ કરો',
    noteLabel: 'વિગત / નોંધ',
    notePlaceholder: 'દા.ત. બિલ #104, દૂધ સપ્લાય, રોકડ મળ્યા',
    dateLabel: 'તારીખ',
    attachBillPhoto: 'બિલનો ફોટો જોડો (મરજિયાત)',
    changeBillPhoto: 'બિલનો ફોટો બદલો',
    removePhoto: 'દૂર કરો',
    compressingPhoto: 'ફોટો તૈયાર થઈ રહ્યો છે...',

    daybookTitle: 'ડેબુક (આજનો હિસાબ)',
    today: 'આજ',
    totalGave: 'કુલ આપ્યા',
    totalGot: 'કુલ મળ્યા',
    entriesCount: 'એન્ટ્રીઓ',
    noDaybookEntries: 'આ તારીખે કોઈ એન્ટ્રી નથી',
    noDaybookHint: 'કોઈપણ પાર્ટીની આ દિવસની બધી એન્ટ્રીઓ અહીં દેખાશે.',

    moreTitle: 'વધુ અને સેટિંગ્સ',
    languageTitle: 'ભાષા / Language / भाषा',
    languageDesc: 'ખાતાબુક અને વોટ્સએપ રિમાઇન્ડરની ભાષા પસંદ કરો.',
    reportsAndBackup: 'એક્સપોર્ટ, બેકઅપ અને રીસ્ટોર',
    exportCsvTitle: 'Excel / CSV એક્સપોર્ટ',
    exportCsvDesc: 'બધી પાર્ટીઓ અને એન્ટ્રીઓ Excel CSV તરીકે ડાઉનલોડ કરો.',
    exportCsvBtn: 'CSV એક્સપોર્ટ',
    backupJsonTitle: 'સંપૂર્ણ ડેટા બેકઅપ',
    backupJsonDesc: 'તમારા ફોન અથવા કમ્પ્યુટરમાં JSON બેકઅપ સેવ કરો.',
    backupJsonBtn: 'બેકઅપ ડાઉનલોડ',
    restoreJsonTitle: 'બેકઅપમાંથી રીસ્ટોર કરો',
    restoreJsonDesc: 'અગાઉ સેવ કરેલી ખાતાબુક JSON બેકઅપ ફાઇલ પસંદ કરો.',
    restoreJsonBtn: 'બેકઅપ રીસ્ટોર',
    cloudSyncTitle: 'Firebase ક્લાઉડ સિંક',
    cloudSyncConnected: 'Google ક્લાઉડ સાથે સિંક અને ઓફલાઇન ઉપલબ્ધ',
    cloudSyncLocal: 'બીજા ફોનમાં સિંક કરવા Google થી સાઇન ઇન કરો',
    signInSync: 'સિંક માટે સાઇન ઇન',
    signOut: 'સાઇન આઉટ',
    securityTitle: 'PIN લોક અને સુરક્ષા',
    lockNow: 'ખાતાબુક લોક કરો',
    changePin: 'ફોન અને PIN રીસેટ કરો',
    registeredPhone: 'રજિસ્ટર્ડ મોબાઇલ',
    installAppTitle: 'એપ ઇન્સ્ટોલ કરો (PWA)',
    installAppDesc: 'ઝડપી અને ઓફલાઇન ઉપયોગ માટે હોમ સ્ક્રીન પર ઉમેરો.',

    setupTitle: 'તમારું ખાતાબુક સુરક્ષિત કરો',
    setupSubtitle: 'તમારા ઉધાર ખાતાની સુરક્ષા માટે મોબાઇલ નંબર અને 4-અંકનો PIN બનાવો.',
    unlockTitle: '4-અંકનો PIN દાખલ કરો',
    unlockSubtitle: 'ખાતાબુક ખોલવા માટે PIN દાખલ કરો',
    mobileNumberLabel: 'મોબાઇલ નંબર (+91)',
    createPinLabel: '4-અંકનો PIN બનાવો',
    enterPinLabel: '4-અંકનો PIN',
    createPinBtn: 'PIN સેટ કરો અને ખોલો',
    wrongPinError: 'ખોટો PIN. કૃપા કરીને ફરી પ્રયાસ કરો.',
    invalidPhoneError: 'માન્ય 10 અંકનો મોબાઇલ નંબર દાખલ કરો.',
    invalidPinError: '4 અંકનો નંબર PIN દાખલ કરો.',
    forgotPin: 'PIN રીસેટ કરવો છે?',
    resetPinPrompt: 'PIN રીસેટ કરવાથી તમે નવો નંબર અને PIN સેટ કરી શકશો. તમારો ડેટા સુરક્ષિત રહેશે.',
    resetPinConfirm: 'PIN રીસેટ કરો',

    toastPartyAdded: 'પાર્ટી ઉમેરાઈ ગઈ.',
    toastPartyUpdated: 'પાર્ટી અપડેટ થઈ ગઈ.',
    toastPartyDeleted: 'પાર્ટી કાઢી નાખવામાં આવી.',
    toastEntrySaved: 'એન્ટ્રી સેવ થઈ ગઈ.',
    toastEntryDeleted: 'એન્ટ્રી કાઢી નાખવામાં આવી.',
    toastCsvExported: 'Excel/CSV ડાઉનલોડ થયું.',
    toastBackupSaved: 'બેકઅપ ફાઇલ ડાઉનલોડ થઈ.',
    toastBackupRestored: 'બેકઅપ સફળતાપૂર્વક રીસ્ટોર થયું.',
    toastPdfShared: 'PDF સ્ટેટમેન્ટ શેર કરવા માટે તૈયાર છે.',
    toastPdfDownloaded: 'PDF સ્ટેટમેન્ટ ડાઉનલોડ થયું.',
    toastPinCreated: 'PIN સેટ થઈ ગયો. ખાતાબુકમાં સ્વાગત છે.',
    toastLocked: 'ખાતાબુક લોક થયું.',
    toastWhatsAppOpening: 'WhatsApp રિમાઇન્ડર ખુલી રહ્યું છે...',
  },
};

export const LANG_OPTIONS: { code: KhatabookLang; label: string; shortLabel: string }[] = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'hi', label: 'हिंदी', shortLabel: 'हिं' },
  { code: 'gu', label: 'ગુજરાતી', shortLabel: 'ગુજ' },
];
