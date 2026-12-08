const fs = require('fs');
const path = require('path');
const componentsDir = 'c:/my-projects/cinephile-hub/cinephile-hub-next/src/components';
const files = ['Footer.tsx', 'HeroSection.tsx', 'MovieCard.tsx', 'MovieRow.tsx', 'NavLink.tsx', 'ReviewSection.tsx', 'SubtitlesSection.tsx', 'WatchProviders.tsx'];

files.forEach(file => {
  const filePath = path.join(componentsDir, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace Link import
    content = content.replace(/import\s+{\s*Link\s*}\s+from\s+['"]react-router-dom['"];?/g, 'import Link from "next/link";');
    
    // Replace `<Link to=` with `<Link href=`
    content = content.replace(/<Link\s+([^>]*?)to=/g, '<Link $1href=');
    
    // Convert useNavigate to useRouter
    content = content.replace(/import\s+{\s*useNavigate(,\s*useLocation)?\s*}\s+from\s+['"]react-router-dom['"];?/g, 'import { useRouter } from "next/navigation";');
    content = content.replace(/const\s+navigate\s*=\s*useNavigate\(\);?/g, 'const router = useRouter();');
    
    // replace navigate(path) with router.push(path)
    content = content.replace(/navigate\(([^)]+)\)/g, 'router.push($1)');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Processed', file);
  }
});
