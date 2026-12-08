import test from 'node:test';
import assert from 'node:assert/strict';
import { consolidarCuantificacion } from './consolidado';
import type { Ficha } from '../types';

test('consolida la sección 8 y conserva la cantidad de cada ambiente', () => {
  const fila = (cantidad: string) => ({ elemento: 'Espejo', actividad: 'Suministro', unidad: 'm²', cantidad });
  const fichas = [
    { id: 'a', codigo: 'A-1', ambiente: 'Baño', cuan: [fila('1,50'), fila('0.50')] },
    { id: 'b', codigo: 'B-1', ambiente: 'Aula', cuan: [fila('3'), fila('0')] },
  ] as unknown as Ficha[];
  const [r] = consolidarCuantificacion(fichas);
  assert.equal(r.total, 5);
  assert.deepEqual(r.detalle.map((d) => [d.codigo, d.cantidad]), [['A-1', 2], ['B-1', 3]]);
});
