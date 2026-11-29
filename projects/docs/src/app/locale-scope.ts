import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  createEnvironmentInjector,
  effect,
  type EnvironmentProviders,
  EnvironmentInjector,
  inject,
  input,
  type Provider,
  type TemplateRef,
} from '@angular/core';
import { provideNgDocTexts } from '@ng-doc/app';
import type { NgDocContext } from '@ng-doc/app/interfaces';
import { NG_DOC_TEXTS_RU } from '@ng-doc/app/texts/ru';
import { NG_DOC_CONTEXT } from '@ng-doc/app/tokens';
import { locale, locales, type LocaleId } from '@showcase/i18n/locale';
import { localeNavigation } from './locale-navigation';

/** Провайдеры ng-doc для одного языка: его навигация и его тексты интерфейса. */
export function provideNgDocLocale(
  context: NgDocContext,
  id: LocaleId,
): (Provider | EnvironmentProviders)[] {
  return [
    {
      provide: NG_DOC_CONTEXT,
      useValue: {
        ...context,
        navigation: localeNavigation(context.navigation, id, Object.keys(locales)),
      } satisfies NgDocContext,
    },
    ...(id === 'ru' ? provideNgDocTexts(NG_DOC_TEXTS_RU) : []),
  ];
}

/**
 * Отрисовывает шаблон в инжекторе текущего языка и пересоздаёт его при смене языка: сайдбар и
 * навбар ng-doc читают навигацию и тексты один раз, при создании.
 */
@Component({
  selector: 'docs-locale-scope',
  imports: [NgTemplateOutlet],
  template: `<ng-container *ngTemplateOutlet="content(); injector: injector()" />`,
  styles: `
    :host {
      display: contents;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocaleScope {
  /** Шаблон, который нужно отрисовать внутри инжектора языка. */
  readonly content = input.required<TemplateRef<unknown>>();

  private readonly context = inject(NG_DOC_CONTEXT);
  private readonly parent = inject(EnvironmentInjector);
  protected readonly injector = computed(() =>
    createEnvironmentInjector(provideNgDocLocale(this.context, locale()), this.parent),
  );

  constructor() {
    effect((onCleanup) => {
      const injector = this.injector();
      onCleanup(() => injector.destroy());
    });
  }
}
