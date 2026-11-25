/**
 * NutriScan AI — Centralised Translation Dictionary
 * Supported locales: en (English), hi (Hindi), mr (Marathi)
 *
 * Rules:
 *  - Technical model names, scientific terms, and original product labels are NOT translated.
 *  - Original ingredient declarations are never modified.
 *  - Only consumer-facing UI text is translated here.
 */

export type Locale = 'en' | 'hi' | 'mr';

export interface Translations {
  // Navigation
  nav: {
    dashboard: string;
    scanner: string;
    ingredients: string;
    comparison: string;
    alternatives: string;
    assistant: string;
    history: string;
    saved: string;
    insights: string;
    profile: string;
    settings: string;
    adminConsole: string;
    signOut: string;
    yourProfile: string;
    preferences: string;
  };

  // Common buttons
  buttons: {
    findAlternatives: string;
    compare: string;
    search: string;
    clear: string;
    viewDetails: string;
    backToScanner: string;
    tryAnotherBarcode: string;
    ask: string;
    addProduct: string;
    swap: string;
    viewNutritionBreakdown: string;
  };

  // Analysis page
  analysis: {
    title: string;
    novaClassification: string;
    riskScreening: string;
    ingredientIntelligence: string;
    assistant: string;
    modelProbability: string;
    uncalibratedSoftmax: string;
    classProbabilities: string;
    modelLimitations: string;
    shapAttribution: string;
    missingFeatures: string;
    noAlternativeFound: string;
  };

  // Alternatives page
  alternatives: {
    title: string;
    subtitle: string;
    targetProduct: string;
    enterBarcode: string;
    barcodeOrName: string;
    novaFilter: string;
    searching: string;
    foundAlternatives: string;
    noAlternatives: string;
    noAlternativesDesc: string;
    whyBetter: string;
    nutriments: string;
    dataSourceNote: string;
    enterProductFirst: string;
    improvementScore: string;
  };

  // Comparison page
  comparison: {
    title: string;
    subtitle: string;
    product1Label: string;
    product2Label: string;
    enterBarcode: string;
    searchByBarcodeOrName: string;
    fetchProduct: string;
    comparingProducts: string;
    nutrientComparison: string;
    per100g: string;
    per100ml: string;
    perServing: string;
    lower: string;
    higher: string;
    notAvailable: string;
    summary: string;
    summaryDesc: string;
    removeProduct: string;
    nutrients: {
      energy: string;
      carbohydrates: string;
      sugars: string;
      protein: string;
      totalFat: string;
      saturatedFat: string;
      sodium: string;
      dietaryFiber: string;
      salt: string;
      cholesterol: string;
    };
    contextNote: string;
    selectBothProducts: string;
  };

  // NOVA descriptions
  nova: {
    learnTitle: string;
    learnSubtitle: string;
    predictionDisclaimer: string;
    examplesDisclaimer: string;
    groups: {
      1: { label: string; explanation: string; examples: string };
      2: { label: string; explanation: string; examples: string };
      3: { label: string; explanation: string; examples: string };
      4: { label: string; explanation: string; examples: string };
    };
  };

  // Risk levels
  risk: {
    low: string;
    moderate: string;
    high: string;
    elevatesRisk: string;
    favorable: string;
  };

  // General
  general: {
    loading: string;
    error: string;
    notDeclared: string;
    dataSource: string;
    liveDataML: string;
    crowdsourced: string;
    verified: string;
    notVerified: string;
    brand: string;
    category: string;
    barcode: string;
    servingSize: string;
  };
}

