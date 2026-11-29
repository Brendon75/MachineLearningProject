async function equipShield(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if shield is already equipped in off-hand
  const shieldId = mcData.itemsByName["shield"].id;
  const equippedOffhand = bot.inventory.slots[bot.getEquipmentDestSlot("off-hand")];
  if (equippedOffhand && equippedOffhand.type === shieldId) {
    bot.chat("Shield is already equipped in off-hand.");
    return;
  }

  // 2. Find shield in inventory
  const shieldItem = bot.inventory.findInventoryItem(shieldId, null);
  if (!shieldItem) {
    bot.chat("No shield found in inventory to equip.");
    return;
  }

  // 3. Equip shield in off-hand
  bot.chat("Equipping shield in off-hand...");
  await bot.equip(shieldItem, "off-hand");
  bot.chat("Shield equipped in off-hand.");
}