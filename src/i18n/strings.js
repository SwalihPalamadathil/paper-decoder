export const STRINGS = {
  en: {
    appName: 'Paper Decoder',
    tagline: 'Simple explanations for bills, bank letters, and government notices.',
    languageLabel: 'Explain in',
    langEnglish: 'English',
    langMalayalam: 'മലയാളം',
    takePhotoBtn: 'Take photo',
    chooseGalleryBtn: 'Choose from gallery',
    preparingPhoto: 'Preparing photo…',
    dropHint: 'On a computer, you can drag and drop up to 5 photos (JPEG, PNG, WebP) or 1 PDF (up to 5 pages).',
    dropActiveHint: 'Drop your photos or PDF here to preview.',
    homePrivacyNote: 'Your photo is sent to Google AI to read it. Do not upload private papers.',
    previewTitle: 'Check your photo',
    previewHint: 'Make sure words, dates, and numbers are upright and easy to read.',
    previewAlt: 'Selected document photo preview',
    previewPageAlt: 'Page {n} preview',
    pageCounter: 'Showing page {current} of {total}. Check all pages before sending.',
    pagesListLabel: 'Document pages',
    selectPageLabel: 'View page {n}',
    moveLeftLabel: 'Move page {n} left',
    moveRightLabel: 'Move page {n} right',
    moveLeftTitle: 'Move left',
    moveRightTitle: 'Move right',
    removePageLabel: 'Remove page {n}',
    removePageTitle: 'Remove page',
    addPageBtn: 'Add page',
    pagesLimitNote: '{count} of {max} photos added',
    pdfPreviewHint: 'Ready to read this PDF document (up to 5 pages).',
    pdfPageCount: '{count} page(s)',
    pdfPageCountUnknown: 'Up to 5 pages will be read',
    explainBtn: 'Explain this paper',
    sendingBtn: 'Sending…',
    rotateBtn: 'Rotate',
    retakeBtn: 'Retake',
    chooseAnotherBtn: 'Choose another',
    warningHeading: 'Photo quality check',
    warningDark: 'This photo looks a bit dark. More light usually gives better results.',
    warningBlurry: 'This photo looks slightly blurry. Retake it holding the phone steady if text is hard to read.',
    warningContinueNote: 'You can still continue and explain this photo.',
    loadingTitle: 'Reading your paper…',
    loadingHint: 'This usually takes a few seconds.',
    resultTitle: 'Simple explanation',
    sectionType: 'What this is',
    sectionSender: 'From',
    sectionWarnings: 'Warnings and scam signs',
    sectionActions: 'What you should do',
    sectionLastDate: 'Last date',
    sectionAmount: 'Amount to pay',
    sectionSummary: 'Explanation',
    sectionOtherDetails: 'Other dates and amounts',
    otherDatesHeading: 'Dates found',
    otherAmountsHeading: 'Amounts found',
    unclearInlineLabel: 'Unclear — check on the original paper:',
    datePassed: 'Passed',
    dateToday: 'Today',
    dateOneDayLeft: '1 day left',
    dateDaysLeft: '{days} days left',
    notFound: 'Not found',
    noActions: 'No action needed from this paper.',
    checkOriginalNote: 'AI can make mistakes. Check the original paper.',
    copyBtn: 'Copy result',
    shareBtn: 'Share',
    copiedMsg: 'Copied. ID and account numbers are left out.',
    shareCopiedFallback: 'Sharing is not available here. Result copied instead.',
    copyFailedMsg: 'Could not copy. Please select the text manually.',
    decodeAnotherBtn: 'Decode another paper',
    tryAgainBtn: 'Try again',
    readAloudHeading: 'Read aloud',
    playBtn: 'Play',
    resumeBtn: 'Resume',
    pauseBtn: 'Pause',
    stopBtn: 'Stop',
    slowSpeedBtn: 'Slow speed',
    readOrderNote: 'Reads only the explanation.',
    noExplanationToRead: 'No explanation text available to read aloud.',
    speechNotSupported: 'Read aloud is not supported on this browser.',
    malayalamVoiceMissing:
      'No Malayalam voice is installed on this phone or browser. We do not read Malayalam with an English voice.',
    malayalamTtsSuggestion:
      'If you want, we can add an optional server voice for Malayalam later.',
    privacyNote: 'Your photo is sent securely to be explained and is never stored.',
    disclaimer: 'AI can make mistakes. Check the original paper.',
    errorTitle: 'Could not explain this photo',
    errors: {
      NOT_A_DOCUMENT: {
        title: 'This does not look like a document',
        message:
          'Please take a photo of a bill, bank letter, receipt, or government notice.',
      },
      UNREADABLE_PHOTO: {
        title: 'The photo is too blurry to read',
        message:
          'Hold the camera steady in bright light, avoid shadows or glare, and try again.',
      },
      FILE_TOO_LARGE: {
        title: 'This photo is too large',
        message:
          'Maximum file size is 10 MB. Please choose a smaller photo or take a new photo directly.',
      },
      IMAGE_TOO_SMALL: {
        title: 'This photo is too small to read',
        message:
          'Please use a clearer photo that is at least 600 pixels on its longest side.',
      },
      HEIC_NOT_SUPPORTED: {
        title: 'HEIC photos are not supported',
        message:
          'Please convert it to JPEG, PNG, or WebP. On iPhone, open Settings → Camera → Formats → Most Compatible, or take a screenshot of the photo and upload the screenshot.',
      },
      MULTIPLE_FILES: {
        title: 'Too many files selected',
        message:
          'You can upload up to 5 photos of one document, or 1 PDF (up to 5 pages).',
      },
      TOO_MANY_PAGES: {
        title: 'Too many pages',
        message:
          'Maximum 5 pages are allowed per document. Please remove extra pages or split the PDF.',
      },
      PDF_TOO_LARGE: {
        title: 'This PDF is too large',
        message:
          'Please upload a PDF under 2.8 MB, or take clear photos of the pages instead.',
      },
      INVALID_PDF: {
        title: 'Could not read this PDF',
        message:
          'This file does not look like a valid PDF. Please try another file or take clear photos of the pages.',
      },
      MIXED_FILE_TYPES: {
        title: 'Choose photos or a PDF',
        message:
          'Please upload either photos (up to 5) or a single PDF — not both together.',
      },
      NETWORK_ERROR: {
        title: 'No internet connection',
        message:
          'We could not reach the server. Check your internet connection and try again.',
      },
      API_LIMIT: {
        title: 'Service limit reached',
        message:
          'Too many requests right now. Please wait a minute and try again.',
      },
      TIMEOUT: {
        title: 'This took too long',
        message:
          'The connection timed out. Please try again with a steady internet connection.',
      },
      UNSUPPORTED_IMAGE: {
        title: 'This file type is not supported',
        message:
          'Please use a JPEG, PNG, or WebP image. If you have a PDF or another format, take a clear photo or screenshot of the page first.',
      },
      SERVER_CONFIG_ERROR: {
        title: 'Service is not ready',
        message:
          'The server is missing its API key setup. Please check the configuration.',
      },
      SERVER_ERROR: {
        title: 'Something went wrong',
        message:
          'We could not read this paper right now. Please try again in a moment.',
      },
    },
  },
  ml: {
    appName: 'Paper Decoder',
    tagline: 'ബില്ലുകൾ, ബാങ്ക് കത്തുകൾ, സർക്കാർ നോട്ടീസുകൾ എന്നിവ ലളിതമായി മനസ്സിലാക്കാം.',
    languageLabel: 'വിശദീകരിക്കേണ്ട ഭാഷ',
    langEnglish: 'English',
    langMalayalam: 'മലയാളം',
    takePhotoBtn: 'ഫോട്ടോ എടുക്കുക',
    chooseGalleryBtn: 'ഗാലറിയിൽ നിന്ന് തിരഞ്ഞെടുക്കുക',
    preparingPhoto: 'ഫോട്ടോ തയ്യാറാക്കുന്നു…',
    dropHint: 'കമ്പ്യൂട്ടറിൽ 5 വരെ ഫോട്ടോകൾ (JPEG, PNG, WebP) അല്ലെങ്കിൽ 1 PDF (പരമാവധി 5 പേജ്) ഇവിടെ ഇടാം.',
    dropActiveHint: 'കാണുന്നതിനായി ഫോട്ടോകളോ PDF-ഓ ഇവിടെ വിടുക.',
    homePrivacyNote: 'ഫോട്ടോ വായിക്കാൻ Google AI-ലേക്ക് അയയ്ക്കും. സ്വകാര്യ രേഖകൾ അപ്‌ലോഡ് ചെയ്യരുത്.',
    previewTitle: 'ഫോട്ടോ പരിശോധിക്കുക',
    previewHint: 'അക്ഷരങ്ങളും തീയതികളും തുകകളും നേരെയും വ്യക്തമായും കാണുന്നുണ്ടെന്ന് ഉറപ്പാക്കുക.',
    previewAlt: 'തിരഞ്ഞെടുത്ത രേഖയുടെ ഫോട്ടോ',
    previewPageAlt: 'പേജ് {n} പ്രിവ്യൂ',
    pageCounter: 'പേജ് {current} / {total} കാണിക്കുന്നു. അയക്കുന്നതിന് മുമ്പ് എല്ലാ പേജുകളും പരിശോധിക്കുക.',
    pagesListLabel: 'രേഖയുടെ പേജുകൾ',
    selectPageLabel: 'പേജ് {n} കാണുക',
    moveLeftLabel: 'പേജ് {n} ഇടത്തോട്ട് മാറ്റുക',
    moveRightLabel: 'പേജ് {n} വലത്തോട്ട് മാറ്റുക',
    moveLeftTitle: 'ഇടത്തോട്ട്',
    moveRightTitle: 'വലത്തോട്ട്',
    removePageLabel: 'പേജ് {n} നീക്കം ചെയ്യുക',
    removePageTitle: 'നീക്കം ചെയ്യുക',
    addPageBtn: 'പേജ് ചേർക്കുക',
    pagesLimitNote: '{count} / {max} ഫോട്ടോകൾ ചേർത്തു',
    pdfPreviewHint: 'ഈ PDF രേഖ വായിക്കാൻ തയ്യാറാണ് (പരമാവധി 5 പേജ്).',
    pdfPageCount: '{count} പേജ്',
    pdfPageCountUnknown: 'പരമാവധി 5 പേജ് വരെ വായിക്കും',
    explainBtn: 'ഈ പേപ്പർ വിശദീകരിക്കുക',
    sendingBtn: 'അയക്കുന്നു…',
    rotateBtn: 'തിരിക്കുക',
    retakeBtn: 'വീണ്ടും എടുക്കുക',
    chooseAnotherBtn: 'മറ്റൊന്ന് തിരഞ്ഞെടുക്കുക',
    warningHeading: 'ഫോട്ടോയുടെ വ്യക്തത പരിശോധന',
    warningDark: 'ഈ ഫോട്ടോയ്ക്ക് വെളിച്ചം കുറവായി തോന്നുന്നു. നല്ല വെളിച്ചത്തിൽ വീണ്ടും എടുക്കുന്നത് നന്നായിരിക്കും.',
    warningBlurry: 'ഈ ഫോട്ടോയ്ക്ക് വ്യക്തത കുറവായി തോന്നുന്നു. അക്ഷരങ്ങൾ വായിക്കാൻ പ്രയാസമാണെങ്കിൽ ക്യാമറ അനക്കാതെ വീണ്ടും എടുക്കുക.',
    warningContinueNote: 'നിങ്ങൾക്ക് വേണമെങ്കിൽ ഈ ഫോട്ടോയുമായി തുടരാം.',
    loadingTitle: 'പേപ്പർ വായിക്കുന്നു…',
    loadingHint: 'സാധാരണയായി കുറച്ച് നിമിഷങ്ങൾ മാത്രമേ എടുക്കൂ.',
    resultTitle: 'ലളിതമായ വിശദീകരണം',
    sectionType: 'ഇത് എന്താണ്',
    sectionSender: 'അയച്ചത്',
    sectionWarnings: 'മുന്നറിയിപ്പുകളും തട്ടിപ്പ് സൂചനകളും',
    sectionActions: 'നിങ്ങൾ ചെയ്യേണ്ടത്',
    sectionLastDate: 'അവസാന തീയതി',
    sectionAmount: 'അടയ്ക്കേണ്ട തുക',
    sectionSummary: 'വിശദീകരണം',
    sectionOtherDetails: 'മറ്റ് തീയതികളും തുകകളും',
    otherDatesHeading: 'കണ്ടെത്തിയ തീയതികൾ',
    otherAmountsHeading: 'കണ്ടെത്തിയ തുകകൾ',
    unclearInlineLabel: 'വ്യക്തമല്ല — യഥാർത്ഥ പേപ്പറിൽ പരിശോധിക്കുക:',
    datePassed: 'കഴിഞ്ഞു',
    dateToday: 'ഇന്ന്',
    dateOneDayLeft: '1 ദിവസം ബാക്കി',
    dateDaysLeft: '{days} ദിവസം ബാക്കി',
    notFound: 'കണ്ടെത്തിയില്ല',
    noActions: 'ഈ പേപ്പറിൽ പ്രത്യേകിച്ച് ഒന്നും ചെയ്യാനില്ല.',
    checkOriginalNote: 'AI-ക്ക് തെറ്റുകൾ പറ്റാം. യഥാർത്ഥ പേപ്പർ പരിശോധിക്കുക.',
    copyBtn: 'കോപ്പി ചെയ്യുക',
    shareBtn: 'ഷെയർ ചെയ്യുക',
    copiedMsg: 'കോപ്പി ചെയ്തു. തിരിച്ചറിയൽ / അക്കൗണ്ട് നമ്പറുകൾ ഒഴിവാക്കിയിട്ടുണ്ട്.',
    shareCopiedFallback: 'ഈ ഉപകരണത്തിൽ ഷെയർ സൗകര്യം ലഭ്യമല്ല. പകരം കോപ്പി ചെയ്തു.',
    copyFailedMsg: 'കോപ്പി ചെയ്യാനായില്ല. ദയവായി നേരിട്ട് തിരഞ്ഞെടുത്ത് കോപ്പി ചെയ്യുക.',
    decodeAnotherBtn: 'മറ്റൊരു പേപ്പർ പരിശോധിക്കുക',
    tryAgainBtn: 'വീണ്ടും ശ്രമിക്കുക',
    readAloudHeading: 'വായിച്ചു കേൾക്കുക',
    playBtn: 'കേൾക്കുക',
    resumeBtn: 'തുടരുക',
    pauseBtn: 'നിർത്തിവയ്ക്കുക',
    stopBtn: 'നിർത്തുക',
    slowSpeedBtn: 'പതുക്കെ കേൾക്കുക',
    readOrderNote: 'വിശദീകരണം മാത്രമേ വായിക്കൂ.',
    noExplanationToRead: 'വായിച്ചു കേൾക്കാൻ വിശദീകരണം ലഭ്യമല്ല.',
    speechNotSupported: 'ഈ ബ്രൗസറിൽ വായിച്ചു കേൾക്കാനുള്ള സൗകര്യം ഇല്ല.',
    malayalamVoiceMissing:
      'ഈ ഫോണിലോ ബ്രൗസറിലോ മലയാളം ശബ്ദം (voice) ഇല്ല. മലയാളം ഇംഗ്ലീഷ് ശബ്ദത്തിൽ വായിക്കില്ല.',
    malayalamTtsSuggestion:
      'വേണമെങ്കിൽ പിന്നീട് സെർവർ വഴിയുള്ള മലയാളം ശബ്ദം (TTS) ചേർക്കാവുന്നതാണ്.',
    privacyNote: 'ഫോട്ടോ വിശദീകരിക്കാൻ മാത്രമാണ് അയക്കുന്നത്, ഒരിടത്തും സൂക്ഷിക്കുന്നില്ല.',
    disclaimer: 'AI-ക്ക് തെറ്റുകൾ പറ്റാം. യഥാർത്ഥ പേപ്പർ പരിശോധിക്കുക.',
    errorTitle: 'ഈ ഫോട്ടോ വിശദീകരിക്കാനായില്ല',
    errors: {
      NOT_A_DOCUMENT: {
        title: 'ഇത് ഒരു പേപ്പറോ രേഖയോ അല്ല',
        message:
          'ദയവായി ഒരു ബിൽ, ബാങ്ക് കത്ത്, രസീത്, അല്ലെങ്കിൽ സർക്കാർ നോട്ടീസിന്റെ ഫോട്ടോ എടുക്കുക.',
      },
      UNREADABLE_PHOTO: {
        title: 'ഫോട്ടോയ്ക്ക് വ്യക്തത കുറവാണ്',
        message:
          'നല്ല വെളിച്ചത്തിൽ, നിഴലും തിളക്കവും ഇല്ലാതെ ക്യാമറ അനക്കാതെ വീണ്ടും ഫോട്ടോ എടുക്കുക.',
      },
      FILE_TOO_LARGE: {
        title: 'ഫോട്ടോയ്ക്ക് വലിപ്പം കൂടുതലാണ്',
        message:
          'പരമാവധി 10 MB വരെയുള്ള ഫോട്ടോ മാത്രമേ സ്വീകരിക്കൂ. ദയവായി വലിപ്പം കുറഞ്ഞ ഫോട്ടോ തിരഞ്ഞെടുക്കുക.',
      },
      IMAGE_TOO_SMALL: {
        title: 'ഫോട്ടോയുടെ വലിപ്പം വളരെ കുറവാണ്',
        message:
          'വ്യക്തമായി വായിക്കാൻ നീളമേറിയ വശത്ത് കുറഞ്ഞത് 600 പിക്സൽ എങ്കിലും ഉള്ള ഫോട്ടോ ഉപയോഗിക്കുക.',
      },
      HEIC_NOT_SUPPORTED: {
        title: 'HEIC ഫോട്ടോകൾ പിന്തുണയ്ക്കുന്നില്ല',
        message:
          'ദയവായി JPEG, PNG, അല്ലെങ്കിൽ WebP ആക്കി മാറ്റുക. iPhone-ൽ Settings → Camera → Formats → Most Compatible തിരഞ്ഞെടുക്കുക, അല്ലെങ്കിൽ ഫോട്ടോയുടെ സ്ക്രീൻഷോട്ട് എടുത്ത് അപ്‌ലോഡ് ചെയ്യുക.',
      },
      MULTIPLE_FILES: {
        title: 'കൂടുതൽ ഫയലുകൾ തിരഞ്ഞെടുത്തു',
        message:
          'ഒരു രേഖയുടെ പരമാവധി 5 ഫോട്ടോകൾ, അല്ലെങ്കിൽ 1 PDF (പരമാവധി 5 പേജ്) മാത്രം അപ്‌ലോഡ് ചെയ്യുക.',
      },
      TOO_MANY_PAGES: {
        title: 'പേജുകൾ കൂടുതലാണ്',
        message:
          'ഒരു രേഖയിൽ പരമാവധി 5 പേജുകൾ മാത്രമേ അനുവദിക്കൂ. അധിക പേജുകൾ ഒഴിവാക്കുക അല്ലെങ്കിൽ PDF വിഭജിക്കുക.',
      },
      PDF_TOO_LARGE: {
        title: 'ഈ PDF-ന് വലിപ്പം കൂടുതലാണ്',
        message:
          '2.8 MB-ൽ താഴെയുള്ള PDF അപ്‌ലോഡ് ചെയ്യുക, അല്ലെങ്കിൽ പേജുകളുടെ വ്യക്തമായ ഫോട്ടോകൾ എടുക്കുക.',
      },
      INVALID_PDF: {
        title: 'ഈ PDF വായിക്കാനായില്ല',
        message:
          'ഇത് ശരിയായ PDF ഫയലായി തോന്നുന്നില്ല. മറ്റൊരു ഫയൽ ഉപയോഗിക്കുക അല്ലെങ്കിൽ പേജുകളുടെ ഫോട്ടോകൾ എടുക്കുക.',
      },
      MIXED_FILE_TYPES: {
        title: 'ഫോട്ടോകളോ PDF-ഓ തിരഞ്ഞെടുക്കുക',
        message:
          'ഫോട്ടോകളും PDF-ഉം ഒരുമിച്ച് അപ്‌ലോഡ് ചെയ്യാനാവില്ല. ഒന്നുകിൽ 5 വരെ ഫോട്ടോകൾ അല്ലെങ്കിൽ 1 PDF തിരഞ്ഞെടുക്കുക.',
      },
      NETWORK_ERROR: {
        title: 'ഇന്റർനെറ്റ് കണക്ഷൻ ഇല്ല',
        message:
          'സെർവറുമായി ബന്ധപ്പെടാനായില്ല. നിങ്ങളുടെ ഇന്റർനെറ്റ് പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
      },
      API_LIMIT: {
        title: 'സേവന പരിധി കഴിഞ്ഞു',
        message:
          'ഇപ്പോൾ കൂടുതൽ അഭ്യർത്ഥനകളുണ്ട്. കുറച്ച് സമയം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.',
      },
      TIMEOUT: {
        title: 'കൂടുതൽ സമയമെടുത്തു',
        message:
          'കണക്ഷൻ സമയം കഴിഞ്ഞു. നല്ല ഇന്റർനെറ്റ് കണക്ഷനോടുകൂടി വീണ്ടും ശ്രമിക്കുക.',
      },
      UNSUPPORTED_IMAGE: {
        title: 'ഈ ഫോട്ടോ ഫയൽ പിന്തുണയ്ക്കുന്നില്ല',
        message:
          'ദയവായി JPEG, PNG, അല്ലെങ്കിൽ WebP ഫോട്ടോ ഉപയോഗിക്കുക. PDF അല്ലെങ്കിൽ മറ്റൊരു ഫയൽ ആണെങ്കിൽ പേജിന്റെ വ്യക്തമായ ഫോട്ടോയോ സ്ക്രീൻഷോട്ടോ എടുക്കുക.',
      },
      SERVER_CONFIG_ERROR: {
        title: 'സേവനം സജ്ജമായിട്ടില്ല',
        message:
          'സെർവറിൽ API കീ സജ്ജീകരിച്ചിട്ടില്ല. ദയവായി ക്രമീകരണം പരിശോധിക്കുക.',
      },
      SERVER_ERROR: {
        title: 'ഒരു പിശക് സംഭവിച്ചു',
        message:
          'ഇപ്പോൾ ഈ പേപ്പർ വായിക്കാനായില്ല. ദയവായി അൽപ്പസമയം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.',
      },
    },
  },
};