const en: Translations = {
  nav: {
    dashboard: 'Dashboard',
    scanner: 'Smart Scanner',
    ingredients: 'Ingredients AI',
    comparison: 'Comparison',
    alternatives: 'Alternatives',
    assistant: 'AI Assistant',
    history: 'Scan History',
    saved: 'Saved Products',
    insights: 'Health Insights',
    profile: 'Profile',
    settings: 'Settings',
    adminConsole: 'Admin Console',
    signOut: 'Sign Out',
    yourProfile: 'Your Profile',
    preferences: 'Preferences',
  },
  buttons: {
    findAlternatives: 'Find Healthier Substitutes',
    compare: 'Compare',
    search: 'Search',
    clear: 'Clear',
    viewDetails: 'View Details',
    backToScanner: 'Back to Scanner',
    tryAnotherBarcode: 'Try Another Barcode',
    ask: 'Ask',
    addProduct: 'Add Product',
    swap: 'Swap',
    viewNutritionBreakdown: 'View Nutrition Breakdown',
  },
  analysis: {
    title: 'Nutritional Risk Analysis & Explainable Intelligence',
    novaClassification: 'ML Nutritional Risk & NOVA Classification',
    riskScreening: 'WHO / UK FSA Nutritional Risk Screening',
    ingredientIntelligence: 'Ingredient Intelligence & Additive Breakdown',
    assistant: 'NutriScan Assistant (Contextual Product Q&A)',
    modelProbability: 'Model Probability',
    uncalibratedSoftmax: 'Uncalibrated Softmax',
    classProbabilities: 'Class Probabilities',
    modelLimitations: 'Model Limitations',
    shapAttribution: 'SHAP Feature Attribution',
    missingFeatures: 'Missing Features',
    noAlternativeFound: 'ML prediction is currently unavailable.',
  },
  alternatives: {
    title: 'Find Healthier Alternatives',
    subtitle: 'Search by barcode or product name to find healthier substitutes from our verified dataset.',
    targetProduct: 'Target Product',
    enterBarcode: 'Enter barcode or product name',
    barcodeOrName: 'Barcode or product name',
    novaFilter: 'Show alternatives up to NOVA group',
    searching: 'Searching for alternatives...',
    foundAlternatives: 'Healthier alternatives found',
    noAlternatives: 'No suitable alternatives found',
    noAlternativesDesc:
      'No products with a lower processing level were found in the dataset for this product. This may mean the product is already minimally processed, or no closely matched alternatives are available in our current dataset of 7,301 records.',
    whyBetter: 'Why this may be a better choice',
    nutriments: 'Key Nutrients (per 100g)',
    dataSourceNote: 'Data Source',
    enterProductFirst: 'Enter a barcode or product name above to find healthier alternatives.',
    improvementScore: 'Improvement Score',
  },
  comparison: {
    title: 'Side-by-Side Product Comparison',
    subtitle: 'Compare two products across energy, macronutrients, and key nutritional values.',
    product1Label: 'Product A',
    product2Label: 'Product B',
    enterBarcode: 'Enter barcode',
    searchByBarcodeOrName: 'Search by barcode or product name',
    fetchProduct: 'Look Up Product',
    comparingProducts: 'Comparing products...',
    nutrientComparison: 'Nutrient Comparison',
    per100g: 'per 100g',
    per100ml: 'per 100ml',
    perServing: 'per serving',
    lower: 'Lower',
    higher: 'Higher',
    notAvailable: 'Not Available',
    summary: 'Comparison Summary',
    summaryDesc:
      'Lower values are not always healthier — context matters. For example, higher protein and fibre are generally beneficial, while lower saturated fat, sodium and sugar are often preferred. Consider your personal health goals.',
    removeProduct: 'Remove',
    nutrients: {
      energy: 'Energy (kcal)',
      carbohydrates: 'Carbohydrates (g)',
      sugars: 'Sugars (g)',
      protein: 'Protein (g)',
      totalFat: 'Total Fat (g)',
      saturatedFat: 'Saturated Fat (g)',
      sodium: 'Sodium (mg)',
      dietaryFiber: 'Dietary Fiber (g)',
      salt: 'Salt (g)',
      cholesterol: 'Cholesterol (mg)',
    },
    contextNote:
      'Note: Lower values are not automatically healthier for every nutrient. Protein and fibre benefit from higher values. Always consider your individual dietary needs.',
    selectBothProducts: 'Select both products to see a comparison.',
  },
  nova: {
    learnTitle: 'Learn About NOVA Classification',
    learnSubtitle:
      'NOVA is a food classification system that groups foods by the extent and purpose of their processing. The examples below are illustrative — individual products may differ based on their actual ingredients.',
    predictionDisclaimer:
      'This is a machine learning model prediction based on nutritional values. It is not a verified NOVA classification. The official NOVA group of a product must be determined by reviewing its full ingredient list.',
    examplesDisclaimer:
      'Examples are illustrative only. Products should not be classified solely by their name — the actual ingredient list determines the NOVA group.',
    groups: {
      1: {
        label: 'NOVA 1 — Unprocessed or Minimally Processed Foods',
        explanation:
          'Natural foods or foods that have undergone minimal processing such as drying, cooling, boiling, or pasteurisation, with no added substances.',
        examples: 'Fresh fruits, vegetables, plain milk, plain grains, plain meat, eggs and nuts.',
      },
      2: {
        label: 'NOVA 2 — Processed Culinary Ingredients',
        explanation:
          'Substances obtained from NOVA 1 foods or from nature by processes such as pressing, refining, grinding or milling. Commonly used in home cooking to prepare meals.',
        examples: 'Vegetable oils, butter, sugar, salt, flour and dried spices.',
      },
      3: {
        label: 'NOVA 3 — Processed Foods',
        explanation:
          'Foods made by adding salt, sugar, oil or other NOVA 2 substances to NOVA 1 foods to make them more durable or palatable.',
        examples: 'Traditional bread, cheese, canned fish or vegetables, cured meats and salted nuts.',
      },
      4: {
        label: 'NOVA 4 — Ultra-Processed Foods',
        explanation:
          'Industrial formulations that often contain many ingredients and additives — such as colourings, emulsifiers, flavourings and preservatives — not commonly used in home cooking.',
        examples: 'Many soft drinks, packaged snacks, instant noodles, processed breakfast cereals and fast food.',
      },
    },
  },
  risk: {
    low: 'Low',
    moderate: 'Moderate',
    high: 'High',
    elevatesRisk: 'Elevates Risk',
    favorable: 'Favorable',
  },
  general: {
    loading: 'Loading...',
    error: 'An error occurred.',
    notDeclared: 'Not declared',
    dataSource: 'Data Source',
    liveDataML: 'Live Data & ML',
    crowdsourced: 'Crowdsourced',
    verified: 'Verified',
    notVerified: 'Not Verified',
    brand: 'Brand',
    category: 'Category',
    barcode: 'Barcode',
    servingSize: 'Serving Size',
  },
};

