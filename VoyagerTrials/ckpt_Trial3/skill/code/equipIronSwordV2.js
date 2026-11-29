async function equipIronSword(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if iron sword is in inventory
  const ironSwordId = mcData.itemsByName["iron_sword"].id;
  const ironSwordItem = bot.inventory.findInventoryItem(ironSwordId);
  if (!ironSwordItem) {
    bot.chat("No iron sword found in inventory to equip.");
    return;
  }

  // 2. Equip iron sword in main hand
  bot.chat("Equipping iron sword...");
  await bot.equip(ironSwordItem, "hand");

  // 3. Confirm
  const heldItem = bot.inventory.slots[bot.getEquipmentDestSlot("hand")];
  if (heldItem && heldItem.type === ironSwordId) {
    bot.chat("Iron sword equipped!");
  } else {
    bot.chat("Failed to equip iron sword.");
  }
}