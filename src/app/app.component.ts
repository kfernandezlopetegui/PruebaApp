import { Component, OnInit, inject } from '@angular/core';
import { Platform } from '@ionic/angular/standalone';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  private platform = inject(Platform);

  constructor() {
    this.initializeApp();
  }



  async initializeApp() {
    await this.platform.ready();

    // Configurar StatusBar
    if (this.platform.is('capacitor')) {
      await StatusBar.setBackgroundColor({ color: '#667eea' });
      await StatusBar.setStyle({ style: Style.Dark });
      
      // Ocultar splash screen nativo (usaremos el nuestro)
      await SplashScreen.hide();
    }
  }


   async ngOnInit() {
    await this.platform.ready();
    
    if (this.platform.is('capacitor')) {
      // Configurar status bar para APK
      await StatusBar.setStyle({ style: Style.Light });
      await StatusBar.setBackgroundColor({ color: '#667eea' });
      await StatusBar.show();
    }
  }
}