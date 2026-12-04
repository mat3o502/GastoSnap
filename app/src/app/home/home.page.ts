import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonCard,
  IonCardContent,
  IonChip,
  IonSpinner,
  IonText,
  IonSelect,
  IonSelectOption,
  IonFab,
  IonFabButton,
  ToastController,
  AlertController,
} from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { GastosService } from '../services/gastos.service';
import { Gasto, CATEGORIAS } from '../models/models';
import { CARNET_ULTIMOS_DIGITOS } from '../config';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonCard,
    IonCardContent,
    IonChip,
    IonSpinner,
    IonText,
    IonSelect,
    IonSelectOption,
    IonFab,
    IonFabButton,
  ],
})
export class HomePage {
  nombre = '';
  carnet = CARNET_ULTIMOS_DIGITOS;
  gastos: Gasto[] = [];
  cargando = false;
  categorias = ['Todas', ...CATEGORIAS];
  filtro = 'Todas';

  private auth = inject(AuthService);
  private gastosService = inject(GastosService);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);
  private alertCtrl = inject(AlertController);

  get gastosMostrados(): Gasto[] {
    return this.filtro === 'Todas'
      ? this.gastos
      : this.gastos.filter((g) => g.categoria === this.filtro);
  }

  get total(): number {
    return this.gastosMostrados.reduce((suma, g) => suma + g.monto, 0);
  }

  async ionViewWillEnter() {
    const usuario = await this.auth.obtenerUsuario();
    this.nombre = usuario?.nombre ?? '';
    this.cargarGastos();
    this.cdr.markForCheck();
  }

  cargarGastos() {
    this.cargando = true;
    this.gastosService.listar().subscribe({
      next: (gastos) => {
        this.gastos = gastos;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: async (err) => {
        this.cargando = false;
        this.cdr.markForCheck();
        if (err.status === 401) {
          await this.cerrarSesion();
          return;
        }
        await this.mostrarToast(err.error?.mensaje ?? 'No se pudieron cargar los gastos', 'danger');
      },
    });
  }

  cambiarFiltro(valor: string) {
    this.filtro = valor;
  }

  async confirmarEliminar(g: Gasto) {
    const alerta = await this.alertCtrl.create({
      header: 'Eliminar gasto',
      message: `¿Seguro que quieres eliminar «${g.descripcion}» por Q${g.monto.toFixed(2)}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.eliminar(g) },
      ],
    });
    await alerta.present();
  }

  private eliminar(g: Gasto) {
    this.gastosService.eliminar(g.id).subscribe({
      next: async () => {
        this.gastos = this.gastos.filter((x) => x.id !== g.id);
        this.cdr.markForCheck();
        await this.mostrarToast('Gasto eliminado correctamente', 'success');
      },
      error: async (err) => {
        await this.mostrarToast(err.error?.mensaje ?? 'No se pudo eliminar el gasto', 'danger');
      },
    });
  }

  irANuevoGasto() {
    this.router.navigateByUrl('/gasto-nuevo');
  }

  async cerrarSesion() {
    await this.auth.cerrarSesion();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color, position: 'bottom' });
    await toast.present();
  }
}
