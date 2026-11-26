import { formErrorProps } from './form-error-props';

describe('formErrorProps', () => {
  it('has no error without errors', () => {
    expect(formErrorProps([])).toEqual({ error: false, helperText: undefined });
  });

  it('shows the first error message', () => {
    const errors = [
      { kind: 'required', message: 'Required' },
      { kind: 'minLength', message: 'Too short' },
    ];
    expect(formErrorProps(errors)).toEqual({ error: true, helperText: 'Required' });
  });

  it('falls back to the error kind when there is no message', () => {
    expect(formErrorProps([{ kind: 'pattern' }])).toEqual({ error: true, helperText: 'pattern' });
  });

  it('hides errors until the field is touched', () => {
    const errors = [{ kind: 'required', message: 'Required' }];
    expect(formErrorProps(errors, { touched: false })).toEqual({
      error: false,
      helperText: undefined,
    });
    expect(formErrorProps(errors, { touched: true }).error).toBe(true);
  });
});
