import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; // 🎯 CORREGIDO: Añadimos RouterModule aquí
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule], // 🌟 Ahora sí Angular sabe qué es RouterModule
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent { // Le agregué el public por si lo manejas así, o puedes dejarlo solo como class
  correo: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin(): void {
    if (!this.correo || !this.password) {
      this.errorMessage = 'Por favor, llena todos los campos.';
      return;
    }

    this.authService.login(this.correo, this.password).subscribe({
      next: (response) => {
        console.log('Login exitoso, token guardado:', response.token);

        // 🎯 GUARDAMOS EL TOKEN DE FORMA CORRECTA Y PROFESIONAL
        localStorage.setItem('token_habitos', response.token);
        window.location.href = '/dashboard';
        // Redirigir al Dashboard o pantalla principal
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Credenciales incorrectas. Intenta de nuevo.';
      }
    });
  }
}
