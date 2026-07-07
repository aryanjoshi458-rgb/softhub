const fs = require('fs');
const path = require('path');

const viewDir = path.join(__dirname, 'view', 'user');

const files = fs.readdirSync(viewDir).filter(f => f.endsWith('.html'));
files.forEach(file => {
    const filePath = path.join(viewDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    if (content.includes('<script src="/js/data.js"></script>')) {
        content = content.replace(/[ \t]*<script src="\/js\/data\.js"><\/script>\r?\n?/g, '');
        fs.writeFileSync(filePath, content);
        console.log(`Removed data.js from ${file}`);
    }
});
