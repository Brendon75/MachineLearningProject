async function equipStoneSword(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a stone sword
  const stoneSwordId = mcData.itemsByName["stone_sword"].id;
  let swordItem = bot.inventory.findInventoryItem(stoneSwordId);
  if (!swordItem) {
    bot.chat("No stone sword in inventory, checking nearby chest...");
    // 2. Get stone sword from nearby chest
    const chestPos = new Vec3(497, 63, 397);
    await getItemFromChest(bot, chestPos, {
      "stone_sword": 1
    });
    swordItem = bot.inventory.findInventoryItem(stoneSwordId);
    if (!swordItem) {
      bot.chat("Failed to get stone sword from chest.");
      return;
    }
  }

  // 3. Equip the stone sword in main hand
  bot.chat("Equipping stone sword...");
  await bot.equip(swordItem, "hand");
  bot.chat("Stone sword equipped.");
}