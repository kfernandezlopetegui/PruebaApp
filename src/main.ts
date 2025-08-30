import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { provideHttpClient } from '@angular/common/http';
import { StatusBar, Style } from '@capacitor/status-bar';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// Import para Storage
import { importProvidersFrom } from '@angular/core';
import { IonicStorageModule } from '@ionic/storage-angular';

// Configurar StatusBar
StatusBar.setBackgroundColor({ color: '#0f0c29' });
StatusBar.setStyle({ style: Style.Dark });

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(),
    // Configurar Storage para Standalone
    importProvidersFrom(IonicStorageModule.forRoot())
  ],
});