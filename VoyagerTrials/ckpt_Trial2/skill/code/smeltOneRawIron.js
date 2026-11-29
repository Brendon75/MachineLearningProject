async function smeltOneRawIron(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have iron_ingot
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  if (bot.inventory.findInventoryItem(ironIngotId)) {
    bot.chat("Already have an iron ingot.");
    return;
  }

  // 2. Check for raw_iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const rawIron = bot.inventory.findInventoryItem(rawIronId);
  if (!rawIron) {
    bot.chat("No raw iron to smelt.");
    return;
  }

  // 3. Check for furnace in inventory, if not, craft one
  const furnaceId = mcData.itemsByName["furnace"].id;
  let furnaceItem = bot.inventory.findInventoryItem(furnaceId);
  if (!furnaceItem) {
    // Check for at least 8 cobblestone
    const cobblestoneId = mcData.itemsByName["cobblestone"].id;
    const cobble = bot.inventory.findInventoryItem(cobblestoneId);
    if (!cobble || cobble.count < 8) {
      bot.chat("Not enough cobblestone to craft a furnace.");
      return;
    }
    // Place crafting table if not nearby
    let craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 4
    });
    if (!craftingTableBlock) {
      const pos = bot.entity.position.offset(1, 0, 0);
      bot.chat("Placing crafting table...");
      await placeItem(bot, "crafting_table", pos);
    }
    bot.chat("Crafting furnace...");
    await craftItem(bot, "furnace", 1);
    furnaceItem = bot.inventory.findInventoryItem(furnaceId);
  }

  // 4. Place furnace near the bot
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });
  if (!furnaceBlock) {
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 5. Check for fuel (coal)
  const coalId = mcData.itemsByName["coal"].id;
  const coal = bot.inventory.findInventoryItem(coalId);
  if (!coal || coal.count < 1) {
    bot.chat("No coal available for smelting.");
    return;
  }

  // 6. Smelt 1 raw_iron using 1 coal
  bot.chat("Smelting 1 raw iron...");
  await smeltItem(bot, "raw_iron", "coal", 1);

  // 7. Confirm
  if (bot.inventory.findInventoryItem(ironIngotId)) {
    bot.chat("Successfully smelted 1 iron ingot!");
  } else {
    bot.chat("Failed to smelt iron ingot.");
  }
}