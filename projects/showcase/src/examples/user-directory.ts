import { ChangeDetectionStrategy, Component, input, resource } from '@angular/core';
import { ReactComponentHost } from 'ngx-react-interop';
import { UserList } from './user-list';
import { t } from '../i18n/t';

const USERS = ['Ada Lovelace', 'Grace Hopper', 'Margaret Hamilton'];

/** An Angular `resource()` (a simulated request) rendered by React with loading and error states. */
@Component({
  selector: 'app-user-directory',
  imports: [ReactComponentHost],
  template: `<react-component [component]="UserList" [props]="{ users: users }" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDirectory {
  /** Simulated latency in milliseconds. */
  readonly delay = input(300);
  /** Makes the simulated request fail. */
  readonly fail = input(false);

  protected readonly users = resource({
    params: () => ({ delay: this.delay(), fail: this.fail() }),
    loader: async ({ params, abortSignal }) => {
      await new Promise((resolve) => setTimeout(resolve, params.delay));
      abortSignal.throwIfAborted();
      if (params.fail) {
        throw new Error(t('users.unavailable'));
      }
      return USERS;
    },
  });
  protected readonly UserList = UserList;
}
