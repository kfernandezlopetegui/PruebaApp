import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FormData {
  
   private tempLoginData = {
    email: '',
    password: ''
  };

  private tempRegisterData = {
    userName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  };

  constructor() { }

  // Métodos para login
  clearLoginData() {
    this.tempLoginData = {
      email: '',
      password: ''
    };
  }

  getLoginData() {
    return { ...this.tempLoginData };
  }

  setLoginData(data: Partial<typeof this.tempLoginData>) {
    this.tempLoginData = { ...this.tempLoginData, ...data };
  }

  // Métodos para registro
  clearRegisterData() {
    this.tempRegisterData = {
      userName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false
    };
  }

  getRegisterData() {
    return { ...this.tempRegisterData };
  }

  setRegisterData(data: Partial<typeof this.tempRegisterData>) {
    this.tempRegisterData = { ...this.tempRegisterData, ...data };
  }

  // Limpiar todo
  clearAllTempData() {
    this.clearLoginData();
    this.clearRegisterData();
  }

  // Método para limpiar al navegar entre páginas
  clearOnNavigation() {
    this.clearAllTempData();
  }
}
