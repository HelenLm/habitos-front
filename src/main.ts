import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { applicationConfig } from './app/app.config';
import { App } from './app/app'; // <-- Cambiado AppComponent por App

bootstrapApplication(App, applicationConfig) // <-- Cambiado AppComponent por App
  .catch((err) => console.error(err));
