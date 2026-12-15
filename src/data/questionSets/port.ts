// Question bank sets: Swahili coast port (Units 1-2, 4): the challenge c6 draws these on a retry.
import { Q, type QuestionSet } from './q';

export const PORT_SETS: QuestionSet[] = [
  { id: 'qs_kilwa_chronicle', title: 'The founding of Kilwa', unit: 1, place: 'port', sourceIds: ['kilwa_chronicle'], questions: [
    Q(2, 'The chronicle\'s claim that Kilwa\'s ruling family came from Shiraz in Persia most likely served to', [
      'give the dynasty prestige by linking it to the wider Islamic world.',
      'explain why Kilwa\'s people spoke Persian instead of Swahili.',
      'justify Persian control of the Swahili coast in the 1500s.',
      'record the exact year when Islam first reached East Africa.'], 0, [
      'Correct. A noble Persian, Muslim origin raised the family\'s standing; archaeology shows Kilwa grew from a local African town.',
      'Not quite. Kilwa\'s people spoke Swahili, a Bantu language; the story is about the rulers\' origins.',
      'Not quite. Persia did not rule the Swahili coast; the story is about Kilwa\'s own dynasty.',
      'Not quite. The newcomers find a Muslim and a mosque already there, so it is not the first arrival.']),
    Q(1, 'According to the chronicle, how did the newcomer gain the island of Kilwa?', [
      'He bought it from the local chief for enough coloured cloth to surround it.',
      'He conquered it with soldiers from his father\'s army.',
      'The Muslim already living there gave it to him as a gift.',
      'The sultan of Shiraz granted it to him as part of his empire.'], 0, [
      'Correct. The chief named his price, cloth around the whole island, and surrendered it.',
      'Not quite. The story stresses a purchase, not a conquest.',
      'Not quite. The Muslim settler helped arrange the sale; the island belonged to a local chief.',
      'Not quite. The family fled Shiraz; its sultan did not rule East Africa.']),
    Q(3, 'Which of the following best explains why historians treat this origin story with caution?', [
      'The ruling family wrote it down centuries later to make its claim look noble.',
      'It was written by Portuguese conquerors who wanted to mock Kilwa\'s rulers.',
      'It contradicts every other source on Kilwa, including the archaeology.',
      'It is a modern novel loosely based on Swahili history and legend.'], 0, [
      'Correct. A family history kept by rulers centuries after the events serves their prestige.',
      'Not quite. It is Kilwa\'s own chronicle, not a Portuguese text.',
      'Not quite. Some details fit (an early mosque, Muslim settlers); historians test it rather than reject it.',
      'Not quite. It is a chronicle kept in Kilwa and translated in 1895.']),
    Q(2, 'That the island was paid for in cloth best reflects', [
      'the importance of imported cloth as a valuable trade good on the Swahili coast.',
      'the absence of any trade between Kilwa and the African interior.',
      'Portuguese control of the cloth trade from India.',
      'a ban on gold and silver coins in East Africa.'], 0, [
      'Correct. Cloth, much of it from India, was one of the main goods Swahili merchants traded for gold and ivory.',
      'Not quite. Cloth was exactly what the coast traded inland for gold and ivory.',
      'Not quite. The story is set centuries before the Portuguese arrived.',
      'Not quite. Kilwa later minted its own coins; nothing suggests a ban.']),
  ] },
  { id: 'qs_coins_coast', title: 'Coins on the Swahili coast', unit: 2, place: 'port', sourceIds: ['coin_kilwa', 'coin_song'], questions: [
    Q(1, 'The copper coin of al-Hasan ibn Sulaiman (Source 1), with Arabic inscriptions praising God, best shows that', [
      'Kilwa\'s sultans ruled an independent Muslim state that issued its own money.',
      'Kilwa was a province of the Ottoman Empire in the 1480s.',
      'the Swahili coast used Chinese coins as its only money.',
      'Kilwa\'s rulers were Christian converts who used Arabic for trade.'], 0, [
      'Correct. Its own coins in its own sultan\'s name, with Islamic phrases, mark Kilwa as an independent Muslim sultanate.',
      'Not quite. The coin names Kilwa\'s own sultan, not an Ottoman ruler.',
      'Not quite. Source 1 is Kilwa\'s own coin.',
      'Not quite. The inscriptions are Islamic phrases about Allah.']),
    Q(2, 'A Song Chinese coin buried in a hoard on Zanzibar (Source 2) is best explained by', [
      'Indian Ocean trade networks that carried Chinese goods to the East African coast.',
      'a Chinese colony founded on Zanzibar in the 1200s.',
      'Mongol armies that crossed Africa in the 1250s.',
      'European merchants who brought Chinese coins around Africa.'], 0, [
      'Correct. Chinese coins and porcelain travelled the Indian Ocean routes, often through many hands.',
      'Not quite. There is no evidence of a Chinese colony; the coin could have changed hands many times.',
      'Not quite. Mongol armies never reached Africa south of Egypt.',
      'Not quite. Europeans did not sail around Africa until 1488.']),
    Q(3, 'Which is the strongest limitation of Source 2 as evidence of contact between China and East Africa?', [
      'Coins pass through many hands, so it cannot show that Chinese people came themselves.',
      'Chinese coins were never used anywhere outside China itself.',
      'The coin was made by Swahili craftsmen copying a Chinese design.',
      'It was found in a European collection, not in Africa.'], 0, [
      'Correct. The coin shows goods arrived; it cannot show whether Chinese merchants came themselves.',
      'Not quite. Chinese coins circulated widely in Asia and beyond; this one was found in Africa.',
      'Not quite. The museum identifies it as a Song coin cast in China.',
      'Not quite. It was found at Mkokotoni, on Zanzibar.']),
    Q(2, 'The Zanzibar hoard held Chinese coins together with a coin of a Kilwa sultan. Taken together, the sources suggest that the Swahili coast was', [
      'a meeting point of African, Islamic and Asian trade in a single network.',
      'cut off from trade until the Portuguese arrived in 1498.',
      'controlled by China, which minted coins for Kilwa.',
      'part of the trans-Saharan network run by Mali.'], 0, [
      'Correct. Local Islamic coinage beside Chinese coins points to one network linking Africa, Arabia, India and China.',
      'Not quite. Both coins long predate the Portuguese.',
      'Not quite. Kilwa minted its own coins with its own sultan\'s name.',
      'Not quite. The Swahili coast traded across the Indian Ocean, not the Sahara.']),
  ] },
  { id: 'qs_roteiro', title: 'Vasco da Gama on the Swahili coast', unit: 4, place: 'port', sourceIds: ['monsoon'], questions: [
    Q(2, 'The log\'s description of mariners with "Genoese needles", "quadrants, and navigating charts" best supports which claim?', [
      'Indian Ocean sailors already used advanced navigation before the Portuguese arrived.',
      'The Portuguese introduced the compass to East Africa in 1498.',
      'Swahili sailors could not sail out of sight of land.',
      'Arab traders had stopped sailing to East Africa by 1498.'], 0, [
      'Correct. Compasses, quadrants and charts were already in use; da Gama even needed a local pilot.',
      'Not quite. The sailors already had compasses when the Portuguese met them.',
      'Not quite. Their instruments show deep-sea navigation.',
      'Not quite. The log mentions four vessels of "white Moors" in port, laden with goods.']),
    Q(1, 'The ships described as having "no nails", with planks "held together by cords", are evidence of', [
      'sewn-boat building, an old Indian Ocean technique.',
      'a shortage of iron caused by the Portuguese blockade.',
      'Chinese junks built for Zheng He\'s fleets.',
      'European shipbuilding methods copied by Swahili builders.'], 0, [
      'Correct. Sewn boats, stitched with coir rope, flexed instead of splitting on reefs.',
      'Not quite. This was a long tradition, not a sudden shortage, and the Portuguese had only just arrived.',
      'Not quite. Zheng He\'s junks were nailed and built very differently; these are local vessels.',
      'Not quite. European ships were nailed; the log notes the difference.']),
    Q(3, 'Da Gama demanding a pilot from the king of Malindi best illustrates', [
      'the Portuguese relying on local knowledge to cross the Indian Ocean.',
      'the Portuguese bringing more skilled pilots than the local rulers had.',
      'the king of Malindi ruling the whole Indian Ocean coast.',
      'an alliance between Malindi and the Ming navy.'], 0, [
      'Correct. A pilot from Gujarat guided da Gama to India: Europeans entered an existing network on its terms.',
      'Not quite. Da Gama asks for a pilot because he needs one.',
      'Not quite. Malindi was one of many independent city-states.',
      'Not quite. Ming voyages had ended in 1433.']),
    Q(2, 'Which is the best reason to treat the log\'s descriptions of people with caution?', [
      'The writer judged by European standards and misunderstood some of what he saw.',
      'The writer was a Swahili merchant hostile to the Portuguese.',
      'The log was written in Arabic and translated badly.',
      'The writer never left Portugal and copied older books.'], 0, [
      'Correct. He took Hindu Indian sailors for Christians, so his descriptions need checking.',
      'Not quite. The writer sailed with da Gama.',
      'Not quite. It was written in Portuguese by a crewman.',
      'Not quite. He was an eyewitness on the voyage.']),
  ] },
  { id: 'qs_stele', title: 'Zheng He\'s inscription', unit: 2, place: 'port', sourceIds: ['stele'], questions: [
    Q(2, 'The inscription presents the voyages mainly as', [
      'a display of the emperor\'s power that brought tribute and order to the seas.',
      'private trading trips paid for by Chinese merchants.',
      'a search for new lands to settle with Chinese farmers.',
      'a campaign to spread Buddhism across the Indian Ocean.'], 0, [
      'Correct. Envoys, soldiers, captured rulers and tribute animals all serve the emperor\'s prestige.',
      'Not quite. These were state fleets with tens of thousands of soldiers.',
      'Not quite. The voyages returned home; there were no Chinese colonies.',
      'Not quite. The text thanks the sea goddess Tianfei, but its purpose is imperial power and tribute.']),
    Q(3, 'The giraffe, zebras and lions sent by Mogadishu, Aden and other states are best understood as', [
      'gifts that let the Ming court present distant rulers as paying tribute.',
      'animals captured by Chinese soldiers who conquered East Africa.',
      'trade goods sold in Chinese markets to pay for the fleet.',
      'animals the Portuguese later brought from Africa to China.'], 0, [
      'Correct. In the tribute system, gifts from foreign rulers were recorded as tribute to the emperor.',
      'Not quite. The inscription says these states sent them; there was no conquest of East Africa.',
      'Not quite. They were displayed at court as signs of the emperor\'s virtue.',
      'Not quite. The voyages were in the 1410s; the Portuguese came later.']),
    Q(1, 'Why does Chronicle give a summary of this inscription instead of quoting it?', [
      'No free English translation was found, so it is summarised in our own words.',
      'The inscription was destroyed in 1433 and only rumours of it survive.',
      'Ming law forbade anyone from copying imperial inscriptions.',
      'The original was in Arabic and has never been translated.'], 0, [
      'Correct. The stones survive; the only free English version found is in copyright, so it is summarised.',
      'Not quite. The 1431 stones at Liujiagang and Changle survive.',
      'Not quite. Copyright today, not Ming law, is the reason.',
      'Not quite. The original is in Chinese.']),
  ] },
  { id: 'qs_braun_battuta', title: 'Two views of Kilwa', unit: 1, place: 'port', sourceIds: ['battuta_kilwa', 'braun_kilwa'], questions: [
    Q(3, 'Ibn Battuta (1331) says Kilwa\'s buildings were wooden; the Braun and Hogenberg view (1572) shows stone houses. The best explanation is that', [
      'the sources come from different times and observers, so historians check them against archaeology.',
      'one of the two authors must have visited a different town by mistake.',
      'Kilwa was rebuilt entirely in stone by the Portuguese after 1505.',
      'both are wrong, because Kilwa was a nomadic camp of tents.'], 0, [
      'Correct. Different dates, purposes and second-hand information explain the gap; the coral-stone ruins are the test.',
      'Not quite. Both clearly describe Kilwa; the difference needs explaining, not dismissing.',
      'Not quite. The great coral-stone mosque and palace predate the Portuguese.',
      'Not quite. Both sources describe a town, and the ruins are stone.'], 3),
    Q(2, 'The engravers of the 1572 view worked in Cologne from Portuguese reports. This means the view is most useful for', [
      'showing how Europeans imagined a wealthy African port.',
      'measuring the exact size of Kilwa\'s houses.',
      'learning what Kilwa\'s sultans thought of the Portuguese.',
      'dating when Islam first reached the Swahili coast.'], 0, [
      'Correct. A second-hand European image tells us most about European views.',
      'Not quite. Engravers who never saw Kilwa cannot give exact measurements.',
      'Not quite. It is a European picture; it gives no Swahili voice.',
      'Not quite. A 1572 town view cannot date Islam\'s arrival centuries earlier.']),
    Q(2, 'Both sources treat Kilwa as wealthy. Which development best explains that wealth?', [
      'Its control of the sea trade in gold from Sofala and the interior.',
      'Silver mines on the island of Kilwa itself.',
      'Its position on the main caravan road across the Sahara.',
      'Taxes it collected from Portuguese ships before 1498.'], 0, [
      'Correct. Gold from the Zimbabwe plateau reached the coast at Sofala, and Kilwa controlled its sea trade.',
      'Not quite. Kilwa had no mines; it traded.',
      'Not quite. The Sahara trade served West Africa, not the Swahili coast.',
      'Not quite. No Portuguese ships came before 1498.']),
  ] },
];
