import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonContent, 
  IonButton, 
  IonIcon,
  ToastController,
  AlertController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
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

  userEmail: string = '';
  authMethod = {
    title: 'LocalStorage',
    description: 'Datos guardados localmente',
    icon: 'phone-portrait'
  };

  async ngOnInit() {
    await this.loadUserData();
  }

  async loadUserData() {
    const user = await this.authService.getCurrentUser();
    
    if (user) {
      this.userEmail = user.email;
      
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

  async logout() {
    const alert = await this.alertController.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que quieres cerrar sesión?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Salir',
          handler: async () => {
            await this.authService.logout();
            this.showToast('Sesión cerrada exitosamente');
            this.router.navigate(['/login']);
          }
        }
      ]
    });

    await alert.present();
  }

  goToApp() {
    // Redirigir a las tabs principales
    this.router.navigate(['/tabs']);
  }

  async viewProfile() {
    // Por ahora mostrar información del usuario
    const user = await this.authService.getCurrentUser();
    
    const alert = await this.alertController.create({
      header: 'Perfil de Usuario',
      message: `
        <strong>Email:</strong> ${user.email}<br>
        <strong>Método:</strong> ${this.authMethod.title}<br>
        <strong>Nombre:</strong> ${user.name || 'Usuario'}
      `,
      buttons: ['Cerrar']
    });

    await alert.present();
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: 'success'
    });
    toast.present();
  }
}