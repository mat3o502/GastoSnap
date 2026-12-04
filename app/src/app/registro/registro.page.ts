import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  LoadingController,
  ToastController,
} from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { CoincideConDirective } from '../validators/coincide-con.directive';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  imports: [FormsModule, RouterLink, CoincideConDirective, IonContent, IonItem, IonInput, IonButton, IonText],
})
export class RegistroPage {
  nombre = '';
  correo = '';
  password = '';
  confirmar = '';

  private auth = inject(AuthService);
  private router = inject(Router);
  private loadingCtrl = inject(LoadingController);
  private toastCtrl = inject(ToastController);

  async registrar(f: NgForm) {
    if (f.invalid) {
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Creando tu cuenta...' });
    await loading.present();

    this.auth.registro(this.nombre.trim(), this.correo.trim(), this.password).subscribe({
      next: async () => {
        await loading.dismiss();
        await this.mostrarToast('Cuenta creada correctamente. Ahora inicia sesión', 'success');
        this.router.navigateByUrl('/login', { replaceUrl: true });
      },
      error: async (err) => {
        await loading.dismiss();
        await this.mostrarToast(err.error?.mensaje ?? 'No se pudo conectar con el servidor', 'danger');
      },
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color, position: 'bottom' });
    await toast.present();
  }
}
