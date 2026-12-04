# GastoSnap

Registro de gastos personales; los de Q100 o más exigen foto del recibo.

Stack: Ionic/Angular + Capacitor (Android) en la carpeta `app`, y Node.js + Express + MariaDB/MySQL en la carpeta `backend`.

## Puesta en marcha

1. Base de datos: importar `backend/database.sql`.
2. Backend: entrar a `backend`, copiar `.env.example` a `.env` y completar los valores, luego `npm install` y `npm run dev` (puerto 3000).
3. App: entrar a `app`, ajustar `API_URL` en `src/app/config.ts` a la IP de tu computadora, luego `npm install` e `ionic serve` (o abrir el proyecto `android` en Android Studio para el teléfono).
