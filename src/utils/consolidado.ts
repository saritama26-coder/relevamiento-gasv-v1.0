import type { Ficha } from '../types';

export interface DetalleAmbiente {
  fichaId: string;
  codigo: string;
  ambiente: string;
  cantidad: number;
}

export interface FilaConsolidada {
  key: string;
  elemento: string;
  actividad: string;
  unidad: string;
  total: number;
  detalle: DetalleAmbiente[];
}

/** Acumula la sección 8 de todas las fichas y conserva de qué ambiente sale cada cantidad. */
export function consolidarCuantificacion(fichas: Ficha[]): FilaConsolidada[] {
  const map: Record<string, FilaConsolidada> = {};
  fichas.forEach((f) => {
    f.cuan.forEach((item) => {
      const elemento = (item.elemento || '').trim();
      const actividad = (item.actividad || '').trim();
      const unidad = (item.unidad || 'u').trim();
      const qty = parseFloat(String(item.cantidad).replace(',', '.'));
      if (isNaN(qty) || qty <= 0 || (!elemento && !actividad)) return;
      const key = `${elemento.toLowerCase()}|${actividad.toLowerCase()}|${unidad.toLowerCase()}`;
      const fila = (map[key] ||= { key, elemento, actividad, unidad, total: 0, detalle: [] });
      fila.total += qty;
      const previo = fila.detalle.find((d) => d.fichaId === f.id);
      if (previo) previo.cantidad += qty;
      else fila.detalle.push({ fichaId: f.id, codigo: f.codigo || 'S/C', ambiente: f.ambiente || 'Sin nombre', cantidad: qty });
    });
  });
  return Object.values(map).sort((a, b) => a.elemento.localeCompare(b.elemento));
}

/** Resalta en la sección 8 de la ficha abierta las filas que corresponden a la actividad consolidada. */
export function resaltarFilaCuantificacion(key: string): void {
  window.setTimeout(() => {
    const titulo = Array.from(document.querySelectorAll('h2')).find((h) => h.textContent?.trim().startsWith('8. Cuantificación'));
    const seccion = titulo?.parentElement;
    if (!seccion) return;
    const norm = (v: string) => v.trim().toLowerCase();
    const [elemento, actividad] = key.split('|');
    const filas = new Set<HTMLElement>();
    seccion.querySelectorAll<HTMLInputElement>('input, textarea').forEach((campo) => {
      if (norm(campo.value) !== actividad || campo.offsetParent === null) return;
      const fila = campo.closest<HTMLElement>('tr, .rounded-xl');
      if (fila && Array.from(fila.querySelectorAll<HTMLInputElement>('input, textarea')).some((c) => norm(c.value) === elemento)) filas.add(fila);
    });
    const lista = Array.from(filas);
    (lista[0] || titulo).scrollIntoView({ behavior: 'smooth', block: 'center' });
    lista.forEach((fila) => {
      fila.style.outline = '3px solid #f59e0b';
      window.setTimeout(() => { fila.style.outline = ''; }, 6000);
    });
  }, 300);
}
