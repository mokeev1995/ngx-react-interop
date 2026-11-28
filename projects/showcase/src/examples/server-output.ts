import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { t } from '../i18n/t';

/**
 * Shows what a visitor without JavaScript gets from a server-rendered or prerendered page: the
 * real output of `ssr-app` (passed as `html`) in a sandboxed `iframe`. Scripts are not allowed, so
 * it is exactly the server markup; `allow-same-origin` only lets tests look inside.
 */
@Component({
  selector: 'app-server-output',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>{{ t('ssr.caption') }}</p>
    <iframe
      sandbox="allow-same-origin"
      [attr.title]="t('ssr.iframeTitle')"
      [srcdoc]="document()"
      style="width: 100%; height: 320px; border: 1px solid #ccc"
    ></iframe>
  `,
})
export class ServerOutput {
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly t = t;

  /** The HTML document to show. */
  readonly html = input.required<string>();

  // The HTML is an artifact of our own build (see the SSR fixtures), not user input.
  protected readonly document = computed(() => this.sanitizer.bypassSecurityTrustHtml(this.html()));
}
