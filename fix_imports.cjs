const fs = require('fs');
const path = require('path');

const files = [
  'CalendarTab.tsx',
  'TafsirTab.tsx',
  'QiblaTab.tsx',
  'ArabChroniclesTab.tsx',
  'ProphetsTab.tsx',
  'SunnahGuideTab.tsx',
  'TafsirBooksTab.tsx',
  'IstikharaTab.tsx',
  'PrayerTab.tsx',
  'AudioQuranTab.tsx',
  'QuranRadioTab.tsx',
  'JourneyMapTab.tsx',
  'HadithSearchTab.tsx',
  'AboutTab.tsx',
  'AsmaulHusnaTab.tsx',
  'SettingsTab.tsx'
];

for (const file of files) {
  const p = path.join(__dirname, 'components/tabs', file);
  if (!fs.existsSync(p)) continue;
  let content = fs.readFileSync(p, 'utf8');

  // Fix: import React from 'react';\nimport BackButton from '../ui/BackButton';, { useState }
  content = content.replace(/import React from 'react';\nimport BackButton from '\.\.\/ui\/BackButton';\n*, /g, "import React, ");
  
  // Make sure BackButton is imported if <BackButton exists
  if (content.includes('<BackButton') && !content.includes("import BackButton from '../ui/BackButton';")) {
      content = "import BackButton from '../ui/BackButton';\n" + content;
  }

  // Also remove redundant import React from 'react';
  if (content.match(/import React/g)?.length > 1) {
      // Just keep the first one or leave it, it's fine.
  }

  fs.writeFileSync(p, content);
}
console.log('Fixed imports');
