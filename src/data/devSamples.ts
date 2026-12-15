// Sample answers for developer mode, to test scoring and feedback quickly.
// "strong" answers should earn full marks; "weak" ones show the feedback for common mistakes.
import type { DbqDraft } from '../scoring/dbq';
import type { LeqDraft } from '../scoring/leq';
import { emptyDbqDraft } from '../scoring/dbq';
import { emptyLeqDraft } from '../scoring/leq';

export const strongDbq = (): DbqDraft => ({
  ...emptyDbqDraft(),
  stance: 0, r1: 'protect', r2: 'army',
  thesis: 'To a great extent, rulers shaped long-distance trade from 1200 to 1600, because they guarded and taxed trade routes, and because states used armies and force to take control of trade cities.',
  context: 'Before 1200, the Abbasid Caliphate and Song China had already linked Afro-Eurasia through Muslim merchants and the Silk Roads. After 1200, the Mongol conquests united much of Eurasia, and later gunpowder empires rose.',
  uses: {
    pegolotti: { use: 'r1', desc: 'Pegolotti lists the fees a merchant paid at each stage from Ayas to Tabriz, including money for guards in the lands of the Mongol ruler.' },
    kilwa: { use: 'r2', desc: 'Barbosa explains that Kilwa had controlled the route to the gold of Sofala until the Portuguese took the town by force.' },
    army: { use: 'r2', desc: 'Busbecq says the Ottomans had vast wealth, veteran soldiers and a long series of victories over their enemies.' },
    stele: { use: 'r1', desc: 'The Ming inscription says the fleet destroyed pirates and made the sea routes peaceful for seven voyages.' },
    monsoon: { use: 'counter', desc: 'The Portuguese log describes Swahili ships held together with cords and sailors who steered with compasses and charts.' },
  },
  outside: 'The Pax Mongolica shows rulers shaping trade, because protected roads let merchants cross Eurasia safely under one empire.',
  sourcing: [
    { doc: 'army', hipp: 'purpose', text: 'Busbecq served the Habsburgs, the Ottomans\' rival, and wanted to shame Christian Europe, so he may exaggerate Ottoman discipline.' },
    { doc: 'kilwa', hipp: 'pov', text: 'As a Portuguese official writing after Portugal attacked Kilwa, Barbosa had reason to blame its king and justify the conquest, which makes his claim about the king less reliable.' },
  ],
  counterDoc: 'monsoon',
  counterText: 'However, Doc 2 complicates this argument. Swahili sailors had their own sewn ships, compasses and charts, and da Gama needed a pilot from Gujarat, which suggests the knowledge of sailors, not rulers, carried much of the trade.',
});

export const weakDbq = (): DbqDraft => ({
  ...emptyDbqDraft(), stance: 0, r1: 'protect', r2: 'nature',
  thesis: 'Rulers and states shaped long-distance trade and cultural exchange in Afro-Eurasia.',
  context: 'There was a lot of trade.',
  uses: { pegolotti: { use: 'r1', desc: 'paid fees at many stages from Ayas to Tabriz' } },
  outside: 'Zheng He',
});

export const strongLeq = (): LeqDraft => ({
  ...emptyLeqDraft(),
  thesis: 'Both the Ottoman and Mughal empires used gunpowder armies and loyal officials to consolidate power, but the Ottomans legitimized rule through Sunni Islam while the Mughals relied on religious tolerance.',
  context: 'Both empires grew out of Turkic and Mongol traditions in Central Asia. By the 1400s, gunpowder weapons let land-based empires conquer huge territories, as when the Ottomans took Constantinople in 1453.',
  evidence: [
    { empire: 'a', name: 'Devshirme', explain: 'Christian boys were converted and trained as officials loyal only to the sultan, which helped consolidate power.' },
    { empire: 'b', name: 'Mansabdari system', explain: 'Akbar ranked nobles by the troops they kept and ranks were not hereditary, so nobles depended on the emperor.' },
    { empire: '', name: '', explain: '' }, { empire: '', name: '', explain: '' },
  ],
  similarity: 'Both the Ottomans and the Mughals relied on officials whose rank depended on the ruler, because rulers of huge and diverse lands needed administrators who could not build their own power.',
  difference: 'While Ottoman sultans presented themselves as defenders of Sunni Islam, Akbar abolished the jizya and promoted tolerance, because the Mughals ruled a mostly Hindu population.',
});

