import { Injectable, inject } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class Auth {
   private supabase: SupabaseClient;
  private storage: Storage | null = null;
  private storageService = inject(Storage);

  constructor() {
    // Configurar Supabase
    const supabaseUrl = 'https://thvsrhztucgzpsenyubm.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRodnNyaHp0dWNnenBzZW55dWJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5ODc1NTcsImV4cCI6MjA3MTU2MzU1N30.ebAembNC_NFGa_SJ2TV2hxKYt-z5G06jKT3wArsR2aI';
    this.supabase = createClient(supabaseUrl, supabaseKey);
    
    this.initStorage();
  }

  async initStorage() {
    this.storage = await this.storageService.create();
  }
  // Método de login con Supabase
  async loginWithSupabase(email: string, password: string) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (error) throw error;

      // Guardar en localStorage
      await this.storage?.set('user', data.user);
      return { success: true, user: data.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Método de login con LocalStorage (fallback)
  async loginWithLocalStorage(email: string, password: string) {
    try {
      // Usuarios de prueba (en producción usar base de datos)
      const testUsers = [
        { email: 'test@test.com', password: '123456', name: 'Usuario Test' },
        { email: 'admin@admin.com', password: 'admin123', name: 'Administrador' }
      ];

      const user = testUsers.find(u => u.email === email && u.password === password);
      
      if (user) {
        await this.storage?.set('user', { email: user.email, name: user.name });
        return { success: true, user: { email: user.email, name: user.name } };
      } else {
        return { success: false, error: 'Credenciales inválidas' };
      }
    } catch (error: any) {
      return { success: false, error: 'Error en el login local' };
    }
  }

  // Verificar si el usuario está logueado
  async isLoggedIn(): Promise<boolean> {
    const user = await this.storage?.get('user');
    return !!user;
  }

  // Obtener usuario actual
  async getCurrentUser() {
    return await this.storage?.get('user');
  }

  // Cerrar sesión
  async logout() {
    await this.supabase.auth.signOut();
    await this.storage?.remove('user');
  }

  // Registrar nuevo usuario en Supabase
  async register(email: string, password: string) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email: email,
        password: password
      });

      if (error) throw error;
      return { success: true, user: data.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
}
