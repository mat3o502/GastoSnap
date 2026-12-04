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

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [FormsModule, RouterLink, IonContent, IonItem, IonInput, IonButton, IonText],
})
export class LoginPage {
  correo = '';
  password = '';

  private auth = inject(AuthService);
  private router = inject(Router);
  private loadingCtrl = inject(LoadingController);
  private toastCtrl = inject(ToastController);

  async entrar(f: NgForm) {
    if (f.invalid) {
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Iniciando sesión...' });
    await loading.present();

    this.auth.login(this.correo, this.password).subscribe({
      next: async (resp) => {
        await loading.dismiss();
        await this.mostrarToast(`Bienvenido ${resp.usuario.nombre}`, 'success');
        this.router.navigateByUrl('/home', { replaceUrl: true });
      },
      error: async (err) => {
        await loading.dismiss();
        await this.mostrarToast(err.error?.mensaje ?? 'No se pudo conectar con el servidor', 'danger');
      },
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 2500, color, position: 'bottom' });
    await toast.present();
  }
}
