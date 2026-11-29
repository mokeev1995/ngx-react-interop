import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { locale } from '@showcase/i18n/locale';

/**
 * Examples that own the URL (routers, route scopes) run in the showcase app embedded as an iframe:
 * the docs site already has its own Router. The showcase is served next to the docs, at
 * `<base>/showcase/` (see the deploy job); `?demo=<id>&lang=<language>` selects the example.
 */
@Component({
  selector: 'demo-embedded-showcase',
  template: `<iframe [src]="src()" [title]="demo()" loading="lazy"></iframe>`,
  styles: `
    iframe {
      width: 100%;
      height: 420px;
      border: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmbeddedShowcase {
  readonly demo = input.required<string>();

  // Vite's `base` (`DOCS_BASE_HREF`): `/` locally, `/ngx-react-interop/` on GitHub Pages.
  private readonly base = import.meta.env.BASE_URL;
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly src = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `${this.base}showcase/?demo=${this.demo()}&lang=${locale()}`,
    ),
  );
}
