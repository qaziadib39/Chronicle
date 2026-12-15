// Question bank sets added in v0.10 for the four sources that had no set of their own (the coin and
// the letter were only used in c1; the map and the chart had none). The three Crossroads sets join the
// c1 retry pool, the akçe set joins c7's. Facts come from each source's own text and note in
// data/sources.ts and data/sourcesV09.ts; anything beyond them is on the teacher-review list in
// docs/v0.10-handback.md.
import { Q, type QuestionSet } from './q';

export const V10_CROSSROADS_SETS: QuestionSet[] = [
  { id: 'qs_ghazan_coin', title: 'Ghazan\'s silver coin', unit: 2, place: 'crossroads', sourceIds: ['coin'], questions: [
    Q(1, 'According to the description of the coin, it was struck', [
      'at Maragha in 1300, in the name of the Ilkhan Ghazan.',
      'at Tabriz in 1295, in the name of the Great Khan of China.',
      'at Shiraz in 1300, in the name of a local Persian governor.',
      'at Mosul in 1258, in the name of the last Abbasid caliph.'], 0, [
      'Correct. The record gives the mint (Maragha), the year (AH 700, 1300 CE) and the ruler (Ghazan).',
      'Not quite. The coin names Ghazan, the Ilkhan of Persia, and was struck at Maragha in 1300.',
      'Not quite. Shiraz is one of the other mints that struck Ghazan\'s coins; this one names Ghazan himself.',
      'Not quite. 1258 is the year the Mongols took Baghdad; this coin is from 1300 and names Ghazan.']),
    Q(2, 'The British Museum holds coins of Ghazan from mints as far apart as Shiraz, Mosul, Nishapur and Yazd. A historian could best use this to show', [
      'how wide an area recognised the Ilkhan\'s authority.',
      'that Ghazan visited each of these cities every year.',
      'that each city was an independent state with its own coins.',
      'that silver was mined in large amounts in all these cities.'], 0, [
      'Correct. One ruler\'s name on coins from many distant mints is evidence of how far his authority reached.',
      'Not quite. A mint strikes coins in the ruler\'s name; the ruler does not need to be there.',
      'Not quite. The coins carry one ruler\'s name, which points to one state, not many.',
      'Not quite. A mint shows where coins were made, not where the silver was dug.']),
    Q(2, 'The coin is dated by the Islamic calendar (the year 700) although the ruler was a Mongol. This best reflects', [
      'Mongol rulers in Persia adopting the faith and customs of the people they ruled.',
      'the Ilkhans forcing Persian mints to use the Chinese calendar instead.',
      'European merchants bringing their own calendar into Persian markets.',
      'Zoroastrianism surviving as the state religion of Mongol Persia.'], 0, [
      'Correct. Ghazan converted to Islam in 1295; like other Mongol successor states, the Ilkhans took on local institutions.',
      'Not quite. The date is in the Islamic calendar, not a Chinese one.',
      'Not quite. The coin is a product of the Ilkhan\'s own mint, dated in the Islamic way.',
      'Not quite. Ghazan made Islam the state religion; the coin\'s dating fits that.']),
    Q(3, 'Which of the following is the most important limitation of the coin as evidence about life in the Ilkhanate?', [
      'It shows the ruler\'s claim to power but not prices or how people felt.',
      'It cannot be dated, so it could come from any century of Persian history.',
      'It was struck by Italian bankers, so it shows only their point of view.',
      'It is made of copper, so it was used only for the smallest purchases.'], 0, [
      'Correct. A coin is the government\'s message; it says nothing on its own about prices or about how people saw Mongol rule.',
      'Not quite. The coin is dated: AH 700, which is 1300 CE.',
      'Not quite. The coin came from the Ilkhan\'s mint at Maragha.',
      'Not quite. The coin is silver, 4.2 g.']),
  ] },
  { id: 'qs_montecorvino', title: 'A friar\'s road to China', unit: 2, place: 'crossroads', sourceIds: ['letter'], questions: [
    Q(1, 'Montecorvino left Tabriz in 1291 and reached the Yuan emperor\'s court in China. His journey best illustrates', [
      'travel across Eurasia made possible by the Mongol empires.',
      'the closing of Asia to Europeans after the Mongol conquests.',
      'the spread of Islam from Persia into China by merchants.',
      'the Portuguese sea route around Africa to India and China.'], 0, [
      'Correct. A friar could travel from Persia to Khanbaliq and live at the emperor\'s court because Mongol rule linked the regions.',
      'Not quite. He travelled from Tabriz to China and was received at court; Asia was open to him.',
      'Not quite. He is a Christian missionary; the letter is not about Islam.',
      'Not quite. The Portuguese reached India by sea only in 1498, long after this letter of 1305.']),
    Q(2, 'Montecorvino says the emperor "had grown too old in idolatry" but "bestows many kindnesses upon the Christians". This suggests that the Yuan court', [
      'tolerated foreign religions without adopting them itself.',
      'made Catholic Christianity the official faith of China.',
      'drove the Christian missionaries out of Khanbaliq.',
      'required every foreigner at court to become a Buddhist.'], 0, [
      'Correct. The emperor refused to convert but treated the Christians kindly, a pattern of Mongol tolerance.',
      'Not quite. The emperor did not convert; the friar says he was "too old in idolatry".',
      'Not quite. Montecorvino has stayed at the court for two years and is treated kindly.',
      'Not quite. The friar keeps his own faith and is still welcome at court.']),
    Q(2, 'The friar\'s remark that the shortest road "has not been open for a considerable time, on account of wars" most directly reflects', [
      'wars between Mongol khanates that could cut the roads linking them.',
      'the Ottoman conquest of Constantinople, which closed the Black Sea.',
      'the Black Death, which emptied the caravan cities of Central Asia.',
      'Chinese emperors closing their borders to every foreign traveller.'], 0, [
      'Correct. By 1305 the Mongol empire had split into rival khanates, and fighting between them could close the routes.',
      'Not quite. Constantinople fell in 1453, about 150 years after this letter.',
      'Not quite. The Black Death spread in the 1340s, decades after this letter.',
      'Not quite. The friar himself lives at the emperor\'s court; the border was not closed to him.']),
    Q(3, 'Which of the following would best help a historian check the friar\'s claim that the northern road took "five or six months"?', [
      'A merchant\'s handbook from the same years giving travel times on the road.',
      'A later papal letter praising Montecorvino\'s work as archbishop in China.',
      'A Chinese poem describing the beauty of the palaces at Khanbaliq.',
      'The list of converts that the friar says he baptised in Khanbaliq.'], 0, [
      'Correct. A practical guide written for merchants who made the journey is independent evidence of how long it took.',
      'Not quite. Praise of the friar does not measure the road.',
      'Not quite. A poem about the palaces says nothing about travel times.',
      'Not quite. The converts tell us about his mission, not about the road.']),
  ] },
  { id: 'qs_tabrizmap', title: 'Roads through Tabriz', unit: 2, place: 'crossroads', sourceIds: ['tabrizmap'], questions: [
    Q(1, 'According to the map, spices from India reached Tabriz mainly by', [
      'the road north from Hormuz on the Persian Gulf.',
      'the road east from Trebizond on the Black Sea.',
      'the road east from Ayas on the Mediterranean.',
      'the caravan road west from Central Asia.'], 0, [
      'Correct. The dashed "spice road" runs from Hormuz through Shiraz, Isfahan and Sultaniyya to Tabriz.',
      'Not quite. Trebizond was an outlet to the west, toward the Black Sea and Europe.',
      'Not quite. Ayas was the Mediterranean outlet, toward Italian merchants.',
      'Not quite. The eastern road leads toward Central Asia and China; spices came by sea to Hormuz.']),
    Q(2, 'The map best supports which claim about Tabriz under the Ilkhans?', [
      'It joined overland Silk Road traffic to sea routes west and south.',
      'It traded mainly with China and had no outlet to the Mediterranean.',
      'It was an isolated mountain town far from the main trade routes.',
      'It ruled the Indian Ocean trade with a navy of its own.'], 0, [
      'Correct. Roads from Tabriz reach the Black Sea, the Mediterranean, the Persian Gulf and the road east.',
      'Not quite. A solid line runs from Tabriz to Ayas on the Mediterranean.',
      'Not quite. The map puts Tabriz at the centre of four routes.',
      'Not quite. The map shows roads to the Gulf, not a navy; Hormuz was a port Tabriz traded through.']),
    Q(3, 'Which of the following is the most important limitation of this map as evidence?', [
      'It is modern and simplified, so it hides distance, mountains and cost.',
      'It was drawn by a Venetian who wanted to hide the routes from rivals.',
      'It shows only sea routes and leaves out every overland road.',
      'It is a painting of one city, so it shows no routes at all.'], 0, [
      'Correct. The card says so: the lines are straight and not to scale, so the map shows links but not how hard each road was.',
      'Not quite. The map was drawn for this game from historians\' accounts.',
      'Not quite. Most of the lines on the map are roads over land.',
      'Not quite. It is a route map, not a city view.']),
    Q(2, 'Ilkhanid rulers would most likely have wanted the trade shown on the map to keep flowing because', [
      'tolls and taxes on caravans brought money to the state.',
      'merchants were the only people allowed to serve in the army.',
      'caravans carried ice from the Arctic to cool the bazaar.',
      'trade let them stop collecting any taxes from farmers.'], 0, [
      'Correct. Pegolotti lists tolls and guard fees at every stage of the road from Ayas: the state took a share of the trade.',
      'Not quite. The Ilkhans\' armies were mounted Mongol warriors, not merchants.',
      'Not quite. A deliberately silly choice: caravans carried spices, silk and silver, not Arctic ice.',
      'Not quite. Land taxes remained a major source of revenue; trade added to them.'], 2),
  ] },
];

