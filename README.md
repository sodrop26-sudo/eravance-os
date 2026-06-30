# ERAVANCE OS

MVP SaaS React/Vite/TypeScript pour centraliser les informations essentielles d'une entreprise.

## Prerequis

- Node.js 22+
- npm
- Un projet Supabase avec Auth active

## Installation

```bash
npm install
cp .env.example .env
```

Renseigner ensuite :

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_APP_URL=http://localhost:5173
```

## Lancement local

```bash
npm run dev
```

Application locale : `http://localhost:5173`

## Build

```bash
npm run build
npm run preview
```

## Docker

```bash
docker compose up --build
```

Application Docker locale : `http://localhost:8080`

## Supabase

Exécuter les migrations SQL dans l'ordre depuis `supabase/migrations`.

Phase actuelle :

- Auth Supabase côté application
- Tables `organizations` et `organization_users`
- Politiques RLS multi-tenant minimales

Les modules CRM, Documents et Dashboard avancé ne sont pas encore développés.
