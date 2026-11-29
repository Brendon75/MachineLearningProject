async function smeltOneRawCopper(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have copper ingot
  const copperIngotId = mcData.itemsByName["copper_ingot"].id;
  if (bot.inventory.findInventoryItem(copperIngotId)) {
    bot.chat("Already have a copper ingot.");
    return;
  }

  // 2. Check for raw copper
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  const rawCopper = bot.inventory.findInventoryItem(rawCopperId);
  if (!rawCopper || rawCopper.count < 1) {
    bot.chat("No raw copper to smelt.");
    return;
  }

  // 3. Check for furnace in inventory, if not, craft one
  const furnaceId = mcData.itemsByName["furnace"].id;
  let furnaceItem = bot.inventory.findInventoryItem(furnaceId);
  if (!furnaceItem) {
    bot.chat("No furnace available to smelt raw copper.");
    return;
  }

  // 4. Place furnace near the bot if not already placed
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

  // 6. Smelt 1 raw copper using 1 coal
  bot.chat("Smelting 1 raw copper...");
  await smeltItem(bot, "raw_copper", "coal", 1);

  // 7. Confirm
  if (bot.inventory.findInventoryItem(copperIngotId)) {
    bot.chat("Successfully smelted 1 copper ingot!");
  } else {
    bot.chat("Failed to smelt copper ingot.");
  }
}