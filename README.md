# aireflow

Plataforma de compra de aire acondicionado con instalación incluida y seguimiento de por vida (averías, dudas, revisiones, reparaciones). Empieza en Cataluña y está preparada para toda España.

## Stack

- Next.js 16 (App Router, Cache Components, Server Actions, Turbopack) con React 19.2
- TypeScript, Tailwind CSS 4 y Zod 4
- Drizzle ORM con SQLite (libSQL): archivo local en desarrollo, Turso en producción

## Arrancar

```bash
npm install
cp .env.example .env.local   # y rellena BETTER_AUTH_SECRET (openssl rand -base64 32)
npm run dev
```

`npm run dev` crea la base de datos y carga el catálogo antes de arrancar. Abre http://localhost:3000.

Para probar instaladores en local: `npm run db:demo` carga 8 técnicos de demostración en Cataluña (marcados como demo en la web; el script se niega a funcionar fuera de la base local).

## Qué hay

- Catálogo con filtros (tipo, superficie, orden) y una tarjeta por gama con sus potencias
- Ficha de producto con fotos oficiales, ficha técnica oficial y ofertas de varios distribuidores
- Cuentas de cliente (Better Auth, email y contraseña). El carrito funciona sin cuenta; para pedir hace falta entrar
- Checkout validado: el código postal debe estar en la zona de servicio y el cliente elige técnico
- Página de pedido con seguimiento, solo visible para el cliente, su técnico y administración
- Instaladores: alta con certificado de gases fluorados, perfil público con fotos de trabajos y reseñas, panel con trabajos asignados
- Reseñas verificadas: solo las puede dejar el cliente de una instalación terminada, una por pedido

## Instaladores

- **Alta:** `/instaladores/alta`. El perfil queda pendiente hasta verificar el certificado: `npm run installers:verify -- correo@ejemplo.com`.
- **Elección del técnico** (`src/lib/installers.ts`), entre los verificados cuyo radio de trabajo cubre el código postal del cliente:
  - *Mejor valorados:* media de reseñas ajustada (un técnico nuevo empieza en 4,2 y no en 0).
  - *Más cercanos:* distancia entre códigos postales.
  - *Automático:* 45 % valoración, 35 % cercanía, 20 % disponibilidad (trabajos pendientes), para repartir el trabajo.
- **Fotos de trabajos:** se reducen a 1600 px en WebP y se borran los datos de ubicación. En local se guardan en `data/media`; antes de producción, pasar a un almacenamiento de objetos (por ejemplo Cloudflare R2).
- **Distancias:** códigos postales de GeoNames (CC BY 4.0), en `src/data/postal-codes-es.ts`.

## Catálogo

- 8 gamas y 16 modelos actuales de Daikin, Mitsubishi Electric, Samsung y Haier.
- Fotos y datos técnicos sacados de la web oficial de cada fabricante (cada ficha enlaza a su fuente).
- Precios, stock y distribuidores son de prueba hasta conectar los feeds reales.
- Antes de abrir al público: confirmar con distribuidores o fabricantes el permiso de uso de las fotos.
- Añadir un producto: `src/db/seed-data.ts` y sus fotos en `public/products/<gama>/` (1600×1000, fondo blanco). `npm run db:setup` falla si a un producto le falta alguna foto.

## Zona de servicio

`src/lib/service-area.ts`: se amplía añadiendo provincias por prefijo de código postal. Canarias, Ceuta y Melilla necesitan IGIC o IPSI en lugar de IVA.

## Próximos pasos

- Pagos (Stripe)
- Envío de emails (verificación de cuenta, avisos de pedido) con un proveedor como Resend
- Panel de administración (verificar instaladores, asignar pedidos sin técnico)
- Historial de incidencias por equipo (averías, dudas, reparaciones)
- Feeds de distribuidores (precio, stock, fotos)
