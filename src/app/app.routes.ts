import { Routes } from '@angular/router';
import { Register } from './components/auth/register/register';
import { LoginComponent } from './components/login/login';
import { DashboardComponent } from './components/dashboard/dashboard'; // <-- Agregamos esta línea apuntando a tu archivo suelto 🎯

export const routes: Routes = [
  // 1. Si entran a la raíz de la página, los redirigimos automáticamente al login
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // 2. Ruta formal para mostrar la pantalla de inicio de sesión
  { path: 'login', component: LoginComponent },
  { path: 'register', component: Register },

  // 3. Ruta para el Dashboard
  { path: 'dashboard', component: DashboardComponent },
  { path: '**', redirectTo: 'login' }
];
