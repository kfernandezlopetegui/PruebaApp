import { Component, OnInit, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, IonText, AnimationController } from '@ionic/angular/standalone';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-splash-screen',
  templateUrl: './splash-screen.component.html',
  styleUrls: ['./splash-screen.component.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonText]
})
export class SplashScreenComponent implements OnInit {
  @ViewChild('splashContainer', { read: ElementRef }) splashContainer!: ElementRef;
  @ViewChild('staticLogo', { read: ElementRef }) staticLogo!: ElementRef;
  @ViewChild('animatedContent', { read: ElementRef }) animatedContent!: ElementRef;

  private animationCtrl = inject(AnimationController);
  private router = inject(Router);
  private auth = inject(Auth);

  // Personaliza estos datos con tu información
  readonly studentInfo = {
    name: 'FERNANDEZ LOPETEGUI, KAREN',  // Cambiar por tu apellido y nombre
    division: 'Div. 341 - Trabajo Final Integrador',
    year: '2025'
  };

  // Control de fases del splash
  showStaticLogo = true;
  showAnimatedContent = false;

  ngOnInit() {
    this.checkAuthStatus();
  }

  ngAfterViewInit() {
    this.startSplashSequence();
  }

  private async checkAuthStatus() {
    const isLoggedIn = await this.auth.isLoggedIn();
    sessionStorage.setItem('userLoggedIn', isLoggedIn.toString());
  }

  private startSplashSequence() {
    // Fase 1: Mostrar logo estático por 1.5s (como WhatsApp)
    setTimeout(() => {
      this.transitionToAnimated();
    }, 1500);
  }

  private transitionToAnimated() {
    // Ocultar logo estático y mostrar contenido animado
    this.showStaticLogo = false;
    this.showAnimatedContent = true;
    
    // Esperar un frame para que Angular renderice el nuevo contenido
    setTimeout(() => {
      this.startAnimations();
    }, 100);
  }

  private startAnimations() {
    if (!this.animatedContent) return;

    // Contenido completo aparece con fade in
    const contentAnimation = this.animationCtrl
      .create()
      .addElement(this.animatedContent.nativeElement)
      .duration(800)
      .fromTo('opacity', 0, 1)
      .fromTo('transform', 'scale(0.9)', 'scale(1)')
      .easing('cubic-bezier(0.25, 0.8, 0.25, 1)');

    // Animación de salida después de 2s
    const exitAnimation = this.animationCtrl
      .create()
      .addElement(this.splashContainer.nativeElement)
      .duration(600)
      .delay(2000)
      .fromTo('opacity', 1, 0)
      .fromTo('transform', 'scale(1)', 'scale(1.05)')
      .easing('cubic-bezier(0.4, 0, 1, 1)')
      .onFinish(() => {
        this.navigateToApp();
      });

    // Ejecutar animaciones
    contentAnimation.play();
    exitAnimation.play();
  }

  private navigateToApp() {
    const isLoggedIn = sessionStorage.getItem('userLoggedIn') === 'true';
    
    if (isLoggedIn) {
      this.router.navigate(['/welcome'], { replaceUrl: true });
    } else {
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }

  skipAnimation() {
    this.navigateToApp();
  }
}