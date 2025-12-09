const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'build', 'index.html');

if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  
  // Substitui caminhos absolutos por relativos
  html = html.replace(/src="\/static\//g, 'src="./static/');
  html = html.replace(/href="\/static\//g, 'href="./static/');
  
  fs.writeFileSync(indexPath, html, 'utf8');
  console.log('✓ Caminhos corrigidos no index.html');
} else {
  console.error('✗ Arquivo index.html não encontrado em:', indexPath);
}

