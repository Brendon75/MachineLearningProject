async function equipIronHelmet(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if iron helmet is already equipped
  const ironHelmetId = mcData.itemsByName["iron_helmet"].id;
  const equippedHelmet = bot.inventory.slots[bot.getEquipmentDestSlot("head")];
  if (equippedHelmet && equippedHelmet.type === ironHelmetId) {
    bot.chat("Iron helmet is already equipped.");
    return;
  }

  // 2. Find iron helmet in inventory
  const helmetItem = bot.inventory.findInventoryItem(ironHelmetId);
  if (!helmetItem) {
    bot.chat("No iron helmet found in inventory.");
    return;
  }

  // 3. Equip iron helmet
  bot.chat("Equipping iron helmet...");
  await bot.equip(helmetItem, "head");

  // 4. Confirm
  const nowEquipped = bot.inventory.slots[bot.getEquipmentDestSlot("head")];
  if (nowEquipped && nowEquipped.type === ironHelmetId) {
    bot.chat("Iron helmet equipped!");
  } else {
    bot.chat("Failed to equip iron helmet.");
  }
}