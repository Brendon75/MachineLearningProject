async function equipIronChestplate(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if iron chestplate is already equipped
  const ironChestplateId = mcData.itemsByName["iron_chestplate"].id;
  const equippedChestplate = bot.inventory.slots[bot.getEquipmentDestSlot("torso")];
  if (equippedChestplate && equippedChestplate.type === ironChestplateId) {
    bot.chat("Iron chestplate is already equipped.");
    return;
  }

  // 2. Find iron chestplate in inventory
  const chestplateItem = bot.inventory.findInventoryItem(ironChestplateId);
  if (!chestplateItem) {
    bot.chat("No iron chestplate found in inventory.");
    return;
  }

  // 3. Equip iron chestplate
  bot.chat("Equipping iron chestplate...");
  await bot.equip(chestplateItem, "torso");

  // 4. Confirm
  const nowEquipped = bot.inventory.slots[bot.getEquipmentDestSlot("torso")];
  if (nowEquipped && nowEquipped.type === ironChestplateId) {
    bot.chat("Iron chestplate equipped!");
  } else {
    bot.chat("Failed to equip iron chestplate.");
  }
}