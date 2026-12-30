/* Bouton « Copier l'adresse » : utile quand aucun logiciel d'e-mail n'est installé. */
{
  const bouton = document.getElementById('copier');
  const retour = document.getElementById('copie');
  if (navigator.clipboard) {
    bouton.hidden = false;
    bouton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(document.getElementById('adresse').textContent);
        retour.textContent = 'Adresse copiée.';
      } catch {
        retour.textContent = 'La copie a échoué. Sélectionnez l’adresse ci-dessus.';
      }
    });
  }
}