const hi: Translations = {
  nav: {
    dashboard: 'डैशबोर्ड',
    scanner: 'स्मार्ट स्कैनर',
    ingredients: 'सामग्री AI',
    comparison: 'तुलना',
    alternatives: 'विकल्प',
    assistant: 'AI सहायक',
    history: 'स्कैन इतिहास',
    saved: 'सहेजे गए उत्पाद',
    insights: 'स्वास्थ्य अंतर्दृष्टि',
    profile: 'प्रोफ़ाइल',
    settings: 'सेटिंग्स',
    adminConsole: 'व्यवस्थापक कंसोल',
    signOut: 'साइन आउट',
    yourProfile: 'आपकी प्रोफ़ाइल',
    preferences: 'प्राथमिकताएँ',
  },
  buttons: {
    findAlternatives: 'स्वस्थ विकल्प खोजें',
    compare: 'तुलना करें',
    search: 'खोजें',
    clear: 'साफ करें',
    viewDetails: 'विवरण देखें',
    backToScanner: 'स्कैनर पर वापस',
    tryAnotherBarcode: 'दूसरा बारकोड आज़माएं',
    ask: 'पूछें',
    addProduct: 'उत्पाद जोड़ें',
    swap: 'अदला-बदली करें',
    viewNutritionBreakdown: 'पोषण विवरण देखें',
  },
  analysis: {
    title: 'पोषण जोखिम विश्लेषण और व्याख्यात्मक बुद्धिमत्ता',
    novaClassification: 'ML पोषण जोखिम और NOVA वर्गीकरण',
    riskScreening: 'WHO / UK FSA पोषण जोखिम स्क्रीनिंग',
    ingredientIntelligence: 'सामग्री विश्लेषण और एडिटिव ब्रेकडाउन',
    assistant: 'NutriScan सहायक (उत्पाद प्रश्नोत्तर)',
    modelProbability: 'मॉडल प्रायिकता',
    uncalibratedSoftmax: 'अनकैलिब्रेटेड Softmax',
    classProbabilities: 'वर्ग प्रायिकताएँ',
    modelLimitations: 'मॉडल सीमाएँ',
    shapAttribution: 'SHAP फीचर एट्रिब्यूशन',
    missingFeatures: 'अनुपलब्ध विशेषताएँ',
    noAlternativeFound: 'ML पूर्वानुमान अभी उपलब्ध नहीं है।',
  },
  alternatives: {
    title: 'स्वस्थ विकल्प खोजें',
    subtitle: 'हमारे सत्यापित डेटासेट से स्वस्थ विकल्प खोजने के लिए बारकोड या उत्पाद का नाम दर्ज करें।',
    targetProduct: 'लक्ष्य उत्पाद',
    enterBarcode: 'बारकोड या उत्पाद का नाम दर्ज करें',
    barcodeOrName: 'बारकोड या उत्पाद का नाम',
    novaFilter: 'NOVA समूह तक विकल्प दिखाएं',
    searching: 'विकल्प खोजे जा रहे हैं...',
    foundAlternatives: 'स्वस्थ विकल्प मिले',
    noAlternatives: 'कोई उपयुक्त विकल्प नहीं मिला',
    noAlternativesDesc:
      'इस उत्पाद के लिए डेटासेट में कम प्रसंस्करण स्तर वाले उत्पाद नहीं मिले। इसका मतलब यह हो सकता है कि उत्पाद पहले से ही न्यूनतम प्रसंस्कृत है, या हमारे वर्तमान 7,301 रिकॉर्ड के डेटासेट में कोई निकट मिलान उपलब्ध नहीं है।',
    whyBetter: 'यह बेहतर विकल्प क्यों हो सकता है',
    nutriments: 'प्रमुख पोषक तत्व (प्रति 100g)',
    dataSourceNote: 'डेटा स्रोत',
    enterProductFirst: 'स्वस्थ विकल्प खोजने के लिए ऊपर बारकोड या उत्पाद का नाम दर्ज करें।',
    improvementScore: 'सुधार स्कोर',
  },
  comparison: {
    title: 'उत्पाद तुलना (साथ-साथ)',
    subtitle: 'ऊर्जा, मैक्रोन्यूट्रिएंट्स और प्रमुख पोषण मूल्यों के आधार पर दो उत्पादों की तुलना करें।',
    product1Label: 'उत्पाद A',
    product2Label: 'उत्पाद B',
    enterBarcode: 'बारकोड दर्ज करें',
    searchByBarcodeOrName: 'बारकोड या उत्पाद नाम से खोजें',
    fetchProduct: 'उत्पाद देखें',
    comparingProducts: 'उत्पादों की तुलना हो रही है...',
    nutrientComparison: 'पोषक तत्व तुलना',
    per100g: 'प्रति 100g',
    per100ml: 'प्रति 100ml',
    perServing: 'प्रति सर्विंग',
    lower: 'कम',
    higher: 'अधिक',
    notAvailable: 'उपलब्ध नहीं',
    summary: 'तुलना सारांश',
    summaryDesc:
      'कम मान हमेशा स्वस्थ नहीं होते — संदर्भ महत्वपूर्ण है। उदाहरण के लिए, अधिक प्रोटीन और फाइबर आमतौर पर फायदेमंद होते हैं, जबकि संतृप्त वसा, सोडियम और चीनी कम होना अक्सर बेहतर होता है।',
    removeProduct: 'हटाएं',
    nutrients: {
      energy: 'ऊर्जा (kcal)',
      carbohydrates: 'कार्बोहाइड्रेट (g)',
      sugars: 'शर्करा (g)',
      protein: 'प्रोटीन (g)',
      totalFat: 'कुल वसा (g)',
      saturatedFat: 'संतृप्त वसा (g)',
      sodium: 'सोडियम (mg)',
      dietaryFiber: 'आहार फाइबर (g)',
      salt: 'नमक (g)',
      cholesterol: 'कोलेस्ट्रॉल (mg)',
    },
    contextNote:
      'ध्यान दें: हर पोषक तत्व के लिए कम मान स्वचालित रूप से स्वस्थ नहीं होते। प्रोटीन और फाइबर के उच्च मान लाभकारी होते हैं। हमेशा अपनी व्यक्तिगत आहार आवश्यकताओं पर विचार करें।',
    selectBothProducts: 'तुलना देखने के लिए दोनों उत्पाद चुनें।',
  },
  nova: {
    learnTitle: 'NOVA वर्गीकरण के बारे में जानें',
    learnSubtitle:
      'NOVA एक खाद्य वर्गीकरण प्रणाली है जो खाद्य पदार्थों को उनके प्रसंस्करण की सीमा और उद्देश्य के आधार पर वर्गीकृत करती है। नीचे दिए गए उदाहरण केवल उदाहरणात्मक हैं।',
    predictionDisclaimer:
      'यह पोषण मूल्यों पर आधारित ML मॉडल की भविष्यवाणी है। यह सत्यापित NOVA वर्गीकरण नहीं है। किसी उत्पाद का आधिकारिक NOVA समूह उसकी पूरी सामग्री सूची की समीक्षा करके निर्धारित किया जाना चाहिए।',
    examplesDisclaimer:
      'उदाहरण केवल उदाहरणात्मक हैं। उत्पादों को केवल उनके नाम के आधार पर वर्गीकृत नहीं किया जाना चाहिए।',
    groups: {
      1: {
        label: 'NOVA 1 — अप्रसंस्कृत या न्यूनतम प्रसंस्कृत खाद्य पदार्थ',
        explanation: 'प्राकृतिक खाद्य पदार्थ या ऐसे खाद्य पदार्थ जिनमें न्यूनतम प्रसंस्करण हुआ हो जैसे सुखाना, उबालना या पाश्चुरीकरण, बिना किसी अतिरिक्त पदार्थ के।',
        examples: 'ताजे फल, सब्जियाँ, सादा दूध, साबुत अनाज, सादा मांस, अंडे और मेवे।',
      },
      2: {
        label: 'NOVA 2 — प्रसंस्कृत पाक सामग्री',
        explanation: 'NOVA 1 खाद्य पदार्थों या प्रकृति से दबाने, परिष्करण, पीसने जैसी प्रक्रियाओं द्वारा प्राप्त पदार्थ। आमतौर पर घर में खाना पकाने में उपयोग किए जाते हैं।',
        examples: 'वनस्पति तेल, मक्खन, चीनी, नमक, आटा और सूखे मसाले।',
      },
      3: {
        label: 'NOVA 3 — प्रसंस्कृत खाद्य पदार्थ',
        explanation: 'NOVA 1 खाद्य पदार्थों में नमक, चीनी, तेल या अन्य NOVA 2 पदार्थ मिलाकर बनाए गए खाद्य पदार्थ, जो उन्हें अधिक टिकाऊ या स्वादिष्ट बनाते हैं।',
        examples: 'पारंपरिक रोटी, पनीर, डिब्बाबंद मछली या सब्जियाँ, और नमकीन मेवे।',
      },
      4: {
        label: 'NOVA 4 — अति-प्रसंस्कृत खाद्य पदार्थ',
        explanation: 'औद्योगिक फॉर्मूलेशन जिनमें अक्सर कई सामग्रियाँ और एडिटिव होते हैं जैसे रंग, इमल्सीफायर, स्वाद और परिरक्षक, जो घर में आमतौर पर उपयोग नहीं किए जाते।',
        examples: 'कई सॉफ्ट ड्रिंक, पैकेज्ड स्नैक्स, इंस्टेंट नूडल्स, प्रसंस्कृत नाश्ता अनाज और फास्ट फूड।',
      },
    },
  },
  risk: {
    low: 'कम',
    moderate: 'मध्यम',
    high: 'उच्च',
    elevatesRisk: 'जोखिम बढ़ाता है',
    favorable: 'अनुकूल',
  },
  general: {
    loading: 'लोड हो रहा है...',
    error: 'एक त्रुटि हुई।',
    notDeclared: 'घोषित नहीं',
    dataSource: 'डेटा स्रोत',
    liveDataML: 'लाइव डेटा और ML',
    crowdsourced: 'क्राउडसोर्स्ड',
    verified: 'सत्यापित',
    notVerified: 'असत्यापित',
    brand: 'ब्रांड',
    category: 'श्रेणी',
    barcode: 'बारकोड',
    servingSize: 'सर्विंग आकार',
  },
};

