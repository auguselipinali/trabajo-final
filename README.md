# Trabajo Final – Backend + Web + App móvil

En este repositorio tengo el proyecto completo del trabajo final, dividido en tres partes:

- **backend** → API en Node.js + Express con MongoDB.
- **app-web** → aplicación web en React (Vite).
- **app-mobile** → aplicación móvil en React Native con Expo.

La idea es tener un sistema con usuarios comunes y un usuario **admin**, donde el backend expone la API y tanto la web como la app móvil consumen esa API.

---

## Estructura de carpetas

```text
TrabajoFinal/
  app-mobile/   # App móvil (React Native + Expo)
  app-web/      # Frontend web (React + Vite)
  backend/      # API en Node.js + Express + MongoDB

## Cómo levantar cada parte
## Backend

cd backend
npm install
npm run dev   # o npm start, según el script configurado

## Web (React)

cd app-web
npm install
npm run dev
Abrir en el navegador la URL que muestre Vite (por ejemplo http://localhost:5173).

## App móvil (Expo + QR)

cd app-mobile
npm install
npx expo start
Luego abro Expo Go en el celular y escaneo el código QR que muestra Expo.
La app móvil se conecta al backend usando la IP local de la PC (no localhost).
