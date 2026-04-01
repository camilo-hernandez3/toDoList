export const environment = {
  production: false,
  // ─────────────────────────────────────────────────────────────
  // FIREBASE SETUP (opcional — la app funciona sin esto)
  // 1. Ve a https://console.firebase.google.com
  // 2. Crea un proyecto → Agrega app Web
  // 3. Copia los valores de firebaseConfig aquí
  // 4. En Firebase Console activa Remote Config y agrega:
  //    priorityEnabled (bool), statsEnabled (bool),
  //    dueDateEnabled  (bool), darkModeEnabled (bool)
  // ─────────────────────────────────────────────────────────────
  firebaseConfig: {
    apiKey:            'AIzaSyBs3oDQelsyuyShkUNW6zY_qBdcwYC4nqw',
    authDomain:        'todo-app-daba3.firebaseapp.com',
    projectId:         'todo-app-daba3',
    storageBucket:     'todo-app-daba3.firebasestorage.app',
    messagingSenderId: '250693672637',
    appId:             '1:250693672637:web:c8890e9370527cd70f21d4',
    measurementId: "G-QNPXX2NS0G"
  }
};
