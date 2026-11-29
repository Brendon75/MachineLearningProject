async function smeltOneRawCopper(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for raw_copper in inventory
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  const rawCopper = bot.inventory.findInventoryItem(rawCopperId);
  if (!rawCopper || rawCopper.count < 1) {
    bot.chat("No raw copper to smelt.");
    return;
  }

  // 2. Check for furnace placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });

  // 3. If not, place a furnace next to the bot
  const furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
  if (!furnaceBlock) {
    if (!furnaceItem) {
      bot.chat("No furnace to place.");
      return;
    }
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 4. Choose a fuel source: oak_planks > oak_log > birch_log
  let fuelName = null;
  if (bot.inventory.findInventoryItem(mcData.itemsByName["oak_planks"].id)) {
    fuelName = "oak_planks";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["oak_log"].id)) {
    fuelName = "oak_log";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["birch_log"].id)) {
    fuelName = "birch_log";
  } else {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }

  // 5. Smelt 1 raw copper using the chosen fuel
  bot.chat(`Smelting 1 raw copper using ${fuelName} as fuel...`);
  await smeltItem(bot, "raw_copper", fuelName, 1);

  // 6. Confirm copper ingot in inventory
  const copperIngotId = mcData.itemsByName["copper_ingot"].id;
  const copperIngot = bot.inventory.findInventoryItem(copperIngotId);
  if (copperIngot && copperIngot.count >= 1) {
    bot.chat("Successfully smelted 1 raw copper into copper ingot!");
  } else {
    bot.chat("Failed to smelt raw copper.");
  }
}