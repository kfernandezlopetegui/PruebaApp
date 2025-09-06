import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader,          // ✅ Agregar
  IonToolbar,         // ✅ Agregar
  IonTitle,           // ✅ Agregar
  IonButtons,         // ✅ Agregar
  IonButton, 
  IonIcon,
  ToastController,
  AlertController,
  ActionSheetController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { 
  ellipsisVertical,
  person,
  cloud,
  phonePortrait,
  timeOutline,
  shieldCheckmarkOutline,
  checkmarkCircleOutline,
  apps,
  personOutline,
  logOutOutline,
  settingsOutline,    // ✅ Agregar icono faltante
  close              // ✅ Agregar icono faltante
} from 'ionicons/icons';

import { Auth } from '../../services/auth';

interface AuthMethodInfo {
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,          // ✅ Agregar a imports
    IonToolbar,         // ✅ Agregar a imports
    IonTitle,           // ✅ Agregar a imports
    IonButtons,         // ✅ Agregar a imports
    IonButton, 
    IonIcon,
    CommonModule
  ]
})
export class WelcomePage implements OnInit {
  private authService = inject(Auth);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private alertController = inject(AlertController);
  private actionSheetController = inject(ActionSheetController);

  userEmail: string = '';
  userName: string = '';
  authMethod: AuthMethodInfo = {
    title: 'LocalStorage',
    description: 'Datos guardados localmente',
    icon: 'phone-portrait'
  };

  constructor() {
    // Registro de iconos mejorado
    addIcons({ 
      ellipsisVertical,
      person,
      cloud,
      phonePortrait,
      timeOutline,
      shieldCheckmarkOutline,
      checkmarkCircleOutline,
      apps,
      personOutline,
      logOutOutline,
      settingsOutline,
      close
    });
  }

  async ngOnInit() {
    await this.loadUserData();
  }

  async loadUserData() {
    const user = await this.authService.getCurrentUser();
    
    if (user) {
      this.userEmail = user.email || 'usuario@ejemplo.com';
      this.userName = user.name || this.extractNameFromEmail(user.email || '');
      
      // Determinar método de autenticación
      if (user.id) {
        // Usuario de Supabase
        this.authMethod = {
          title: 'Supabase',
          description: 'Autenticación en la nube',
          icon: 'cloud'
        };
      } else {
        // Usuario local
        this.authMethod = {
          title: 'LocalStorage',
          description: 'Datos guardados localmente',
          icon: 'phone-portrait'
        };
      }
    } else {
      // No hay usuario, redirigir al login
      this.router.navigate(['/login']);
    }
  }

  private extractNameFromEmail(email: string): string {
    // Extraer nombre del email para mejorar UX
    const username = email.split('@')[0];
    return username.charAt(0).toUpperCase() + username.slice(1);
  }

  async showLogoutOptions() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Opciones de Usuario',
      cssClass: 'welcome-action-sheet',
      buttons: [
        {
          text: 'Ver Perfil',
          icon: 'person-outline',
          handler: () => {
            this.viewProfile();
          }
        },
        {
          text: 'Configuración',
          icon: 'settings-outline',
          handler: () => {
            this.showToast('Configuración próximamente', 'primary');
          }
        },
        {
          text: 'Cerrar Sesión',
          icon: 'log-out-outline',
          role: 'destructive',
          handler: () => {
            this.confirmLogout();
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  async confirmLogout() {
    const alert = await this.alertController.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que quieres cerrar sesión?',
      cssClass: 'logout-alert',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Salir',
          cssClass: 'danger',
          handler: async () => {
            await this.logout();
          }
        }
      ]
    });

    await alert.present();
  }

  async logout() {
    try {
      await this.authService.logout();
      await this.showToast('Sesión cerrada exitosamente', 'success');
      this.router.navigate(['/login'], { replaceUrl: true });
    } catch (error) {
      console.error('Error during logout:', error);
      await this.showToast('Error al cerrar sesión', 'danger');
    }
  }

  goToApp() {
    // Redirigir a las tabs principales
    this.router.navigate(['/tabs']);
  }

  async viewProfile() {
    const user = await this.authService.getCurrentUser();
    
    if (!user) {
      await this.showToast('No se pudo cargar la información del usuario', 'danger');
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Perfil de Usuario',
      message: `
        <div class="profile-info">
          <p><strong>Nombre:</strong> ${this.userName}</p>
          <p><strong>Email:</strong> ${user.email || 'No disponible'}</p>
          <p><strong>Método:</strong> ${this.authMethod.title}</p>
          <p><strong>Estado:</strong> Activo</p>
        </div>
      `,
      cssClass: 'profile-alert',
      buttons: [
        {
          text: 'Editar',
          cssClass: 'primary',
          handler: () => {
            this.showToast('Edición de perfil próximamente', 'primary');
          }
        },
        {
          text: 'Cerrar',
          role: 'cancel'
        }
      ]
    });

    await alert.present();
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' | 'primary' = 'success') {
    const toast = await this.toastController.create({
      message: message,
      duration: 2500,
      position: 'top',
      color,
      cssClass: 'custom-toast',
      buttons: [{ 
        text: 'Cerrar', 
        role: 'cancel' 
      }]
    });
    await toast.present();
  }
}