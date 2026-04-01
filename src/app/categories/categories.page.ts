import {
  Component, OnInit, OnDestroy,
  ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonIcon, IonList, IonItem, IonLabel,
  IonItemSliding, IonItemOptions, IonItemOption,
  AlertController, ToastController, ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline, trashOutline, createOutline,
  folderOutline, personOutline, briefcaseOutline, cartOutline,
  fitnessOutline, homeOutline, schoolOutline, heartOutline,
  starOutline, rocketOutline, musicalNotesOutline, cameraOutline,
  planetOutline, leafOutline
} from 'ionicons/icons';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StorageService } from '../shared/services/storage.service';
import { Category } from '../shared/models/models';
import { CategoryModalComponent } from '../shared/components/category-modal.component';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls:  ['./categories.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, RouterModule,
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
    IonButton, IonIcon, IonList, IonItem, IonLabel,
    IonItemSliding, IonItemOptions, IonItemOption
  ]
})
export class CategoriesPage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  categories: Category[] = [];

  constructor(
    private storage:   StorageService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private modalCtrl: ModalController,
    private cdr:       ChangeDetectorRef
  ) {
    addIcons({ addOutline, trashOutline, createOutline,
      folderOutline, personOutline, briefcaseOutline, cartOutline,
      fitnessOutline, homeOutline, schoolOutline, heartOutline,
      starOutline, rocketOutline, musicalNotesOutline, cameraOutline,
      planetOutline, leafOutline });
  }

  ngOnInit() {
    this.storage.getCategories$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(cats => { this.categories = cats; this.cdr.markForCheck(); });
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  async openNew() {
    const m = await this.modalCtrl.create({
      component: CategoryModalComponent,
      breakpoints: [0, 0.75, 1], initialBreakpoint: 0.75,
      componentProps: { isEditMode: false }
    });
    await m.present();
    const { data, role } = await m.onWillDismiss();
    if (role === 'confirm' && data) {
      this.storage.addCategory(data);
      this.toast('Categoría creada ✓', 'success');
    }
  }

  async openEdit(cat: Category) {
    const m = await this.modalCtrl.create({
      component: CategoryModalComponent,
      breakpoints: [0, 0.75, 1], initialBreakpoint: 0.75,
      componentProps: { isEditMode: true, category: cat }
    });
    await m.present();
    const { data, role } = await m.onWillDismiss();
    if (role === 'confirm' && data) {
      this.storage.updateCategory(cat.id, data);
      this.toast('Categoría actualizada ✓', 'primary');
    }
  }

  async confirmDelete(cat: Category) {
    const a = await this.alertCtrl.create({
      header: 'Eliminar categoría',
      message: `¿Eliminar "${cat.name}"? Las tareas quedarán sin categoría.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive',
          handler: () => { this.storage.deleteCategory(cat.id); this.toast('Categoría eliminada', 'medium'); } }
      ]
    });
    await a.present();
  }

  private async toast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 1600, color, position: 'bottom' });
    await t.present();
  }
}
