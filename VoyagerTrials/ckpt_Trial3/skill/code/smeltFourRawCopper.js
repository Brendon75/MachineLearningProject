async function smeltFourRawCopper(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have 4 copper ingots
  const copperIngotId = mcData.itemsByName["copper_ingot"].id;
  if (bot.inventory.count(copperIngotId) >= 4) {
    bot.chat("Already have at least 4 copper ingots.");
    return;
  }

  // 2. Check if have 4 raw copper
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  if (bot.inventory.count(rawCopperId) < 4) {
    bot.chat("Not enough raw copper to smelt.");
    return;
  }

  // 3. Check for fuel (coal)
  const coalId = mcData.itemsByName["coal"].id;
  if (bot.inventory.count(coalId) < 1) {
    bot.chat("No coal for fuel.");
    return;
  }

  // 4. Check for a furnace nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 32
  });

  // 5. If no furnace placed, place one from inventory
  if (!furnaceBlock) {
    bot.chat("Placing furnace...");
    const placePos = bot.entity.position.offset(1, 0, 0);
    await placeItem(bot, "furnace", placePos);
    furnaceBlock = bot.blockAt(placePos);
  }

  // 6. Smelt 4 raw copper using coal
  bot.chat("Smelting 4 raw copper...");
  await smeltItem(bot, "raw_copper", "coal", 4);

  // 7. Confirm
  if (bot.inventory.count(copperIngotId) >= 4) {
    bot.chat("Successfully smelted 4 raw copper into copper ingots!");
  } else {
    bot.chat("Failed to smelt 4 raw copper.");
  }
}