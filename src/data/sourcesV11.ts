// Real sources added in v0.11 for the empty AP topics 4.3 (Columbian Exchange), 4.7 (social
// hierarchies) and 4.8 (continuity and change), from the vault's "05 References/Primary Sources"
// notes, where each excerpt was checked against a scan or full transcription. Text excerpts are
// copied exactly ("…" marks a cut, [square brackets] are ours). The casta painting is described in
// our own words (the image itself is never copied); Barros is summarised around one short quotation.
// These sources live in the question bank and the Practice tab; none is placed in the world yet.
import type { Source } from './types';

export const V11_SOURCES: Record<string, Source> = {
  acosta: { id: 'acosta', title: 'José de Acosta on the Silver of Potosí', author: 'José de Acosta, Jesuit missionary in Peru (1572-1586) and Mexico', date: '1590 (Spanish); English 1604', place: 'Potosí (in today\'s Bolivia) and the treasure fleets to Spain', kind: 'Natural and moral history',
    text: 'Finally, at this day the King receives for his fift yeerely, from the mines of Potosi, a million of silver … In that fleete where I came in the yeare one thousand five hundred eighty seaven, there were eleven millions transported in the two fleets of Peru and Mexico, whereof two thirds were in that of Peru, and almost the one halfe for the King.',
    pov: 'A Spanish Jesuit who sailed home with the treasure fleet of 1587; he writes as a subject of the king, proud of the empire\'s wealth, and says nothing of the forced Indigenous labour that worked the mines.',
    note: 'Source: José de Acosta, The Natural and Moral History of the Indies, trans. Edward Grimston (1604), ed. C. R. Markham, vol. I (London: Hakluyt Society, 1880), Book IV, ch. 7, pp. 203-204. Public domain. "His fift" is the royal fifth, the crown\'s share of the silver. The "millions" are Spanish money units; Acosta does not say which, so don\'t convert them. Registered silver only: smuggled silver is left out.',
    facts: ['silver', 'potosi', 'mine*', 'king', 'fift*', 'fifth', 'fleet*', 'peru', 'mexico', 'million*', 'spain', 'spanish', 'crown', 'transport*', 'america*'],
    who: ['acosta', 'jesuit', 'missionary', 'spanish', 'spain', 'priest', 'subject', 'king'],
    sourcing: 'Acosta was a Spanish Jesuit who sailed with the 1587 fleet, so he saw the silver shipped; as a loyal subject he stresses the king\'s income and leaves out the forced labour of Indigenous miners.' },

  gerard: { id: 'gerard', title: 'John Gerard on "Turky Corne" (Maize)', author: 'John Gerard, London gardener and barber-surgeon; enlarged by the apothecary Thomas Johnson', date: '1597; enlarged edition 1633', place: 'London', kind: 'Herbal (book of plants)',
    text: 'These kinds of grain were first brought into Spaine, and then into other provinces of Europe: not (as some suppose) out of Asia minor, which is the Turks dominions; but out of America and the Ilands adjoining, as out of Florida, and Virginia or Norembega, where they use to sow or set it to make bread of it … It is planted in the gardens of these Northern regions, where it commeth to ripenesse when the summer falleth out to be faire and hot; as my selfe have seen by proof in mine owne garden. Turky wheat is called of some Frumentum Turcicum and Milium Indicum, as also Maizum and Mays.',
    pov: 'An English plant book for gardeners and physicians: it shows what Londoners knew about maize, not what Ottoman farmers grew; Thomas Johnson changed much of Gerard\'s first text in 1633.',
    note: 'Source: John Gerard, The Herball or Generall Historie of Plantes, enlarged by Thomas Johnson (London, 1633), Book 1, "Of Turky Corne", p. 82. Public domain. It does not prove maize was grown in the Ottoman Empire by 1590; it shows Europeans linked the new American grain with the Turks.',
    facts: ['maize', 'corn', 'turk*', 'america*', 'spain', 'europe', 'florida', 'virginia', 'bread', 'grain', 'wheat', 'garden*', 'plant*', 'asia minor'],
    who: ['gerard', 'johnson', 'english', 'gardener', 'herbal', 'london', 'surgeon', 'apothecary'],
    sourcing: 'Gerard and Johnson wrote a plant book for English gardeners, so they knew where maize came from by reading and growing it in London, not by seeing Ottoman fields.' },

  sandys: { id: 'sandys', title: 'George Sandys on Tobacco and Street Dogs in Istanbul', author: 'George Sandys, English gentleman traveller', date: '1610 (visit); printed 1615', place: 'Constantinople (Istanbul)', kind: 'Travel account',
    text: 'And perhaps for the selfe same cause they also delight in Tobacco: which they take thorow reedes that have joyned unto them great heads of wood to containe it, I doubt not but lately taught them, as brought them by the English: and were it not sometimes lookt into (for Morat Bassa not long since commanded a pipe to be thrust thorow the nose of a Turke, and so to be led in derision thorow the City,) no question but it would prove a principall commodity. [Of the city\'s dogs:] These have in this City no particular Owners; being reputed an uncleane creature, and therefore not suffered to come into their houses: thinking it neverthelesse a deede of pietie, to feede, and provide them kennels to shelter in …',
    pov: 'An English traveller who spent a few months in the Ottoman lands and did not read Turkish; he credits his own countrymen with bringing tobacco, which may be national pride or a guess.',
    note: 'Source: George Sandys, A Relation of a Journey begun An. Dom. 1610, third edition (London: for Ro. Allot), Book 1, p. 66 (tobacco) and p. 57 (dogs). Public domain. Sandys came twenty years after the game\'s Istanbul (c. 1590), so this shows what came soon after. "Morat Bassa" is probably the grand vizier Kuyucu Murad Pasha. Tobacco may also have come through Venetian, Spanish or Portuguese trade.',
    facts: ['tobacco', 'pipe*', 'reed*', 'english', 'commodit*', 'punish*', 'pasha', 'bassa', 'nose', 'dog*', 'piety', 'pietie', 'feed', 'kennel*', 'trade'],
    who: ['sandys', 'english', 'traveller', 'traveler', 'outsider', 'gentleman', 'foreign*'],
    sourcing: 'Sandys was an English traveller who stayed only a few months and did not read Turkish, so his claim that the English "lately taught" the Turks to smoke may reflect national pride more than knowledge.' },

  rycaut: { id: 'rycaut', title: 'Paul Rycaut on the Janissaries and the Devshirme', author: 'Paul Rycaut, English diplomat in Constantinople', date: '1668', place: 'Constantinople (Istanbul)', kind: 'Description of a state',
    text: 'Thirdly, that Europe may not be dispeopled by the triennial seisure of Christian Children for the Grand Signiors Service, which in Turkish is called Deuschirme, that politick Custom and principal conservation of the discipline of Janizaries is, as we have said before, wholly forgotten, and instead thereof election is made of Vagabonds, that proffer themselves out of Asia, or other parts … [Fourthly] … in their places the Sons of Constantinopolitan Janizaries succeeded … Fifthly … liberty given upon colour of poverty and impossibility of livelihood on their mean pay, to attend other Trades and services …',
    pov: 'An English diplomat writing for English readers who were glad to hear the Ottomans were weakening; he overstates when he says the devshirme was "wholly forgotten".',
    note: 'Source: Paul Rycaut, The Present State of the Ottoman Empire (London, 1668), Book III, "Of the Turkish Militia", pp. 197-198. Public domain. The devshirme went on at a lower rate after 1668; it was not "wholly forgotten". Written 80 years after the game\'s Istanbul, so it shows what came next. Many historians now question the idea of Ottoman "decline".',
    facts: ['janissar*', 'janizar*', 'devshirme', 'deuschirme', 'christian children', 'child*', 'levy', 'volunteer*', 'vagabond*', 'sons', 'son*', 'trade*', 'pay', 'poverty', 'recruit*'],
    who: ['rycaut', 'english', 'diplomat', 'consul', 'outsider', 'foreign*', 'secretary'],
    sourcing: 'Rycaut was an English diplomat writing for readers who wanted to hear that the Ottomans were in decline, so he may exaggerate how far the old system had collapsed.' },

  casta: { id: 'casta', title: 'Casta Painting: "From Spanish and Indian, Mestizo"', author: 'Unknown painter in New Spain (Mexico)', date: 'Early 18th century', place: 'Mexico (New Spain)', kind: 'Painting (non-text source)',
    stimulusType: 'image',
    text: 'Described in our words: an oil painting from a series that named and ranked the children of Spanish, Indigenous and African parents. A Spanish man, an Indigenous woman and their child, labelled "mestizo", drink pulque together. Each painting in the series carries a label for the mixture it shows; the museum\'s label explains that the system placed white Spaniards at the top.',
    pov: 'An idealised picture made for sale, probably for buyers who wanted to see colonial order and curiosities; it shows the painters\' categories, not how people actually lived.',
    note: 'Source: "From Spanish and Indian, Mestizo (De Español y India sale Mestizo)", oil on canvas, Mexico, early 18th century, Brooklyn Museum 2011.86.1. Described, not reproduced. Legal practice in the colonies was looser than the painted labels suggest.',
    facts: ['casta*', 'mestizo', 'spanish', 'spaniard*', 'indian', 'indigenous', 'african', 'label*', 'rank*', 'hierarch*', 'mix*', 'ancestry', 'race', 'racial', 'class', 'top'],
    who: ['painter', 'artist', 'colonial', 'new spain', 'mexico', 'buyer*', 'sale', 'idealised', 'idealized'],
    sourcing: 'The painting was made for sale, probably to buyers curious about the colonies, so it shows an ordered, idealised version of colonial society rather than daily life.' },

  chardin: { id: 'chardin', title: 'Jean Chardin on Tabriz in 1673', author: 'Jean Chardin, French Huguenot jeweller at the Safavid court', date: '1673 (visit); English 1686', place: 'Tabriz ("Tauris")', kind: 'Travel account',
    text: '[Tauris is] the second in Persia, both in Dignity, in Grandeur, in Riches, in Trade, and in number of Inhabitants. … the fairest Basars that are in any place of Asia … [The mosque of Ali-shah, built about four hundred years before by the] Grand Vizir to Sultan Kazan [Ghazan], … almost totally ruin\'d … The Camels seldom travel above four Leagues a day, and carry six or seven Hundred weight.',
    pov: 'A foreign merchant who sold jewels to the Safavid court; he notices trade, bazaars and buildings, and his counts of houses and shops are estimates.',
    note: 'Source: The Travels of Sir John Chardin into Persia and the East-Indies, vol. I (London, 1686), pp. 353-354. Public domain. Chardin also counts 15,000 houses, 15,000 shops, 300 caravanserais and 250 mosques, and names "Cabarets for Coffee, Tobacco and strong Liquors". Ghazan\'s vizier built the mosque in the early 1300s, about 380 years before Chardin saw it.',
    facts: ['tabriz', 'tauris', 'bazaar*', 'basar*', 'trade', 'riches', 'ghazan', 'kazan', 'mosque', 'ruin*', 'camel*', 'coffee', 'tobacco', 'persia', 'safavid', 'second'],
    who: ['chardin', 'french', 'jeweller', 'jeweler', 'merchant', 'huguenot', 'foreign*', 'traveller', 'traveler'],
    sourcing: 'Chardin was a foreign jeweller selling to the Safavid court, so he paid close attention to riches, trade and great buildings, and his numbers are estimates.' },

  barros: { id: 'barros', title: 'João de Barros: Almeida Takes Kilwa, 1505', author: 'João de Barros, official historian of Portugal\'s empire in Asia', date: '1552 (events of July 1505)', place: 'Kilwa, on the Swahili coast', kind: 'Official history (summarised)',
    text: 'Summary in our words, with one quotation from the translation: in July 1505 the Portuguese fleet of Francisco de Almeida takes Kilwa. Almeida crowns a new ruler loyal to Portugal, Mohamed Ancony, who "from notary of the treasury of the kingdom of Kilwa he had been made king". Barros notes that the crown had been brought for the king of Cochin, in India. The Portuguese then build a fortress at Kilwa.',
    pov: 'The Portuguese crown\'s official historian, writing in Lisbon 47 years later from reports and papers; he tells the story from the conquerors\' side.',
    note: 'Source: João de Barros, Da Asia, Decade I (1552), Book 8, ch. 6, trans. G. M. Theal, Records of South-Eastern Africa, vol. VI (1900), pp. 245-246. Public domain. Only the quoted phrase is Theal\'s wording. Barros also kept a version of the Kilwa Chronicle. The game\'s port is set c. 1450, about 55 years before.',
    facts: ['portug*', 'almeida', 'kilwa', 'king', 'crown*', 'loyal', 'fortress', 'fort', 'notary', 'treasury', 'cochin', 'conquer*', 'tribut*', 'control', '1505'],
    who: ['barros', 'portuguese', 'official', 'historian', 'crown', 'lisbon', 'conqueror*'],
    sourcing: 'Barros was the Portuguese crown\'s official historian writing in Lisbon decades later, so he presents the conquest of Kilwa as lawful and orderly from Portugal\'s point of view.' },

  hakluyt: { id: 'hakluyt', title: 'Murad III\'s Privileges to English Merchants, 1580', author: 'Sultan Murad III\'s chancery (English translation printed by Richard Hakluyt)', date: '1580 (988 AH)', place: 'Constantinople (Istanbul)', kind: 'Official grant (later called capitulations)',
    text: '14 Item, if any Englishman shall come hither either to dwel or trafique, whether hee be married or vnmarried, he shall pay no polle or head money.',
    pov: 'An official Ottoman grant in an English translation made for English readers in the 1580s; it shows what the sultan promised foreign merchants, not how his own subjects were taxed.',
    note: 'Source: Richard Hakluyt, The Principal Navigations, vol. 5 (Glasgow: MacLehose, 1904), via Project Gutenberg #7900; "Given at Constantinople, in the 988. yeere" (June 1580). Public domain. Other items say disputes go in the judge\'s (kadi\'s) book, the English pay only the lawful tolls, and they may choose their own consuls. The poll tax (jizya) was normally paid by the sultan\'s non-Muslim subjects.',
    facts: ['english*', 'merchant*', 'poll', 'polle', 'head money', 'tax*', 'jizya', 'privilege*', 'capitulation*', 'trade', 'trafique', 'consul*', 'kadi', 'toll*', 'exempt*'],
    who: ['sultan', 'murad', 'ottoman', 'official', 'chancery', 'hakluyt', 'translation', 'english'],
    sourcing: 'This is an official grant from the sultan, but we read it in an English translation printed for English readers, who wanted proof of their new trading rights.' },
};
