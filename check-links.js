const fs = require('fs');
const path = require('path');

const viewDirs = [
    path.join(__dirname, 'view', 'user'),
    path.join(__dirname, 'view', 'admin')
];
const publicDir = path.join(__dirname, 'public');

let errorsFound = false;

function checkFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Regular expressions to find href and src
    const hrefRegex = /href=["']([^"']+)["']/g;
    const srcRegex = /src=["']([^"']+)["']/g;
    
    let match;
    const links = [];
    
    while ((match = hrefRegex.exec(content)) !== null) {
        links.push({ type: 'href', url: match[1], line: getLineNumber(content, match.index) });
    }
    
    while ((match = srcRegex.exec(content)) !== null) {
        links.push({ type: 'src', url: match[1], line: getLineNumber(content, match.index) });
    }
    
    links.forEach(link => {
        let url = link.url;
        // Ignore external links, mailto, tel, empty links, and anchors
        if (url.startsWith('http') || url.startsWith('//') || url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('#') || url === '') {
            return;
        }
        
        // Handle routes that server.js intercepts (like /all-software, etc.)
        const routes = ['/', '/all-software', '/categories', '/orders', '/downloads', '/licenses', '/addresses', '/payment-methods', '/account-settings', '/support-tickets', '/payment', '/contact', '/refund', '/privacy', '/support', '/product', '/reviews'];
        let urlWithoutQuery = url.split('?')[0].split('#')[0];
        
        if (routes.includes(urlWithoutQuery)) {
            return;
        }
        
        // Remove leading slash for local file resolution
        let absolutePath;
        if (urlWithoutQuery.startsWith('/view/')) {
            absolutePath = path.join(__dirname, urlWithoutQuery);
        } else {
            let localPath = urlWithoutQuery;
            if (localPath.startsWith('/')) {
                localPath = localPath.substring(1);
            }
            absolutePath = path.join(publicDir, localPath);
        }
        
        if (!fs.existsSync(absolutePath)) {
            console.error(`Broken link in ${path.basename(filePath)} at line ${link.line}: ${url} -> ${absolutePath}`);
            errorsFound = true;
        }
    });
}

function getLineNumber(content, index) {
    return content.substring(0, index).split('\n').length;
}

viewDirs.forEach(viewDir => {
    if (!fs.existsSync(viewDir)) return;
    const files = fs.readdirSync(viewDir).filter(f => f.endsWith('.html'));
    files.forEach(file => {
        checkFile(path.join(viewDir, file));
    });
});

if (!errorsFound) {
    console.log("No broken links found!");
}
