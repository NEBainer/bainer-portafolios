import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';

/**
 * Animación de entrada que pasa UNA sola vez (hasta recargar la página).
 *
 * Mientras el elemento está abajo de la pantalla queda "pendiente" (clase `.reveal-pending`);
 * cuando entra, se la saca y deja de observarlo. El CSS de cada componente define cómo se ve
 * el estado pendiente y la transición hacia el lugar final (y la apaga con reduced-motion).
 *
 * - Si al cargar ya está a la vista (o arriba), no se anima.
 * - En el prerender y antes de que cargue el JS no hay clase: todo se ve en su lugar.
 *
 * Reemplaza a las scroll-driven animations en los dispositivos de Proyectos: esas van atadas
 * al scroll y, al subir, la animación retrocedía.
 */
@Directive({
  selector: '[appRevealOnce]',
  host: { '[class.reveal-pending]': 'pending()' },
})
export class RevealOnce {
  protected readonly pending = signal(false);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const view = el.ownerDocument.defaultView;
      if (!view || !('IntersectionObserver' in view)) return;
      if (el.getBoundingClientRect().top < view.innerHeight * 0.75) return;

      this.pending.set(true);
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          this.pending.set(false);
          observer.disconnect();
        },
        // Se dispara cuando el elemento ya pasó el último cuarto de la pantalla:
        // así el movimiento se ve, en vez de pasar justo en el borde de abajo.
        { rootMargin: '0px 0px -25% 0px' },
      );
      observer.observe(el);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
