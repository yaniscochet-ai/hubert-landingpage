/* Le notebook d'exemple. Écrit à la main, pour essayer Hubert sans avoir de cours sous la main. */
window.HUBERT_EXEMPLE = {
  titre: 'Exemple : la photosynthèse',
  couleur: 2,
  source: {
    nom: 'La photosynthèse (exemple)',
    pages: [
`1. Une plante fabrique sa matière
La photosynthèse est l’ensemble des réactions qui permettent à une plante de fabriquer sa matière organique grâce à la lumière.
Un organisme autotrophe est un être vivant qui produit sa matière organique à partir de matière minérale.
Un organisme hétérotrophe est un être vivant qui doit manger de la matière organique produite par d’autres.
Les plantes vertes prélèvent de l’eau dans le sol et du dioxyde de carbone dans l’air. Elles rejettent du dioxygène pendant la journée.

2. Le rôle du chloroplaste
Le chloroplaste est le compartiment de la cellule végétale où se déroule la photosynthèse.
La chlorophylle est le pigment vert qui capte l’énergie lumineuse. Elle absorbe surtout les lumières bleue et rouge, et renvoie une partie du vert.
Les stomates sont des orifices situés à la surface des feuilles, par lesquels passent les gaz et la vapeur d’eau.`,
`3. Deux étapes
La phase photochimique se déroule dans les thylakoïdes. La lumière y permet de casser les molécules d’eau, ce qui libère du dioxygène.
La phase chimique se déroule dans le stroma du chloroplaste. Le dioxyde de carbone y est transformé en glucides.
Le glucose produit peut être stocké sous forme d’amidon ou transporté dans toute la plante par la sève élaborée.

4. Quelques dates
En 1779, Jan Ingenhousz montre que les plantes rejettent du dioxygène seulement à la lumière.
En 1804, Nicolas Théodore de Saussure montre que l’eau participe à la croissance des plantes.
En 1961, Melvin Calvin reçoit le prix Nobel de chimie pour ses travaux sur l’assimilation du dioxyde de carbone.`]
  },
  quiz: { titre: 'Quiz : la photosynthèse', questions: [
    { q: 'De quoi une plante a-t-elle besoin pour faire la photosynthèse ?', choix: ['D’eau, de dioxyde de carbone et de lumière', 'De glucose, de dioxygène et de lumière', 'D’eau et d’amidon seulement', 'De dioxygène et de chaleur'], bon: 0, pourquoi: 'La plante prélève l’eau dans le sol et le dioxyde de carbone dans l’air. La lumière fournit l’énergie.', page: 1 },
    { q: 'Où se déroule la photosynthèse ?', choix: ['Dans le noyau', 'Dans la mitochondrie', 'Dans le chloroplaste', 'Dans la vacuole'], bon: 2, pourquoi: 'Le chloroplaste est le compartiment de la cellule végétale où se déroule la photosynthèse.', page: 1 },
    { q: 'Vrai ou faux ? Le dioxygène rejeté vient de l’eau.', choix: ['Vrai', 'Faux'], bon: 0, pourquoi: 'Pendant la phase photochimique, la lumière permet de casser les molécules d’eau, ce qui libère du dioxygène.', page: 2 },
    { q: 'Pourquoi une feuille paraît-elle verte ?', choix: ['La chlorophylle absorbe surtout le vert', 'La chlorophylle renvoie une partie du vert', 'Les stomates sont verts', 'L’amidon est vert'], bon: 1, pourquoi: 'La chlorophylle absorbe surtout le bleu et le rouge. Le vert est moins absorbé, donc c’est lui qu’on voit.', page: 1 },
    { q: 'Que devient le dioxyde de carbone pendant la phase chimique ?', choix: ['Il est rejeté dans l’air', 'Il est transformé en eau', 'Il est stocké dans le noyau', 'Il est transformé en glucides'], bon: 3, pourquoi: 'Dans le stroma du chloroplaste, le dioxyde de carbone est transformé en glucides.', page: 2 }] },
  flashcards: { titre: 'Flashcards : les mots de la photosynthèse', cartes: [
    { q: 'Autotrophe', r: 'Qui produit sa matière organique à partir de matière minérale.' },
    { q: 'Hétérotrophe', r: 'Qui doit manger de la matière organique produite par d’autres.' },
    { q: 'Chloroplaste', r: 'Le compartiment de la cellule végétale où se déroule la photosynthèse.' },
    { q: 'Chlorophylle', r: 'Le pigment vert qui capte l’énergie lumineuse.' },
    { q: 'Stomates', r: 'Des orifices à la surface des feuilles, par où passent les gaz et la vapeur d’eau.' },
    { q: 'Où se passe la phase photochimique ?', r: 'Dans les thylakoïdes du chloroplaste.' },
    { q: 'Où se passe la phase chimique ?', r: 'Dans le stroma du chloroplaste.' },
    { q: 'Sous quelle forme la plante stocke-t-elle le glucose ?', r: 'Sous forme d’amidon.' }] },
  fiche: { titre: 'Fiche : la photosynthèse', texte:
`## L’idée en une phrase
Une plante verte utilise la **lumière** pour transformer de l’eau et du dioxyde de carbone en **glucides**, et elle rejette du **dioxygène**.

## Les mots à connaître
- **Autotrophe** : qui produit sa matière organique à partir de matière minérale.
- **Chloroplaste** : le compartiment de la cellule où tout se passe.
- **Chlorophylle** : le pigment vert qui capte la lumière.
- **Stomates** : les orifices des feuilles par où passent les gaz.

## Les deux étapes
1. **Phase photochimique**, dans les thylakoïdes : la lumière casse l’eau, du dioxygène est libéré.
2. **Phase chimique**, dans le stroma : le dioxyde de carbone devient des glucides.

## Le piège classique
> Le dioxygène rejeté vient de l’eau, pas du dioxyde de carbone.` },
  carte: { titre: 'La photosynthèse', branches: [
    { titre: 'Ce qui entre', points: ['Eau, par les racines', 'Dioxyde de carbone, par les stomates', 'Lumière'] },
    { titre: 'Ce qui sort', points: ['Dioxygène', 'Glucides'] },
    { titre: 'Où ?', points: ['Chloroplaste', 'Chlorophylle : capte la lumière'] },
    { titre: 'Phase photochimique', points: ['Dans les thylakoïdes', 'Casse l’eau'] },
    { titre: 'Phase chimique', points: ['Dans le stroma', 'Fabrique les glucides'] },
    { titre: 'Et après ?', points: ['Stockage en amidon', 'Transport par la sève élaborée'] }] }
};
