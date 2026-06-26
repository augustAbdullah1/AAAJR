const fs = require('fs');
const path = require('path');

const tabsDir = path.join(__dirname, 'components/tabs');
const files = fs.readdirSync(tabsDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
    if (['HomeTab.tsx', 'TasbihTab.tsx', 'DuaTab.tsx', 'QuranTab.tsx', 'AsmaulHusnaTab.tsx'].includes(file)) continue;

    let p = path.join(tabsDir, file);
    let c = fs.readFileSync(p, 'utf8');
    
    // Most standard tabs have something like:
    // <header className="px-6 pt-12 pb-5 ...">
    //     <h1 className="...">Title</h1>
    //     ...
    // </header>
    // or similar things.
    // Let's replace any single <header>...</header> with UnifiedHeader if possible.
    // For now we will just use regex to match standard ones.
    
    // We will do this carefully.
    const hRegex = /<header\s+className="[^"]*"\s*>([\s\S]*?)<\/header>/;
    const m = c.match(hRegex);
    if (m) {
        let inside = m[1];
        let titleMatch = inside.match(/<h1[^>]*>([^<]+)<\/h1>/);
        let title = titleMatch ? titleMatch[1] : file.replace('Tab.tsx', '');
        
        let newHeader = `<UnifiedHeader title="${title}" subtitle="قسم إسلامي" icon={<Sparkles className="w-5 h-5"/>} color="var(--theme-accent, #D4AF37)" />`;
        
        // Wait, for specific ones let's provide custom icons / colors, otherwise generic.
        if(file.includes('AudioQuranTab')) newHeader = `<UnifiedHeader title="تلاوات خاشعة" subtitle="القرآن المسموع" icon={<Headphones className="w-5 h-5" />} color="var(--theme-accent, #10B981)" />`;
        if(file.includes('QuranRadioTab')) newHeader = `<UnifiedHeader title="الإذاعة القرآنية" subtitle="بث مباشر" icon={<Radio className="w-5 h-5" />} color="#F59E0B" />`;
        if(file.includes('IstikharaTab')) newHeader = `<UnifiedHeader title="الاستخارة" subtitle="دليل المصلي" icon={<Compass className="w-5 h-5" />} color="#3B82F6" />`;
        if(file.includes('SunnahGuideTab')) newHeader = `<UnifiedHeader title="السنن النبوية" subtitle="هدي النبي" icon={<Star className="w-5 h-5" />} color="#EAB308" />`;
        if(file.includes('SettingsTab')) newHeader = `<UnifiedHeader title="إعدادات التطبيق" subtitle="تفضيلات" icon={<Settings className="w-5 h-5" />} color="#6B7280" leftContent={<div/>} />`;
        
        c = c.replace(hRegex, `<div className="px-4 z-10 relative">\n                ${newHeader}\n            </div>`);
        
        if (!c.includes('import { UnifiedHeader }')) {
            c = c.replace(/import React/, "import { UnifiedHeader } from '../ui/UnifiedHeader';\nimport React");
        }
        
        fs.writeFileSync(p, c);
        console.log('Fixed', file);
    }
}
