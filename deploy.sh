#!/bin/sh
# Publica o app no GitHub Pages (branch gh-pages)
set -e
VITE_SUPABASE_URL=https://weahjeoseckpsvdmxanf.supabase.co VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndlYWhqZW9zZWNrcHN2ZG14YW5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMTc3MDAsImV4cCI6MjExMjc5MzcwMH0.6_R5LOH3uTQRqoqHn__ys6R1DOMhN89Fz2jaj2ZNuPU npx vite build
cp dist/index.html dist/404.html && touch dist/.nojekyll
git fetch -q origin gh-pages && git archive FETCH_HEAD futebol | tar -x -C dist   # mantém a página do futebol
cd dist && rm -rf .git && git init -q -b gh-pages && git add -A && git commit -qm "Publicação $(date +%F_%H%M)"
git push -qf "$(cd .. && git remote get-url origin)" gh-pages
