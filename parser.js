/**
 * parser.js — Multi-lingual Parser (Kannada, English, Kanglish) & Cross-Verification Engine
 * VegBudget Manager
 */

// Canonical Vegetable Master Dictionary (Kannada + Spelling Variants + English + Kanglish)
const CANONICAL_VEG = {
  // Brinjal
  'ಬದನೆಕಾಯಿ': { canonical: 'ಬದನೆಕಾಯಿ', en: 'Brinjal', defaultUnit: 'ಬ್ಯಾಗ್' },
  'badanekayi': { canonical: 'ಬದನೆಕಾಯಿ', en: 'Brinjal', defaultUnit: 'ಬ್ಯಾಗ್' },
  'badnekai': { canonical: 'ಬದನೆಕಾಯಿ', en: 'Brinjal', defaultUnit: 'ಬ್ಯಾಗ್' },
  'brinjal': { canonical: 'ಬದನೆಕಾಯಿ', en: 'Brinjal', defaultUnit: 'ಬ್ಯಾಗ್' },
  'eggplant': { canonical: 'ಬದನೆಕಾಯಿ', en: 'Brinjal', defaultUnit: 'ಬ್ಯಾಗ್' },

  // Bajji Chilli (check before generic chilli!)
  'ಬಜ್ಜಿ ಮೆಣಸಿನಕಾಯಿ': { canonical: 'ಬಜ್ಜಿ ಮೆಣಸಿನಕಾಯಿ', en: 'Bajji Chilli', defaultUnit: 'ಕೆಜಿ' },
  'ಬಜ್ಜಿಮೆಣಸಿನಕಾಯಿ': { canonical: 'ಬಜ್ಜಿ ಮೆಣಸಿನಕಾಯಿ', en: 'Bajji Chilli', defaultUnit: 'ಕೆಜಿ' },
  'bajji menasinakayi': { canonical: 'ಬಜ್ಜಿ ಮೆಣಸಿನಕಾಯಿ', en: 'Bajji Chilli', defaultUnit: 'ಕೆಜಿ' },
  'bajji mensinkai': { canonical: 'ಬಜ್ಜಿ ಮೆಣಸಿನಕಾಯಿ', en: 'Bajji Chilli', defaultUnit: 'ಕೆಜಿ' },
  'bajji chilli': { canonical: 'ಬಜ್ಜಿ ಮೆಣಸಿನಕಾಯಿ', en: 'Bajji Chilli', defaultUnit: 'ಕೆಜಿ' },

  // Green Chilli
  'ಮೆಣಸಿನಕಾಯಿ': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'ಹಸಿಮೆಣಸಿನಕಾಯಿ': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'menasinakayi': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'mensinkai': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'hasimenasinakayi': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'green chilli': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'chilli': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },
  'chili': { canonical: 'ಮೆಣಸಿನಕಾಯಿ', en: 'Green Chilli', defaultUnit: 'ಕೆಜಿ' },

  // Fenugreek (Methi)
  'ಮೆಂತೆ': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'ಮೇತೆ': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'ಮೆಂತ್ಯ': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'ಮೆಂತ್ಯ ಸೊಪ್ಪು': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'mente': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'menthe': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'menthya': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'methi': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },
  'fenugreek': { canonical: 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', en: 'Fenugreek (Methi)', defaultUnit: 'ಕಟ್ಟು' },

  // Coriander
  'ಕೋತಂಬರಿ': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಕೊತ್ತಂಬರಿ': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'kotambari': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'kothambari': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'kothmir': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'coriander': { canonical: 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', en: 'Coriander Leaves', defaultUnit: 'ಕಟ್ಟು' },

  // Spinach (Palak)
  'ಪಾಲಕ್': { canonical: 'ಪಾಲಕ್ ಸೊಪ್ಪು', en: 'Spinach', defaultUnit: 'ಕಟ್ಟು' },
  'ಪಾಲಕ್ ಸೊಪ್ಪು': { canonical: 'ಪಾಲಕ್ ಸೊಪ್ಪು', en: 'Spinach', defaultUnit: 'ಕಟ್ಟು' },
  'palak': { canonical: 'ಪಾಲಕ್ ಸೊಪ್ಪು', en: 'Spinach', defaultUnit: 'ಕಟ್ಟು' },
  'spinach': { canonical: 'ಪಾಲಕ್ ಸೊಪ್ಪು', en: 'Spinach', defaultUnit: 'ಕಟ್ಟು' },

  // Carrot
  'ಕ್ಯಾರೆಟ್': { canonical: 'ಕ್ಯಾರೆಟ್', en: 'Carrot', defaultUnit: 'ಕೆಜಿ' },
  'ಕ್ಯಾರಟ್': { canonical: 'ಕ್ಯಾರೆಟ್', en: 'Carrot', defaultUnit: 'ಕೆಜಿ' },
  'ಕ್ಯಾರೆಕ್ಟರ್': { canonical: 'ಕ್ಯಾರೆಟ್', en: 'Carrot', defaultUnit: 'ಕೆಜಿ', fuzzy: true },
  'carrot': { canonical: 'ಕ್ಯಾರೆಟ್', en: 'Carrot', defaultUnit: 'ಕೆಜಿ' },
  'kyaret': { canonical: 'ಕ್ಯಾರೆಟ್', en: 'Carrot', defaultUnit: 'ಕೆಜಿ' },

  // Tomato
  'ಟಮೊಟ': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಟಮೋಟ': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಟೊಮೊಟ': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಟೊಮೋಟ': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಟೊಮೇಟೊ': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಟೊಮ್ಯಾಟೊ': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'tamota': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'tomota': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },
  'tomato': { canonical: 'ಟೊಮ್ಯಾಟೊ', en: 'Tomato', defaultUnit: 'ಬ್ಯಾಗ್' },

  // Cucumber
  'ಸೋತಿಕಾಯಿ': { canonical: 'ಸೌತೆಕಾಯಿ', en: 'Cucumber', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಸೌತೆಕಾಯಿ': { canonical: 'ಸೌತೆಕಾಯಿ', en: 'Cucumber', defaultUnit: 'ಬ್ಯಾಗ್' },
  'sautekayi': { canonical: 'ಸೌತೆಕಾಯಿ', en: 'Cucumber', defaultUnit: 'ಬ್ಯಾಗ್' },
  'sotikayi': { canonical: 'ಸೌತೆಕಾಯಿ', en: 'Cucumber', defaultUnit: 'ಬ್ಯಾಗ್' },
  'soutekai': { canonical: 'ಸೌತೆಕಾಯಿ', en: 'Cucumber', defaultUnit: 'ಬ್ಯಾಗ್' },
  'cucumber': { canonical: 'ಸೌತೆಕಾಯಿ', en: 'Cucumber', defaultUnit: 'ಬ್ಯಾಗ್' },

  // Bottle Gourd
  'ಸೋರೆಕಾಯಿ': { canonical: 'ಸೋರೆಕಾಯಿ', en: 'Bottle Gourd', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಸೂರೆ ಕಾಯಿ': { canonical: 'ಸೋರೆಕಾಯಿ', en: 'Bottle Gourd', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಸೂರೆಕಾಯಿ': { canonical: 'ಸೋರೆಕಾಯಿ', en: 'Bottle Gourd', defaultUnit: 'ಬ್ಯಾಗ್' },
  'sorekayi': { canonical: 'ಸೋರೆಕಾಯಿ', en: 'Bottle Gourd', defaultUnit: 'ಬ್ಯಾಗ್' },
  'soorekayi': { canonical: 'ಸೋರೆಕಾಯಿ', en: 'Bottle Gourd', defaultUnit: 'ಬ್ಯಾಗ್' },
  'bottle gourd': { canonical: 'ಸೋರೆಕಾಯಿ', en: 'Bottle Gourd', defaultUnit: 'ಬ್ಯಾಗ್' },

  // Amaranth Leaves
  'ಅರ್ವಿ ಸೊಪ್ಪು': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಅರವಿ ಸೊಪ್ಪು': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಅರಿವೆ ಸೊಪ್ಪು': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'arive soppu': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'arvi soppu': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'aravi soppu': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'amaranth': { canonical: 'ಅರಿವೆ ಸೊಪ್ಪು', en: 'Amaranth Leaves', defaultUnit: 'ಕಟ್ಟು' },

  // Curry Leaves
  'ಕರಿಬೇವು': { canonical: 'ಕರಿಬೇವಿನ ಸೊಪ್ಪು', en: 'Curry Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಕರಿಬೇವಿನ ಸೊಪ್ಪು': { canonical: 'ಕರಿಬೇವಿನ ಸೊಪ್ಪು', en: 'Curry Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'karibevu': { canonical: 'ಕರಿಬೇವಿನ ಸೊಪ್ಪು', en: 'Curry Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'curry leaves': { canonical: 'ಕರಿಬೇವಿನ ಸೊಪ್ಪು', en: 'Curry Leaves', defaultUnit: 'ಕಟ್ಟು' },

  // Radish
  'ಮುಲಗಿ': { canonical: 'ಮೂಲಂಗಿ', en: 'Radish', defaultUnit: 'ಬ್ಯಾಗ್' },
  'ಮೂಲಂಗಿ': { canonical: 'ಮೂಲಂಗಿ', en: 'Radish', defaultUnit: 'ಬ್ಯಾಗ್' },
  'mulangi': { canonical: 'ಮೂಲಂಗಿ', en: 'Radish', defaultUnit: 'ಬ್ಯಾಗ್' },
  'moolangi': { canonical: 'ಮೂಲಂಗಿ', en: 'Radish', defaultUnit: 'ಬ್ಯಾಗ್' },
  'mulagi': { canonical: 'ಮೂಲಂಗಿ', en: 'Radish', defaultUnit: 'ಬ್ಯಾಗ್' },
  'radish': { canonical: 'ಮೂಲಂಗಿ', en: 'Radish', defaultUnit: 'ಬ್ಯಾಗ್' },

  // Mint Leaves
  'ಪುದಿನಾ': { canonical: 'ಪುದೀನಾ ಸೊಪ್ಪು', en: 'Mint Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಪುದೀನಾ': { canonical: 'ಪುದೀನಾ ಸೊಪ್ಪು', en: 'Mint Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'pudina': { canonical: 'ಪುದೀನಾ ಸೊಪ್ಪು', en: 'Mint Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'mint': { canonical: 'ಪುದೀನಾ ಸೊಪ್ಪು', en: 'Mint Leaves', defaultUnit: 'ಕಟ್ಟು' },

  // Dill Leaves
  'ಸಬ್ಬಸಿಗಿ': { canonical: 'ಸಬ್ಬಸಿಗೆ ಸೊಪ್ಪು', en: 'Dill Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'ಸಬ್ಬಸಿಗೆ': { canonical: 'ಸಬ್ಬಸಿಗೆ ಸೊಪ್ಪು', en: 'Dill Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'sabasigi': { canonical: 'ಸಬ್ಬಸಿಗೆ ಸೊಪ್ಪು', en: 'Dill Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'sabbasige': { canonical: 'ಸಬ್ಬಸಿಗೆ ಸೊಪ್ಪು', en: 'Dill Leaves', defaultUnit: 'ಕಟ್ಟು' },
  'dill': { canonical: 'ಸಬ್ಬಸಿಗೆ ಸೊಪ್ಪು', en: 'Dill Leaves', defaultUnit: 'ಕಟ್ಟು' },

  // Common additional vegetables
  'ಈರುಳ್ಳಿ': { canonical: 'ಈರುಳ್ಳಿ', en: 'Onion', defaultUnit: 'ಕೆಜಿ' },
  'eerulli': { canonical: 'ಈರುಳ್ಳಿ', en: 'Onion', defaultUnit: 'ಕೆಜಿ' },
  'onion': { canonical: 'ಈರುಳ್ಳಿ', en: 'Onion', defaultUnit: 'ಕೆಜಿ' },

  'ಆಲೂಗಡ್ಡೆ': { canonical: 'ಆಲೂಗಡ್ಡೆ', en: 'Potato', defaultUnit: 'ಕೆಜಿ' },
  'alugadde': { canonical: 'ಆಲೂಗಡ್ಡೆ', en: 'Potato', defaultUnit: 'ಕೆಜಿ' },
  'potato': { canonical: 'ಆಲೂಗಡ್ಡೆ', en: 'Potato', defaultUnit: 'ಕೆಜಿ' },

  'ಬೀನ್ಸ್': { canonical: 'ಬೀನ್ಸ್', en: 'Beans', defaultUnit: 'ಕೆಜಿ' },
  'beans': { canonical: 'ಬೀನ್ಸ್', en: 'Beans', defaultUnit: 'ಕೆಜಿ' },

  'ಶುಂಠಿ': { canonical: 'ಶುಂಠಿ', en: 'Ginger', defaultUnit: 'ಕೆಜಿ' },
  'shunti': { canonical: 'ಶುಂಠಿ', en: 'Ginger', defaultUnit: 'ಕೆಜಿ' },
  'ginger': { canonical: 'ಶುಂಠಿ', en: 'Ginger', defaultUnit: 'ಕೆಜಿ' },

  'ಬೆಳ್ಳುಳ್ಳಿ': { canonical: 'ಬೆಳ್ಳುಳ್ಳಿ', en: 'Garlic', defaultUnit: 'ಕೆಜಿ' },
  'bellulli': { canonical: 'ಬೆಳ್ಳುಳ್ಳಿ', en: 'Garlic', defaultUnit: 'ಕೆಜಿ' },
  'garlic': { canonical: 'ಬೆಳ್ಳುಳ್ಳಿ', en: 'Garlic', defaultUnit: 'ಕೆಜಿ' },

  'ಹೂಕೋಸು': { canonical: 'ಹೂಕೋಸು', en: 'Cauliflower', defaultUnit: 'ಕೆಜಿ' },
  'hukosu': { canonical: 'ಹೂಕೋಸು', en: 'Cauliflower', defaultUnit: 'ಕೆಜಿ' },
  'cauliflower': { canonical: 'ಹೂಕೋಸು', en: 'Cauliflower', defaultUnit: 'ಕೆಜಿ' },

  'ಎಲೆಕೋಸು': { canonical: 'ಎಲೆಕೋಸು', en: 'Cabbage', defaultUnit: 'ಕೆಜಿ' },
  'elekosu': { canonical: 'ಎಲೆಕೋಸು', en: 'Cabbage', defaultUnit: 'ಕೆಜಿ' },
  'cabbage': { canonical: 'ಎಲೆಕೋಸು', en: 'Cabbage', defaultUnit: 'ಕೆಜಿ' },

  'ಬೆಂಡೆಕಾಯಿ': { canonical: 'ಬೆಂಡೆಕಾಯಿ', en: 'Ladies Finger', defaultUnit: 'ಕೆಜಿ' },
  'bendekayi': { canonical: 'ಬೆಂಡೆಕಾಯಿ', en: 'Ladies Finger', defaultUnit: 'ಕೆಜಿ' },
  'ladies finger': { canonical: 'ಬೆಂಡೆಕಾಯಿ', en: 'Ladies Finger', defaultUnit: 'ಕೆಜಿ' },
  'okra': { canonical: 'ಬೆಂಡೆಕಾಯಿ', en: 'Ladies Finger', defaultUnit: 'ಕೆಜಿ' },

  'ನುಗ್ಗೆಕಾಯಿ': { canonical: 'ನುಗ್ಗೆಕಾಯಿ', en: 'Drumstick', defaultUnit: 'ಕಟ್ಟು' },
  'nuggekayi': { canonical: 'ನುಗ್ಗೆಕಾಯಿ', en: 'Drumstick', defaultUnit: 'ಕಟ್ಟು' },
  'drumstick': { canonical: 'ನುಗ್ಗೆಕಾಯಿ', en: 'Drumstick', defaultUnit: 'ಕಟ್ಟು' },

  'ಹಾಗಲಕಾಯಿ': { canonical: 'ಹಾಗಲಕಾಯಿ', en: 'Bitter Gourd', defaultUnit: 'ಕೆಜಿ' },
  'hagalakayi': { canonical: 'ಹಾಗಲಕಾಯಿ', en: 'Bitter Gourd', defaultUnit: 'ಕೆಜಿ' },
  'bitter gourd': { canonical: 'ಹಾಗಲಕಾಯಿ', en: 'Bitter Gourd', defaultUnit: 'ಕೆಜಿ' }
};

const DAY_KEYWORDS = [
  { name: 'ಸೋಮವಾರ', en: 'Monday', rx: /ಸೋಮವಾರ|ಸೋಮ(?=\s|$)|somavara|somvara|monday|\bmon\b/i },
  { name: 'ಮಂಗಳವಾರ', en: 'Tuesday', rx: /ಮಂಗಳವಾರ|ಮಂಗಳ(?=\s|$)|mangalavara|mangalvara|tuesday|\btue\b/i },
  { name: 'ಬುಧವಾರ', en: 'Wednesday', rx: /ಬುಧವಾರ|ಬುದುವಾರ|ಬುಧ(?=\s|$)|ಬುದು(?=\s|$)|budhavara|buduvara|wednesday|\bwed\b/i },
  { name: 'ಗುರುವಾರ', en: 'Thursday', rx: /ಗುರುವಾರ|ಗುರು(?=\s|$)|guruvara|thursday|\bthu\b/i },
  { name: 'ಶುಕ್ರವಾರ', en: 'Friday', rx: /ಶುಕ್ರವಾರ|ಶುಕ್ರ(?=\s|$)|shukravara|sukravara|friday|\bfri\b/i },
  { name: 'ಶನಿವಾರ', en: 'Saturday', rx: /ಶನಿವಾರ|ಶನಿ(?=\s|$)|shanivara|sanivara|saturday|\bsat\b/i },
  { name: 'ಭಾನುವಾರ', en: 'Sunday', rx: /ಭಾನುವಾರ|ಭಾನು(?=\s|$)|bhanuvara|banuvara|sunday|\bsun\b/i }
];

const UNIT_DISPLAY_EN = {
  'ಬ್ಯಾಗ್': 'Bag',
  'ಕೆಜಿ': 'Kg',
  'ಕಟ್ಟು': 'Bunch',
  'ಗ್ರಾಂ': 'Gram',
  'ಪೀಸ್': 'Piece',
  'ಲೀಟರ್': 'Litre'
};

function getDayDisplayName(dayObj, lang) {
  if (!dayObj) return '';
  if (lang === 'en') {
    return dayObj.dayEn || dayObj.day;
  }
  return dayObj.day;
}

function getUnitDisplay(unitKn, lang) {
  if (lang === 'en') {
    return UNIT_DISPLAY_EN[unitKn] || unitKn;
  }
  return unitKn;
}

/**
 * Detect whether the pasted message is Kannada, English, Kanglish (transliterated Kannada), or Mixed.
 */
function detectMessageLanguage(text) {
  const hasKannada = /[\u0C80-\u0CFF]/.test(text);
  const hasLatin = /[a-zA-Z]{2,}/.test(text);
  const kanglishRx = /\b(kottiddu|kottadu|kootida|dinanka|dinaka|ulididdu|ulike|baaki|kharchu|somavara|mangalavara|budhavara|guruvara|shukravara|shanivara|bhanuvara|badanekayi|menasinakayi|tamota|kotambari|soppu|kattu)\b/i;
  const hasKanglish = kanglishRx.test(text);

  if (hasKannada && !hasLatin) return 'kn';
  if (hasKannada && hasLatin) {
    // Notice Rs3.090 uses Rs, so check if substantial English words exist beyond Rs/Total
    const strippedRs = text.replace(/\bRs\.?/gi, '');
    if (/[a-zA-Z]{3,}/.test(strippedRs)) return 'mixed';
    return 'kn';
  }
  if (hasKanglish) return 'kanglish';
  return 'en';
}

/**
 * Parse currency / amount strings including Indian thousands dot notation like 3.090, 5.200, 3.500
 */
function parseAmount(valStr) {
  if (valStr === null || valStr === undefined) return 0;
  let s = valStr.toString().trim().replace(/[₹,\s]/g, '').replace(/^Rs\.?/i, '').replace(/^ರೂ\.?/i, '');
  if (/^\d+\.\d{3}$/.test(s)) {
    return parseFloat(s.replace('.', ''));
  }
  return parseFloat(s) || 0;
}

/**
 * Normalize unit string and report whether a typo/OCR fix was applied.
 */
function normalizeUnit(rawUnit) {
  if (!rawUnit) return { unit: '', typoFixed: false };
  const u = rawUnit.trim().toLowerCase();
  if (/^(ವಿಜಿ|ಈಜಿ)$/.test(u)) return { unit: 'ಕೆಜಿ', typoFixed: true, originalUnit: rawUnit.trim() };
  if (/^(ಬಾಗ್|ಬಗ್|ಬ್ಯಾಗ)$/.test(u)) return { unit: 'ಬ್ಯಾಗ್', typoFixed: false, originalUnit: rawUnit.trim() };
  if (/ಬ್ಯಾಗ್|ಬ್ಯಾಗ|ಬಾಗ್|ಬಗ್|bags?/.test(u)) return { unit: 'ಬ್ಯಾಗ್', typoFixed: false };
  if (/ಕೆಜಿ|ಕೆ\s*ಜಿ|ಕೆ\.ಜಿ|ವಿಜಿ|ಈಜಿ|kgs?|ಕಿಲೋ/.test(u)) return { unit: 'ಕೆಜಿ', typoFixed: false };
  if (/ಕಟ್ಟು|ಕಂತೆ|ಕಟು|kattu|katte|bunch(es)?/.test(u)) return { unit: 'ಕಟ್ಟು', typoFixed: false };
  if (/ಗ್ರಾಂ|gms?|grams?|\bg\b/.test(u)) return { unit: 'ಗ್ರಾಂ', typoFixed: false };
  if (/ಪೀಸ್|pcs|pieces?|ನಂ|nos?/.test(u)) return { unit: 'ಪೀಸ್', typoFixed: false };
  if (/ಲೀಟರ್|ltrs?|litres?|liters?/.test(u)) return { unit: 'ಲೀಟರ್', typoFixed: false };
  return { unit: rawUnit.trim(), typoFixed: false };
}

/**
 * Normalize vegetable name across Kannada, spelling variants, English, and Kanglish.
 */
function normalizeVegName(rawName) {
  if (!rawName) return { canonical: 'ಇತರೆ', en: 'Other', defaultUnit: 'ಕೆಜಿ', recognized: false, fuzzy: false };
  const clean = rawName.trim().replace(/^[\d\s.\-]+/, '').replace(/[\d\s.\-]+$/, '').trim();
  const cleanLower = clean.toLowerCase();

  // 1. Exact match
  for (const [key, val] of Object.entries(CANONICAL_VEG)) {
    if (clean === key || cleanLower === key.toLowerCase()) {
      return { ...val, recognized: true, fuzzy: !!val.fuzzy };
    }
  }
  // 2. Substring match (keys ordered with multi-word like Bajji Chilli before Chilli)
  for (const [key, val] of Object.entries(CANONICAL_VEG)) {
    if (cleanLower.includes(key.toLowerCase())) {
      return { ...val, recognized: true, fuzzy: !!val.fuzzy };
    }
  }
  // 3. Reverse partial match
  for (const [key, val] of Object.entries(CANONICAL_VEG)) {
    if (key.toLowerCase().includes(cleanLower) && cleanLower.length >= 3) {
      return { ...val, recognized: true, fuzzy: true };
    }
  }
  return { canonical: clean || 'ಇತರೆ', en: clean || 'Other', defaultUnit: 'ಕೆಜಿ', recognized: false, fuzzy: false };
}

/**
 * Identify semantic meaning of a financial line (Given / Remaining / Spent-Total / Date / Item)
 */
function detectSemanticType(line) {
  const isGiven = /(?:ಕೊಟ್ಟಿದ್ದು|ಕೂಟಿದ|ಕೊಟ್ಟದ್ದು|ಕೊಟ್ಟ\s*ಹಣ|ಮುಂಗಡ|kottiddu|kottadu|kootida|kotiddu|mungada|\bgiven\b|\badvance\b|\breceived\b)/i.test(line);
  const isRemainingStandalone = /^(?:ಉಳಿದಿದ್ದು|ಉಳಿಕೆ|ಬಾಕಿ|ulididdu|ulike|baaki|remaining|balance|left)\s*[:=\-]?\s*(?:Rs\.?|₹|ರೂ\.?)?\s*([\d.,]+)/i.test(line);
  const isBillTotal = /^(?:Rs\.?|₹|ರೂ\.?|Total|Grand\s*Total|Spent|Bill|ಒಟ್ಟು|ಖರ್ಚು|ಬಿಲ್|kharchu|ottu)\s*[:=\-]?\s*([\d.,]+)(.*)$/i.test(line);
  return { isGiven, isRemainingStandalone, isBillTotal };
}

/**
 * Parse a single vegetable item line with confidence scoring & reasons.
 */
function parseItemLine(line, defaultSheet = 'Daily Details') {
  // Must end with a price number
  const priceMatch = line.match(/(\d+(?:\.\d+)?)\s*$/);
  if (!priceMatch) return null;

  const price = parseAmount(priceMatch[1]);
  const rest = line.substring(0, line.length - priceMatch[0].length).trim();
  if (!rest) return null;

  let qty = 1;
  let qtyInferred = true;
  let unit = '';
  let unitInferred = true;
  let unitTypoFixed = false;
  let rawItemName = rest;

  // Check if starts with a number (quantity)
  const qtyMatch = rest.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (qtyMatch) {
    qty = parseFloat(qtyMatch[1]) || 1;
    qtyInferred = false;
    rawItemName = qtyMatch[2].trim();

    // Check for unit at beginning of rawItemName (Kannada, Kanglish, English)
    const unitMatch = rawItemName.match(/^(ಬ್ಯಾಗ್|ಬ್ಯಾಗ|ಬಾಗ್|ಬಗ್|ಕೆ\s*ಜಿ|ಕೆಜಿ|ವಿಜಿ|ಈಜಿ|ಕಟ್ಟು|ಕಂತೆ|ಗ್ರಾಂ|ಪೀಸ್|ಲೀಟರ್|bags?|kgs?|kattu|katte|bunch(?:es)?|grams?|gms?|pcs|pieces?|litres?|liters?|ltrs?)\s*(.*)$/i);
    if (unitMatch) {
      const normU = normalizeUnit(unitMatch[1]);
      unit = normU.unit;
      unitTypoFixed = normU.typoFixed;
      unitInferred = false;
      rawItemName = unitMatch[2].trim();
    }
  }

  // Normalize vegetable name
  const norm = normalizeVegName(rawItemName);
  if (!unit) {
    unit = norm.defaultUnit || 'ಕೆಜಿ';
  }

  // Compute confidence & verification reasons
  let confidence = 100;
  const verifyReasons = [];

  if (!norm.recognized) {
    confidence -= 40;
    verifyReasons.push(`Unrecognized item: "${rawItemName || rest}"`);
  } else if (norm.fuzzy) {
    confidence -= 25;
    verifyReasons.push(`Spelling corrected: "${rawItemName}" → "${norm.canonical}"`);
  }

  if (unitTypoFixed) {
    confidence -= 25;
    verifyReasons.push(`Unit typo normalized to "${unit}"`);
  }

  if (qtyInferred) {
    confidence -= 25;
    verifyReasons.push(`Quantity missing — assumed 1 ${unit}`);
  }

  if (price <= 0) {
    confidence -= 40;
    verifyReasons.push('Zero or invalid price');
  }

  confidence = Math.max(10, Math.min(100, confidence));
  const unitPrice = qty > 0 ? Math.round((price / qty) * 100) / 100 : price;

  return {
    id: 'it_' + Math.random().toString(36).slice(2, 9),
    raw: line,
    name: norm.canonical,
    englishName: norm.en,
    qty: qty,
    unit: unit,
    price: price,
    unitPrice: unitPrice,
    confidence: confidence,
    verified: confidence >= 80,
    skippedVerification: false,
    verifyReasons: verifyReasons,
    semanticRole: 'item',
    sheetName: defaultSheet
  };
}

/**
 * Date helpers: normalize parsed/edited dates to DD-MM-YYYY using system current month & year by default.
 */
function getSystemMonthYear() {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function buildDateString(dayVal, monthVal, yearVal) {
  const dStr = (dayVal === null || dayVal === undefined) ? '' : String(dayVal).trim();
  if (!dStr || dStr.toLowerCase() === 'none') return '';
  const dNum = parseInt(dStr, 10);
  if (isNaN(dNum) || dNum <= 0) return dStr;
  const sys = getSystemMonthYear();
  const mNum = parseInt(monthVal, 10) || sys.month;
  let yNum = parseInt(yearVal, 10) || sys.year;
  if (yNum < 100) yNum += 2000;
  return `${pad2(dNum)}-${pad2(mNum)}-${yNum}`;
}

function formatDateWithMonthYear(rawDate, defaultMonth, defaultYear) {
  if (!rawDate) return { formatted: '', explicitMY: false };
  const s = String(rawDate).trim();
  if (!s || s.toLowerCase() === 'none') return { formatted: '', explicitMY: false };

  const sys = getSystemMonthYear();
  const defM = parseInt(defaultMonth, 10) || sys.month;
  const defY = parseInt(defaultYear, 10) || sys.year;

  const parts = s.split(/[\-\/\.]/).filter(Boolean);
  if (parts.length === 1) {
    return { formatted: buildDateString(parts[0], defM, defY), explicitMY: false };
  }
  if (parts.length === 2) {
    return { formatted: buildDateString(parts[0], parts[1], defY), explicitMY: true };
  }
  if (parts.length >= 3) {
    // Handle YYYY-MM-DD as well as DD-MM-YYYY
    if (parts[0].length === 4) {
      return { formatted: buildDateString(parts[2], parts[1], parts[0]), explicitMY: true };
    }
    return { formatted: buildDateString(parts[0], parts[1], parts[2]), explicitMY: true };
  }
  return { formatted: s, explicitMY: false };
}

function parseDateParts(dateStr, defaultMonth, defaultYear) {
  const sys = getSystemMonthYear();
  const defM = parseInt(defaultMonth, 10) || sys.month;
  const defY = parseInt(defaultYear, 10) || sys.year;
  if (!dateStr || String(dateStr).trim().toLowerCase() === 'none') {
    return { day: '', month: defM, year: defY };
  }
  const parts = String(dateStr).trim().split(/[\-\/\.]/).filter(Boolean);
  if (parts.length === 1) {
    return { day: parts[0], month: defM, year: defY };
  }
  if (parts.length === 2) {
    return { day: parts[0], month: parseInt(parts[1], 10) || defM, year: defY };
  }
  if (parts[0].length === 4) {
    return { day: parts[2], month: parseInt(parts[1], 10) || defM, year: parseInt(parts[0], 10) || defY };
  }
  let yr = parseInt(parts[2], 10) || defY;
  if (yr < 100) yr += 2000;
  return { day: parts[0], month: parseInt(parts[1], 10) || defM, year: yr };
}

/**
 * Parse a complete Kannada / English / Kanglish purchase message.
 */
function parseKannadaMessage(text, options = {}) {
  const sys = getSystemMonthYear();
  const defMonth = parseInt(options.defaultMonth, 10) || sys.month;
  const defYear = parseInt(options.defaultYear, 10) || sys.year;
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  const days = [];
  const unparsedLines = [];
  let currentDay = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 1. Check if line starts a new Day
    let matchedDay = null;
    for (const dk of DAY_KEYWORDS) {
      if (dk.rx.test(line)) {
        matchedDay = dk;
        break;
      }
    }

    if (matchedDay) {
      if (currentDay) {
        finalizeDay(currentDay);
        days.push(currentDay);
      }

      currentDay = {
        id: 'day_' + Math.random().toString(36).slice(2, 9),
        day: matchedDay.name,
        dayEn: matchedDay.en,
        date: '',
        dateExplicitMY: false,
        givenAmount: 0,
        reportedBill: 0,
        reportedRemaining: null,
        remark: '',
        items: [],
        calculatedSpent: 0,
        balance: 0,
        billMismatch: false,
        remainingMismatch: false,
        defaultSheet: 'Daily Details',
        rawLines: [line]
      };

      // Extract Given Amount from this line (Kannada / Kanglish / English)
      const givenMatch = line.match(/(?:ಕೊಟ್ಟಿದ್ದು|ಕೂಟಿದ|ಕೊಟ್ಟದ್ದು|ಕೊಟ್ಟ\s*ಹಣ|ಮುಂಗಡ|kottiddu|kottadu|kootida|kotiddu|mungada|given|advance|received)\s*[:=\-]?\s*(?:Rs\.?|₹|ರೂ\.?)?\s*([\d.,]+)/i);
      if (givenMatch) {
        currentDay.givenAmount = parseAmount(givenMatch[1]);
      }

      // Extract Date from this line
      const dateMatch = line.match(/(?:ದಿನಾಂಕ|ದಿನಾಕ|ತಾರೀಕು|dinanka|dinaka|date)\s*[:=\-]?\s*(\d+(?:[\-\/]\d+)*)/i);
      if (dateMatch) {
        const fd = formatDateWithMonthYear(dateMatch[1], defMonth, defYear);
        currentDay.date = fd.formatted;
        currentDay.dateExplicitMY = fd.explicitMY;
      }
      continue;
    }

    if (!currentDay) {
      // Allow starting a section via standalone Date or Given line, or an item line without header
      const standAloneDateStart = line.match(/^(?:ದಿನಾಂಕ|ದಿನಾಕ|ತಾರೀಕು|dinanka|dinaka|date)\s*[:=\-]?\s*(\d+(?:[\-\/]\d+)*)(.*)$/i);
      const standAloneGivenStart = line.match(/^(?:ಕೊಟ್ಟಿದ್ದು|ಕೂಟಿದ|ಕೊಟ್ಟದ್ದು|ಕೊಟ್ಟ\s*ಹಣ|ಮುಂಗಡ|kottiddu|kottadu|kootida|given|advance)\s*[:=\-]?\s*(?:Rs\.?|₹|ರೂ\.?)?\s*([\d.,]+)(.*)$/i);
      if (standAloneDateStart || standAloneGivenStart || parseItemLine(line)) {
        const startFd = standAloneDateStart ? formatDateWithMonthYear(standAloneDateStart[1], defMonth, defYear) : { formatted: '', explicitMY: false };
        currentDay = {
          id: 'day_' + Math.random().toString(36).slice(2, 9),
          day: 'ದಿನ',
          dayEn: 'Entry',
          date: startFd.formatted,
          dateExplicitMY: startFd.explicitMY,
          givenAmount: standAloneGivenStart ? parseAmount(standAloneGivenStart[1]) : 0,
          reportedBill: 0,
          reportedRemaining: null,
          remark: '',
          items: [],
          calculatedSpent: 0,
          balance: 0,
          billMismatch: false,
          remainingMismatch: false,
          defaultSheet: 'Daily Details',
          rawLines: [line]
        };
        if (standAloneDateStart || standAloneGivenStart) {
          const dInline = line.match(/(?:ದಿನಾಂಕ|ದಿನಾಕ|ತಾರೀಕು|dinanka|dinaka|date)\s*[:=\-]?\s*(\d+(?:[\-\/]\d+)*)/i);
          if (dInline) {
            const fd = formatDateWithMonthYear(dInline[1], defMonth, defYear);
            currentDay.date = fd.formatted;
            currentDay.dateExplicitMY = fd.explicitMY;
          }
          const gInline = line.match(/(?:ಕೊಟ್ಟಿದ್ದು|ಕೂಟಿದ|ಕೊಟ್ಟದ್ದು|ಕೊಟ್ಟ\s*ಹಣ|ಮುಂಗಡ|kottiddu|kottadu|kootida|given|advance)\s*[:=\-]?\s*(?:Rs\.?|₹|ರೂ\.?)?\s*([\d.,]+)/i);
          if (gInline) currentDay.givenAmount = parseAmount(gInline[1]);
          continue;
        }
      } else {
        unparsedLines.push({ lineIndex: i + 1, raw: line, reason: 'Line appeared before any Day header' });
        continue;
      }
    } else {
      currentDay.rawLines.push(line);
    }

    // 2. Standalone Date line (e.g. "ದಿನಾಂಕ13" or "date 13")
    const standAloneDate = line.match(/^(?:ದಿನಾಂಕ|ದಿನಾಕ|ತಾರೀಕು|dinanka|dinaka|date)\s*[:=\-]?\s*(\d+(?:[\-\/]\d+)*)$/i);
    if (standAloneDate && !currentDay.date) {
      const fd = formatDateWithMonthYear(standAloneDate[1], defMonth, defYear);
      currentDay.date = fd.formatted;
      currentDay.dateExplicitMY = fd.explicitMY;
      continue;
    }

    // 3. Standalone Given line
    const standAloneGiven = line.match(/^(?:ಕೊಟ್ಟಿದ್ದು|ಕೂಟಿದ|ಕೊಟ್ಟದ್ದು|ಕೊಟ್ಟ\s*ಹಣ|ಮುಂಗಡ|kottiddu|kottadu|kootida|given|advance)\s*[:=\-]?\s*(?:Rs\.?|₹|ರೂ\.?)?\s*([\d.,]+)(.*)$/i);
    if (standAloneGiven) {
      currentDay.givenAmount = parseAmount(standAloneGiven[1]);
      if (standAloneGiven[2] && standAloneGiven[2].trim()) {
        currentDay.remark = (currentDay.remark ? currentDay.remark + ' | ' : '') + standAloneGiven[2].trim();
      }
      continue;
    }

    // 4. Standalone Remaining / Balance line
    const standAloneRemaining = line.match(/^(?:ಉಳಿದಿದ್ದು|ಉಳಿಕೆ|ಬಾಕಿ|ulididdu|ulike|baaki|remaining|balance|cash\s*left)\s*[:=\-]?\s*(?:Rs\.?|₹|ರೂ\.?)?\s*([\d.,]+)(.*)$/i);
    if (standAloneRemaining) {
      currentDay.reportedRemaining = parseAmount(standAloneRemaining[1]);
      if (standAloneRemaining[2] && standAloneRemaining[2].trim()) {
        currentDay.remark = (currentDay.remark ? currentDay.remark + ' | ' : '') + standAloneRemaining[2].trim();
      }
      continue;
    }

    // 5. Reported Bill / Spent Total line (e.g. "Rs3.090", "Rs5580 ನನ್ನ ಕೊಡುಗೆ ಉಳಿದಿದ್ದು", "Total 3200")
    const totalMatch = line.match(/^(?:Rs\.?|₹|ರೂ\.?|Total|Grand\s*Total|Spent|Bill|ಒಟ್ಟು|ಖರ್ಚು|ಬಿಲ್|kharchu|ottu)\s*[:=\-]?\s*([\d.,]+)(.*)$/i);
    if (totalMatch) {
      currentDay.reportedBill = parseAmount(totalMatch[1]);
      if (totalMatch[2] && totalMatch[2].trim()) {
        currentDay.remark = (currentDay.remark ? currentDay.remark + ' | ' : '') + totalMatch[2].trim();
      }
      continue;
    }

    // 6. Item line
    const itemObj = parseItemLine(line, currentDay.defaultSheet);
    if (itemObj) {
      currentDay.items.push(itemObj);
    } else {
      unparsedLines.push({
        lineIndex: i + 1,
        dayId: currentDay.id,
        dayName: currentDay.day,
        raw: line,
        reason: 'Could not recognize price, total, or day header'
      });
    }
  }

  if (currentDay) {
    finalizeDay(currentDay);
    days.push(currentDay);
  }

  return {
    days,
    unparsedLines,
    detectedLanguage: detectMessageLanguage(text)
  };
}

/**
 * Recalculate totals and cross-verification flags for a single day.
 */
function finalizeDay(day) {
  day.calculatedSpent = Math.round(day.items.reduce((s, it) => s + (parseFloat(it.price) || 0), 0) * 100) / 100;
  if (!day.reportedBill || day.reportedBill === 0) {
    day.reportedBill = day.calculatedSpent;
  }
  day.balance = Math.round((day.givenAmount - day.calculatedSpent) * 100) / 100;
  day.billMismatch = Math.abs(day.calculatedSpent - day.reportedBill) >= 0.5;
  day.remainingMismatch = day.reportedRemaining !== null && day.reportedRemaining !== undefined
    ? Math.abs(day.balance - day.reportedRemaining) >= 0.5
    : false;

  // Ensure unitPrice is always consistent
  day.items.forEach(it => {
    it.unitPrice = it.qty > 0 ? Math.round((it.price / it.qty) * 100) / 100 : it.price;
  });
}

/**
 * Cross-verify a day and return detailed verification notes.
 */
function crossVerifyDay(day) {
  finalizeDay(day);
  const issues = [];
  if (day.billMismatch) {
    const diff = Math.round((day.calculatedSpent - day.reportedBill) * 100) / 100;
    issues.push({
      type: 'bill_mismatch',
      calculated: day.calculatedSpent,
      reported: day.reportedBill,
      diff: diff
    });
  }
  if (day.remainingMismatch) {
    const diff = Math.round((day.balance - day.reportedRemaining) * 100) / 100;
    issues.push({
      type: 'remaining_mismatch',
      calculated: day.balance,
      reported: day.reportedRemaining,
      diff: diff
    });
  }
  return {
    ok: issues.length === 0,
    issues
  };
}

/**
 * Calculate overall totals, item summary, and date-differentiated stock tracking from days array.
 */
function calculateAggregations(days, existingStockData = {}, deletedStockKeys = new Set()) {
  let totalGiven = 0;
  let totalSpent = 0;
  let totalItemsCount = 0;
  let mismatchDays = 0;
  const itemSummary = {};
  const dateGroupedStock = {};
  const stockData = {};

  days.forEach(day => {
    finalizeDay(day);
    totalGiven += parseFloat(day.givenAmount) || 0;
    totalSpent += parseFloat(day.calculatedSpent) || 0;
    totalItemsCount += day.items.length;
    if (day.billMismatch || day.remainingMismatch) mismatchDays++;

    const dateStr = (day.date && String(day.date).trim()) ? String(day.date).trim() : 'None';

    day.items.forEach(it => {
      const key = it.name;
      if (!itemSummary[key]) {
        itemSummary[key] = {
          name: it.name,
          englishName: it.englishName || it.name,
          unit: it.unit,
          totalQty: 0,
          totalCost: 0,
          purchaseCount: 0,
          daysBought: []
        };
      }
      itemSummary[key].totalQty = Math.round((itemSummary[key].totalQty + (parseFloat(it.qty) || 0)) * 100) / 100;
      itemSummary[key].totalCost = Math.round((itemSummary[key].totalCost + (parseFloat(it.price) || 0)) * 100) / 100;
      itemSummary[key].purchaseCount += 1;
      if (!itemSummary[key].daysBought.includes(day.day)) {
        itemSummary[key].daysBought.push(day.day);
      }

      // Differentiate stock by date (or 'None' if date wasn't entered)
      const stockKey = `${dateStr}__${it.name}`;
      if (!dateGroupedStock[stockKey]) {
        dateGroupedStock[stockKey] = {
          date: dateStr,
          name: it.name,
          englishName: it.englishName || it.name,
          unit: it.unit,
          totalQty: 0,
          totalCost: 0
        };
      }
      dateGroupedStock[stockKey].totalQty = Math.round((dateGroupedStock[stockKey].totalQty + (parseFloat(it.qty) || 0)) * 100) / 100;
      dateGroupedStock[stockKey].totalCost = Math.round((dateGroupedStock[stockKey].totalCost + (parseFloat(it.price) || 0)) * 100) / 100;
    });
  });

  Object.keys(dateGroupedStock).forEach(stockKey => {
    if (deletedStockKeys && deletedStockKeys.has(stockKey)) return;
    const item = dateGroupedStock[stockKey];
    const prevStock = existingStockData && existingStockData[stockKey] ? existingStockData[stockKey] : null;

    if (prevStock && prevStock.manualEdited) {
      const totalBought = prevStock.totalBought;
      const consumed = prevStock.consumed;
      const minStock = prevStock.minStock;
      const avgPrice = prevStock.avgPrice;
      const remaining = Math.max(0, Math.round((totalBought - consumed) * 10) / 10);
      const needToBuy = Math.max(0, Math.round((minStock - remaining) * 10) / 10);
      stockData[stockKey] = {
        ...prevStock,
        key: stockKey,
        remaining,
        needToBuy,
        restockCost: Math.round(needToBuy * avgPrice),
        status: remaining <= 0 ? 'out' : (remaining < minStock ? 'low' : 'ok')
      };
      return;
    }

    const avgPrice = item.totalQty > 0 ? (item.totalCost / item.totalQty) : 0;
    const defaultConsumed = prevStock ? Math.min(prevStock.consumed, item.totalQty) : Math.round(item.totalQty * 0.4 * 10) / 10;
    const defaultMin = prevStock ? prevStock.minStock : Math.round(item.totalQty * 0.3 * 10) / 10;
    const remaining = Math.max(0, Math.round((item.totalQty - defaultConsumed) * 10) / 10);
    const needToBuy = Math.max(0, Math.round((defaultMin - remaining) * 10) / 10);
    const restockCost = Math.round(needToBuy * avgPrice);

    stockData[stockKey] = {
      key: stockKey,
      date: item.date,
      name: item.name,
      englishName: item.englishName,
      unit: item.unit,
      totalBought: item.totalQty,
      consumed: defaultConsumed,
      remaining: remaining,
      minStock: defaultMin,
      needToBuy: needToBuy,
      avgPrice: Math.round(avgPrice * 100) / 100,
      restockCost: restockCost,
      isManual: false,
      manualEdited: false,
      status: remaining <= 0 ? 'out' : (remaining < defaultMin ? 'low' : 'ok')
    };
  });

  // Preserve manual stock entries added directly in Stock & Consumption Tracker
  if (existingStockData) {
    Object.keys(existingStockData).forEach(k => {
      const prev = existingStockData[k];
      if (prev && prev.isManual && (!deletedStockKeys || !deletedStockKeys.has(k)) && !stockData[k]) {
        const remaining = Math.max(0, Math.round((prev.totalBought - prev.consumed) * 10) / 10);
        const needToBuy = Math.max(0, Math.round((prev.minStock - remaining) * 10) / 10);
        stockData[k] = {
          ...prev,
          key: k,
          remaining,
          needToBuy,
          restockCost: Math.round(needToBuy * (prev.avgPrice || 0)),
          status: remaining <= 0 ? 'out' : (remaining < prev.minStock ? 'low' : 'ok')
        };
      }
    });
  }

  return {
    totals: {
      given: Math.round(totalGiven * 100) / 100,
      spent: Math.round(totalSpent * 100) / 100,
      balance: Math.round((totalGiven - totalSpent) * 100) / 100,
      itemsCount: totalItemsCount,
      mismatchDays: mismatchDays
    },
    itemSummary,
    stockData
  };
}

// ==================== CARRYOVER, SORTING & SAVED HISTORY ROLLUPS ====================

function displayDateToISO(dateStr) {
  if (!dateStr || String(dateStr).trim().toLowerCase() === 'none') return '';
  const p = parseDateParts(dateStr);
  if (!p.day) return '';
  return `${p.year}-${pad2(p.month)}-${pad2(parseInt(p.day, 10) || 1)}`;
}

function isoToDisplayDate(isoStr) {
  if (!isoStr) return '';
  const parts = String(isoStr).trim().split('-');
  if (parts.length !== 3) return isoStr;
  return `${pad2(parseInt(parts[2], 10) || 1)}-${pad2(parseInt(parts[1], 10) || 1)}-${parts[0]}`;
}

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function sortDaysByDate(days) {
  return [...days].sort((a, b) => {
    const ia = displayDateToISO(a.date);
    const ib = displayDateToISO(b.date);
    if (!ia && !ib) return 0;
    if (!ia) return 1;
    if (!ib) return -1;
    return ia.localeCompare(ib);
  });
}

/**
 * Compute daily carryover series across days array.
 * Each day gets openingCarryover, availableBudget, dayNet, and closingBalance.
 */
function calculateCarryoverSeries(days, carryoverEnabled = true, initialOpening = 0) {
  let running = carryoverEnabled ? (parseFloat(initialOpening) || 0) : 0;
  return days.map(day => {
    finalizeDay(day);
    const opening = carryoverEnabled ? Math.round(running * 100) / 100 : 0;
    const given = parseFloat(day.givenAmount) || 0;
    const spent = parseFloat(day.calculatedSpent) || 0;
    const dayNet = Math.round((given - spent) * 100) / 100;
    const available = Math.round((opening + given) * 100) / 100;
    const closing = Math.round((available - spent) * 100) / 100;

    day.openingCarryover = opening;
    day.availableBudget = available;
    day.dayNet = dayNet;
    day.closingBalance = closing;

    if (carryoverEnabled) {
      running = closing;
    }
    return day;
  });
}

function getWeekStartISO(isoDate) {
  const [y, m, d] = isoDate.split('-').map(n => parseInt(n, 10));
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay(); // 0=Sun..6=Sat
  const diffToMonday = dow === 0 ? -6 : (1 - dow);
  dt.setDate(dt.getDate() + diffToMonday);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

function addDaysToISO(isoDate, offset) {
  const [y, m, d] = isoDate.split('-').map(n => parseInt(n, 10));
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + offset);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

/**
 * Compute Day, Week, and Month Final Budgets across all Saved Calendar Records.
 */
function computeHistoryRollups(savedRecords, carryoverEnabled = true) {
  const sorted = [...(savedRecords || [])].sort((a, b) => {
    const da = a.date || '9999-99-99';
    const db = b.date || '9999-99-99';
    if (da !== db) return da.localeCompare(db);
    return (a.createdAt || '').localeCompare(b.createdAt || '');
  });

  let runningCarry = 0;
  const dailyRecords = sorted.map(rec => {
    const opening = carryoverEnabled ? Math.round(runningCarry * 100) / 100 : 0;
    const given = parseFloat(rec.totals?.given) || 0;
    const spent = parseFloat(rec.totals?.spent) || 0;
    const dayNet = Math.round((given - spent) * 100) / 100;
    const available = Math.round((opening + given) * 100) / 100;
    const finalBudget = Math.round((available - spent) * 100) / 100;
    if (carryoverEnabled) runningCarry = finalBudget;

    return {
      ...rec,
      openingCarryover: opening,
      availableBudget: available,
      dayNet,
      finalBudget
    };
  });

  // Group into Weekly Final Budgets (Mon-Sun)
  const weeksMap = {};
  dailyRecords.forEach(r => {
    const iso = r.date || getTodayISO();
    const weekStart = getWeekStartISO(iso);
    const weekEnd = addDaysToISO(weekStart, 6);
    if (!weeksMap[weekStart]) {
      weeksMap[weekStart] = {
        weekKey: weekStart,
        label: `${isoToDisplayDate(weekStart)} -> ${isoToDisplayDate(weekEnd)}`,
        count: 0,
        recordIds: [],
        openingCarryover: r.openingCarryover,
        given: 0,
        spent: 0,
        dayNet: 0,
        availableBudget: 0,
        finalBudget: 0
      };
    }
    const w = weeksMap[weekStart];
    w.count += 1;
    w.recordIds.push(r.id);
    w.given = Math.round((w.given + (parseFloat(r.totals?.given) || 0)) * 100) / 100;
    w.spent = Math.round((w.spent + (parseFloat(r.totals?.spent) || 0)) * 100) / 100;
    w.dayNet = Math.round((w.given - w.spent) * 100) / 100;
    w.availableBudget = Math.round((w.openingCarryover + w.given) * 100) / 100;
    w.finalBudget = carryoverEnabled
      ? r.finalBudget
      : w.dayNet;
  });

  // Group into Monthly Final Budgets (YYYY-MM)
  const monthsMap = {};
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  dailyRecords.forEach(r => {
    const iso = r.date || getTodayISO();
    const ym = iso.slice(0, 7);
    const [yr, mo] = ym.split('-');
    if (!monthsMap[ym]) {
      monthsMap[ym] = {
        monthKey: ym,
        label: `${monthNames[(parseInt(mo, 10) || 1) - 1]} ${yr}`,
        count: 0,
        recordIds: [],
        openingCarryover: r.openingCarryover,
        given: 0,
        spent: 0,
        dayNet: 0,
        availableBudget: 0,
        finalBudget: 0
      };
    }
    const m = monthsMap[ym];
    m.count += 1;
    m.recordIds.push(r.id);
    m.given = Math.round((m.given + (parseFloat(r.totals?.given) || 0)) * 100) / 100;
    m.spent = Math.round((m.spent + (parseFloat(r.totals?.spent) || 0)) * 100) / 100;
    m.dayNet = Math.round((m.given - m.spent) * 100) / 100;
    m.availableBudget = Math.round((m.openingCarryover + m.given) * 100) / 100;
    m.finalBudget = carryoverEnabled
      ? r.finalBudget
      : m.dayNet;
  });

  return {
    dailyRecords,
    weeklyRollups: Object.values(weeksMap),
    monthlyRollups: Object.values(monthsMap)
  };
}

/**
 * Determine the opening carryover balance from saved calendar history for the current session.
 */
function getInitialCarryoverFromHistory(savedRecords, days, activeSavedId = null, carryoverEnabled = true) {
  if (!carryoverEnabled || !Array.isArray(savedRecords) || savedRecords.length === 0) return 0;
  const rollups = computeHistoryRollups(savedRecords, true);
  if (activeSavedId) {
    const match = rollups.dailyRecords.find(r => r.id === activeSavedId);
    if (match) return match.openingCarryover || 0;
  }
  const isoDates = (days || [])
    .map(d => displayDateToISO(d.date))
    .filter(Boolean)
    .sort();
  if (isoDates.length === 0) return 0;
  const firstIso = isoDates[0];
  let prevBal = 0;
  for (const r of rollups.dailyRecords) {
    if (r.date && r.date < firstIso) {
      prevBal = r.finalBudget || 0;
    }
  }
  return Math.round(prevBal * 100) / 100;
}

/**
 * Compute overall aggregated budget, items, and stock summary across selected saved records.
 */
function computeOverallCalculation(selectedRecords, carryoverEnabled = true) {
  const sorted = [...(selectedRecords || [])].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  let totalGiven = 0;
  let totalSpent = 0;
  let daysCount = 0;
  let itemsCount = 0;
  const itemMap = {};
  const stockMap = {};

  sorted.forEach(rec => {
    totalGiven += parseFloat(rec.totals?.given) || 0;
    totalSpent += parseFloat(rec.totals?.spent) || 0;
    const recDays = Array.isArray(rec.days) ? rec.days : [];
    daysCount += recDays.length;

    recDays.forEach(day => {
      (day.items || []).forEach(it => {
        itemsCount += 1;
        const unit = it.unit || 'ಕೆಜಿ';
        const key = `${it.name}|${unit}`;
        if (!itemMap[key]) {
          itemMap[key] = {
            name: it.name,
            englishName: it.englishName || it.name,
            unit,
            totalQty: 0,
            totalCost: 0,
            purchaseCount: 0
          };
        }
        itemMap[key].totalQty = Math.round((itemMap[key].totalQty + (parseFloat(it.qty) || 0)) * 100) / 100;
        itemMap[key].totalCost = Math.round((itemMap[key].totalCost + (parseFloat(it.price) || 0)) * 100) / 100;
        itemMap[key].purchaseCount += 1;
      });
    });

    const recStock = rec.stockData ? Object.values(rec.stockData) : [];
    recStock.forEach(st => {
      const key = `${st.name}|${st.unit || 'ಕೆಜಿ'}`;
      if (!stockMap[key]) {
        stockMap[key] = {
          name: st.name,
          englishName: st.englishName || st.name,
          unit: st.unit || 'ಕೆಜಿ',
          totalBought: 0,
          consumed: 0,
          remaining: 0,
          minStock: 0,
          needToBuy: 0,
          restockCost: 0,
          totalVal: 0
        };
      }
      stockMap[key].totalBought = Math.round((stockMap[key].totalBought + (parseFloat(st.totalBought) || 0)) * 100) / 100;
      stockMap[key].consumed = Math.round((stockMap[key].consumed + (parseFloat(st.consumed) || 0)) * 100) / 100;
      stockMap[key].minStock = Math.max(stockMap[key].minStock, parseFloat(st.minStock) || 0);
      stockMap[key].totalVal += (parseFloat(st.totalBought) || 0) * (parseFloat(st.avgPrice) || 0);
    });
  });

  const openingCarryover = (carryoverEnabled && sorted.length > 0 && typeof sorted[0].openingCarryover === 'number')
    ? Math.round(sorted[0].openingCarryover * 100) / 100
    : 0;
  totalGiven = Math.round(totalGiven * 100) / 100;
  totalSpent = Math.round(totalSpent * 100) / 100;
  const periodNet = Math.round((totalGiven - totalSpent) * 100) / 100;
  const totalAvailable = Math.round((openingCarryover + totalGiven) * 100) / 100;
  const finalBalance = Math.round((totalAvailable - totalSpent) * 100) / 100;

  const items = Object.values(itemMap)
    .map(it => ({
      ...it,
      avgRate: it.totalQty > 0 ? Math.round((it.totalCost / it.totalQty) * 100) / 100 : 0,
      sharePct: totalSpent > 0 ? Math.round((it.totalCost / totalSpent) * 1000) / 10 : 0
    }))
    .sort((a, b) => b.totalCost - a.totalCost);

  const stocks = Object.values(stockMap).map(st => {
    const remaining = Math.max(0, Math.round((st.totalBought - st.consumed) * 10) / 10);
    const needToBuy = Math.max(0, Math.round((st.minStock - remaining) * 10) / 10);
    const avgPrice = st.totalBought > 0 ? Math.round((st.totalVal / st.totalBought) * 100) / 100 : 0;
    const restockCost = Math.round(needToBuy * avgPrice);
    const status = remaining <= 0 ? 'out' : (remaining < st.minStock ? 'low' : 'ok');
    return {
      name: st.name,
      englishName: st.englishName,
      unit: st.unit,
      totalBought: st.totalBought,
      consumed: st.consumed,
      remaining,
      minStock: st.minStock,
      needToBuy,
      avgPrice,
      restockCost,
      status
    };
  });

  const dates = sorted.map(r => r.date).filter(Boolean).sort();
  return {
    recordsCount: sorted.length,
    daysCount,
    itemsCount,
    dateRange: dates.length > 0 ? `${isoToDisplayDate(dates[0])} -> ${isoToDisplayDate(dates[dates.length - 1])}` : 'None',
    openingCarryover,
    totalGiven,
    totalAvailable,
    totalSpent,
    periodNet,
    finalBalance,
    items,
    stocks
  };
}