export const weakLeq = (): LeqDraft => ({
  ...emptyLeqDraft(),
  thesis: 'The Ottomans and Mughals had different methods.',
  evidence: [{ empire: 'a', name: 'religious tolerance', explain: 'They were tolerant.' }, { empire: 'a', name: 'Taj Mahal', explain: '' },
    { empire: '', name: '', explain: '' }, { empire: '', name: '', explain: '' }],
});

/** SAQ answers per part for an attempt: the model answers (strong) or keyword lists (weak). */
export const saqSample = (models: string[], kind: 'strong' | 'weak'): string[] =>
  kind === 'strong' ? models : models.map(() => 'winds trade rulers');

/** Strong and weak sample essays per task, shown to students after three attempts or a perfect score. */
/** The practice DBQ on keeping power (data/practiceBank.ts): all seven documents used, which earns complexity. */
export const strongPowerDbq = (): DbqDraft => ({
  ...emptyDbqDraft(),
  stance: 1, r1: 'armies', r2: 'officials',
  thesis: 'To a moderate extent, land-based empires relied on military force from 1450 to 1750, because disciplined armies won the wars that built them, while loyal officials and claims of divine authority kept them running in peacetime.',
  context: 'After 1450, gunpowder weapons let a few land-based empires conquer huge lands: the Ottomans took Constantinople in 1453 with cannon, and the Safavids united Persia. These empires then had to rule large populations of many faiths.',
  uses: {
    army: { use: 'r1', desc: 'Busbecq says Ottoman soldiers showed patience, discipline and thrift and had won a long series of victories.' },
    matrakci: { use: 'r1', desc: 'The painted views record Süleyman\'s campaign and show Tabriz, a city the Ottoman army had just taken from the Safavids.' },
    busbecq_merit: { use: 'r2', desc: 'Busbecq explains that Ottoman officials rose by their position in public service rather than by noble birth.' },
    bernier: { use: 'r2', desc: 'Bernier describes Mughal revenue holders and governors who ran the provinces far from the capital and took the peasants\' harvests.' },
    evliya: { use: 'counter', desc: 'Evliya describes how Murad IV ordered every guild of Istanbul to march past his camp so he could count its men and shops.' },
    mughal: { use: 'counter', desc: 'Abu\'l Fazl presents royalty as a divine light from God and says a good king ends strife between the different religions.' },
    gulbadan: { use: 'counter', desc: 'Gulbadan tells how Kamran sent Khanzada Begam, the family\'s eldest woman, to Qandahar to make peace with his brother.' },
  },
  outside: 'The Battle of Panipat in 1526 shows military force at work, because Babur\'s guns and cavalry defeated the Delhi Sultanate and founded the Mughal Empire.',
  sourcing: [
    { doc: 'mughal', hipp: 'purpose', text: 'Abu\'l Fazl wrote the official history for Akbar, so his purpose was to show the emperor as chosen by God, which makes it reliable for how Akbar wanted to be seen but not for how subjects felt.' },
    { doc: 'bernier', hipp: 'pov', text: 'Bernier was a French physician writing to a minister of Louis XIV to argue against royal ownership of land, so his picture of tyranny may be exaggerated and less reliable.' },
  ],
  counterDoc: 'mughal',
  counterText: 'However, Doc 4 complicates the importance of force. Abu\'l Fazl presents Akbar as ruling by a divine light and ending strife between religions, which suggests that Mughal power also rested on subjects accepting the emperor as legitimate.',
});

export const weakPowerDbq = (): DbqDraft => ({
  ...emptyDbqDraft(), stance: 0, r1: 'armies', r2: 'legitimacy',
  thesis: 'Land-based empires used military force to keep power.',
  context: 'Empires had armies.',
  uses: { army: { use: 'r1', desc: 'soldiers were patient and thrifty' } },
  outside: 'Busbecq',
});

export const DBQ_SAMPLES: Record<string, { strong: () => DbqDraft; weak: () => DbqDraft }> = {
  c4: { strong: strongDbq, weak: weakDbq },
  'practice:dbq_power': { strong: strongPowerDbq, weak: weakPowerDbq },
};
export const LEQ_SAMPLES: Record<string, { strong: () => LeqDraft; weak: () => LeqDraft }> = { c5: { strong: strongLeq, weak: weakLeq } };
