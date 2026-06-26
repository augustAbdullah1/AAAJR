const fs = require('fs');
const path = require('path');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let newContent = content;

            newContent = newContent.replace(/(?<!-)bg-\[\#020202\]/g, 'bg-gray-50 dark:bg-[#050505]');
            newContent = newContent.replace(/(?<!-)bg-\[\#050505\]/g, 'bg-gray-50 dark:bg-[#050505]');
            newContent = newContent.replace(/(?<!-)bg-\[\#0a0a0a\]/g, 'bg-gray-50 dark:bg-[#050505]');
            newContent = newContent.replace(/(?<!-)bg-\[\#1a1a1a\]/g, 'bg-gray-100 dark:bg-zinc-900');
            newContent = newContent.replace(/(?<!-)bg-\[\#121212\]/g, 'bg-gray-100 dark:bg-zinc-900');
            newContent = newContent.replace(/(?<!-)bg-\[\#060606\]/g, 'bg-gray-50 dark:bg-black');
            newContent = newContent.replace(/(?<!-)bg-black(?![/a-zA-Z0-9-])/g, 'bg-white dark:bg-black');
            
            // Text color inversions for generic text-white
            newContent = newContent.replace(/(?<!-)text-white(?![/a-zA-Z0-9-])/g, 'text-gray-900 dark:text-white');
            
            // Fix double replacements
            newContent = newContent.replace(/text-gray-900 dark:text-gray-900 dark:text-white/g, 'text-gray-900 dark:text-white');

            if (newContent !== content) {
                fs.writeFileSync(fullPath, newContent);
            }
        }
    }
}

processDir(path.join(__dirname, 'components/tabs'));
processDir(path.join(__dirname, 'components/modals'));
console.log("Fixed colors.");
