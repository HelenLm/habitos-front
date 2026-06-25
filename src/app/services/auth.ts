import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // URL de tu controlador de autenticación en Java
  private apiUrl = 'https://habitos-back.onrender.com/api/auth';

  constructor(private http: HttpClient) { }

  // Envía las credenciales al backend y guarda el token si es exitoso
  login(correo: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { correo, password }).pipe(
      tap(response => {
        if (response && response.token) {
          localStorage.setItem('token_habitos', response.token);
        }
      })
    );
  }

  // Recupera el token para los interceptores
  getToken(): string | null {
    return localStorage.getItem('token_habitos');
  }

  // Cierra la sesión limpiando el almacenamiento local
  logout(): void {
    localStorage.removeItem('token_habitos');
  }

  // Verifica si hay una sesión activa de forma lógica
  isLoggedIn(): boolean {
    return !!this.getToken();
  }


  subirFotoPerfil(idUsuario: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('archivo', file); // Recuerda que mapea con 'archivo' en tu Java

    const token = localStorage.getItem('token_habitos');
    const headers = {
      'Authorization': `Bearer ${token}`
    };

    // Y aquí usamos el idUsuario de forma dinámica en la URL
    return this.http.put(`https://habitos-back.onrender.com/api/usuarios/${idUsuario}/foto`, formData, { headers });
  }


}
