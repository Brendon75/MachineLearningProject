async function smeltThreeSand(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for at least 3 sand in inventory
  const sandId = mcData.itemsByName["sand"].id;
  let sand = bot.inventory.findInventoryItem(sandId);
  if (!sand || sand.count < 3) {
    bot.chat("Not enough sand to smelt.");
    return;
  }

  // 2. Check for a placed furnace nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });

  // 3. If not, place a furnace next to the bot
  if (!furnaceBlock) {
    const furnaceId = mcData.itemsByName["furnace"].id;
    let furnaceItem = bot.inventory.findInventoryItem(furnaceId);
    if (!furnaceItem) {
      bot.chat("No furnace to place.");
      return;
    }
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 4. Choose a fuel source: oak_planks > stick
  let fuelName = null;
  if (bot.inventory.findInventoryItem(mcData.itemsByName["oak_planks"].id)) {
    fuelName = "oak_planks";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["stick"].id)) {
    fuelName = "stick";
  } else {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }

  // 5. Smelt 3 sand using the chosen fuel
  bot.chat(`Smelting 3 sand using ${fuelName} as fuel...`);
  await smeltItem(bot, "sand", fuelName, 3);

  // 6. Confirm glass in inventory
  const glassId = mcData.itemsByName["glass"].id;
  const glass = bot.inventory.findInventoryItem(glassId);
  if (glass && glass.count >= 3) {
    bot.chat("Successfully smelted 3 sand into glass!");
  } else {
    bot.chat("Failed to smelt 3 sand.");
  }
}