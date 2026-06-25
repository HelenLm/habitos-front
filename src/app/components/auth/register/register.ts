import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html', // 🎯 Asegúrate de que coincida con el nombre de tu archivo HTML
  styleUrl: './register.css'      // 🎯 Asegúrate de que coincida con el nombre de tu archivo CSS
})
export class Register {
  // Objeto para capturar los datos desde los inputs del formulario
  usuario = {
    nombre: '',
    email: '',
    password: ''
  };

  errorMensaje: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  onRegister(): void {
    if (!this.usuario.nombre || !this.usuario.email || !this.usuario.password) {
      this.errorMensaje = 'Por favor, llena todos los campos.';
      return;
    }

    // 🎯 Petición POST directa a tu endpoint público de Spring Boot
    this.http.post('https://habitos-back.onrender.com/api/auth/register', this.usuario).subscribe({
      next: (response: any) => {
        console.log('¡Usuario registrado con éxito!', response);
        alert('Registro exitoso. Ahora puedes iniciar sesión.');
        this.router.navigate(['/login']); // Te manda directo a la pantalla de Login
      },
      error: (err) => {
        console.error('Error en el registro:', err);
        this.errorMensaje = err.error?.mensaje || 'Hubo un error al registrar el usuario.';
      }
    });
  }
}
