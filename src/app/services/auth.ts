// src/app/services/auth.ts (Actualizado)
import { Injectable, inject } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Storage } from '@ionic/storage-angular';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

export interface User {
  id?: string;
  email: string;
  name?: string;
  avatar?: string;
}

export interface AuthResult {
  success: boolean;
  error?: string;
  user?: User;
}

export interface QuickUser {
  index: number;
  name: string;
  email: string;
  avatar: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private supabase: SupabaseClient;
  private storage: Storage | null = null;
  private storageService = inject(Storage);
  private router = inject(Router);
  
  // Estado del usuario actual
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Usuarios de acceso rápido mejorados
  private quickAccessUsers: QuickUser[] = [
    {
      index: 0,
      name: 'Administrador',
      email: 'admin@prueba.com',
      avatar: 'shield-checkmark',
      description: 'Usuario administrador con permisos completos'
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
      description: 'Usuario estudiante con acceso limitado'
    }
  ];

  // Usuarios de prueba (incluye los de acceso rápido)
  private testUsers = [
    { email: 'admin@prueba.com', password: 'admin123', name: 'Administrador' },
    { email: 'demo@prueba.com', password: 'demo123', name: 'Usuario Demo' },
    { email: 'estudiante@prueba.com', password: 'estudiante123', name: 'Estudiante' },
    { email: 'test@test.com', password: '123456', name: 'Usuario Test' }
  ];

  constructor() {
    // Configurar Supabase
    const supabaseUrl = 'https://thvsrhztucgzpsenyubm.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRodnNyaHp0dWNnenBzZW55dWJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5ODc1NTcsImV4cCI6MjA3MTU2MzU1N30.ebAembNC_NFGa_SJ2TV2hxKYt-z5G06jKT3wArsR2aI';
    this.supabase = createClient(supabaseUrl, supabaseKey);
    
    this.initStorage();
    this.loadStoredUser();
  }

  async initStorage() {
    this.storage = await this.storageService.create();
  }

  // Cargar usuario almacenado al iniciar
  private async loadStoredUser() {
    const user = await this.storage?.get('user');
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

// src/app/services/auth.ts (Corrección línea 155)
// Busca esta línea y reemplázala:


// O mejor aún, cambia toda la sección de registro:
async register(email: string, password: string, name?: string): Promise<AuthResult> {
  try {
    // Validaciones
    const validation = this.validateRegistration(email, password);
    if (!validation.isValid) {
      return { success: false, error: validation.error };
    }

    const { data, error } = await this.supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          name: name || 'Usuario'
        }
      }
    });

    if (error) {
      return { success: false, error: this.translateError(error.message) };
    }

    if (data.user) {
      const user: User = {
        id: data.user.id,
        email: data.user.email || email,
        name: (data.user.user_metadata?.['name'] as string) || name || 'Usuario'
      };
      
      await this.storage?.set('user', user);
      this.currentUserSubject.next(user);
      
      return { success: true, user };
    }

    return { success: false, error: 'Error desconocido en el registro' };
  } catch (error: any) {
    return { success: false, error: 'Error inesperado durante el registro' };
  }
}

// También actualiza loginWithSupabase:
async loginWithSupabase(email: string, password: string): Promise<AuthResult> {
  try {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      return { success: false, error: this.translateError(error.message) };
    }

    if (data.user) {
      const user: User = {
        id: data.user.id,
        email: data.user.email || email,
        name: (data.user.user_metadata?.['name'] as string) || 'Usuario'
      };
      
      await this.storage?.set('user', user);
      this.currentUserSubject.next(user);
      
      return { success: true, user };
    }

    return { success: false, error: 'Error en la autenticación' };
  } catch (error: any) {
    return { success: false, error: 'Error inesperado durante el login' };
  }
}
  // Login local mejorado
  async loginWithLocalStorage(email: string, password: string): Promise<AuthResult> {
    try {
      const user = this.testUsers.find(u => u.email === email && u.password === password);
      
      if (user) {
        const userData: User = {
          email: user.email,
          name: user.name
        };
        
        await this.storage?.set('user', userData);
        this.currentUserSubject.next(userData);
        
        return { success: true, user: userData };
      } else {
        return { success: false, error: 'Credenciales inválidas' };
      }
    } catch (error: any) {
      return { success: false, error: 'Error en el login local' };
    }
  }

  // Acceso rápido mejorado
  async quickAccess(userIndex: number): Promise<AuthResult> {
    if (userIndex < 0 || userIndex >= this.quickAccessUsers.length) {
      return { success: false, error: 'Usuario no válido' };
    }

    const quickUser = this.quickAccessUsers[userIndex];
    const testUser = this.testUsers.find(u => u.email === quickUser.email);
    
    if (!testUser) {
      return { success: false, error: 'Usuario de acceso rápido no encontrado' };
    }

    return this.loginWithLocalStorage(testUser.email, testUser.password);
  }

  // Obtener usuarios de acceso rápido
  getQuickAccessUsers(): QuickUser[] {
    return this.quickAccessUsers;
  }

  // Verificar si está logueado
  async isLoggedIn(): Promise<boolean> {
    const user = await this.storage?.get('user');
    return !!user;
  }

  // Obtener usuario actual
  async getCurrentUser(): Promise<User | null> {
    return await this.storage?.get('user');
  }

  // Cerrar sesión
  async logout(): Promise<void> {
    try {
      await this.supabase.auth.signOut();
      await this.storage?.remove('user');
      this.currentUserSubject.next(null);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  // Validaciones de registro
  private validateRegistration(email: string, password: string): { isValid: boolean; error?: string } {
    if (!email || !email.trim()) {
      return { isValid: false, error: 'El email es requerido' };
    }

    if (!this.isValidEmail(email)) {
      return { isValid: false, error: 'El formato del email no es válido' };
    }

    if (!password || password.length < 6) {
      return { isValid: false, error: 'La contraseña debe tener al menos 6 caracteres' };
    }

    if (password.length > 50) {
      return { isValid: false, error: 'La contraseña no puede tener más de 50 caracteres' };
    }

    return { isValid: true };
  }

  // Validar formato de email
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Traducir errores de Supabase
  private translateError(error: string): string {
    const errorMap: { [key: string]: string } = {
      'Invalid login credentials': 'Credenciales de inicio de sesión inválidas',
      'User already registered': 'El usuario ya está registrado',
      'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
      'Unable to validate email address: invalid format': 'Formato de email inválido',
      'Email not confirmed': 'Email no confirmado',
      'Signup is currently disabled': 'El registro está actualmente deshabilitado',
      'User not found': 'Usuario no encontrado'
    };

    return errorMap[error] || error || 'Error desconocido';
  }
}