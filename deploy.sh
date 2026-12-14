#!/bin/sh
# Publica o app no GitHub Pages (branch gh-pages)
set -e
VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= npx vite build
cp dist/index.html dist/404.html && touch dist/.nojekyll
cd dist && rm -rf .git && git init -q -b gh-pages && git add -A && git commit -qm "Publicação $(date +%F_%H%M)"
git push -qf "$(cd .. && git remote get-url origin)" gh-pages
