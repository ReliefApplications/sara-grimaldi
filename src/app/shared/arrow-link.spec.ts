import { trimLabel } from './arrow-link';

describe('trimLabel', () => {
  const label = (html: string) => {
    const element = document.createElement('span');
    element.innerHTML = html;
    trimLabel(element);
    return element;
  };

  it('takes the spaces of the template off both ends of the label', () => {
    expect(label('\n  Fermer l’article\n  ').textContent).toBe('Fermer l’article');
    expect(label(' <b> Voir </b> ').innerHTML).toBe('<b>Voir</b>');
  });

  it('keeps a non-breaking space and the spaces inside', () => {
    expect(label('Voir le  reportage ').textContent).toBe('Voir le  reportage ');
  });

  it('keeps the text for screen readers apart from the label, with its space', () => {
    const element = label(
      'Voir le reportage <span class="visually-hidden">(nouvelle fenêtre)</span>',
    );
    expect(element.firstChild?.textContent).toBe('Voir le reportage');
    expect(element.textContent).toBe('Voir le reportage (nouvelle fenêtre)');
    // Done again after a change, nothing more is added.
    trimLabel(element);
    expect(element.textContent).toBe('Voir le reportage (nouvelle fenêtre)');
  });
});