const mr: Translations = {
  nav: {
    dashboard: 'डॅशबोर्ड',
    scanner: 'स्मार्ट स्कॅनर',
    ingredients: 'घटक AI',
    comparison: 'तुलना',
    alternatives: 'पर्याय',
    assistant: 'AI सहाय्यक',
    history: 'स्कॅन इतिहास',
    saved: 'जतन केलेली उत्पादने',
    insights: 'आरोग्य अंतर्दृष्टी',
    profile: 'प्रोफाइल',
    settings: 'सेटिंग्ज',
    adminConsole: 'प्रशासक कन्सोल',
    signOut: 'साइन आउट',
    yourProfile: 'तुमची प्रोफाइल',
    preferences: 'प्राधान्ये',
  },
  buttons: {
    findAlternatives: 'निरोगी पर्याय शोधा',
    compare: 'तुलना करा',
    search: 'शोधा',
    clear: 'साफ करा',
    viewDetails: 'तपशील पहा',
    backToScanner: 'स्कॅनरवर परत',
    tryAnotherBarcode: 'दुसरा बारकोड वापरा',
    ask: 'विचारा',
    addProduct: 'उत्पाद जोडा',
    swap: 'अदलाबदल करा',
    viewNutritionBreakdown: 'पोषण तपशील पहा',
  },
  analysis: {
    title: 'पोषण धोका विश्लेषण आणि स्पष्टीकरणात्मक बुद्धिमत्ता',
    novaClassification: 'ML पोषण धोका आणि NOVA वर्गीकरण',
    riskScreening: 'WHO / UK FSA पोषण धोका तपासणी',
    ingredientIntelligence: 'घटक विश्लेषण आणि अॅडिटिव्ह तपशील',
    assistant: 'NutriScan सहाय्यक (उत्पाद प्रश्नोत्तरे)',
    modelProbability: 'मॉडेल संभाव्यता',
    uncalibratedSoftmax: 'अनकॅलिब्रेटेड Softmax',
    classProbabilities: 'वर्ग संभाव्यता',
    modelLimitations: 'मॉडेल मर्यादा',
    shapAttribution: 'SHAP वैशिष्ट्य एट्रिब्यूशन',
    missingFeatures: 'अनुपलब्ध वैशिष्ट्ये',
    noAlternativeFound: 'ML अंदाज सध्या उपलब्ध नाही.',
  },
  alternatives: {
    title: 'निरोगी पर्याय शोधा',
    subtitle: 'आमच्या सत्यापित डेटासेटमधून निरोगी पर्याय शोधण्यासाठी बारकोड किंवा उत्पादाचे नाव प्रविष्ट करा.',
    targetProduct: 'लक्ष्य उत्पाद',
    enterBarcode: 'बारकोड किंवा उत्पादाचे नाव प्रविष्ट करा',
    barcodeOrName: 'बारकोड किंवा उत्पादाचे नाव',
    novaFilter: 'NOVA गटापर्यंत पर्याय दाखवा',
    searching: 'पर्याय शोधत आहे...',
    foundAlternatives: 'निरोगी पर्याय सापडले',
    noAlternatives: 'कोणताही योग्य पर्याय सापडला नाही',
    noAlternativesDesc:
      'या उत्पादासाठी डेटासेटमध्ये कमी प्रक्रिया पातळी असलेले उत्पादे सापडले नाहीत. याचा अर्थ उत्पाद आधीच कमीत कमी प्रक्रिया केलेले असू शकते, किंवा आमच्या सध्याच्या 7,301 नोंदींच्या डेटासेटमध्ये जवळचे पर्याय उपलब्ध नाहीत.',
    whyBetter: 'हा चांगला पर्याय का असू शकतो',
    nutriments: 'मुख्य पोषक घटक (प्रति 100g)',
    dataSourceNote: 'डेटा स्रोत',
    enterProductFirst: 'निरोगी पर्याय शोधण्यासाठी वरील बारकोड किंवा उत्पादाचे नाव प्रविष्ट करा.',
    improvementScore: 'सुधारणा गुण',
  },
  comparison: {
    title: 'उत्पाद तुलना (बाजूने)',
    subtitle: 'ऊर्जा, मॅक्रोन्यूट्रिएंट्स आणि मुख्य पोषण मूल्यांद्वारे दोन उत्पादांची तुलना करा.',
    product1Label: 'उत्पाद A',
    product2Label: 'उत्पाद B',
    enterBarcode: 'बारकोड प्रविष्ट करा',
    searchByBarcodeOrName: 'बारकोड किंवा उत्पाद नावाने शोधा',
    fetchProduct: 'उत्पाद पहा',
    comparingProducts: 'उत्पादांची तुलना होत आहे...',
    nutrientComparison: 'पोषक घटक तुलना',
    per100g: 'प्रति 100g',
    per100ml: 'प्रति 100ml',
    perServing: 'प्रति सर्व्हिंग',
    lower: 'कमी',
    higher: 'जास्त',
    notAvailable: 'उपलब्ध नाही',
    summary: 'तुलना सारांश',
    summaryDesc:
      'कमी मूल्ये नेहमीच निरोगी नसतात — संदर्भ महत्त्वाचा आहे. उदाहरणार्थ, जास्त प्रथिने आणि फायबर सहसा फायदेशीर असतात, तर कमी संतृप्त चरबी, सोडियम आणि साखर अनेकदा चांगले असते.',
    removeProduct: 'काढा',
    nutrients: {
      energy: 'ऊर्जा (kcal)',
      carbohydrates: 'कर्बोदके (g)',
      sugars: 'साखर (g)',
      protein: 'प्रथिने (g)',
      totalFat: 'एकूण चरबी (g)',
      saturatedFat: 'संतृप्त चरबी (g)',
      sodium: 'सोडियम (mg)',
      dietaryFiber: 'आहार फायबर (g)',
      salt: 'मीठ (g)',
      cholesterol: 'कोलेस्टेरॉल (mg)',
    },
    contextNote:
      'टीप: प्रत्येक पोषक घटकासाठी कमी मूल्ये आपोआप निरोगी नसतात. प्रथिने आणि फायबरची जास्त मूल्ये फायदेशीर असतात. नेहमी तुमच्या वैयक्तिक आहाराच्या गरजा विचारात घ्या.',
    selectBothProducts: 'तुलना पाहण्यासाठी दोन्ही उत्पादे निवडा.',
  },
  nova: {
    learnTitle: 'NOVA वर्गीकरण जाणून घ्या',
    learnSubtitle:
      'NOVA ही एक अन्न वर्गीकरण प्रणाली आहे जी खाद्यपदार्थांना त्यांच्या प्रक्रियेच्या व्याप्ती आणि उद्देशानुसार गटबद्ध करते. खाली दिलेली उदाहरणे केवळ उदाहरणात्मक आहेत.',
    predictionDisclaimer:
      'हे पोषण मूल्यांवर आधारित ML मॉडेल अंदाज आहे. हे सत्यापित NOVA वर्गीकरण नाही. एखाद्या उत्पादाचा अधिकृत NOVA गट त्याच्या संपूर्ण घटक यादीचे पुनरावलोकन करून निर्धारित केला जावा.',
    examplesDisclaimer:
      'उदाहरणे केवळ उदाहरणात्मक आहेत. उत्पादांना केवळ त्यांच्या नावावरून वर्गीकृत करू नये.',
    groups: {
      1: {
        label: 'NOVA 1 — अप्रक्रिया केलेले किंवा किमान प्रक्रिया केलेले अन्न',
        explanation: 'नैसर्गिक अन्नपदार्थ किंवा किमान प्रक्रिया केलेले अन्नपदार्थ जसे वाळवणे, उकळणे किंवा पाश्चराइजेशन, कोणत्याही अतिरिक्त पदार्थांशिवाय.',
        examples: 'ताजी फळे, भाज्या, साधे दूध, संपूर्ण धान्य, साधे मांस, अंडी आणि काजू.',
      },
      2: {
        label: 'NOVA 2 — प्रक्रिया केलेले स्वयंपाकाचे घटक',
        explanation: 'NOVA 1 अन्नपदार्थांमधून किंवा निसर्गातून दाबणे, शुद्ध करणे, दळणे यांसारख्या प्रक्रियांद्वारे मिळवलेले पदार्थ. सामान्यतः घरगुती स्वयंपाकात वापरले जातात.',
        examples: 'भाजीपाला तेले, लोणी, साखर, मीठ, पीठ आणि वाळलेले मसाले.',
      },
      3: {
        label: 'NOVA 3 — प्रक्रिया केलेले अन्नपदार्थ',
        explanation: 'NOVA 1 अन्नपदार्थांमध्ये मीठ, साखर, तेल किंवा इतर NOVA 2 पदार्थ मिसळून बनवलेले अन्नपदार्थ, जे त्यांना अधिक टिकाऊ किंवा चवदार बनवतात.',
        examples: 'पारंपारिक ब्रेड, चीज, डब्बाबंद मासे किंवा भाज्या, आणि खारवलेले काजू.',
      },
      4: {
        label: 'NOVA 4 — अति-प्रक्रिया केलेले अन्नपदार्थ',
        explanation: 'औद्योगिक फॉर्म्युलेशन जे अनेकदा अनेक घटक आणि अॅडिटिव्ह असतात जसे रंग, इमल्सीफायर, फ्लेवरिंग आणि संरक्षक, जे घरगुती स्वयंपाकात सहसा वापरले जात नाहीत.',
        examples: 'अनेक शीतपेये, पॅकेज केलेले स्नॅक्स, इन्स्टंट नूडल्स, प्रक्रिया केलेले नाश्त्याचे धान्य आणि फास्ट फूड.',
      },
    },
  },
  risk: {
    low: 'कमी',
    moderate: 'मध्यम',
    high: 'उच्च',
    elevatesRisk: 'धोका वाढवतो',
    favorable: 'अनुकूल',
  },
  general: {
    loading: 'लोड होत आहे...',
    error: 'एक त्रुटी आली.',
    notDeclared: 'घोषित नाही',
    dataSource: 'डेटा स्रोत',
    liveDataML: 'लाइव्ह डेटा आणि ML',
    crowdsourced: 'क्राउडसोर्स्ड',
    verified: 'सत्यापित',
    notVerified: 'असत्यापित',
    brand: 'ब्रँड',
    category: 'श्रेणी',
    barcode: 'बारकोड',
    servingSize: 'सर्व्हिंग आकार',
  },
};

export const translationMap: Record<Locale, Translations> = { en, hi, mr };

export const localeNames: Record<Locale, string> = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी',
};
