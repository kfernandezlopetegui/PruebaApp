import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,          // ✅ Agregar
  IonToolbar,         // ✅ Agregar
  IonTitle,           // ✅ Agregar
  IonButtons,         // ✅ Agregar
  IonBackButton,      // ✅ Agregar - Faltaba este
  IonButton,
  IonIcon,
  IonItem,
  IonInput,
  IonText,
  IonCheckbox,
  ToastController,
  LoadingController,
  AlertController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { 
  personOutline,
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  checkmarkCircle,
  alertCircleOutline,
  personAddOutline,
  arrowBack
} from 'ionicons/icons';

import { Auth, QuickUser } from '../../services/auth';
import { FormData } from '../../services/form-data';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,          // ✅ Agregar a imports
    IonToolbar,         // ✅ Agregar a imports
    IonTitle,           // ✅ Agregar a imports
    IonButtons,         // ✅ Agregar a imports
    IonBackButton,      // ✅ Agregar a imports - Este faltaba
    IonButton,
    IonIcon,
    IonItem,
    IonInput,
    IonText,
    IonCheckbox
  ]
})
export class RegisterPage implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(Auth);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private loadingController = inject(LoadingController);
  private alertController = inject(AlertController);
  private formDataService = inject(FormData);

  registerForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  quickAccessUsers: QuickUser[] = [];

  // Propiedades de formulario para ngModel
  userName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  acceptTerms: boolean = false;

  constructor() {
    // ✅ Agregar registro de iconos
    addIcons({
      personOutline,
      mailOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      checkmarkCircle,
      alertCircleOutline,
      personAddOutline,
      arrowBack
    });

    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, this.emailDomainValidator]],
      password: ['', [Validators.required, Validators.minLength(6), this.passwordStrengthValidator]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.formDataService.clearRegisterData();
    this.clearAllFields();
    this.quickAccessUsers = this.authService.getQuickAccessUsers();
  }

  ionViewWillEnter() {
    this.formDataService.clearRegisterData();
    this.clearAllFields();
  }

  ionViewDidLeave() {
    this.formDataService.clearRegisterData();
    this.clearAllFields();
  }

  clearAllFields() {
    this.userName = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.acceptTerms = false;

    // También limpiar el reactive form
    this.registerForm.reset();
  }

  // Validador personalizado para la fortaleza de la contraseña
  passwordStrengthValidator(control: AbstractControl): { [key: string]: any } | null {
    const value = control.value;
    if (!value) return null;

    const hasNumber = /[0-9]/.test(value);
    const hasLetter = /[a-zA-Z]/.test(value);
    const hasLength = value.length >= 6;

    const valid = hasNumber && hasLetter && hasLength;

    if (!valid) {
      return { 'passwordStrength': { hasNumber, hasLetter, hasLength } };
    }

    return null;
  }

  // Validador para dominios de email permitidos
  emailDomainValidator(control: AbstractControl): { [key: string]: any } | null {
    const value = control.value;
    if (!value) return null;

    const allowedDomains = ['gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com', 'prueba.com'];
    const emailDomain = value.split('@')[1];

    if (emailDomain && !allowedDomains.includes(emailDomain.toLowerCase())) {
      return { 'emailDomain': { actualDomain: emailDomain, allowedDomains } };
    }

    return null;
  }

  // Validador para que las contraseñas coincidan
  passwordMatchValidator(form: AbstractControl): { [key: string]: any } | null {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { 'passwordMismatch': true };
    }

    return null;
  }

  // Registro del usuario
  async onRegister() {
    if (this.registerForm.valid && !this.isLoading) {
      const loading = await this.loadingController.create({
        message: 'Registrando usuario...',
        spinner: 'crescent'
      });
      await loading.present();
      this.isLoading = true;

      try {
        const { name, email, password } = this.registerForm.value;
        const result = await this.authService.register(email, password, name);

        await loading.dismiss();
        this.isLoading = false;

        if (result.success) {
          await this.showSuccessMessage();
          this.clearAllFields();
          this.router.navigate(['/welcome']);
        } else {
          await this.showToast(result.error || 'Error en el registro', 'danger');
        }
      } catch (error) {
        await loading.dismiss();
        this.isLoading = false;
        console.error('Registration error:', error);
        await this.showToast('Error inesperado durante el registro', 'danger');
      }
    } else {
      this.markAllFieldsAsTouched();
      await this.showToast('Por favor corrige los errores en el formulario', 'warning');
    }
  }

  // Acceso rápido con usuarios predefinidos
  async quickAccess(userIndex: number) {
    const loading = await this.loadingController.create({
      message: 'Accediendo...',
      spinner: 'circular'
    });
    await loading.present();

    try {
      const result = await this.authService.quickAccess(userIndex);
      await loading.dismiss();

      if (result.success) {
        await this.showToast('¡Acceso rápido exitoso!', 'success');
        this.clearAllFields();
        this.router.navigate(['/welcome']);
      } else {
        await this.showToast(result.error || 'Error en acceso rápido', 'danger');
      }
    } catch (error) {
      await loading.dismiss();
      console.error('Quick access error:', error);
      await this.showToast('Error en acceso rápido', 'danger');
    }
  }

  // Mostrar/ocultar contraseña
  togglePasswordVisibility(field: 'password' | 'confirmPassword') {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  // Navegar al login
  goToLogin() {
    this.clearAllFields();
    this.router.navigate(['/login']);
  }

  // Marcar todos los campos como tocados para mostrar errores
  private markAllFieldsAsTouched() {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }

  // Mensaje de éxito
  private async showSuccessMessage() {
    const alert = await this.alertController.create({
      header: '¡Registro Exitoso!',
      message: 'Tu cuenta ha sido creada correctamente. Bienvenido a PruebaApp.',
      buttons: ['Continuar'],
      cssClass: 'success-alert'
    });
    await alert.present();
  }

  // Mostrar toast
  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'top',
      cssClass: 'custom-toast',
      buttons: [{ text: 'Cerrar', role: 'cancel' }]
    });
    await toast.present();
  }

  // Getters para los controles del formulario
  get name() { return this.registerForm.get('name'); }
  get emailControl() { return this.registerForm.get('email'); }
  get passwordControl() { return this.registerForm.get('password'); }
  get confirmPasswordControl() { return this.registerForm.get('confirmPassword'); }
  get acceptTermsControl() { return this.registerForm.get('acceptTerms'); }

  // Obtener mensaje de error para un campo específico
  getFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);
    if (!field?.errors || !field.touched) return '';

    const errors = field.errors;

    switch (fieldName) {
      case 'name':
        if (errors['required']) return 'El nombre es requerido';
        if (errors['minlength']) return 'El nombre debe tener al menos 2 caracteres';
        if (errors['maxlength']) return 'El nombre no puede tener más de 50 caracteres';
        break;

      case 'email':
        if (errors['required']) return 'El email es requerido';
        if (errors['email']) return 'El formato del email no es válido';
        if (errors['emailDomain']) {
          const allowedDomains = errors['emailDomain'].allowedDomains.join(', ');
          return `Dominio no permitido. Usa: ${allowedDomains}`;
        }
        break;

      case 'password':
        if (errors['required']) return 'La contraseña es requerida';
        if (errors['minlength']) return 'La contraseña debe tener al menos 6 caracteres';
        if (errors['passwordStrength']) {
          const strength = errors['passwordStrength'];
          const issues = [];
          if (!strength.hasNumber) issues.push('un número');
          if (!strength.hasLetter) issues.push('una letra');
          if (!strength.hasLength) issues.push('al menos 6 caracteres');
          return `La contraseña debe contener ${issues.join(' y ')}`;
        }
        break;

      case 'confirmPassword':
        if (errors['required']) return 'Confirma tu contraseña';
        if (this.registerForm.errors?.['passwordMismatch']) {
          return 'Las contraseñas no coinciden';
        }
        break;

      case 'acceptTerms':
        if (errors['required']) return 'Debes aceptar los términos y condiciones';
        break;
    }

    return '';
  }

  // Verificar si un campo es válido
  isFieldValid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return field ? field.valid && field.touched : false;
  }

  // Verificar si un campo es inválido
  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }
}