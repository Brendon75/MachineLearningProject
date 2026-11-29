async function equipShield(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if shield is already equipped in off-hand
  const shieldId = mcData.itemsByName["shield"].id;
  const equippedOffHand = bot.inventory.slots[bot.getEquipmentDestSlot("off-hand")];
  if (equippedOffHand && equippedOffHand.type === shieldId) {
    bot.chat("Shield is already equipped in off-hand.");
    return;
  }

  // 2. Find shield in inventory
  const shieldItem = bot.inventory.findInventoryItem(shieldId);
  if (!shieldItem) {
    bot.chat("No shield found in inventory to equip.");
    return;
  }

  // 3. Equip shield in off-hand
  bot.chat("Equipping shield in off-hand...");
  await bot.equip(shieldItem, "off-hand");

  // 4. Confirm
  const nowEquipped = bot.inventory.slots[bot.getEquipmentDestSlot("off-hand")];
  if (nowEquipped && nowEquipped.type === shieldId) {
    bot.chat("Shield equipped in off-hand!");
  } else {
    bot.chat("Failed to equip shield.");
  }
}