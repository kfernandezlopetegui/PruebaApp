import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent,
  IonButton,
  ToastController,
  LoadingController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    CommonModule, 
    FormsModule
  ]
})
export class LoginPage implements OnInit {
  private authService = inject(Auth);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private loadingController = inject(LoadingController);

  email: string = '';
  password: string = '';
  userName: string = '';
  useSupabase: boolean = true;
  isSignUp: boolean = false;

  ngOnInit() {
    this.checkIfLoggedIn();
  }

  async checkIfLoggedIn() {
    const isLoggedIn = await this.authService.isLoggedIn();
    if (isLoggedIn) {
      this.router.navigate(['/welcome']);
    }
  }

  async login() {
    if (!this.email || !this.password) {
      this.showToast('Por favor completa todos los campos');
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...'
    });
    await loading.present();

    try {
      let result;
      
      if (this.useSupabase) {
        result = await this.authService.loginWithSupabase(this.email, this.password);
      } else {
        result = await this.authService.loginWithLocalStorage(this.email, this.password);
      }

      if (result.success) {
        this.showToast('¡Bienvenido!');
        this.router.navigate(['/welcome']);
      } else {
        this.showToast(result.error || 'Error en el login');
      }
    } catch (error) {
      this.showToast('Error inesperado');
    } finally {
      loading.dismiss();
    }
  }

  async register() {
    if (!this.email || !this.password) {
      this.showToast('Por favor completa todos los campos');
      return;
    }

    if (this.useSupabase) {
      const loading = await this.loadingController.create({
        message: 'Registrando usuario...'
      });
      await loading.present();

      const result = await this.authService.register(this.email, this.password);
      loading.dismiss();

      if (result.success) {
        this.showToast('Usuario registrado exitosamente');
      } else {
        this.showToast(result.error || 'Error en el registro');
      }
    } else {
      this.showToast('Registro solo disponible con Supabase');
    }
  }

  toggleAuthMethod() {
    this.useSupabase = !this.useSupabase;
    this.showToast(`Usando ${this.useSupabase ? 'Supabase' : 'LocalStorage'}`);
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }
}