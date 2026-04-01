import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
  IonContent, IonInput, IonSelect, IonSelectOption, IonTextarea,
  ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, flameOutline, alertCircleOutline, removeCircleOutline } from 'ionicons/icons';
import { Task, Category, Priority } from '../models/models';
import { FeatureFlags } from '../services/remote-config.service';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
    IonContent, IonInput, IonSelect, IonSelectOption, IonTextarea
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isEditMode ? 'Editar' : 'Nueva' }} tarea</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()" fill="clear">
            <ion-icon name="close-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="modal-body">

        <!-- Título -->
        <div class="field">
          <label class="field-label">Título *</label>
          <ion-input [(ngModel)]="form.title" placeholder="¿Qué hay que hacer?"
            class="styled-input"></ion-input>
        </div>

        <!-- Categoría -->
        <div class="field">
          <label class="field-label">Categoría</label>
          <ion-select [(ngModel)]="form.categoryId" placeholder="Sin categoría"
            interface="action-sheet" class="styled-input">
            <ion-select-option [value]="undefined">Sin categoría</ion-select-option>
            <ion-select-option *ngFor="let c of categories" [value]="c.id">
              {{ c.name }}
            </ion-select-option>
          </ion-select>
        </div>

        <!-- Prioridad (feature flag) -->
        <div class="field" *ngIf="flags?.priorityEnabled">
          <label class="field-label">Prioridad</label>
          <div class="priority-row">
            <div *ngFor="let p of PRIORITIES" class="priority-btn"
              [class.active]="form.priority === p.value"
              [style.background]="form.priority === p.value ? p.color + '22' : '#f4f5f8'"
              [style.borderColor]="form.priority === p.value ? p.color : 'transparent'"
              (click)="form.priority = p.value">
              <ion-icon [name]="p.icon"
                [style.color]="form.priority === p.value ? p.color : '#9CA3AF'"></ion-icon>
              <span [style.color]="form.priority === p.value ? p.color : '#9CA3AF'">
                {{ p.label }}
              </span>
            </div>
          </div>
        </div>

        <!-- Fecha límite (feature flag) -->
        <div class="field" *ngIf="flags?.dueDateEnabled">
          <label class="field-label">Fecha límite</label>
          <ion-input [(ngModel)]="form.dueDate" type="date" class="styled-input"></ion-input>
        </div>

        <!-- Notas -->
        <div class="field">
          <label class="field-label">Notas</label>
          <ion-textarea [(ngModel)]="form.notes" placeholder="Detalles opcionales..."
            class="styled-input" [rows]="3" [autoGrow]="true"></ion-textarea>
        </div>

        <ion-button expand="block" (click)="save()" color="primary" class="save-btn">
          {{ isEditMode ? 'Guardar cambios' : 'Crear tarea' }}
        </ion-button>
      </div>
    </ion-content>
  `,
  styles: [`
    .modal-body { padding: 20px 16px; display: flex; flex-direction: column; gap: 18px; }
    .field-label { display: block; font-size: 11px; font-weight: 700;
      color: var(--ion-color-medium); text-transform: uppercase;
      letter-spacing: .7px; margin-bottom: 10px; }
    .styled-input { --background: var(--ion-color-light); --border-radius: 10px;
      --padding-start: 14px; border-radius: 10px; }
    .priority-row { display: flex; gap: 8px; }
    .priority-btn { flex: 1; display: flex; flex-direction: column; align-items: center;
      gap: 4px; padding: 10px 6px; border-radius: 12px; border: 2px solid;
      cursor: pointer; transition: all .15s; }
    .priority-btn ion-icon { font-size: 20px; }
    .priority-btn span { font-size: 12px; font-weight: 600; }
    .priority-btn.active { transform: scale(1.04); }
    .save-btn { --border-radius: 12px; margin-top: 4px; }
  `]
})
export class TaskModalComponent implements OnInit {
  @Input() isEditMode  = false;
  @Input() task?: Task;
  @Input() categories: Category[] = [];
  @Input() flags!: FeatureFlags;

  readonly PRIORITIES = [
    { value: 'low'    as Priority, label: 'Baja',  color: '#43C59E', icon: 'remove-circle-outline' },
    { value: 'medium' as Priority, label: 'Media', color: '#F9A825', icon: 'alert-circle-outline'  },
    { value: 'high'   as Priority, label: 'Alta',  color: '#FF6584', icon: 'flame-outline'         },
  ];

  form: Partial<Task> = { title: '', priority: 'medium' };

  constructor(private modalCtrl: ModalController) {
    addIcons({ closeOutline, flameOutline, alertCircleOutline, removeCircleOutline });
  }

  ngOnInit() {
    if (this.isEditMode && this.task) this.form = { ...this.task };
  }

  save()    { if (this.form.title?.trim()) this.modalCtrl.dismiss({ ...this.form }, 'confirm'); }
  dismiss() { this.modalCtrl.dismiss(null, 'cancel'); }
}
