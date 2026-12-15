// Primary and secondary sources. Since v0.9 almost all are real (cited public-domain excerpts, or
// objects and images described in our own words; see sourcesV09.ts). Two stay illustrative and are
// labelled so: Layla's ledger (a story prop in the paper-money quest) and the Ottoman registry entry
// (no public-domain record found yet). Neither is used in a graded essay's documents except the registry.
import { V09_SOURCES } from './sourcesV09';
import { V11_SOURCES } from './sourcesV11';
import type { Source } from './types';

export const SOURCES: Record<string, Source> = {
  ...V09_SOURCES,
  ...V11_SOURCES,
  ledger: { id: 'ledger', title: "Merchant's Ledger (illustrative)", author: 'An unnamed Persian merchant', date: 'c. 1294', place: 'Tabriz', kind: 'Commercial record',
    text: "Received: 40 bolts silk from the east, 12 chests porcelain, pepper by the sack. Paid: tolls at three posts, each recorded with a Mongol stamp. This autumn the khan's officers ordered paper notes in place of silver, and the bazaar shut its doors. Within two months we were trading in silver again.",
    pov: 'A trader recording business for himself; interested in profit and safe passage, not in praising rulers.',
    note: "In 1294 the Ilkhanate (the Mongol state ruling Persia) tried to introduce paper money modeled on Yuan China's. Merchants refused it, trade in Tabriz stalled, and the notes were withdrawn within about two months. The ledger is invented; the paper money and the closed bazaar are real: notes were issued in Tabriz in September 1294 and withdrawn after about two months (Jackson, 'Čāv', Encyclopaedia Iranica, 1990).",
    facts: ['silk', 'porcelain', 'pepper', 'toll*', 'stamp*', 'post*', 'paper', 'note*', 'silver', 'shut', 'closed', 'refus*', 'bazaar'],
    who: ['merchant', 'trader', 'persian', 'private', 'business', 'ledger', 'his own'],
    sourcing: "Because the ledger is a private business record kept for the merchant's own use, it has little reason to flatter the khan. That makes its notes on tolls and the failed paper money more believable as evidence of how state policy actually affected trade." },
  millet: { id: 'millet', title: 'Provincial Registry Entry (illustrative)', author: 'An Ottoman clerk', date: 'c. 1550', place: 'Istanbul', kind: 'Government record',
    text: 'The Greek, Armenian and Jewish communities of this quarter keep their own courts and schools. In return each household pays the special tax to the treasury, and the elders answer to the governor for peace in their streets.',
    pov: 'A bureaucrat recording how the state organizes and taxes communities; focused on order and revenue.',
    note: 'The "special tax" is the jizya, paid by non-Muslim subjects. Historians debate how formal the "millet system" was before the 1800s.',
    facts: ['greek', 'armenian', 'jewish', 'court*', 'school*', 'tax*', 'jizya', 'household*', 'elder*', 'governor', 'communit*', 'treasury'],
    who: ['clerk', 'bureaucrat', 'official', 'government', 'ottoman', 'state', 'administrator'],
    sourcing: 'A government clerk recorded this to keep track of taxes and order, so the entry shows how the Ottoman state wanted communities to be organized, not how members of those communities felt about it.' },
  // --- Exam stimuli added in v0.7 for the 2027 short-answer format. They are read inside the
  // short-answer exam, not found in the world.
  // ---- Real excerpts (v0.7). Public-domain translations; wording copied exactly, "…" marks a cut.
  polo_tauris: { id: 'polo_tauris', title: 'Marco Polo on Tabriz', author: 'Marco Polo, Venetian merchant (dictated to Rustichello of Pisa)', date: 'c. 1298', place: 'Tabriz, under the Mongol Ilkhanate', kind: 'Travel account (real excerpt)',
    text: 'Tauris is a great and noble city, situated in a great province called YRAC, in which are many other towns and villages. But as Tauris is the most noble I will tell you about it. The men of Tauris get their living by trade and handicrafts, for they weave many kinds of beautiful and valuable stuffs of silk and gold. The city has such a good position that merchandize is brought thither from India, Baudas [Baghdad] …',
    pov: 'A Venetian merchant whose book was written for European readers eager to hear about the riches of the East; he notices goods and markets first.',
    note: 'Source: The Book of Ser Marco Polo, trans. Henry Yule, rev. Henri Cordier, 3rd ed. (London: John Murray, 1903), Book 1, ch. 11, "Of the Noble City of Tauris". Public domain; text from Project Gutenberg eBook #10636. "Yrac" and "Baudas" are the book\'s spellings; Baudas is Baghdad.',
    facts: ['trade', 'handicraft*', 'craft*', 'weav*', 'silk', 'gold', 'stuff*', 'cloth', 'india', 'baudas', 'baghdad', 'merchandi*', 'goods', 'position', 'noble', 'great city'],
    who: ['marco polo', 'polo', 'venetian', 'venice', 'merchant', 'european', 'traveler', 'traveller', 'outsider', 'rustichello'],
    sourcing: 'Because Marco Polo was a Venetian merchant writing for European readers who wanted tales of eastern wealth, he stresses the silk, gold and long-distance goods of Tabriz; that makes him useful evidence for its trade, but he says little about the lives of ordinary people there.' },
  battuta_kilwa: { id: 'battuta_kilwa', title: 'Ibn Battuta on Kilwa', author: 'Ibn Battuta, Moroccan scholar and judge', date: '1331 (visit); dictated c. 1355', place: 'Kilwa, on the Swahili coast', kind: 'Travel account (real excerpt)',
    text: 'We stayed one night in this island [Mombasa], and then pursued our journey to Kulwa, which is a large town on the coast. … I was told by a merchant that the town of Sufala lies a fortnight\'s journey [south] from Kulwa and that gold dust is brought to Sufala from Yufi in the country of the Limis, which is a month\'s journey distant from it. Kulwa is a very fine and substantially built town, and all its buildings are of wood.',
    pov: 'A Muslim legal scholar from Morocco who dictated his travels about 25 years later, at the court of the sultan of Morocco; he notices Muslim rulers, scholars and piety, and reports some things he only heard about.',
    note: 'Source: Ibn Battuta, Travels in Asia and Africa 1325–1354, trans. H. A. R. Gibb (London: Broadway House, 1929), pp. 112–113; excerpt as given in the Internet Medieval Sourcebook (Fordham University). Public domain in the United States (published 1929); check before use in other countries. The ruins of Kilwa are coral stone, so "all its buildings are of wood" does not match the archaeology: a good reason to check a source against other evidence. Sufala is Sofala; Kulwa is Kilwa.',
    facts: ['kulwa', 'kilwa', 'large town', 'coast', 'island', 'mombasa', 'merchant', 'sufala', 'sofala', 'gold', 'gold dust', 'yufi', 'fortnight', 'month', 'journey', 'built', 'wood*', 'fine'],
    who: ['ibn battuta', 'battuta', 'moroccan', 'morocco', 'scholar', 'judge', 'qadi', 'muslim', 'traveler', 'traveller', 'outsider', 'visitor'],
    sourcing: 'Ibn Battuta dictated his account years after his visit, partly from memory and partly from what merchants told him, so details such as the wooden buildings may be mistaken; he is better evidence for the gold trade he heard about from merchants than for how the town was built.' },
  busbecq_merit: { id: 'busbecq_merit', title: 'An Ambassador on the Ottoman Court', author: 'Ogier Ghiselin de Busbecq, Habsburg ambassador', date: '1555', place: 'Istanbul and the Ottoman court', kind: 'Diplomatic letter (real excerpt)',
    text: 'No distinction is attached to birth among the Turks; the deference to be paid to a man is measured by the position he holds in the public service. … Each man in Turkey carries in his own hand his ancestry and his position in life, which he may make or mar as he will. … If a man be dishonest, or lazy, or careless, he remains at the bottom of the ladder, an object of contempt; for such qualities there are no honours in Turkey!',
    pov: "The ambassador of the Habsburgs, the Ottomans' great rivals, writing letters to a friend at home; he wanted reform in Europe, so he praised Ottoman merit to criticise European nobles and said little about Ottoman problems.",
    note: 'Source: The Life and Letters of Ogier Ghiselin de Busbecq, ed. and trans. C. T. Forster and F. H. Blackburne Daniell (London: C. Kegan Paul, 1881), vol. 1, Turkish Letter I; excerpt as given in the Internet Modern History Sourcebook (Fordham University). Public domain; full text at Project Gutenberg eBook #53629. Many high Ottoman officials came up through the devshirme, a levy of Christian boys trained for the palace and army.',
    facts: ['birth', 'distinction', 'deference', 'position', 'public service', 'ancestry', 'merit*', 'make or mar', 'dishonest', 'lazy', 'careless', 'ladder', 'contempt', 'honour*', 'honor*', 'office*', 'sultan'],
    who: ['busbecq', 'ambassador', 'habsburg', 'austria*', 'flemish', 'european', 'diplomat', 'envoy', 'rival*', 'enemy', 'outsider', 'christian'],
    sourcing: 'Busbecq was the ambassador of the Ottomans\' Habsburg rivals and wanted Europe to reward merit rather than noble birth, so he may have exaggerated how fairly the Ottoman system worked in order to make his point to readers at home.' },
  abulughod: { id: 'abulughod', title: "A Historian's Argument (paraphrase)", author: 'Janet L. Abu-Lughod, historian', date: '1989', place: 'United States', kind: 'Secondary source (paraphrase)',
    stimulusType: 'secondary_text',
    text: 'Between about 1250 and 1350, trade already tied together Europe, the Middle East, India and China. It ran through several overlapping regional circuits, from the fairs of Europe to Cairo, the Indian Ocean ports and the Mongol-ruled overland routes. No single power controlled this system, and nothing about it made later European dominance inevitable. The system weakened after the mid-1300s.',
    pov: 'A modern historian arguing against the older view that a world economy only began with European expansion around 1500.',
    note: "A short paraphrase written for this game of the argument in Janet L. Abu-Lughod, Before European Hegemony: The World System A.D. 1250-1350 (Oxford University Press, 1989). It is not a quotation; read the book for her own words.",
    facts: ['1250', '1350', 'circuit*', 'europe*', 'china', 'cairo', 'indian ocean', 'mongol*', 'no single', 'system', 'weaken*'],
    who: ['historian', 'modern', 'scholar', 'abu-lughod', 'secondary'],
    sourcing: 'A modern historian wrote this to challenge the view that the world economy began with European expansion, so she stresses how connected and balanced Afro-Eurasia already was before 1500.' },
  tabrizmap: { id: 'tabrizmap', title: 'Map: Trade Routes Through Tabriz under the Ilkhans', author: 'Map drawn for Chronicle (modern)', date: 'Routes c. 1270-1335', place: 'Ilkhanate (Iran, Anatolia, Iraq)', kind: 'Map (non-text source)',
    stimulusType: 'map',
    text: 'A simplified map with Tabriz at the centre. Solid lines run west from Tabriz to the Black Sea port of Trebizond and south-west to the Mediterranean port of Ayas. A dashed line runs south through Sultaniyya, Isfahan and Shiraz to Hormuz on the Persian Gulf, where spices arrived from India. A dotted line runs east toward Central Asia and China.',
    pov: 'A modern, simplified map made from historians\' accounts of Ilkhanid trade; distances are not to scale and the routes are drawn as straight lines.',
    note: 'Data: from the late 1260s Tabriz was the commercial and monetary capital of the Ilkhanate; its outlets to the west were Ayas and Trebizond, Indian spices came in through Hormuz by way of Shiraz and Isfahan, and Tabriz and Sultaniyya were clearing-houses for Iranian silk. Source: "The trade connections of Tabriz in the Il-Khanid period", paper abstract, Middle East Studies Association annual meeting (https://my-mesa.org). Simplified; teacher review.',
    facts: ['tabriz', 'trebizond', 'ayas', 'black sea', 'mediterranean', 'hormuz', 'persian gulf', 'sultaniyya', 'isfahan', 'shiraz', 'spice*', 'india*', 'china', 'central asia', 'route*', 'port*', 'centre', 'center', 'hub'],
    who: ['map', 'modern', 'chronicle'],
    sourcing: 'A modern simplified map: good for showing that Tabriz linked routes to the Black Sea, the Mediterranean and the Persian Gulf, but it hides distances, mountains and how dangerous or costly each road was.',
    svg: `<svg viewBox="0 0 320 220" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<rect width="320" height="220" fill="#e8d9b0"/>
<path d="M0 0 H130 Q110 25 60 30 Q20 32 0 40 Z" fill="#9cc3cf"/><text x="10" y="18" font-size="9" fill="#2a4a5a">Black Sea</text>
<path d="M0 150 Q40 140 60 160 L50 220 H0 Z" fill="#9cc3cf"/><text x="4" y="190" font-size="9" fill="#2a4a5a">Mediterranean</text>
<path d="M150 220 Q180 180 230 185 Q250 200 250 220 Z" fill="#9cc3cf"/><text x="185" y="212" font-size="9" fill="#2a4a5a">Persian Gulf</text>
<path d="M210 0 H260 V60 Q235 55 215 40 Z" fill="#9cc3cf"/><text x="214" y="14" font-size="9" fill="#2a4a5a">Caspian</text>
<g stroke="#7a2a1a" stroke-width="3" fill="none"><path d="M175 70 L70 30"/><path d="M175 70 L55 155"/></g>
<g stroke="#1f3f8a" stroke-width="3" fill="none" stroke-dasharray="7 4"><path d="M175 70 L200 95 L205 130 L200 160 L215 188"/></g>
<g stroke="#3a3a3a" stroke-width="3" fill="none" stroke-dasharray="2 4"><path d="M175 70 L315 85"/></g>
<g fill="#2a1a10" font-size="10"><circle cx="175" cy="70" r="6" fill="#f2c14e" stroke="#2a1a10"/><text x="150" y="62" font-weight="bold">Tabriz</text>
<circle cx="70" cy="30" r="3"/><text x="60" y="48">Trebizond</text><circle cx="55" cy="155" r="3"/><text x="62" y="152">Ayas</text>
<circle cx="200" cy="95" r="3"/><text x="206" y="98">Sultaniyya</text><circle cx="205" cy="130" r="3"/><text x="211" y="133">Isfahan</text>
<circle cx="200" cy="160" r="3"/><text x="160" y="163">Shiraz</text><circle cx="215" cy="188" r="3"/><text x="222" y="184">Hormuz</text><text x="262" y="100">to China</text></g>
<rect x="232" y="110" width="84" height="50" fill="#fff8" stroke="#555"/>
<line x1="236" y1="121" x2="254" y2="121" stroke="#7a2a1a" stroke-width="3"/><text x="257" y="124" font-size="8">to the sea ports</text>
<line x1="236" y1="135" x2="254" y2="135" stroke="#1f3f8a" stroke-width="3" stroke-dasharray="7 4"/><text x="257" y="138" font-size="8">spice road</text>
<line x1="236" y1="149" x2="254" y2="149" stroke="#3a3a3a" stroke-width="3" stroke-dasharray="2 4"/><text x="257" y="152" font-size="8">overland east</text>
<text x="4" y="215" font-size="7">Simplified, not to scale</text>
</svg>` },
  akcechart: { id: 'akcechart', title: 'Chart: Silver in One Akçe, 1326-1586', author: 'Chart drawn for Chronicle (modern), from historians\' figures', date: 'Data 1326-1586', place: 'Ottoman Empire', kind: 'Chart (non-text source)',
    stimulusType: 'chart',
    text: 'A bar chart of the silver in one Ottoman akçe coin, in grams. About 1.15 g when the first akçe was struck (1326). 0.731 g before 1566. 0.682 g after the cut at the start of Selim II\'s reign (1566). 0.384 g after the debasement of 1584-1586, nearly half the earlier amount.',
    pov: 'A modern chart built from historians\' figures drawn from Ottoman mint records; the akçe weights varied a little from coin to coin and mint to mint.',
    note: 'Data: 1326, 1.15-1.18 g (Wikipedia, "Akçe", citing Ermiş); before 1566 0.731 g, 1566 0.682 g, 1584-1586 0.384 g (Acta Historica, University of Szeged, on the Ottoman price revolution; https://ojs.bibl.u-szeged.hu/index.php/acthist/article/download/10215/10107/10572). Şevket Pamuk, A Monetary History of the Ottoman Empire (Cambridge University Press, 2000), ch. 8, calls the 1585-1586 debasement a turning point. Teacher review.',
    facts: ['silver', 'gram*', 'akçe', 'akce', 'coin*', 'debase*', 'debasement', 'half', '1566', '1584', '1585', '1586', '1326', 'less', 'fell', 'drop*', 'declin*', 'selim'],
    who: ['chart', 'modern', 'chronicle', 'historian*'],
    sourcing: 'A modern chart built from mint records: good for showing how sharply the akçe lost silver in the 1580s, but it cannot show why the government did it or how people in the market felt about it.',
    svg: `<svg viewBox="0 0 320 220" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<rect width="320" height="220" fill="#f3ead6"/>
<text x="160" y="18" font-size="11" text-anchor="middle" fill="#2a1a10">Silver in one akçe (grams)</text>
<line x1="40" y1="190" x2="305" y2="190" stroke="#2a1a10"/><line x1="40" y1="30" x2="40" y2="190" stroke="#2a1a10"/>
<g font-size="8" fill="#2a1a10" text-anchor="end"><text x="36" y="193">0</text><text x="36" y="125">0.5</text><text x="36" y="60">1.0</text></g>
<g stroke="#2a1a10" stroke-opacity=".2"><line x1="40" y1="125" x2="305" y2="125"/><line x1="40" y1="60" x2="305" y2="60"/></g>
<g fill="#7d8794" stroke="#2a1a10"><rect x="55" y="40" width="44" height="150"/><rect x="120" y="95" width="44" height="95"/><rect x="185" y="101" width="44" height="89"/></g>
<rect x="250" y="140" width="44" height="50" fill="#c2372f" stroke="#2a1a10"/>
<g font-size="9" fill="#2a1a10" text-anchor="middle"><text x="77" y="35">1.15</text><text x="142" y="90">0.731</text><text x="207" y="96">0.682</text><text x="272" y="135">0.384</text>
<text x="77" y="203">1326</text><text x="142" y="203">before 1566</text><text x="207" y="203">1566</text><text x="272" y="203">1584-86</text></g>
<text x="160" y="216" font-size="7" text-anchor="middle">Bar heights to scale; years are not evenly spaced</text>
</svg>` },
  windmap: { id: 'windmap', title: 'Map: Monsoon Winds of the Indian Ocean', author: 'Map drawn for Chronicle (modern)', date: 'Pattern c. 1200-1500 and today', place: 'Indian Ocean', kind: 'Map (non-text source)',
    stimulusType: 'map',
    text: 'A simplified map of the Indian Ocean showing East Africa, Arabia and India. From about November to March, arrows show the northeast monsoon blowing from India and Arabia toward the East African coast. From about June to September, arrows show the southwest monsoon blowing from East Africa toward Arabia and India.',
    pov: 'A modern, simplified map made to show the seasonal pattern; it leaves out coastlines, currents and storms in detail.',
    note: 'The monsoon is a seasonal reversal of winds over the Indian Ocean: northeasterly in the northern winter and southwesterly in the northern summer. The months are approximate and vary by year and place.',
    facts: ['november', 'march', 'june', 'september', 'northeast', 'southwest', 'winter', 'summer', 'wind*', 'arrow*', 'africa*', 'india*', 'arabia*'],
    who: ['map', 'modern', 'chronicle'],
    sourcing: 'A modern simplified map: good for showing the overall seasonal pattern, but it smooths over local winds, currents and the dangerous storms at the turn of the monsoon.',
    svg: `<svg viewBox="0 0 320 220" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<rect width="320" height="220" fill="#cfe3ec"/>
<path d="M40 40 L95 30 L120 60 L110 110 L90 170 L70 215 L35 215 L30 150 L45 90 Z" fill="#d9c08a" stroke="#6b5534"/>
<path d="M110 20 L175 18 L190 60 L150 80 L120 60 Z" fill="#d9c08a" stroke="#6b5534"/>
<path d="M200 20 L260 22 L250 90 L230 130 L215 90 L205 55 Z" fill="#d9c08a" stroke="#6b5534"/>
<text x="55" y="120" font-size="11" fill="#3a2a14">East Africa</text>
<text x="128" y="45" font-size="11" fill="#3a2a14">Arabia</text>
<text x="212" y="60" font-size="11" fill="#3a2a14">India</text>
<text x="150" y="200" font-size="10" fill="#2a4a5a">Indian Ocean</text>
<g stroke="#1f5fa8" stroke-width="3" fill="none" marker-end="url(#a1)"><path d="M215 105 L135 150"/><path d="M175 85 L125 120"/></g>
<g stroke="#b3302e" stroke-width="3" fill="none" stroke-dasharray="6 4" marker-end="url(#a2)"><path d="M120 170 L205 125"/><path d="M125 140 L170 95"/></g>
<defs><marker id="a1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#1f5fa8"/></marker>
<marker id="a2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#b3302e"/></marker></defs>
<rect x="190" y="160" width="126" height="54" fill="#fff8" stroke="#555"/>
<line x1="196" y1="173" x2="222" y2="173" stroke="#1f5fa8" stroke-width="3"/><text x="226" y="176" font-size="9">Nov-Mar: northeast</text>
<line x1="196" y1="193" x2="222" y2="193" stroke="#b3302e" stroke-width="3" stroke-dasharray="6 4"/><text x="226" y="196" font-size="9">Jun-Sep: southwest</text>
<text x="196" y="208" font-size="8">Simplified, not to scale</text>
</svg>` },
};
