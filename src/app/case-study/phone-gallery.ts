import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

import { I18n } from '../core/i18n/i18n.service';
import { Shot } from '../core/i18n/model';
import { Icon } from '../ui/icon';

/**
 * Galería de capturas de celular (LA MESA), cada una dentro de un marco de celular.
 * - Mobile: una captura a la vez, a todo el ancho, con flechas y contador ("3 de 8").
 *   También se puede deslizar con el dedo (scroll-snap); el contador sigue al scroll.
 * - Desde tablet: grilla de hasta 4, sin flechas.
 * Tocar una captura avisa cuál es (`opened`) para abrirla en grande en el visor.
 */
@Component({
  selector: 'app-phone-gallery',
  imports: [NgOptimizedImage, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="viewport" #viewport (scroll)="onScroll()">
      <ul class="track" [attr.aria-label]="t().ui.screenshots">
        @for (shot of shots(); track shot.src) {
          <li>
            <a class="phone" [href]="shot.src" (click)="opened.emit({ index: $index, event: $event })">
              <span class="screen">
                <img [ngSrc]="shot.src" [alt]="shot.alt" fill sizes="(min-width: 48rem) 12rem, 65vw" />
              </span>
            </a>
          </li>
        }
      </ul>
    </div>

    <div class="controls">
      <button
        type="button"
        class="arrow"
        [attr.aria-label]="t().ui.previousScreenshot"
        [disabled]="current() === 0"
        (click)="go(current() - 1)"
      >
        <app-icon name="arrow-left" />
      </button>
      <p class="count" aria-live="polite">{{ t().ui.screenshotCount(current() + 1, shots().length) }}</p>
      <button
        type="button"
        class="arrow"
        [attr.aria-label]="t().ui.nextScreenshot"
        [disabled]="current() === shots().length - 1"
        (click)="go(current() + 1)"
      >
        <app-icon name="arrow-right" />
      </button>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-block: var(--space-6) var(--space-4);
    }

    /* Mobile: una captura por "página"; el scroll-snap hace que siempre quede una entera. */
    .viewport {
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scrollbar-width: none;
    }

    .viewport::-webkit-scrollbar {
      display: none;
    }

    .track {
      display: flex;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      flex: 0 0 100%;
      justify-content: center;
      scroll-snap-align: center;
      padding-block: var(--space-2);
    }

    .phone {
      display: block;
      width: min(65%, 15rem);
      padding: 0.4rem;
      border: 1px solid var(--color-navy-line);
      border-radius: 2rem;
      background: var(--color-device);
      cursor: zoom-in;
      transition: transform var(--duration-base) var(--ease-out);
    }

    .phone:focus-visible {
      outline-color: var(--color-sky);
    }

    .screen {
      position: relative;
      display: block;
      aspect-ratio: 1 / 2;
      border-radius: 1.6rem;
      overflow: clip;
    }

    .screen img {
      object-fit: cover;
      object-position: top;
    }

    @media (hover: hover) {
      .phone:hover {
        transform: translateY(-0.5rem) scale(1.03);
      }
    }

    .controls {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-4);
      margin-top: var(--space-4);
    }

    .arrow {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--tap-min);
      height: var(--tap-min);
      padding: 0;
      border: 1px solid var(--color-navy-line);
      border-radius: var(--radius-pill);
      background: var(--color-navy-surface);
      color: var(--color-text-on-navy);
      cursor: pointer;
    }

    .arrow:focus-visible {
      outline-color: var(--color-sky);
    }

    .arrow:disabled {
      opacity: 0.4;
      cursor: default;
    }

    .count {
      min-width: 4.5rem;
      margin: 0;
      color: var(--color-text-on-navy-muted);
      font-size: var(--fs-sm);
      text-align: center;
    }

    /* Desde tablet: grilla centrada de hasta 4, sin flechas. */
    @media (min-width: 48rem) {
      :host {
        padding: var(--space-8) var(--space-6);
      }

      .viewport {
        overflow: visible;
      }

      .track {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 12rem));
        justify-content: center;
        gap: var(--space-6);
      }

      .phone {
        width: 100%;
      }

      .controls {
        display: none;
      }
    }
  `,
})
export class PhoneGallery {
  protected readonly t = inject(I18n).t;

  readonly shots = input.required<Shot[]>();
  readonly opened = output<{ index: number; event: Event }>();

  /** Captura que se está viendo en mobile (0 = la primera). */
  protected readonly current = signal(0);
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');

  /** Va a la captura `index` (las flechas). El contador cambia enseguida; el scroll lo acompaña. */
  protected go(index: number): void {
    const target = Math.max(0, Math.min(index, this.shots().length - 1));
    this.current.set(target);
    const el = this.viewport().nativeElement;
    const reduce = el.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo?.({ left: target * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  }

  /** Al deslizar con el dedo, el contador sigue a la captura que quedó a la vista. */
  protected onScroll(): void {
    const el = this.viewport().nativeElement;
    if (el.clientWidth === 0) return;
    this.current.set(Math.round(el.scrollLeft / el.clientWidth));
  }
}
