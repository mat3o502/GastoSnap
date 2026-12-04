import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonDatetime,
  IonButton,
  IonText,
  LoadingController,
  ToastController,
  NavController,
} from '@ionic/angular';
import { CATEGORIAS, NuevoGasto } from '../models/models';
import { GastosService } from '../services/gastos.service';
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { fechaNoFutura, hoyLocal } from '../validators/fecha-no-futura.validator';

type Campo = 'descripcion' | 'monto' | 'categoria' | 'fecha' | 'nota';

@Component({
  selector: 'app-gasto-nuevo',
  templateUrl: './gasto-nuevo.page.html',
  styleUrls: ['./gasto-nuevo.page.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonDatetime,
    IonButton,
    IonText,
  ],
})
export class GastoNuevoPage {
  private fb = inject(FormBuilder);
  private gastosService = inject(GastosService);
  private loadingCtrl = inject(LoadingController);
  private toastCtrl = inject(ToastController);
  private navCtrl = inject(NavController);
  private cdr = inject(ChangeDetectorRef);

  guardando = false;
  fotoPreview: string | null = null;
  fotoBlob: Blob | null = null;

  categorias = CATEGORIAS;
  hoy = hoyLocal();

  form = this.fb.group({
    descripcion: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    monto: [null as number | null, [Validators.required, Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    categoria: ['', [Validators.required]],
    fecha: [this.hoy, [Validators.required, fechaNoFutura]],
    nota: ['', [Validators.maxLength(150)]],
  });

  constructor() {
    this.form.controls.categoria.valueChanges.subscribe((categoria) => {
      this.actualizarValidacionNota(categoria);
    });
  }

  private actualizarValidacionNota(categoria: string | null) {
    const nota = this.form.controls.nota;
    if (categoria === 'Otros') {
      nota.setValidators([Validators.maxLength(150), Validators.required]);
    } else {
      nota.setValidators([Validators.maxLength(150)]);
    }
    nota.updateValueAndValidity();
  }

  get fotoObligatoria(): boolean {
    return Number(this.form.controls.monto.value) >= 100;
  }

  get fotoFaltante(): boolean {
    return this.fotoObligatoria && !this.fotoBlob;
  }

  mostrarError(campo: Campo): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  tieneError(campo: Campo, error: string): boolean {
    return this.form.controls[campo].hasError(error);
  }

  async guardar() {
    if (this.form.invalid || this.guardando) {
      return;
    }

    if (this.fotoFaltante) {
      await this.mostrarToast('La fotografía del recibo es obligatoria para montos desde Q100.00', 'danger');
      return;
    }

    const valores = this.form.getRawValue();
    const gasto: NuevoGasto = {
      descripcion: (valores.descripcion ?? '').trim(),
      monto: Number(valores.monto),
      categoria: valores.categoria ?? '',
      fecha: String(valores.fecha).slice(0, 10),
      nota: valores.nota?.trim() || null,
    };

    this.guardando = true;
    const loading = await this.loadingCtrl.create({ message: 'Guardando gasto...' });
    await loading.present();

    this.gastosService.crear(gasto, this.fotoBlob).subscribe({
      next: async () => {
        await loading.dismiss();
        this.guardando = false;
        await this.mostrarToast('Gasto registrado correctamente', 'success');
        this.navCtrl.navigateBack('/home');
      },
      error: async (err) => {
        await loading.dismiss();
        this.guardando = false;
        await this.mostrarToast(
          err.error?.mensaje ?? 'No se pudo guardar el gasto',
          'danger'
        );
      },
    });
  }

  async tomarFoto() {
    try {
      if (Capacitor.isNativePlatform()) {
        let permiso = await Camera.checkPermissions();
        if (permiso.camera !== 'granted') {
          permiso = await Camera.requestPermissions({ permissions: ['camera'] });
        }
        if (permiso.camera !== 'granted') {
          await this.mostrarToast(
            'No se concedió el permiso de la cámara. Actívalo en Ajustes > Aplicaciones > GastoSnap > Permisos.',
            'danger'
          );
          return;
        }
      }

      const foto = await Camera.getPhoto({
        quality: 60,
        width: 1024,
        allowEditing: false,
        correctOrientation: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });

      if (!foto.webPath) {
        return;
      }

      const respuesta = await fetch(foto.webPath);
      const blob = await respuesta.blob();
      this.fotoBlob = blob.type ? blob : new Blob([blob], { type: 'image/jpeg' });
      this.fotoPreview = foto.webPath;
      this.cdr.markForCheck();
    } catch (e: any) {
      const mensaje = String(e?.message ?? e).toLowerCase();
      if (mensaje.includes('cancel')) {
        return;
      }
      if (mensaje.includes('denied') || mensaje.includes('permission')) {
        await this.mostrarToast(
          'No se concedió el permiso de la cámara. Actívalo en Ajustes > Aplicaciones > GastoSnap > Permisos.',
          'danger'
        );
        return;
      }
      await this.mostrarToast('No se pudo tomar la fotografía', 'danger');
    }
  }

  quitarFoto() {
    this.fotoPreview = null;
    this.fotoBlob = null;
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
