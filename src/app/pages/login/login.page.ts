import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent,
  IonHeader,          // ✅ Agregar
  IonToolbar,         // ✅ Agregar
  IonTitle,           // ✅ Agregar
  IonButtons,         // ✅ Agregar
  IonButton,
  IonIcon,
  IonItem,
  IonInput,
  IonText,
  ToastController,
  LoadingController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { 
  cloudOutline, 
  phonePortraitOutline,
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  logInOutline,
  arrowForwardCircleOutline,
  shieldCheckmark,
  personCircle,
  school
} from 'ionicons/icons';

import { Auth, QuickUser } from '../../services/auth';
import { FormData } from '../../services/form-data';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,          // ✅ Agregar a imports
    IonToolbar,         // ✅ Agregar a imports
    IonTitle,           // ✅ Agregar a imports
    IonButtons,         // ✅ Agregar a imports
    IonButton,
    IonIcon,
    IonItem,
    IonInput,
    IonText,
    CommonModule, 
    FormsModule
  ]
})
export class LoginPage implements OnInit {
  private authService = inject(Auth);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private loadingController = inject(LoadingController);
  private formDataService = inject(FormData);

  // Campos del formulario
  email: string = '';
  password: string = '';
  showPassword: boolean = false;
  
  // Control de la UI
  useSupabase: boolean = true;
  quickAccessUsers: QuickUser[] = [];

  constructor() {
    addIcons({ 
      cloudOutline, 
      phonePortraitOutline,
      mailOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      logInOutline,
      arrowForwardCircleOutline,
      shieldCheckmark,
      personCircle,
      school
    });
  }

  ngOnInit() {
    this.formDataService.clearLoginData();
    this.clearFields();
    this.checkIfLoggedIn();
    this.loadQuickAccessUsers();
  }

  ionViewWillEnter() {
    this.formDataService.clearLoginData();
    this.clearFields();
  }

  ionViewDidLeave() {
    this.formDataService.clearLoginData();
    this.clearFields();
  }

  async checkIfLoggedIn() {
    const isLoggedIn = await this.authService.isLoggedIn();
    if (isLoggedIn) {
      this.router.navigate(['/welcome']);
    }
  }

  loadQuickAccessUsers() {
    this.quickAccessUsers = [
      {
        index: 0,
        name: 'Administrador',
        email: 'admin@prueba.com',
        avatar: 'shield-checkmark',
        description: 'Acceso completo al sistema'
      },
      {
        index: 1,
        name: 'Usuario Demo',
        email: 'demo@prueba.com',
        avatar: 'person-circle',
        description: 'Usuario de demostración'
      },
      {
        index: 2,
        name: 'Estudiante',
        email: 'estudiante@prueba.com',
        avatar: 'school',
        description: 'Acceso limitado'
      }
    ];
  }

  async login() {
    if (!this.email || !this.password) {
      this.showToast('Por favor completa todos los campos', 'warning');
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      let result;
      
      if (this.useSupabase) {
        result = await this.authService.loginWithSupabase(this.email, this.password);
      } else {
        result = await this.authService.loginWithLocalStorage(this.email, this.password);
      }

      await loading.dismiss();

      if (result.success) {
        this.showToast('¡Bienvenido!', 'success');
        this.clearFields();
        this.router.navigate(['/welcome']);
      } else {
        this.showToast(result.error || 'Error en el login', 'danger');
      }
    } catch (error) {
      await loading.dismiss();
      this.showToast('Error inesperado', 'danger');
    }
  }

  async quickAccess(userIndex: number) {
    const user = this.quickAccessUsers.find(u => u.index === userIndex);
    if (!user) {
      this.showToast('Usuario no válido', 'danger');
      return;
    }

    const loading = await this.loadingController.create({
      message: `Accediendo como ${user.name}...`,
      spinner: 'circular'
    });
    await loading.present();

    try {
      const credentials = this.getQuickAccessCredentials(userIndex);
      let result;
      
      if (this.useSupabase) {
        result = await this.authService.loginWithSupabase(credentials.email, credentials.password);
      } else {
        result = await this.authService.loginWithLocalStorage(credentials.email, credentials.password);
      }

      await loading.dismiss();

      if (result.success) {
        this.showToast(`¡Bienvenido ${user.name}!`, 'success');
        this.clearFields();
        this.router.navigate(['/welcome']);
      } else {
        this.showToast(result.error || 'Error en acceso rápido', 'danger');
      }
    } catch (error) {
      await loading.dismiss();
      this.showToast('Error en acceso rápido', 'danger');
    }
  }

  private getQuickAccessCredentials(userIndex: number) {
    const credentials = [
      { email: 'admin@prueba.com', password: 'Admin123!' },
      { email: 'demo@prueba.com', password: 'Demo123!' },
      { email: 'estudiante@prueba.com', password: 'Estudiante123!' }
    ];
    return credentials[userIndex] || credentials[0];
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleAuthMethod() {
    this.useSupabase = !this.useSupabase;
    this.showToast(`Usando ${this.useSupabase ? 'Supabase' : 'LocalStorage'}`, 'primary');
  }

  goToRegister() {
    this.clearFields();
    this.router.navigate(['/register']);
  }

  private clearFields() {
    this.email = '';
    this.password = '';
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' | 'primary' = 'success') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color,
      cssClass: 'custom-toast',
      buttons: [
        {
          text: 'Cerrar',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }
}