import { Component, OnInit } from '@angular/core';
import { HabitoService } from '../../services/habito';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

// Interfaz explícita para la estructura del Hábito
interface HabitoStructure {
  idHabito: number;
  nombre: string;
  descripcion: string;
  completadoHoy: boolean;
  racha: number;
  categoria?: { idCategoria: number; nombre: string }; // 🎯 Objeto Categoría enlazado
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {

  habitos: HabitoStructure[] = [];
  categorias: any[] = []; // 🎯 Lista de categorías traídas de Java
  totalCompletados: number = 0;
  rachaMaxima: number = 0;
  imagenPerfilUrl: string | null = null;

  // Variables de control para el Modal
  mostrarModal: boolean = false;
  nuevoHabitoNombre: string = '';
  nuevoHabitoDescripcion: string = '';
  idCategoriaSeleccionada: number | null = null; // 🎯 Guarda el ID de la categoría que elijas
  errorModal: string = '';
  seccionActiva: string = 'dashboard';
  mostrarModalCategoria: boolean = false;
  nuevaCategoriaNombre: string = '';
  errorModalCategoria: string = '';

  constructor(
    private habitoService: HabitoService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarMisHabitos();
    this.cargarFotoPerfilInicial();
    this.cargarMisCategorias(); // 🎯 Trae las categorías al arrancar
  }

  obtenerIdDesdeToken(): number | null {
    const token = localStorage.getItem('token_habitos');
    if (!token) return null;

    try {
      const partes = token.split('.');
      if (partes.length < 2) return null;

      const payloadDecodificado = atob(partes[1]);
      const tokenData = JSON.parse(payloadDecodificado);
      return tokenData.idUsuario || null;
    } catch (error) {
      console.error('Error al decodificar el token JWT:', error);
      return null;
    }
  }

  cargarMisHabitos(): void {
    this.habitoService.obtenerHabitos().subscribe({
      next: (data: any[]) => {
        this.habitos = data.map(h => ({
          idHabito: h.idHabito,
          nombre: h.nombre,
          descripcion: h.descripcion,
          completadoHoy: h.completadoHoy === true,
          racha: h.racha || 0,
          categoria: h.categoria
        }));
        this.calcularMetricas();
      },
      error: (err: any) => console.error('Error al traer hábitos:', err)
    });
  }

  // 🎯 Método para alimentar el select del modal
  cargarMisCategorias(): void {
    this.habitoService.obtenerCategorias().subscribe({
      next: (data: any[]) => {
        this.categorias = data;
      },
      error: (err: any) => console.error('Error al traer categorías de Java:', err)
    });
  }

  cargarFotoPerfilInicial(): void {
    const idUsuario = this.obtenerIdDesdeToken();
    if (idUsuario) {
      // Intentamos cargar la foto, pero si da 404 puedes manejar una imagen por defecto en el HTML con (error)
      this.imagenPerfilUrl = `https://habitos-back.onrender.com/api/usuarios/${idUsuario}/foto`;
    } else {
      this.imagenPerfilUrl = 'assets/default-avatar.png'; // Respaldo por si no hay sesión
    }
  }

  calcularMetricas(): void {
    this.totalCompletados = this.habitos.filter(h => h.completadoHoy).length;
    this.rachaMaxima = this.habitos.length > 0
      ? Math.max(...this.habitos.map(h => h.racha || 0))
      : 0;
  }

  alternarHabito(habito: HabitoStructure): void {
    const estadoOriginal = habito.completadoHoy;
    const rachaOriginal = habito.racha;

    habito.completadoHoy = !habito.completadoHoy;

    if (habito.completadoHoy) {
      habito.racha = (habito.racha || 0) + 1;
    } else {
      habito.racha = Math.max(0, (habito.racha || 1) - 1);
    }
    this.calcularMetricas();

    this.habitoService.alternarEstadoHabito(habito.idHabito).subscribe({
      next: (resultado: any) => {
        if (resultado) {
          habito.completadoHoy = (resultado.completadoHoy !== undefined && resultado.completadoHoy !== null)
            ? (resultado.completadoHoy === true)
            : habito.completadoHoy;

          habito.racha = (resultado.racha !== undefined && resultado.racha !== null)
            ? resultado.racha
            : habito.racha;

          this.calcularMetricas();
        }
      },
      error: (err: any) => {
        console.error('Error al guardar estado en YugabyteDB:', err);
        habito.completadoHoy = estadoOriginal;
        habito.racha = rachaOriginal;
        this.calcularMetricas();
      }
    });
  }

  onFotoSeleccionada(event: any): void {
    const archivo: File = event.target.files[0];
    const idUsuario = this.obtenerIdDesdeToken();

    if (archivo && idUsuario) {
      this.authService.subirFotoPerfil(idUsuario, archivo).subscribe({
        next: (response: any) => {
          console.log('¡Foto binaria guardada con éxito!', response);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            this.imagenPerfilUrl = e.target.result;
          };
          reader.readAsDataURL(archivo);
        },
        error: (err: any) => console.error('Error al subir la foto de perfil:', err)
      });
    }
  }

