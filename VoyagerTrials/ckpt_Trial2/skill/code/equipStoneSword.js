async function equipStoneSword(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Check for stone sword in inventory
  const stoneSwordId = mcData.itemsByName["stone_sword"].id;
  const stoneSword = bot.inventory.findInventoryItem(stoneSwordId);
  if (!stoneSword) {
    bot.chat("No stone sword found in inventory.");
    return;
  }

  // 2. Equip the stone sword in main hand
  await bot.equip(stoneSword, "hand");
  bot.chat("Stone sword equipped!");
}