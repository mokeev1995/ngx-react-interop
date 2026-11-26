import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  contentChild,
  input,
  model,
} from '@angular/core';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { injectReactComponent } from 'ngx-react-interop';
import { AngularTemplate } from 'ngx-react-interop/react';
import { createElement } from 'react';

/** An option: `label` is what the input shows; any extra data is for the option template. */
export interface AutocompleteOption {
  readonly label: string;
  readonly [extra: string]: unknown;
}

/**
 * MUI `Autocomplete`. Each option is rendered by the `<ng-template #option let-option>` in the
 * content: `renderOption` must spread MUI's props onto an `<li>`, so the bridge wraps the Angular
 * template with `AngularTemplate`.
 */
@Component({
  selector: 'mui-autocomplete',
  template: '',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuiAutocomplete {
  readonly options = input.required<readonly AutocompleteOption[]>();
  readonly label = input('');
  readonly value = model<AutocompleteOption | null>(null);
  readonly optionTemplate = contentChild<TemplateRef<{ $implicit: AutocompleteOption }>>('option');

  readonly react = injectReactComponent(Autocomplete<AutocompleteOption>, {
    exclude: ['label'],
    outputs: { valueChange: { prop: 'onChange', map: (_event, value) => value } },
    props: () => {
      const template = this.optionTemplate();
      return {
        renderInput: (params) => createElement(TextField, { ...params, label: this.label() }),
        renderOption: template
          ? ({ key, ...props }, option) =>
              createElement(
                'li',
                { key, ...props },
                createElement(AngularTemplate, { template, context: { $implicit: option } }),
              )
          : undefined,
      };
    },
  });
}
