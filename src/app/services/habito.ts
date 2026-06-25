import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class HabitoService {

  private apiUrl = 'https://habitos-back.onrender.com/api/habitos';

  constructor(private http: HttpClient, private authService: AuthService) { }

  // Función auxiliar unificada para obtener los headers reales
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token_habitos'); // 🎯 Siempre usamos token_habitos
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // 1. Obtener todos los hábitos del usuario autenticado
  obtenerHabitos(): Observable<any[]> {
    // 🎯 CORREGIDO: Ahora sí le pasamos los headers con el token
    return this.http.get<any[]>('https://habitos-back.onrender.com/api/habitos', { headers: this.getHeaders() });
  }

  // 2. Marcar/Desmarcar un hábito (Asistencia) para el día de hoy
  alternarEstadoHabito(idHabito: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${idHabito}/alternar`, {}, { headers: this.getHeaders() });
  }

  // 3. Disparar la descarga del PDF desde el Backend como un archivo binario (Blob)
  descargarPdfReporte(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/reporte/pdf`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }

  obtenerCategorias(): Observable<any[]> {
    return this.http.get<any[]>('https://habitos-back.onrender.com/api/categorias', { headers: this.getHeaders() });
  }

  crearHabito(habito: any): Observable<any> {
    return this.http.post('https://habitos-back.onrender.com/api/habitos', habito, { headers: this.getHeaders() });
  }

  crearCategoria(categoria: any): Observable<any> {
    return this.http.post('https://habitos-back.onrender.com/api/categorias', categoria, { headers: this.getHeaders() });
  }

  eliminarCategoria(idCategoria: number): Observable<any> {
    return this.http.delete(`https://habitos-back.onrender.com/api/categorias/${idCategoria}`, { headers: this.getHeaders() });
  }

  descargarTrackerPdf(idUsuario: number): Observable<Blob> {
    return this.http.get(`https://habitos-back.onrender.com/api/usuarios/${idUsuario}/pdf`, { responseType: 'blob' });
  }
}
