import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Shot } from '../core/i18n/model';
import { PhoneGallery } from './phone-gallery';

const shots: Shot[] = [
  { src: '/uno.webp', width: 480, height: 960, alt: 'Pantalla uno' },
  { src: '/dos.webp', width: 480, height: 960, alt: 'Pantalla dos' },
  { src: '/tres.webp', width: 480, height: 960, alt: 'Pantalla tres' },
];

async function render() {
  const fixture = TestBed.createComponent(PhoneGallery);
  fixture.componentRef.setInput('shots', shots);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const [prev, next] = Array.from(el.querySelectorAll<HTMLButtonElement>('.arrow'));
  return { fixture, el, prev, next };
}

describe('PhoneGallery', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('muestra cada captura dentro de un celular, con su alt', async () => {
    const { el } = await render();
    const imgs = el.querySelectorAll('.phone img');
    expect(imgs.length).toBe(3);
    expect(imgs[1].getAttribute('alt')).toBe('Pantalla dos');
  });

  it('arranca en la primera: contador "1 de 3" y la flecha de atrás deshabilitada', async () => {
    const { el, prev, next } = await render();
    expect(el.querySelector('.count')?.textContent?.trim()).toBe('1 de 3');
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(false);
  });

  it('las flechas pasan de a una captura y se deshabilitan en las puntas', async () => {
    const { fixture, el, prev, next } = await render();
    next.click();
    next.click();
    await fixture.whenStable();
    expect(el.querySelector('.count')?.textContent?.trim()).toBe('3 de 3');
    expect(next.disabled).toBe(true);
    expect(prev.disabled).toBe(false);
  });

  it('al tocar una captura avisa cuál es, para abrirla en grande', async () => {
    const { fixture, el } = await render();
    const opened: number[] = [];
    fixture.componentInstance.opened.subscribe((e) => opened.push(e.index));
    el.querySelectorAll<HTMLAnchorElement>('.phone')[2].dispatchEvent(
      new MouseEvent('click', { cancelable: true }),
    );
    expect(opened).toEqual([2]);
  });
});
