async function smeltOneRawIron(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for raw_iron, coal, and furnace in inventory
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const coalId = mcData.itemsByName["coal"].id;
  const furnaceId = mcData.itemsByName["furnace"].id;
  const rawIron = bot.inventory.findInventoryItem(rawIronId);
  const coal = bot.inventory.findInventoryItem(coalId);
  const furnaceItem = bot.inventory.findInventoryItem(furnaceId);
  if (!rawIron || rawIron.count < 1) {
    bot.chat("No raw iron to smelt.");
    return;
  }
  if (!coal || coal.count < 1) {
    bot.chat("No coal for fuel.");
    return;
  }

  // 2. Check if a furnace is already placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });

  // 3. If not, place a furnace next to the bot
  if (!furnaceBlock) {
    if (!furnaceItem) {
      bot.chat("No furnace to place.");
      return;
    }
    // Find a nearby position to place the furnace
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 4. Smelt 1 raw_iron using 1 coal as fuel
  bot.chat("Smelting 1 raw iron...");
  await smeltItem(bot, "raw_iron", "coal", 1);

  // 5. Confirm iron_ingot in inventory
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const ironIngot = bot.inventory.findInventoryItem(ironIngotId);
  if (ironIngot && ironIngot.count >= 1) {
    bot.chat("Successfully smelted 1 raw iron into iron ingot!");
  } else {
    bot.chat("Failed to smelt raw iron.");
  }
}