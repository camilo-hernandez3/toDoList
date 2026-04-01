import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { initializeApp } from 'firebase/app';
import { getRemoteConfig, fetchAndActivate, getValue } from 'firebase/remote-config';
import { environment } from '../../../environments/environment';

export interface FeatureFlags {
  priorityEnabled: boolean;
  statsEnabled: boolean;
  dueDateEnabled: boolean;
  darkModeEnabled: boolean;
}

// Valores por defecto (sin Firebase)
const DEFAULT_FLAGS: FeatureFlags = {
  priorityEnabled: true,
  statsEnabled: true,
  dueDateEnabled: false,
  darkModeEnabled: false,
};

@Injectable({ providedIn: 'root' })
export class RemoteConfigService {
  private flags$ = new BehaviorSubject<FeatureFlags>(DEFAULT_FLAGS);
  private ready = false;

  getFlags$() { return this.flags$.asObservable(); }
  getFlags() { return this.flags$.value; }

  async initialize(): Promise<void> {
    if (this.ready) return;
    this.ready = true;

    // ── Para usar Firebase Remote Config real: ────────────────────
    // 1. npm install firebase
    // 2. Rellena src/environments/environment.ts con tu firebaseConfig
    // 3. Descomenta el bloque de abajo y elimina el bloque "DEMO"
    //


    const app = initializeApp(environment.firebaseConfig);
    const rc = getRemoteConfig(app);
    rc.settings.minimumFetchIntervalMillis = 0; // 0 en dev, 3600000 en prod
   //rc.defaultConfig = DEFAULT_FLAGS as Record<string, boolean>;
    await fetchAndActivate(rc);
    this.flags$.next({
      priorityEnabled: getValue(rc, 'priorityEnabled').asBoolean(),
      statsEnabled: getValue(rc, 'statsEnabled').asBoolean(),
      dueDateEnabled: getValue(rc, 'dueDateEnabled').asBoolean(),
      darkModeEnabled: getValue(rc, 'darkModeEnabled').asBoolean(),
    });
    // ─────────────────────────────────────────────────────────────

    // DEMO — simula flags recibidos desde Firebase
    /*  await new Promise(r => setTimeout(r, 600));
     this.flags$.next({
       priorityEnabled: true,   // ← cambia a false para ocultar prioridades
       statsEnabled:    true,   // ← cambia a false para ocultar estadísticas
       dueDateEnabled:  false,  // ← cambia a true para mostrar fecha límite
       darkModeEnabled: false,
     }); */
  }

  /** Solo para pruebas en consola del navegador */
  setFlag(key: keyof FeatureFlags, value: boolean): void {
    this.flags$.next({ ...this.flags$.value, [key]: value });
  }

    /** Retorna el valor actual de un flag específico */
  getFlag(key: keyof FeatureFlags): boolean {
    return this.flags$.value[key];
  }

  /** Invierte el valor de un flag (solo para dev/testing) */
  toggleFlag(key: keyof FeatureFlags): void {
    const current = this.flags$.value[key];
    this.flags$.next({ ...this.flags$.value, [key]: !current });
    console.log(`[RemoteConfig] toggled ${key}:`, !current);
  }

}
