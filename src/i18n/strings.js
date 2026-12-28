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
    dropHint: 'On a computer, you can also drag and drop one JPEG, PNG, or WebP photo here.',
    dropActiveHint: 'Drop your photo here to preview it.',
    tipsHeading: 'Tips for a clear photo',
    tipFlat: 'Flat paper',
    tipLight: 'Good light',
    tipWholePage: 'Whole page visible',
    homeHint: 'No account needed. Photos stay in memory only and are never saved.',
    previewTitle: 'Check your photo',
    previewHint: 'Make sure words, dates, and numbers are upright and easy to read.',
    previewAlt: 'Selected document photo preview',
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
    sectionActions: 'What you should do',
    sectionLastDate: 'Last date',
    sectionAmount: 'Amount',
    sectionSummary: 'Short explanation',
    notFound: 'Not found',
    noActions: 'No action needed from this paper.',
    unknownType: 'Document',
    noSummary: 'No summary available.',
    scanAnotherBtn: 'Explain another paper',
    tryAgainBtn: 'Try again',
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
        title: 'One photo at a time',
        message:
          'Please choose or drop only one photo at a time.',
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
    dropHint: 'കമ്പ്യൂട്ടറിൽ ഒരു JPEG, PNG, അല്ലെങ്കിൽ WebP ഫോട്ടോ ഇവിടെ ഡ്രാഗ് ചെയ്ത് ഇടാം.',
    dropActiveHint: 'ഫോട്ടോ കാണാൻ ഇവിടെ വിടുക.',
    tipsHeading: 'വ്യക്തമായ ഫോട്ടോയ്ക്ക് ശ്രദ്ധിക്കുക',
    tipFlat: 'പേപ്പർ നിരപ്പായി വയ്ക്കുക',
    tipLight: 'നല്ല വെളിച്ചം ഉണ്ടായിരിക്കുക',
    tipWholePage: 'മുഴുവൻ പേജും കാണണം',
    homeHint: 'ലോഗിൻ ആവശ്യമില്ല. ഫോട്ടോകൾ ഒരിടത്തും സേവ് ചെയ്യുന്നില്ല.',
    previewTitle: 'ഫോട്ടോ പരിശോധിക്കുക',
    previewHint: 'അക്ഷരങ്ങളും തീയതികളും തുകകളും നേരെയും വ്യക്തമായും കാണുന്നുണ്ടെന്ന് ഉറപ്പാക്കുക.',
    previewAlt: 'തിരഞ്ഞെടുത്ത രേഖയുടെ ഫോട്ടോ',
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
    sectionActions: 'നിങ്ങൾ ചെയ്യേണ്ടത്',
    sectionLastDate: 'അവസാന തീയതി',
    sectionAmount: 'തുക',
    sectionSummary: 'ചുരുക്കത്തിലുള്ള വിശദീകരണം',
    notFound: 'കണ്ടെത്തിയില്ല',
    noActions: 'ഈ പേപ്പറിൽ പ്രത്യേകിച്ച് ഒന്നും ചെയ്യാനില്ല.',
    unknownType: 'രേഖ',
    noSummary: 'വിശദീകരണം ലഭ്യമല്ല.',
    scanAnotherBtn: 'മറ്റൊരു പേപ്പർ പരിശോധിക്കുക',
    tryAgainBtn: 'വീണ്ടും ശ്രമിക്കുക',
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
        title: 'ഒരു സമയം ഒരു ഫോട്ടോ മാത്രം',
        message:
          'ദയവായി ഒരു സമയം ഒരു ഫോട്ടോ മാത്രം തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ഇവിടെ ഇടുക.',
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
