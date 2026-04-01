import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonList, IonItem, IonLabel, IonToggle, IonNote, IonBadge, IonIcon,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonChip, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { flashOutline, informationCircleOutline, checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FeatureFlags, RemoteConfigService } from '../shared/services/remote-config.service';


@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, RouterModule,
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
    IonList, IonItem, IonLabel, IonToggle, IonNote, IonBadge, IonIcon,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonChip
  ]
})
export class SettingsPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  flags!: FeatureFlags;
  flagKeys: (keyof FeatureFlags)[] = [
    'priorityEnabled',
    'statsEnabled',
    'dueDateEnabled',
    'darkModeEnabled',
  ];

  flagMeta: Record<string, { label: string; description: string }> = {
    priorityEnabled: {
      label: 'Prioridades',
      description: 'Muestra etiquetas de prioridad (Alta/Media/Baja) en las tareas y en el formulario de creación.'
    },
   dueDateEnabled: {
      label: 'Fechas límite',
      description: 'Permite asignar una fecha de vencimiento a cada tarea y muestra alertas de vencidas.'
    },
    darkModeEnabled  : {
      label: 'Modo oscuro',
      description: 'Habilita el soporte de tema oscuro en la interfaz de la aplicación.'
    },
    statsEnabled: {
      label: 'Estadísticas',
      description: 'Muestra el panel de estadísticas con progreso en el tope de la pantalla principal.'
    },
  };

  constructor(
    private remoteConfig: RemoteConfigService,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({ flashOutline, informationCircleOutline, checkmarkCircleOutline, closeCircleOutline });
  }

  ngOnInit() {
    this.remoteConfig.getFlags$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(f => {
        this.flags = { ...f };
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async toggle(key: keyof FeatureFlags) {
    this.remoteConfig.toggleFlag(key);
    const newVal = this.remoteConfig.getFlag(key);
    const label = this.flagMeta[key as string]?.label || key;
    const toast = await this.toastCtrl.create({
      message: `${label}: ${newVal ? 'Activado ✓' : 'Desactivado'}`,
      duration: 1500,
      color: newVal ? 'success' : 'medium',
      position: 'bottom'
    });
    await toast.present();
  }
}
