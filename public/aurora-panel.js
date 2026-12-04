// Cartão "Papelaria Aurora" do painel: abre a aba Aparência com o modelo Aurora selecionado.
// A edição, o rascunho, a publicação e o histórico são os mesmos dos demais modelos (aparencia.js).
document.querySelector('#use-aurora')?.addEventListener('click', () => {
  window.PAPELIZA_PICK_TEMPLATE = 'aurora';
  if (location.hash === '#aparencia') document.dispatchEvent(new CustomEvent('papeliza:pick-template'));
  else location.hash = '#aparencia';
});
