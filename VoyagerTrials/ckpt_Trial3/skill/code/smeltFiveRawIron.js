async function smeltFiveRawIron(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have at least 5 iron ingots
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  if (bot.inventory.count(ironIngotId) >= 5) {
    bot.chat("Already have at least 5 iron ingots.");
    return;
  }

  // 2. Check for 5 raw iron and at least 1 coal
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const coalId = mcData.itemsByName["coal"].id;
  if (bot.inventory.count(rawIronId) < 5) {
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

  // 4. Smelt 5 raw iron using coal
  bot.chat("Smelting 5 raw iron...");
  await smeltItem(bot, "raw_iron", "coal", 5);

  // 5. Confirm
  if (bot.inventory.count(ironIngotId) >= 5) {
    bot.chat("Successfully smelted 5 raw iron into iron ingots!");
  } else {
    bot.chat("Failed to smelt 5 raw iron.");
  }
}