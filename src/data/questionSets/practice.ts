// Question bank sets: Practice only (Units 1-4): the journal's Practice tab, no challenge pool.
import { Q, type QuestionSet } from './q';

export const PRACTICE_SETS: QuestionSet[] = [
  { id: 'qs_zurara', title: 'Zurara on the captives at Lagos', unit: 4, sourceIds: ['zurara'], questions: [
    Q(2, 'The event Zurara describes in 1444 is best understood as an early stage of', [
      'the Atlantic slave trade carried on by European ships.',
      'the Indian Ocean slave trade run by Swahili merchants.',
      'Ottoman recruitment of soldiers through the devshirme.',
      'the trans-Saharan trade run by the Mali Empire.'], 0, [
      'Correct. Portuguese raids and purchases on the West African coast began the Atlantic slave trade.',
      'Not quite. These captives were brought by Portuguese ships to Portugal.',
      'Not quite. The devshirme was Ottoman and recruited Christian boys in the Balkans.',
      'Not quite. These captives came by sea, on Portuguese ships.']),
    Q(3, 'Zurara, Prince Henry\'s chronicler, describes the captives\' suffering with pity. The best reading of this is that', [
      'even a supporter of the voyages saw their human cost.',
      'Zurara was an abolitionist who wanted the trade ended at once.',
      'the captives were treated as honoured guests in Portugal.',
      'Prince Henry forbade the division of the captives.'], 0, [
      'Correct. He pities the families split apart yet still honours the prince who profited.',
      'Not quite. He never calls for an end to the trade.',
      'Not quite. Families were parted and divided as property.',
      'Not quite. The "fifths" were the prince\'s own share.']),
    Q(1, 'The "division of the captives" into equal shares, parting "fathers from sons, husbands from wives", shows that', [
      'enslaved people were treated as property to be shared out.',
      'captives were divided by language so they could be taught.',
      'families were sent home together after the sale.',
      'the captives were paid wages for their work.'], 0, [
      'Correct. They were split up as shares of a cargo, regardless of family.',
      'Not quite. The division was for "equal partition of the fifths", that is, of profits.',
      'Not quite. Zurara describes families being separated.',
      'Not quite. Nothing suggests wages; they were enslaved.']),
    Q(2, 'Which later development grew most directly from the trade Zurara describes?', [
      'Plantation slavery in the Americas.',
      'The Mongol conquest of Persia.',
      'The founding of the Mali Empire.',
      'Zheng He\'s voyages to East Africa.'], 0, [
      'Correct. After 1500 the Atlantic trade grew to supply sugar and other plantations in the Americas.',
      'Not quite. The Mongol conquest came two centuries earlier.',
      'Not quite. Mali was founded in the 1200s.',
      'Not quite. Zheng He\'s voyages ended in 1433 and were unrelated.'], 1),
  ] },
  { id: 'qs_catalan', title: 'The Catalan Atlas and Mansa Musa', unit: 2, sourceIds: ['catalan'], questions: [
    Q(1, 'The map shows the ruler of Mali holding a large gold nugget. This reflects', [
      'Mali\'s fame for the gold it traded across the Sahara.',
      'Mali\'s conquest of the Swahili coast and its gold.',
      'the Portuguese discovery of gold in West Africa in 1375.',
      'European control of the gold mines of Mali.'], 0, [
      'Correct. Mansa Musa\'s 1324 pilgrimage made Mali\'s gold famous around the Mediterranean.',
      'Not quite. The Swahili coast\'s gold came from the Zimbabwe plateau, not Mali.',
      'Not quite. The Portuguese reached the West African coast only in the 1440s.',
      'Not quite. Mali controlled its own gold.']),
    Q(2, 'Mapmakers in Majorca painted a West African king they had never seen. This shows that', [
      'trans-Saharan trade carried knowledge as well as goods to the Mediterranean.',
      'Europeans had already colonised West Africa by 1375.',
      'Malian scholars drew the map for European kings.',
      'Mansa Musa sailed to Majorca to meet the mapmakers.'], 0, [
      'Correct. Merchants\' reports crossed the Sahara and the Mediterranean along with gold.',
      'Not quite. No European colonies existed in West Africa in 1375.',
      'Not quite. It was made in Majorca by Christian and Jewish mapmakers.',
      'Not quite. Mansa Musa travelled to Mecca by way of Cairo, not to Majorca.']),
    Q(3, 'Which is the strongest limitation of this map as evidence about Mali?', [
      'It shows European beliefs about Mali, mixing reports with legend.',
      'It was painted by Malian court artists to flatter the king.',
      'It was made after Mali had already disappeared.',
      'It shows the wrong continent entirely.'], 0, [
      'Correct. It tells us what Europeans thought, not how Malians saw their king.',
      'Not quite. It was made in Majorca.',
      'Not quite. Mali was still a great empire in 1375.',
      'Not quite. It correctly places Mali in West Africa.'], 3),
  ] },
  { id: 'qs_pirireis', title: 'The Piri Reis map', unit: 4, sourceIds: ['pirireis'], questions: [
    Q(2, 'An Ottoman admiral mapping the coast of South America in 1513 best shows that', [
      'news of the European voyages to the Americas spread quickly to other powers.',
      'the Ottomans had founded colonies in South America.',
      'Piri Reis sailed across the Atlantic before Columbus.',
      'the Americas were already known in Istanbul before 1492.'], 0, [
      'Correct. Within about twenty years of Columbus, the Ottomans had copies of the new maps.',
      'Not quite. The Ottomans had no American colonies.',
      'Not quite. Piri Reis compiled the map from other maps.',
      'Not quite. The map was made after 1492, from newer charts.']),
    Q(3, 'Piri Reis combined many earlier maps, including Portuguese and Arab ones. This means the map is', [
      'evidence of shared knowledge, errors included.',
      'a careful survey made by Ottoman ships along every coast.',
      'useless, because a compiled map cannot tell historians anything.',
      'secretly drawn by Christopher Columbus himself.'], 0, [
      'Correct. A compilation shows the circulation of knowledge, errors included.',
      'Not quite. It is a compilation, not a survey.',
      'Not quite. Compilations are valuable evidence of what was known.',
      'Not quite. Piri Reis says one model was drawn by Columbus; that claim needs checking, and he drew this map himself.']),
    Q(1, 'The Ottoman interest in world maps in the early 1500s is best explained by', [
      'Ottoman competition with Portugal and Spain on the seas.',
      'Ottoman plans to explore Antarctica.',
      'a ban on sea trade in the Ottoman Empire.',
      'the Ottomans\' loss of all their ports.'], 0, [
      'Correct. The Ottomans fought the Portuguese in the Red Sea and Indian Ocean and watched Spain\'s rise.',
      'Not quite. Antarctica was not even sighted until 1820.',
      'Not quite. Ottoman sea trade was busy.',
      'Not quite. The Ottomans controlled many ports.'], 1),
  ] },
];
