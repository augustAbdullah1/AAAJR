const fs = require('fs');
const path = require('path');

const files = [
  'CalendarTab.tsx',
  'TafsirTab.tsx',
  'QiblaTab.tsx',
  'ArabChroniclesTab.tsx',
  'ProphetsTab.tsx',
  'SunnahGuideTab.tsx'
];

for (const file of files) {
  const p = path.join(__dirname, 'components/tabs', file);
  if (!fs.existsSync(p)) continue;
  let content = fs.readFileSync(p, 'utf8');

  // Replace block starting with `<button` and containing `onClick={onBack}` until the closing `</button>`
  content = content.replace(/<button[^>]*?onClick=\{onBack\}[^>]*?>[\s\S]*?<\/button>/g, '<BackButton onClick={onBack} />');
  
  if (!content.includes('import BackButton') && content.includes('<BackButton')) {
    content = content.replace(/import React/, "import React from 'react';\nimport BackButton from '../ui/BackButton';");
  }

  fs.writeFileSync(p, content);
}

console.log('Fixed more onBack');
