const fs = require('fs');
const files = ['MovieRow.tsx', 'ReviewSection.tsx', 'SubtitlesSection.tsx', 'WatchProviders.tsx', 'HeroSection.tsx', 'MovieCard.tsx'];
files.forEach(f => {
  const p = 'c:/my-projects/cinephile-hub/cinephile-hub-next/src/components/' + f;
  if(fs.existsSync(p)) {
    let content = fs.readFileSync(p, 'utf8');
    if(!content.includes('"use client"') && !content.includes("'use client'")) {
      fs.writeFileSync(p, '"use client";\n' + content, 'utf8');
      console.log('Added use client to', f);
    }
  }
});
