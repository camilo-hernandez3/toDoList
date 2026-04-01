import {
  Component, OnInit, OnDestroy,
  ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonCheckbox, IonChip, IonFab, IonFabButton,
  IonItemSliding, IonItemOptions, IonItemOption, IonSegment, IonSegmentButton,
  IonCard, IonCardContent, IonNote,
  AlertController, ToastController, ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline, trashOutline, createOutline, folderOutline,
  checkmarkCircleOutline, flameOutline, alertCircleOutline, removeCircleOutline,
  statsChartOutline, listOutline
} from 'ionicons/icons';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StorageService } from '../shared/services/storage.service';
import { RemoteConfigService, FeatureFlags } from '../shared/services/remote-config.service';
import { Task, Category } from '../shared/models/models';
import { TaskModalComponent } from '../shared/components/task-modal.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls:  ['./home.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
    IonList, IonItem, IonLabel, IonCheckbox, IonChip, IonFab, IonFabButton,
    IonItemSliding, IonItemOptions, IonItemOption, IonSegment, IonSegmentButton,
    IonCard, IonCardContent, IonNote
  ]
})
export class HomePage implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  tasks:      Task[]     = [];
  categories: Category[] = [];
  flags!:     FeatureFlags;

  selectedCat: string | null = null;
  filter: 'all' | 'pending' | 'done' = 'all';

  get filtered(): Task[] {
    return this.tasks.filter(t => {
      const catOk    = !this.selectedCat || t.categoryId === this.selectedCat;
      const statusOk = this.filter === 'all' ? true
                     : this.filter === 'pending' ? !t.completed : t.completed;
      return catOk && statusOk;
    });
  }

  get stats() {
    const total = this.tasks.length;
    const done  = this.tasks.filter(t => t.completed).length;
    return { total, done, pending: total - done, pct: total ? Math.round(done / total * 100) : 0 };
  }

  constructor(
    private storage:      StorageService,
    private remoteConfig: RemoteConfigService,
    private alertCtrl:    AlertController,
    private toastCtrl:    ToastController,
    private modalCtrl:    ModalController,
    private cdr:          ChangeDetectorRef
  ) {
    addIcons({ addOutline, trashOutline, createOutline, folderOutline,
      checkmarkCircleOutline, flameOutline, alertCircleOutline,
      removeCircleOutline, statsChartOutline, listOutline });
  }

  ngOnInit() {
    combineLatest([
      this.storage.getTasks$(),
      this.storage.getCategories$(),
      this.remoteConfig.getFlags$()
    ]).pipe(takeUntil(this.destroy$))
      .subscribe(([tasks, cats, flags]) => {
        this.tasks      = tasks;
        this.categories = cats;
        this.flags      = flags;
        this.cdr.markForCheck();
      });

    this.remoteConfig.initialize();
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  toggleCat(id: string) {
    this.selectedCat = this.selectedCat === id ? null : id;
    this.cdr.markForCheck();
  }

  catFor(task: Task): Category | undefined {
    return task.categoryId ? this.storage.getCategoryById(task.categoryId) : undefined;
  }

  priorityIcon(p?: string)  {
    return p === 'high' ? 'flame-outline' : p === 'medium' ? 'alert-circle-outline' : 'remove-circle-outline';
  }
  priorityColor(p?: string) {
    return p === 'high' ? '#FF6584' : p === 'medium' ? '#F9A825' : '#43C59E';
  }

  async openNew() {
    const m = await this.modalCtrl.create({
      component: TaskModalComponent,
      breakpoints: [0, 0.85, 1], initialBreakpoint: 0.85,
      componentProps: { isEditMode: false, categories: this.categories, flags: this.flags }
    });
    await m.present();
    const { data, role } = await m.onWillDismiss();
    if (role === 'confirm' && data) {
      this.storage.addTask({ completed: false, ...data });
      this.toast('Tarea creada ✓', 'success');
    }
  }

  async openEdit(task: Task) {
    const m = await this.modalCtrl.create({
      component: TaskModalComponent,
      breakpoints: [0, 0.85, 1], initialBreakpoint: 0.85,
      componentProps: { isEditMode: true, task, categories: this.categories, flags: this.flags }
    });
    await m.present();
    const { data, role } = await m.onWillDismiss();
    if (role === 'confirm' && data) {
      this.storage.updateTask(task.id, data);
      this.toast('Tarea actualizada ✓', 'primary');
    }
  }

  toggle(task: Task) { this.storage.toggleTask(task.id); }

  async confirmDelete(task: Task) {
    const a = await this.alertCtrl.create({
      header: 'Eliminar tarea',
      message: `¿Eliminar "${task.title}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive',
          handler: () => { this.storage.deleteTask(task.id); this.toast('Eliminada', 'medium'); } }
      ]
    });
    await a.present();
  }

  trackById(_: number, t: Task) { return t.id; }

  private async toast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 1600, color, position: 'bottom' });
    await t.present();
  }
}
