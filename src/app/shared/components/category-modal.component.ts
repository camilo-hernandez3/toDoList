import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent, IonInput, ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  closeOutline, checkmarkOutline, folderOutline, personOutline,
  briefcaseOutline, cartOutline, fitnessOutline, homeOutline,
  schoolOutline, heartOutline, starOutline, rocketOutline,
  musicalNotesOutline, cameraOutline, planetOutline, leafOutline
} from 'ionicons/icons';
import { Category } from '../models/models';

const COLORS = [
  '#6C63FF','#FF6584','#43C59E','#F9A825',
  '#FF7043','#26C6DA','#9C27B0','#4CAF50',
  '#FF5722','#2196F3','#E91E63','#00BCD4',
];
const ICONS = [
  'folder','person','briefcase','cart','fitness','home',
  'school','heart','star','rocket','musical-notes','camera','planet','leaf'
];

@Component({
  selector: 'app-category-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonInput
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isEditMode ? 'Editar' : 'Nueva' }} categoría</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()" fill="clear">
            <ion-icon name="close-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="modal-body">

        <div class="field">
          <label class="field-label">Nombre</label>
          <ion-input [(ngModel)]="form.name" placeholder="Ej: Trabajo, Personal..."
            class="styled-input"></ion-input>
        </div>

        <div class="field">
          <label class="field-label">Color</label>
          <div class="color-grid">
            <div *ngFor="let c of colors" class="swatch" [style.background]="c"
              [class.active]="form.color === c" (click)="form.color = c">
              <ion-icon *ngIf="form.color === c" name="checkmark-outline"
                style="color:#fff;font-size:13px"></ion-icon>
            </div>
          </div>
        </div>

        <div class="field">
          <label class="field-label">Ícono</label>
          <div class="icon-grid">
            <div *ngFor="let i of icons" class="icon-btn"
              [class.active]="form.icon === i"
              [style.background]="form.icon === i ? form.color + '22' : 'transparent'"
              [style.borderColor]="form.icon === i ? form.color : '#e0e0e0'"
              (click)="form.icon = i">
              <ion-icon [name]="i + '-outline'"
                [style.color]="form.icon === i ? form.color : '#9CA3AF'"></ion-icon>
            </div>
          </div>
        </div>

        <div class="field">
          <label class="field-label">Vista previa</label>
          <div class="preview-chip"
            [style.background]="form.color + '18'"
            [style.borderColor]="form.color + '55'">
            <ion-icon [name]="form.icon + '-outline'" [style.color]="form.color"></ion-icon>
            <span [style.color]="form.color">{{ form.name || 'Categoría' }}</span>
          </div>
        </div>

        <ion-button expand="block" (click)="save()" color="primary" class="save-btn">
          {{ isEditMode ? 'Guardar cambios' : 'Crear categoría' }}
        </ion-button>
      </div>
    </ion-content>
  `,
  styles: [`
    .modal-body { padding: 20px 16px; display: flex; flex-direction: column; gap: 20px; }
    .field-label { display: block; font-size: 11px; font-weight: 700;
      color: var(--ion-color-medium); text-transform: uppercase;
      letter-spacing: .7px; margin-bottom: 10px; }
    .styled-input { --background: var(--ion-color-light); --border-radius: 10px;
      --padding-start: 14px; border-radius: 10px; }
    .color-grid { display: flex; flex-wrap: wrap; gap: 10px; }
    .swatch { width: 36px; height: 36px; border-radius: 50%; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 6px rgba(0,0,0,.15); transition: transform .15s; }
    .swatch.active { transform: scale(1.2); box-shadow: 0 3px 10px rgba(0,0,0,.25); }
    .icon-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .icon-btn { width: 42px; height: 42px; border-radius: 10px; border: 2px solid;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; font-size: 20px; transition: all .15s; }
    .icon-btn.active { transform: scale(1.1); }
    .preview-chip { display: inline-flex; align-items: center; gap: 8px;
      padding: 8px 16px; border-radius: 20px; border: 1.5px solid; font-weight: 600; }
    .save-btn { --border-radius: 12px; margin-top: 4px; }
  `]
})
export class CategoryModalComponent implements OnInit {
  @Input() isEditMode = false;
  @Input() category?: Category;

  colors = COLORS;
  icons  = ICONS;
  form   = { name: '', color: COLORS[0], icon: 'folder' };

  constructor(private modalCtrl: ModalController) {
    addIcons({ closeOutline, checkmarkOutline, folderOutline, personOutline,
      briefcaseOutline, cartOutline, fitnessOutline, homeOutline, schoolOutline,
      heartOutline, starOutline, rocketOutline, musicalNotesOutline,
      cameraOutline, planetOutline, leafOutline });
  }

  ngOnInit() {
    if (this.isEditMode && this.category)
      this.form = { name: this.category.name, color: this.category.color, icon: this.category.icon };
  }

  save()    { if (this.form.name.trim()) this.modalCtrl.dismiss({ ...this.form }, 'confirm'); }
  dismiss() { this.modalCtrl.dismiss(null, 'cancel'); }
}
