import { messages } from './messages';

describe('messages', () => {
  it('has the same keys in every language', () => {
    expect(Object.keys(messages.ru).sort()).toEqual(Object.keys(messages.en).sort());
  });

  it('has no empty strings and the same placeholders in every language', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const [key, text] of Object.entries(messages.en)) {
      const russian = messages.ru[key as keyof typeof messages.en];
      expect(text, key).not.toBe('');
      expect(russian, key).not.toBe('');
      expect(placeholders(russian), key).toEqual(placeholders(text));
    }
  });
});
