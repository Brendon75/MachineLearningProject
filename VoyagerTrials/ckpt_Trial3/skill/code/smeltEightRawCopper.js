async function smeltEightRawCopper(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have 8 copper ingots
  const copperIngotId = mcData.itemsByName["copper_ingot"].id;
  if (bot.inventory.count(copperIngotId) >= 8) {
    bot.chat("Already have at least 8 copper ingots.");
    return;
  }

  // 2. Check for at least 8 raw copper
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  if (bot.inventory.count(rawCopperId) < 8) {
    bot.chat("Not enough raw copper to smelt.");
    return;
  }

  // 3. Check for fuel (coal or spruce_planks)
  let fuelName = null;
  if (bot.inventory.count(mcData.itemsByName["coal"].id) > 0) {
    fuelName = "coal";
  } else if (bot.inventory.count(mcData.itemsByName["spruce_planks"].id) > 0) {
    fuelName = "spruce_planks";
  } else {
    bot.chat("No fuel for smelting.");
    return;
  }

  // 4. Place furnace if not already placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 32
  });
  if (!furnaceBlock) {
    bot.chat("Placing furnace...");
    const placePos = bot.entity.position.offset(1, 0, 0);
    await placeItem(bot, "furnace", placePos);
    furnaceBlock = bot.blockAt(placePos);
  }

  // 5. Smelt 8 raw copper
  bot.chat("Smelting 8 raw copper...");
  await smeltItem(bot, "raw_copper", fuelName, 8);

  // 6. Confirm
  if (bot.inventory.count(copperIngotId) >= 8) {
    bot.chat("Successfully smelted 8 raw copper into copper ingots!");
  } else {
    bot.chat("Failed to smelt 8 raw copper.");
  }
}