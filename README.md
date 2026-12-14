# Atomo Product Atlas

Crea una aplicación web llamada "Atomo · Catálogo de productos", toda en español. Es una herramienta interna de una sola página. Debe tener: (1) encabezado con el nombre y un buscador por texto; (2) filtros por Tipo (Skill, Dashboard, Plantilla, Herramienta, Base de datos, Agente) y por Área (Finanzas, Legal, AI, Investor Relations, Branding, Talento, Inversión); (3) tabla de productos con nombre, tipo, área, talla (S, M, L, XL), estado (Propuesto, En desarrollo, MVP entregado, Implementado) y dueño, con el estado como pastilla de color; (4) al hacer clic en un producto, un panel de ficha con descripción, usuarios y un botón Abrir que abre su enlace en otra pestaña; (5) un formulario Registrar producto que agrega uno nuevo y avisa antes de guardar si ya existe otro con nombre parecido. Guarda los datos en localStorage por ahora: sin backend, sin base de datos y sin autenticación. Carga estos cinco productos de ejemplo: Reembolsos | Skill | Finanzas | S | Implementado | dueño Finanzas | enlace https://claude.ai/customize/skills/id/plugin_01FWAQeymp7KtYpJMN7eMpBp | Registra un gasto a partir de la foto del recibo. Dashboard CFO | Dashboard | Finanzas | M | En desarrollo | dueño Finanzas | sin enlace | Monitoreo de caja. CRM | Herramienta | Investor Relations | M | En desarrollo | dueño Investor Relations | sin enlace | CRM de inversionistas. Agente pre-DD | Agente | Inversión | XL | MVP entregado | dueño Inversión | sin enlace | Perfila targets y genera memos y valoración. Modelo de datos | Base de datos | AI | XL | Implementado | dueño AI | sin enlace | 98 entidades en Notion. Diseño sobrio de herramienta interna, verde oscuro como color de acento, adaptable a celular.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://atomo-product-atlas.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5126489a-2dfd-4416-b872-f9ef22fd200d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
