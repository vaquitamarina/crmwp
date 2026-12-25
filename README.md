# NeoSolutions CRM

CRM de WhatsApp para pymes: bandeja de entrada compartida, contactos, embudos de
venta, difusiones, automatizaciones y asistente de IA, sobre la API oficial de
WhatsApp Business.

Next.js 16 · React 19 · Tailwind v4 · Supabase (Postgres, Auth, Storage, Realtime)

## Puesta en marcha

Necesitas Node 22.12 o superior, un proyecto de [Supabase](https://supabase.com) y una
app de [Meta for Developers](https://developers.facebook.com) con WhatsApp.

```bash
npm ci
cp .env.example .env.local   # y completa los valores
```

### 1. Claves de Supabase

En **Project Settings → API Keys** copia las claves nuevas a `.env.local`:

| Variable | Clave | Dónde se usa |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto | Navegador y servidor |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`) | Navegador y servidor, limitada por RLS |
| `SUPABASE_SECRET_KEY` | Secret key (`sb_secret_…`) | Solo servidor, se salta RLS |

Las claves legacy (`anon` y `service_role`) no se usan.

### 2. Base de datos

Aplica todas las migraciones de `supabase/migrations`:

```bash
npx supabase login
npx supabase link --project-ref <ref-del-proyecto>
npx supabase db push --remote --dry-run   # solo muestra lo que haría
npx supabase db push --remote
```

Sin `--remote`, la CLI apunta a una base de datos local.

### 3. Correos de acceso

En **Authentication → URL Configuration** define el *Site URL* y agrega
`http://localhost:3000/**` y `https://tu-dominio/**` a *Redirect URLs*. Los correos de
confirmación y de contraseña salen en inglés hasta que edites los textos en
**Authentication → Email Templates**. Más detalle en
[docs/auth-emails.md](./docs/auth-emails.md).

### 4. Arrancar

```bash
npm run dev      # http://localhost:3000
```

Crea tu cuenta y conecta el número en **Configuración → WhatsApp**. Ahí mismo están
la URL del webhook y los pasos en Meta. El webhook necesita HTTPS público y
`META_APP_SECRET`.

### 5. Tareas programadas (en producción)

Las esperas de las automatizaciones y el cierre de flujos abandonados dependen de llamar
cada 5 minutos a estas dos rutas, con el valor de `AUTOMATION_CRON_SECRET`:

```bash
curl -H "x-cron-secret: $AUTOMATION_CRON_SECRET" https://tu-dominio/api/automations/cron
curl -H "x-cron-secret: $AUTOMATION_CRON_SECRET" https://tu-dominio/api/flows/cron
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilar y servir en producción |
| `npm test` | Tests |
| `npm run typecheck` / `npm run lint` | Tipos y lint |

Con Docker: [docs/docker.md](./docs/docker.md).

## Personalizar

- **Textos:** `messages/es.json`. El idioma por defecto es español; se cambia con
  `NEXT_PUBLIC_APP_LOCALE` (`es`, `en`, `pt`, `ko`) y hay que recompilar. Una clave nueva
  debe existir en los cuatro archivos.
- **Colores y formas:** variables al inicio de `src/app/globals.css`. Usa los tonos
  (`text-tone-red`, `bg-tone-red-soft`, `border-tone-red-line`) en lugar de colores fijos:
  se adaptan solos a los modos claro y oscuro.
- **Iconos:** `src/components/icons.tsx` (Phosphor).

## Más documentación

[API pública](./docs/public-api.md) · [Servidor MCP](./docs/mcp.md) ·
[Varias cuentas de WhatsApp](./docs/multi-waba.md) ·
[Rotar la clave de cifrado](./docs/encryption-key-rotation.md) ·
[Problemas de conexión con WhatsApp](./docs/whatsapp-connection-troubleshooting.md)

La API conserva el prefijo `wacrm_live_` en sus claves y las cabeceras `X-Wacrm-*` en los
webhooks para seguir siendo compatible con el servidor MCP y las integraciones de la
plantilla.

## Licencia

MIT. Basado en [wacrm](https://github.com/ArnasDon/wacrm) de Arnas Donauskas; conserva el
archivo [LICENSE](./LICENSE).
