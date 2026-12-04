import { frameFor } from './media';

describe('frameFor', () => {
  it('pone las capturas verticales en un celular', () => {
    expect(frameFor({ src: '/a.webp', width: 480, height: 960, alt: 'Pantalla' })).toBe('phone');
  });

  it('pone las capturas horizontales en un navegador', () => {
    expect(frameFor({ src: '/b.webp', width: 1366, height: 552, alt: 'Sitio' })).toBe('browser');
  });

  it('trata un placeholder como captura de navegador', () => {
    expect(frameFor('[CAPTURA]')).toBe('browser');
  });
});
