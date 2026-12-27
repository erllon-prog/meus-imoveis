# Meus Imóveis

## Testar no Mac
    python3 -m http.server 8000
Abra http://localhost:8000 (sem Supabase configurado, funciona em modo de teste).

## Ligar o Supabase
1. Crie um projeto (região São Paulo).
2. SQL Editor: rode `supabase.sql`.
3. Authentication: desligue o cadastro de novos usuários ("Allow new users to sign up").
4. Authentication > Users > Add user: crie o acesso dela (ela digita a senha).
5. Copie a Project URL e a chave publishable/anon para `config.js`.

## Publicar no GitHub Pages
Suba estes arquivos num repositório e ative Settings > Pages.
Nunca coloque no repositório: senha, chave service_role/secret ou o webhook do Make.

## No iPhone
Abra o link no Safari > Compartilhar > Adicionar à Tela de Início.
O webhook do Make é colado em "Configuração da publicação", em cada aparelho.
