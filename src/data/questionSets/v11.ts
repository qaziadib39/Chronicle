// Question bank sets added in v0.11 (44 questions). They fill the topics that had none: 4.3 Columbian
// Exchange, 4.7 Changing Social Hierarchies and 4.8 Continuity and Change, plus a Unit 1 comparison
// (1.7). Sources are in data/sourcesV11.ts (and two existing ones); facts come from each source's
// text and note, and anything beyond them is on the teacher-review list in docs/v0.11-handback.md.
import { Q, type QuestionSet } from './q';

export const V11_SETS: QuestionSet[] = [
  // ---------------------------------------------------------------- 4.3 Columbian Exchange
  { id: 'qs_acosta', title: 'The silver of Potosí', unit: 4, place: 'bazaar', sourceIds: ['acosta'], questions: [
    Q(1, 'According to Acosta, how much of the silver in the 1587 fleets went to the king?', [
      'Almost half of the eleven millions carried that year.',
      'All of it, since only the king could own silver.',
      'None of it, since it all went to private merchants.',
      'A tenth of it, the usual share taken by the Church.'], 0, [
      'Correct. He says "almost the one halfe for the King", besides the king\'s regular fifth from Potosí.',
      'Not quite. Acosta says almost half was for the king; the rest belonged to others.',
      'Not quite. Acosta says almost half of it was the king\'s.',
      'Not quite. The passage mentions the king\'s fifth and almost half the fleet, not a share for the Church.']),
    Q(2, 'The passage best illustrates which development of the period 1450-1750?', [
      'American silver flowing into Spain\'s treasury and world trade.',
      'European demand for Asian silver to buy goods in the Americas.',
      'The decline of Spanish power as its American mines ran dry.',
      'Ottoman control of the silver trade across the Atlantic.'], 0, [
      'Correct. Silver mined in Peru and Mexico filled the Spanish crown\'s treasury and then spread through global trade, as far as Ottoman and Chinese markets.',
      'Not quite. The silver flowed the other way: from American mines toward Europe and Asia.',
      'Not quite. In 1587 the mines were producing huge amounts; Acosta describes wealth, not decline.',
      'Not quite. The Atlantic fleets were Spanish; Ottoman ships did not control them.']),
    Q(2, 'Which of the following was a direct cause of the scale of silver output Acosta describes?', [
      'Forced Indigenous labour and new ways of refining silver ore.',
      'The arrival of Ottoman miners skilled in Anatolian methods.',
      'A sharp fall in the number of ships crossing the Atlantic.',
      'Spain\'s decision to stop taxing silver taken from the mines.'], 0, [
      'Correct. Spanish officials forced Indigenous men to work the mines in turns (the mita), and mercury refining raised output. Acosta leaves this out.',
      'Not quite. The mines were worked by Indigenous labourers under Spanish control, not by Ottoman miners.',
      'Not quite. Huge fleets carried the silver; shipping grew rather than fell.',
      'Not quite. The crown taxed the silver: its "fifth" is in the passage.']),
    Q(3, 'Which of the following is the most important limitation of Acosta\'s account for a historian of Potosí?', [
      'It counts the registered silver but says nothing of the miners.',
      'It was written by an Ottoman official who never saw America.',
      'It describes the mines before any silver had been discovered.',
      'It gives exact weights that can be converted into grams.'], 0, [
      'Correct. Acosta reports the crown\'s income; the forced labour and the smuggled silver are missing, so other sources are needed.',
      'Not quite. Acosta was a Spanish Jesuit who lived in Peru and sailed with the 1587 fleet.',
      'Not quite. He writes about silver already mined and shipped in 1587.',
      'Not quite. The "millions" are money units he doesn\'t name, so they can\'t be turned into grams.']),
  ] },
  { id: 'qs_gerard', title: '"Turky Corne": maize reaches Europe', unit: 4, place: 'bazaar', sourceIds: ['gerard'], questions: [
    Q(1, 'According to Gerard, where did the grain called "Turky Corne" really come from?', [
      'From America and the islands nearby.',
      'From Asia Minor, the Turks\' own lands.',
      'From the gardens of northern Europe.',
      'From India, by way of the Red Sea.'], 0, [
      'Correct. He says it came "out of America and the Ilands adjoining", not out of Asia Minor.',
      'Not quite. Gerard says this is what "some suppose", and he corrects it.',
      'Not quite. It is grown in northern gardens now, but it came from America.',
      'Not quite. The passage traces it to America and Spain, not India.']),
    Q(2, 'The passage best shows which effect of the Columbian Exchange?', [
      'American food crops spreading to Europe and beyond.',
      'European livestock changing farming in the Americas.',
      'Diseases from Europe killing most Native Americans.',
      'African crops replacing wheat across Western Europe.'], 0, [
      'Correct. Maize came from America to Spain and then "into other provinces of Europe", where gardeners grew it.',
      'Not quite. That was part of the exchange too, but this passage is about maize moving from America to Europe.',
      'Not quite. Disease was a huge part of the exchange, but the passage is about a crop.',
      'Not quite. The passage is about an American crop, not an African one.']),
    Q(2, 'Europeans most likely called maize "Turkish wheat" because', [
      'it reached them through Mediterranean trade with the east.',
      'the Ottoman sultan sent seed to Spain as a gift in 1492.',
      'it was first grown in America by Turkish settlers.',
      'Gerard himself first found it in an Istanbul market.'], 0, [
      'Correct. New goods arriving by the Mediterranean were often called "Turkish"; Gerard corrects the idea that maize came from the Turks.',
      'Not quite. Gerard says the grain came from America to Spain, not from the sultan.',
      'Not quite. Maize was grown by Indigenous Americans long before Europeans or Turks arrived.',
      'Not quite. Gerard says he saw it grow in his own garden in London.']),
    Q(3, 'Which of the following is the most important limitation of the passage as evidence about Ottoman farming?', [
      'It shows what London gardeners knew, not what Ottoman farmers grew.',
      'It was written before maize had been carried across the Atlantic.',
      'It is a translation of an Ottoman tax register of the 1590s.',
      'It describes rice, which the Ottomans did not grow at all.'], 0, [
      'Correct. An English plant book can\'t prove maize was grown in Ottoman fields by 1590; that needs another source.',
      'Not quite. Gerard writes after maize reached Spain and other parts of Europe.',
      'Not quite. It is an English herbal, not an Ottoman register.',
      'Not quite. The passage is about maize ("Turky wheat"), not rice.']),
  ] },
  { id: 'qs_sandys', title: 'Tobacco in Istanbul', unit: 4, place: 'bazaar', sourceIds: ['sandys'], questions: [
    Q(1, 'According to Sandys, how did people in Istanbul smoke tobacco?', [
      'Through reeds joined to large heads of wood.',
      'Rolled in paper, as cigarettes are today.',
      'Burned on coals in the public bathhouses.',
      'Chewed with betel leaf, as in South Asia.'], 0, [
      'Correct. He says "they take thorow reedes that have joyned unto them great heads of wood": long pipes.',
      'Not quite. Sandys describes pipes of reed and wood, not paper.',
      'Not quite. The passage mentions pipes, not bathhouses.',
      'Not quite. Sandys describes smoking through pipes, not chewing.']),
    Q(2, 'The spread of tobacco that Sandys describes is best understood as part of', [
      'the Columbian Exchange carrying an American plant across the world.',
      'the spread of Buddhism along the Silk Roads into Anatolia.',
      'the Mongol conquests linking Persia to Yuan China.',
      'a ban by the Ottoman state on all trade with Europe.'], 0, [
      'Correct. Tobacco is an American plant; within about a century of 1492 it had reached Istanbul through trade.',
      'Not quite. Tobacco is a crop from the Americas, not a religious practice.',
      'Not quite. The Mongol empires were three centuries earlier, and tobacco was still unknown outside the Americas.',
      'Not quite. Sandys himself credits the English, new trading partners of the Ottomans.']),
    Q(2, 'The story of the pasha who had a pipe thrust through a smoker\'s nose best shows that', [
      'some Ottoman officials tried to stop the new habit by punishment.',
      'the Ottoman state made most of its income from a tobacco tax.',
      'tobacco was given free to soldiers as part of their pay.',
      'smoking was required at the sultan\'s court ceremonies.'], 0, [
      'Correct. Sandys says the habit would grow into "a principall commodity" if it were not "sometimes lookt into", that is, punished.',
      'Not quite. Sandys describes punishment, not a tax.',
      'Not quite. The passage says nothing about soldiers\' pay.',
      'Not quite. The pasha punished a smoker; smoking was not required.']),
    Q(3, 'Why should a historian be careful with Sandys\'s claim that the English "lately taught" the Turks to smoke?', [
      'He was a short-term English visitor who may favour his own country.',
      'He was an Ottoman official who wanted to hide where tobacco came from.',
      'He wrote two hundred years after tobacco reached the Ottoman lands.',
      'He was describing Kilwa, not Istanbul, and confused the two cities.'], 0, [
      'Correct. Sandys stayed a few months and did not read Turkish; tobacco may also have come through Venetian, Spanish or Portuguese trade.',
      'Not quite. Sandys was an English traveller, not an Ottoman official.',
      'Not quite. He visited in 1610, within a few decades of tobacco\'s arrival.',
      'Not quite. He was in Constantinople (Istanbul).']),
  ] },
  { id: 'qs_silver_akce', title: 'American silver and the Ottoman akçe', unit: 4, place: 'bazaar', sourceIds: ['acosta', 'akcechart'], questions: [
    Q(1, 'Which pair of facts do the two sources show?', [
      'Huge silver exports from America; less silver in each akçe.',
      'Silver mines in Anatolia; a rise in silver in each akçe.',
      'Spanish silver banned by Spain; no change in the akçe.',
      'Paper money in Spain; gold coins replacing the akçe.'], 0, [
      'Correct. Acosta reports eleven millions in one year\'s fleets; the chart shows the akçe falling to 0.384 g of silver by 1586.',
      'Not quite. Acosta writes about Potosí in America, and the chart shows the akçe losing silver.',
      'Not quite. Spain shipped silver out; the akçe changed sharply.',
      'Not quite. Neither source is about paper money or gold replacing the akçe.']),
    Q(2, 'A historian using both sources to explain rising prices in Istanbul in the 1580s would most likely argue that', [
      'more silver in circulation and a debased coin both pushed prices up.',
      'falling silver output in America made Ottoman coins worth more.',
      'Ottoman prices fell because the akçe held more silver after 1586.',
      'Spanish silver never reached markets outside Spain and Peru.'], 0, [
      'Correct. Historians weigh both; Pamuk (2001) argues the debasement explains more of the Ottoman price rise than imported silver.',
      'Not quite. Acosta describes large and growing output, not a fall.',
      'Not quite. The chart shows the akçe held less silver after 1586.',
      'Not quite. Spanish pieces of eight circulated widely in Ottoman markets after 1550.']),
    Q(3, 'Which of the following would best test whether American silver itself reached Istanbul\'s markets?', [
      'Records of foreign coins counted in Ottoman markets or mints.',
      'A Spanish poem praising the wealth of the king of Spain.',
      'A map of the Atlantic routes of the Spanish treasure fleets.',
      'A painting of the silver mountain of Potosí for European buyers.'], 0, [
      'Correct. Evidence from Ottoman markets themselves (such as the Spanish reals historians find there) would show the silver arriving.',
      'Not quite. Praise of the king says nothing about Istanbul\'s markets.',
      'Not quite. The fleets went to Spain; a map of them doesn\'t show silver reaching Istanbul.',
      'Not quite. A picture of Potosí shows the mine, not where the silver went.']),
    Q(2, 'The Spanish king\'s share of the silver and the Ottoman decision to debase the akçe both show that', [
      'rulers of large empires sought new revenue for costly wars and armies.',
      'early modern empires had stopped using coins for most trade.',
      'Spain and the Ottoman Empire shared one treasury after 1580.',
      'silver had lost all its value in Europe and Asia by 1590.'], 0, [
      'Correct. Both states needed money for long wars; Spain took its fifth and more, the Ottomans cut the silver in their coin during the war with Persia (1578-1590).',
      'Not quite. Both sources are about coins and silver still in heavy use.',
      'Not quite. The two empires were rivals in the Mediterranean, with separate treasuries.',
      'Not quite. Silver was still prized; that is why the king wanted his share.']),
  ] },

  // ---------------------------------------------------------------- 4.7 Changing social hierarchies
  { id: 'qs_rycaut', title: 'The janissaries change', unit: 4, place: 'bazaar', sourceIds: ['rycaut'], questions: [
    Q(1, 'According to Rycaut, who were the janissaries recruited from by the 1660s?', [
      'Volunteers from Asia and the sons of janissaries.',
      'Christian boys taken every three years, as before.',
      'Captives bought in the markets of North Africa.',
      'Sons of Venetian merchants living in Galata.'], 0, [
      'Correct. He says "Vagabonds" volunteered "out of Asia", and janissaries\' sons took their fathers\' places.',
      'Not quite. Rycaut says the child levy (devshirme) was "wholly forgotten" (an overstatement, but his point).',
      'Not quite. The passage doesn\'t mention captives from North Africa.',
      'Not quite. The passage doesn\'t mention Venetian merchants.']),
    Q(2, 'The change Rycaut describes best illustrates which development in Ottoman society?', [
      'An elite corps becoming more hereditary and tied to city life.',
      'The end of the Ottoman army and its replacement by Europeans.',
      'Christian subjects gaining control of the sultan\'s court.',
      'Peasants winning the right to own the land they farmed.'], 0, [
      'Correct. Janissaries\' sons inherited places, and janissaries took up other trades in the city: the corps grew more like a privileged urban group.',
      'Not quite. The janissaries still existed; Rycaut describes how they changed.',
      'Not quite. The passage is about who joined the janissaries, not about Christians controlling the court.',
      'Not quite. The passage is about soldiers, not landholding.']),
    Q(2, 'Rycaut says janissaries took up "other Trades" because of their "mean pay". This most directly connects to', [
      'pay that lost value as the akçe was debased in the late 1500s.',
      'a rise in janissary wages after the war with Persia ended.',
      'a ban on janissaries living inside the walls of Istanbul.',
      'the sultan\'s order that every soldier learn a craft.'], 0, [
      'Correct. Soldiers paid a fixed number of akçe found the coin bought less after the debasement of 1584-1586.',
      'Not quite. Rycaut calls their pay "mean" (poor), not raised.',
      'Not quite. He describes janissaries working in the city, not being kept out of it.',
      'Not quite. He says they took other trades because pay was poor, not because of an order.']),
    Q(3, 'Which of the following is the most important reason to read Rycaut with care?', [
      'He wrote for English readers keen to hear the Ottomans were declining.',
      'He was a janissary officer defending his own corps from critics.',
      'He wrote in the 1290s, before the janissaries existed.',
      'He copied his account from the Kilwa Chronicle.'], 0, [
      'Correct. His readers wanted signs of Ottoman weakness, and he overstates: the devshirme went on at a lower rate after 1668.',
      'Not quite. Rycaut was an English diplomat, not a janissary.',
      'Not quite. He wrote in 1668.',
      'Not quite. He lived in Constantinople and wrote from what he saw and heard there.']),
  ] },
  { id: 'qs_casta', title: 'A casta painting', unit: 4, sourceIds: ['casta'], questions: [
    Q(1, 'What does the painting\'s label "mestizo" refer to?', [
      'The child of a Spanish father and an Indigenous mother.',
      'A Spanish official sent from Madrid to govern Mexico.',
      'A worker brought from Africa to the silver mines.',
      'A priest who taught Indigenous people to read.'], 0, [
      'Correct. The painting shows a Spanish man, an Indigenous woman and their child, labelled mestizo.',
      'Not quite. The label names the child\'s mixed ancestry, not an office.',
      'Not quite. The label is for the child of a Spaniard and an Indigenous woman.',
      'Not quite. The painting shows a family, not a priest.']),
    Q(2, 'The series of casta paintings best illustrates which feature of Spain\'s American colonies?', [
      'A social hierarchy that ranked people by their ancestry.',
      'Equal legal rights for every group in colonial society.',
      'A society where Indigenous nobles ruled over Spaniards.',
      'The absence of any contact between Europeans and Africans.'], 0, [
      'Correct. The paintings named and ranked each mixture of Spanish, Indigenous and African ancestry, with Spaniards at the top.',
      'Not quite. The labels sorted people into ranked groups, not equal ones.',
      'Not quite. The system put white Spaniards at the top.',
      'Not quite. The series includes mixtures of Spanish and African ancestry.']),
    Q(2, 'Which of the following was a cause of the mixed population that the casta paintings label?', [
      'Conquest, migration from Spain and the forced import of Africans.',
      'The arrival of Mongol armies on the Pacific coast of Mexico.',
      'A Spanish law forbidding all Spaniards to marry in America.',
      'The return of every Spanish settler to Spain after 1550.'], 0, [
      'Correct. Spanish conquest and settlement, Indigenous peoples and enslaved Africans brought by force together formed new mixed groups.',
      'Not quite. No Mongol armies reached the Americas.',
      'Not quite. The painting itself shows a Spanish man with an Indigenous wife and child.',
      'Not quite. Spaniards kept settling in the colonies.']),
    Q(3, 'Which of the following is the most important limitation of the painting as evidence of colonial life?', [
      'It is an idealised picture made for sale, not a record of daily life.',
      'It was painted in Spain by an artist who never saw the colonies.',
      'It is a photograph, so it shows only one moment in time.',
      'It was made by Ottoman painters who misread Spanish labels.'], 0, [
      'Correct. Casta paintings show an orderly, idealised system; legal practice was looser than the labels suggest.',
      'Not quite. It was painted in Mexico (New Spain).',
      'Not quite. It is an oil painting from the early 1700s, long before photography.',
      'Not quite. It was painted in New Spain, not by Ottoman artists.']),
  ] },
  { id: 'qs_hierarchies', title: 'Comparing hierarchies', unit: 4, sourceIds: ['casta', 'rycaut'], questions: [
    Q(2, 'Which statement best compares the two sources?', [
      'Both show hierarchies in large empires that changed over time.',
      'Both show societies where everyone had the same legal rank.',
      'Both describe Indigenous Americans serving the Ottoman sultan.',
      'Both are official laws written by the rulers they describe.'], 0, [
      'Correct. New Spain ranked people by ancestry; the Ottoman janissaries went from a child levy to a more hereditary corps.',
      'Not quite. Both are about ranked societies.',
      'Not quite. The painting is about New Spain and Rycaut about the Ottomans; neither links the two.',
      'Not quite. One is a painting for sale, the other a foreign diplomat\'s account.']),
    Q(2, 'One difference between the two hierarchies is that', [
      'New Spain ranked people by ancestry; Ottoman rank came from service.',
      'New Spain had no social ranks; the Ottomans had many.',
      'Ottoman rank came from ancestry; New Spain\'s came from schooling.',
      'Both empires gave the highest rank to recent immigrants.'], 0, [
      'Correct. Casta labels sorted people by descent; janissaries rose through service to the sultan, though by Rycaut\'s day sons often inherited places.',
      'Not quite. The casta paintings show a ranked society.',
      'Not quite. It was roughly the other way round.',
      'Not quite. Spaniards from Spain sat at the top of New Spain; the janissaries were not immigrants of that kind.']),
    Q(3, 'A historian wants to know how far each system was followed in practice. Which source would help most?', [
      'Court and parish records showing how people were registered.',
      'A second casta painting from the same series.',
      'A later English book repeating what Rycaut wrote.',
      'A modern map showing the borders of both empires.'], 0, [
      'Correct. Records made at the time for other purposes show how people were actually labelled and treated.',
      'Not quite. Another painting repeats the same idealised system.',
      'Not quite. Repeating Rycaut adds no new evidence.',
      'Not quite. A map shows borders, not how hierarchies worked.']),
    Q(1, 'Which group sat at the top of the hierarchy shown in the casta painting?', [
      'White Spaniards.',
      'Mestizo children.',
      'Indigenous nobles.',
      'African sailors.'], 0, [
      'Correct. The museum\'s label explains that the system placed white Spaniards at the top.',
      'Not quite. Mestizos ranked below Spaniards in the system.',
      'Not quite. The system put Spaniards above Indigenous people.',
      'Not quite. People of African ancestry were placed low in the system.']),
  ] },

  // ---------------------------------------------------------------- 4.8 Continuity and change
  { id: 'qs_chardin', title: 'Tabriz, 380 years on', unit: 4, place: 'crossroads', sourceIds: ['chardin'], questions: [
    Q(1, 'According to Chardin, what had happened to the mosque built by Ghazan\'s vizier?', [
      'It was almost totally ruined.',
      'It had become the shah\'s palace.',
      'It was the largest bazaar in Asia.',
      'It had been rebuilt in stone.'], 0, [
      'Correct. He says the mosque of Ali-shah was "almost totally ruin\'d".',
      'Not quite. Chardin calls it a ruin, not a palace.',
      'Not quite. He praises the bazaars, but the mosque is in ruins.',
      'Not quite. He describes it as a ruin, not a rebuilt building.']),
    Q(2, 'Which continuity in Tabriz between the 1290s and the 1670s does Chardin\'s account best support?', [
      'It remained a great trading city famous for its bazaars.',
      'It remained the capital of a Mongol khanate.',
      'Its monuments of the 1300s remained in perfect repair.',
      'It remained a city where tobacco was unknown.'], 0, [
      'Correct. Polo and Ibn Battuta praised its trade and bazaar; Chardin still calls them "the fairest Basars that are in any place of Asia".',
      'Not quite. By 1673 Tabriz belonged to Safavid Persia; the Mongol khanate had long gone.',
      'Not quite. Chardin says Ghazan\'s great mosque was almost ruined.',
      'Not quite. Chardin mentions cabarets for coffee and tobacco.']),
    Q(2, 'Chardin\'s mention of "Cabarets for Coffee, Tobacco" in Tabriz best shows which change since the 1290s?', [
      'New goods from Arabia and the Americas had entered daily life.',
      'Tabriz had stopped trading with India and China altogether.',
      'Coffee and tobacco had been banned across all of Persia.',
      'The city had become a port on the Indian Ocean.'], 0, [
      'Correct. Coffee spread from Arabia and tobacco from the Americas in the 1500s and 1600s; neither was known in Ghazan\'s Tabriz.',
      'Not quite. Chardin describes a rich trade city, not one cut off from Asia.',
      'Not quite. He describes places that served them, not a ban.',
      'Not quite. Tabriz is inland, far from the sea.']),
    Q(3, 'Which of the following is the most important limitation of Chardin\'s figures (15,000 houses, 300 caravanserais)?', [
      'They are a visitor\'s estimates and may be inflated.',
      'They come from a tax register copied by Chardin.',
      'They describe Tabriz in the 1290s, not the 1670s.',
      'They count only the mosques, not the houses.'], 0, [
      'Correct. Chardin counted roughly as a foreign merchant; his numbers are estimates, not a census.',
      'Not quite. Chardin gives no register as his source.',
      'Not quite. Chardin visited in 1673.',
      'Not quite. He gives separate counts for houses, shops, caravanserais and mosques.']),
  ] },
  { id: 'qs_barros', title: 'The Portuguese take Kilwa, 1505', unit: 4, place: 'port', sourceIds: ['barros'], questions: [
    Q(1, 'According to Barros, what did Almeida do after taking Kilwa?', [
      'Crowned a new ruler loyal to Portugal and built a fort.',
      'Burned the town and sailed straight home to Lisbon.',
      'Gave the town to the sultan of the Ottoman Empire.',
      'Left the old king in power and paid him tribute.'], 0, [
      'Correct. He crowned Mohamed Ancony, once "notary of the treasury", and the Portuguese built a fortress.',
      'Not quite. Barros says the Portuguese stayed and built a fortress.',
      'Not quite. The Ottomans play no part in this passage.',
      'Not quite. Almeida replaced the king with a new, loyal ruler.']),
    Q(2, 'Almeida\'s actions at Kilwa best illustrate which Portuguese strategy in the Indian Ocean?', [
      'Controlling trade from forts and loyal rulers at key ports.',
      'Conquering and settling the whole East African interior.',
      'Buying peace with gifts and leaving the ports alone.',
      'Joining the Swahili cities in a league against Castile.'], 0, [
      'Correct. Forts and friendly rulers at ports let a small Portuguese force tax and control sea trade.',
      'Not quite. The Portuguese held coastal forts; they didn\'t conquer the interior.',
      'Not quite. They took the city by force and built a fort.',
      'Not quite. The passage shows the Portuguese taking Kilwa, not allying with it against Castile.']),
    Q(2, 'Compared with Kilwa as Ibn Battuta saw it in 1331, the Kilwa of 1505 shows which change?', [
      'A Swahili trading city now under the control of a European power.',
      'A small village that had only just begun to trade by sea.',
      'A city that had converted from Islam to Buddhism.',
      'A port that had stopped trading in gold altogether.'], 0, [
      'Correct. In 1331 Kilwa was an independent Muslim trading city; by 1505 the Portuguese crowned its king and built a fort there.',
      'Not quite. Kilwa had been a rich trading city for centuries.',
      'Not quite. Kilwa remained a Muslim city; the change was Portuguese control.',
      'Not quite. The Portuguese wanted Kilwa because of its share of the Sofala gold trade.']),
    Q(3, 'Why should a historian be careful with Barros\'s account of the conquest?', [
      'He was Portugal\'s official historian, writing decades later in Lisbon.',
      'He was the deposed king of Kilwa, writing to win back his throne.',
      'He wrote in Swahili, which no historian today can read.',
      'He wrote before the Portuguese had reached the Indian Ocean.'], 0, [
      'Correct. Writing for the Portuguese crown 47 years later, he tells the story from the conquerors\' side.',
      'Not quite. Barros was a Portuguese official historian.',
      'Not quite. He wrote in Portuguese, and the work has been translated.',
      'Not quite. He wrote in 1552, decades after the events of 1505.']),
  ] },
  { id: 'qs_hakluyt', title: 'The sultan\'s privileges to the English', unit: 3, place: 'bazaar', sourceIds: ['hakluyt'], questions: [
    Q(1, 'Under item 14, what were English merchants in the Ottoman Empire freed from?', [
      'The poll tax, or "head money".',
      'All customs duties on their goods.',
      'The judgement of Ottoman courts.',
      'The need for the sultan\'s permission.'], 0, [
      'Correct. Item 14 says an Englishman "shall pay no polle or head money".',
      'Not quite. Other items say they still paid the lawful tolls and customs.',
      'Not quite. Another item says disputes were written in the kadi\'s book.',
      'Not quite. The privileges were themselves the sultan\'s grant.']),
    Q(2, 'Item 14 suggests that in the Ottoman Empire the poll tax was normally paid by', [
      'the sultan\'s non-Muslim subjects.',
      'every soldier in the janissary corps.',
      'only the merchants of Venice and Genoa.',
      'Muslim landowners in Anatolia.'], 0, [
      'Correct. The jizya was paid by Christian and Jewish subjects; foreign merchants under these privileges were exempt.',
      'Not quite. Janissaries were paid by the state, not taxed by head.',
      'Not quite. The tax fell on the sultan\'s own non-Muslim subjects.',
      'Not quite. Muslims did not pay the poll tax.']),
    Q(2, 'The privileges of 1580 best illustrate which development?', [
      'Land-based empires granting trading rights to European merchants.',
      'European states forcing the Ottomans to give up Constantinople.',
      'The Ottoman Empire closing its markets to all foreign traders.',
      'England conquering Ottoman ports in the eastern Mediterranean.'], 0, [
      'Correct. The sultan granted the English the right to trade and live in his lands on set terms, as other European states already had.',
      'Not quite. The sultan grants the privileges from his capital, Constantinople.',
      'Not quite. The document opens Ottoman markets to English traders.',
      'Not quite. England had no Ottoman ports; its merchants traded by the sultan\'s leave.']),
    Q(3, 'Which of the following is the most important limitation of this document for a historian of Ottoman taxation?', [
      'It is about foreign traders, not the sultan\'s own subjects.',
      'It was forged in England and never seen by the sultan.',
      'It covers only the tax on tobacco and coffee.',
      'It was written in the 1290s under the Ilkhans.'], 0, [
      'Correct. It shows what foreigners were spared, not how the sultan\'s own subjects were taxed and governed.',
      'Not quite. It is a real grant, given at Constantinople in 1580, printed in English by Hakluyt.',
      'Not quite. Item 14 is about the poll tax.',
      'Not quite. It was given in 988 AH, that is 1580.']),
  ] },

  // ---------------------------------------------------------------- 1.7 Comparison (Unit 1)
  { id: 'qs_battuta_two_cities', title: 'Ibn Battuta in two cities', unit: 1, place: 'port', sourceIds: ['battuta_tabriz', 'battuta_kilwa'], questions: [
    Q(1, 'What did Ibn Battuta praise in both Tabriz and Kilwa?', [
      'Each was a large, well-built centre of trade.',
      'Each was ruled by a Mongol khan.',
      'Each was built entirely of stone.',
      'Each had just been founded when he came.'], 0, [
      'Correct. He calls the Tabriz bazaar one of the finest in the world, and Kilwa "a very fine and substantially built town".',
      'Not quite. Tabriz was under the Ilkhan; Kilwa had its own Muslim sultans.',
      'Not quite. He says Kilwa\'s buildings were all of wood (the ruins are coral stone).',
      'Not quite. Both were long-established cities.']),
    Q(2, 'Which statement best compares the trade of the two cities as Ibn Battuta describes them?', [
      'Tabriz sold jewels and musk overland; Kilwa linked to gold from Sofala.',
      'Both cities lived mainly by selling silver to China.',
      'Tabriz traded only by sea; Kilwa only by caravan.',
      'Neither city traded beyond its own region.'], 0, [
      'Correct. Tabriz\'s bazaar had jewellers and the musk market on the overland roads; Kilwa sat on the sea route to Sofala\'s gold.',
      'Not quite. Neither passage mentions selling silver to China.',
      'Not quite. It was the other way round: Tabriz was inland, Kilwa a sea port.',
      'Not quite. Both cities drew goods from far away.']),
    Q(2, 'Ibn Battuta could travel to both cities in the 1320s and 1330s mainly because', [
      'Muslim networks of scholars, rulers and merchants stretched across both.',
      'the Portuguese ran regular ships from Morocco to Kilwa.',
      'the Ottoman sultan gave him a passport valid in every land.',
      'both cities were part of a single empire ruled from Cairo.'], 0, [
      'Correct. As a Muslim judge he was welcomed by Muslim rulers and travelled with merchants from Morocco to Persia and East Africa.',
      'Not quite. The Portuguese reached East Africa only in 1498.',
      'Not quite. The Ottoman state was still small in the 1330s and ruled neither city.',
      'Not quite. Tabriz was under the Ilkhan, and Kilwa had its own sultans.']),
    Q(3, 'Which of the following is the most important limitation of comparing the two cities through Ibn Battuta alone?', [
      'He dictated both from memory decades later, and sometimes erred.',
      'He never visited either city and copied an older book.',
      'He wrote only about Christian buildings in both cities.',
      'He visited Kilwa after it had been abandoned.'], 0, [
      'Correct. He dictated his travels about 25 years later; he says Kilwa\'s buildings were wood, but the ruins are coral stone.',
      'Not quite. He describes his own visits, in 1327 and 1331.',
      'Not quite. He notices markets, hospices and Muslim life.',
      'Not quite. Kilwa was a thriving town when he came.']),
  ] },
];
