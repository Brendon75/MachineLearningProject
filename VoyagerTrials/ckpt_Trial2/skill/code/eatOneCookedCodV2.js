async function eatOneCookedCod(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Check if hunger is full
  if (bot.food === 20) {
    bot.chat("Hunger is already full. No need to eat cooked cod.");
    return;
  }

  // 2. Check for cooked cod in inventory
  const cookedCodId = mcData.itemsByName["cooked_cod"].id;
  const cookedCod = bot.inventory.findInventoryItem(cookedCodId, null);
  if (!cookedCod || cookedCod.count < 1) {
    bot.chat("No cooked cod to eat.");
    return;
  }

  // 3. Equip cooked cod in hand
  try {
    await bot.equip(cookedCod, "hand");
    bot.chat("Equipped cooked cod.");
  } catch (e) {
    bot.chat("Failed to equip cooked cod: " + e.message);
    return;
  }

  // 4. Eat the cooked cod
  try {
    await bot.consume();
    bot.chat("Ate 1 cooked cod.");
  } catch (e) {
    bot.chat("Failed to eat cooked cod: " + e.message);
  }
}