# aireflow

Plataforma de compra de aire acondicionado con instalación incluida y seguimiento de por vida (averías, dudas, revisiones, reparaciones). Empieza en Cataluña y está preparada para toda España.

## Stack

- Next.js 16 (App Router, Cache Components, Server Actions, Turbopack) con React 19.2
- TypeScript, Tailwind CSS 4 y Zod 4
- Drizzle ORM con SQLite (libSQL): archivo local en desarrollo, Turso en producción

## Arrancar

```bash
npm install
npm run dev
```

`npm run dev` crea la base de datos y carga el catálogo antes de arrancar. Abre http://localhost:3000.

## Qué hay

- Catálogo con filtros (tipo, superficie, orden) y una tarjeta por gama con sus potencias
- Ficha de producto con fotos oficiales, ficha técnica oficial y ofertas de varios distribuidores
- Carrito sin cuenta (cookie) y checkout validado: el código postal debe estar en la zona de servicio
- Página de pedido con seguimiento, accesible con un código difícil de adivinar (`AF-XXXX-XXXX-XXXX`)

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
- Cuentas de cliente e historial de incidencias por equipo
- Panel de técnicos y agenda de instalaciones
- Feeds de distribuidores (precio, stock, fotos)
