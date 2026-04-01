# IonicTodo — Lista de Tareas con Categorías y Feature Flags

Aplicación construida con **Ionic 7 + Angular 17 (standalone components)**.

## Inicio rápido

```bash
npm install
npm start
# Abre http://localhost:4200
```

---

## Estructura

```
src/app/
├── home/                         # Lista de tareas principal
├── categories/                   # Gestión de categorías
└── shared/
    ├── models/models.ts          # Interfaces Task, Category
    ├── services/
    │   ├── storage.service.ts    # CRUD localStorage + BehaviorSubject
    │   └── remote-config.service.ts  # Firebase Remote Config wrapper
    └── components/
        ├── task-modal.component.ts
        └── category-modal.component.ts
```

---

## Feature Flags (Remote Config)

Por defecto la app corre en modo demo con estos flags activos:

| Flag              | Default | Efecto                          |
|-------------------|---------|---------------------------------|
| `priorityEnabled` | `true`  | Muestra selector de prioridad   |
| `statsEnabled`    | `true`  | Muestra card de estadísticas    |
| `dueDateEnabled`  | `false` | Muestra campo fecha límite      |
| `darkModeEnabled` | `false` | (extensible)                    |

Para probar cambios sin Firebase, edita los valores en:
`src/app/shared/services/remote-config.service.ts` (línea ~44)

---

## Conectar Firebase (opcional)

1. Crea un proyecto en https://console.firebase.google.com
2. Agrega una app Web y copia el `firebaseConfig`
3. Pégalo en `src/environments/environment.ts`
4. En Firebase Console → Remote Config → agrega los 4 parámetros booleanos
5. En `remote-config.service.ts` descomenta el bloque Firebase (líneas 28-43)
6. `npm install firebase`

---

## Compilar para móvil (Cordova)

```bash
# Instalar Ionic CLI
npm install -g @ionic/cli

# Android
ionic cordova platform add android
ionic cordova build android
# APK: platforms/android/app/build/outputs/apk/debug/app-debug.apk

# iOS (solo macOS con Xcode)
ionic cordova platform add ios
ionic cordova build ios
# Luego abrir en Xcode: platforms/ios/IonicTodo.xcworkspace
```
