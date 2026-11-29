async function smeltFourRawIron(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if we already have 4 iron ingots
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  if (bot.inventory.count(ironIngotId) >= 4) {
    bot.chat("Already have at least 4 iron ingots.");
    return;
  }

  // 2. Check if we have 4 raw iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  if (bot.inventory.count(rawIronId) < 4) {
    bot.chat("Not enough raw iron to smelt.");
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

  // 5. If no furnace, craft one
  if (!furnaceBlock) {
    bot.chat("No furnace nearby, crafting one...");
    // Check for crafting table nearby
    let craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 32
    });
    // Place crafting table if not found
    if (!craftingTableBlock) {
      bot.chat("Placing crafting table...");
      const placePos = bot.entity.position.offset(1, 0, 0);
      await placeItem(bot, "crafting_table", placePos);
      craftingTableBlock = bot.blockAt(placePos);
    }
    // Craft furnace
    await craftItem(bot, "furnace", 1);
    // Place furnace
    const furnacePlacePos = bot.entity.position.offset(1, 0, 1);
    await placeItem(bot, "furnace", furnacePlacePos);
    furnaceBlock = bot.blockAt(furnacePlacePos);
  }

  // 6. Smelt 4 raw iron using coal
  bot.chat("Smelting 4 raw iron...");
  await smeltItem(bot, "raw_iron", "coal", 4);

  // 7. Confirm
  if (bot.inventory.count(ironIngotId) >= 4) {
    bot.chat("Successfully smelted 4 raw iron into iron ingots!");
  } else {
    bot.chat("Failed to smelt 4 raw iron.");
  }
}