  abrirModal(): void {
    console.log('--- ¡SÍ ENTRÓ AL MÉTODO ABRIR MODAL! ---');
    this.mostrarModal = true;
    this.nuevoHabitoNombre = '';
    this.nuevoHabitoDescripcion = '';
    this.idCategoriaSeleccionada = null;
    this.errorModal = '';
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  guardarNuevoHabito(): void {
    if (!this.nuevoHabitoNombre.trim() || !this.nuevoHabitoDescripcion.trim() || !this.idCategoriaSeleccionada) {
      this.errorModal = 'Por favor, llena todos los campos y selecciona una categoría.';
      return;
    }

    // 🎯 PAYLOAD ACTUALIZADO Y SEGURO: Ya no mandamos la propiedad 'usuario' con ID fijo.
    // El backend lo asocia automáticamente usando el Principal del Token JWT de la sesión actual.
    const nuevoHabitoPayload = {
      nombre: this.nuevoHabitoNombre,
      descripcion: this.nuevoHabitoDescripcion,
      completadoHoy: false,
      racha: 0,
      categoria: {
        idCategoria: this.idCategoriaSeleccionada
      }
    };

    this.habitoService.crearHabito(nuevoHabitoPayload).subscribe({
      next: (habitoCreado: any) => {
        console.log('¡Hábito creado de forma multiusuario con éxito!', habitoCreado);

        this.habitos.push({
          idHabito: habitoCreado.idHabito,
          nombre: habitoCreado.nombre,
          descripcion: habitoCreado.descripcion,
          completadoHoy: habitoCreado.completadoHoy === true,
          racha: habitoCreado.racha || 0,
          categoria: habitoCreado.categoria
        });

        this.calcularMetricas();
        this.cerrarModal();
      },
      error: (err: any) => {
        console.error('Error al crear el hábito:', err);
        this.errorModal = 'Hubo un error al conectar con el servidor.';
      }
    });
  }

  cambiarSeccion(seccion: string, event: Event): void {
    event.preventDefault();
    this.seccionActiva = seccion;
  }

  abrirModalCategoria(): void {
    this.mostrarModalCategoria = true;
    this.nuevaCategoriaNombre = '';
    this.errorModalCategoria = '';
  }

  cerrarModalCategoria(): void {
    this.mostrarModalCategoria = false;
  }

  guardarNuevaCategoria(): void {
    if (!this.nuevaCategoriaNombre.trim()) {
      this.errorModalCategoria = 'Por favor, escribe un nombre para la categoría.';
      return;
    }

    const payload = {
      nombre: this.nuevaCategoriaNombre
    };

    this.habitoService.crearCategoria(payload).subscribe({
      next: (catCreada: any) => {
        console.log('¡Categoría guardada con éxito!', catCreada);
        this.categorias.push(catCreada);
        this.cerrarModalCategoria();
      },
      error: (err: any) => {
        console.error('Error al crear categoría:', err);
        this.errorModalCategoria = 'Hubo un error al guardar la categoría en el servidor.';
      }
    });
  }

  eliminarCategoria(idCategoria: number): void {
    if (!confirm('¿Estás segura de que deseas eliminar esta categoría? Se podría desvincular de tus hábitos.')) {
      return;
    }

    this.habitoService.eliminarCategoria(idCategoria).subscribe({
      next: () => {
        console.log(`¡Categoría #${idCategoria} eliminada con éxito!`);
        this.categorias = this.categorias.filter(cat => cat.idCategoria !== idCategoria);
      },
      error: (err: any) => {
        console.error('Error al eliminar la categoría:', err);
        alert('Hubo un error al eliminar la categoría en el servidor. Revisa si tiene hábitos asociados.');
      }
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('token_habitos');
    window.location.href = '/login'; // Forzamos refresh limpio de memoria
  }

  // 🎯 NUEVO MÉTODO: Descarga el PDF innovador usando el ID extraído del Token
  bajarTracker(): void {
    const idUsuario = this.obtenerIdDesdeToken();

    if (!idUsuario) {
      alert('No se pudo encontrar una sesión activa para generar el reporte.');
      return;
    }

    this.habitoService.descargarTrackerPdf(idUsuario).subscribe({
      next: (blob: Blob) => {
        // Creamos la URL temporal del archivo binario
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;

        // Formato de nombre dinámico: Tracker_Habitos_2026-06.pdf
        const fecha = new Date().toISOString().slice(0, 7);
        a.download = `Tracker_Habitos_${fecha}.pdf`;

        // Forzamos la descarga nativa en el navegador
        a.click();

        // Liberamos la memoria del objeto temporal
        window.URL.revokeObjectURL(url);
      },
      error: (err: any) => {
        console.error('Error al descargar el PDF desde el panel:', err);
        alert('Hubo un error al generar tu tracker mensual en PDF.');
      }
    });
  }

}
