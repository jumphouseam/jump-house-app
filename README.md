# Jump House App

App da rede de jovens Jump House (MIR Sede): cadastro, check-in com selfie e localização, ranking das 4 equipes, convites até a 3ª geração, devocional diário, prêmios, avatar 3D e painel de admin.

## Configuração
1. Supabase → SQL Editor → cole `supabase-banco.sql` → Run.
2. Vercel → Import do repositório → Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Supabase → Authentication → URL Configuration → Site URL = link da Vercel.

## Rodar local
```
npm install
npm run dev
```
