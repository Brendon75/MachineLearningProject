async function smeltOneCactus(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for cactus in inventory
  const cactusId = mcData.itemsByName["cactus"].id;
  const cactus = bot.inventory.findInventoryItem(cactusId);
  if (!cactus || cactus.count < 1) {
    bot.chat("No cactus to smelt.");
    return;
  }

  // 2. Check for a placed furnace nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });

  // 3. If not, place a furnace next to the bot
  if (!furnaceBlock) {
    const furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
    if (!furnaceItem) {
      bot.chat("No furnace to place.");
      return;
    }
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 4. Choose a fuel source: coal > oak_planks > stick
  let fuelName = null;
  if (bot.inventory.findInventoryItem(mcData.itemsByName["coal"].id)) {
    fuelName = "coal";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["oak_planks"].id)) {
    fuelName = "oak_planks";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["stick"].id)) {
    fuelName = "stick";
  } else {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }

  // 5. Smelt 1 cactus using the chosen fuel
  bot.chat(`Smelting 1 cactus using ${fuelName} as fuel...`);
  await smeltItem(bot, "cactus", fuelName, 1);

  // 6. Confirm green_dye in inventory
  const greenDyeId = mcData.itemsByName["green_dye"].id;
  const greenDye = bot.inventory.findInventoryItem(greenDyeId);
  if (greenDye && greenDye.count >= 1) {
    bot.chat("Successfully smelted 1 cactus into green dye!");
  } else {
    bot.chat("Failed to smelt cactus.");
  }
}