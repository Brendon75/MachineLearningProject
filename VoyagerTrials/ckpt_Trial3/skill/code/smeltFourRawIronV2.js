async function smeltFourRawIron(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have 4 iron ingots
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  if (bot.inventory.count(ironIngotId) >= 4) {
    bot.chat("Already have at least 4 iron ingots.");
    return;
  }

  // 2. Check for 4 raw iron and at least 1 coal
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const coalId = mcData.itemsByName["coal"].id;
  if (bot.inventory.count(rawIronId) < 4) {
    bot.chat("Not enough raw iron to smelt.");
    return;
  }
  if (bot.inventory.count(coalId) < 1) {
    bot.chat("Not enough coal for fuel.");
    return;
  }

  // 3. Check for a furnace nearby, otherwise place one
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

  // 4. Smelt 4 raw iron using coal
  bot.chat("Smelting 4 raw iron...");
  await smeltItem(bot, "raw_iron", "coal", 4);

  // 5. Confirm
  if (bot.inventory.count(ironIngotId) >= 4) {
    bot.chat("Successfully smelted 4 raw iron into iron ingots!");
  } else {
    bot.chat("Failed to smelt 4 raw iron.");
  }
}