export const V10_BAZAAR_SETS: QuestionSet[] = [
  { id: 'qs_akce', title: 'Silver in the akçe', unit: 3, place: 'bazaar', sourceIds: ['akcechart'], questions: [
    Q(1, 'According to the chart, the silver in one akçe after the debasement of 1584-1586 was about', [
      'half of what it had been before 1566.',
      'the same as when the first akçe was struck.',
      'twice what it had been before 1566.',
      'a tenth of what it had been in 1566.'], 0, [
      'Correct. 0.384 g against 0.731 g before 1566: a little over half.',
      'Not quite. The first akçe held about 1.15 g; by 1586 it held 0.384 g.',
      'Not quite. The bars fall; the coin held less silver, not more.',
      'Not quite. 0.384 g is more than half of 0.682 g, not a tenth.']),
    Q(2, 'A soldier paid a fixed number of akçe after 1586 would most likely have found that', [
      'his pay bought less, because each coin held less silver.',
      'his pay bought more, because each coin was now worth more.',
      'his pay bought the same, because the sultan fixed all prices.',
      'his pay now came only in gold coins from the Americas.'], 0, [
      'Correct. With less silver in each coin, the same number of coins was worth less and prices in akçe rose.',
      'Not quite. Less silver makes each coin worth less, not more.',
      'Not quite. Prices in the market rose; the state could not hold them all down.',
      'Not quite. Salaried soldiers were still paid in akçe.']),
    Q(2, 'The trend shown in the chart is best understood in the context of', [
      'an Ottoman treasury short of money during a long war with Persia.',
      'the conquest of Constantinople, which ended the use of coins there.',
      'a ban on silver mining across Europe and Asia in the 1500s.',
      'Mongol rulers forcing the Ottoman state to use paper money.'], 0, [
      'Correct. The decree of 1584-1586 came during the costly war with Safavid Persia (1578-1590), in a time of rising prices.',
      'Not quite. Constantinople fell in 1453, and coins were struck there for centuries afterwards.',
      'Not quite. No such ban existed; silver was mined in Europe and in great amounts in the Americas.',
      'Not quite. The Mongol empire had broken up by the 1300s; the Ottomans struck silver akçe.']),
    Q(3, 'Which of the following is the most important limitation of the chart for a historian of the debasement?', [
      'It shows how far the silver fell, but not why or how people reacted.',
      'It uses figures made up for the game with no historical basis at all.',
      'It covers only a single year, so it cannot show any change over time.',
      'It shows the weight of gold coins, not of silver ones, in each year.'], 0, [
      'Correct. Numbers show the change; the government\'s reasons and the market\'s reaction need other sources.',
      'Not quite. The figures come from historians\' work on Ottoman mint records (see the card\'s note).',
      'Not quite. The chart covers 1326 to 1586.',
      'Not quite. The chart is of silver in the akçe.']),
  ] },
];
