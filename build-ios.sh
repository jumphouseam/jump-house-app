#!/bin/sh
# Monta a versão de iPhone. Num Mac, depois é só: npx cap open ios
set -e
VITE_NATIVO=1 VITE_SUPABASE_URL=https://weahjeoseckpsvdmxanf.supabase.co VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndlYWhqZW9zZWNrcHN2ZG14YW5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMTc3MDAsImV4cCI6MjExMjc5MzcwMH0.6_R5LOH3uTQRqoqHn__ys6R1DOMhN89Fz2jaj2ZNuPU npx vite build --outDir dist-ios --emptyOutDir
npx cap sync ios
