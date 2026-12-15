import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { cargarProgreso } from './datos/progreso';
import { cargarGrabadas } from './voz/audio';
import './estilos.css';

registerSW({ immediate: true });
// Pide al navegador que no borre el progreso ni las grabaciones.
navigator.storage?.persist?.().catch(() => {});

void Promise.all([cargarProgreso(), cargarGrabadas()]).finally(() => {
  createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>);
});
