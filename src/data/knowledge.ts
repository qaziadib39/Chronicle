// Things the player can learn (save v5). Knowledge opens quests and changes what people say; it is
// learned from sources, conversations and journeys, never bought.
export const KNOWLEDGE: Record<string, string> = {
  kilwa_gold: "Kilwa's gold came from far inland, through Sofala (Ibn Battuta heard this from a merchant).",
  monsoon_winds: 'Ships on the Indian Ocean sailed with the seasonal monsoon winds: south in winter, north in summer.',
  akce_debased: 'The Ottoman treasury put less silver into the akçe, so prices rose.',
  exchange: 'Money changers know what every coin is worth, because coins from many rulers pass through one market.',
};

/** Reading these sources teaches this knowledge. */
export const SOURCE_KNOWLEDGE: Record<string, string> = {
  battuta_kilwa: 'kilwa_gold',
  windmap: 'monsoon_winds',
  akcechart: 'akce_debased',
};
