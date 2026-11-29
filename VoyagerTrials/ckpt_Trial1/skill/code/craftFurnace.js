async function craftFurnace(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a furnace
  const furnaceId = mcData.itemsByName["furnace"].id;
  if (bot.inventory.findInventoryItem(furnaceId)) {
    bot.chat("Already have a furnace in inventory.");
    return;
  }

  // 2. Check for at least 8 cobblestone
  const cobblestoneId = mcData.itemsByName["cobblestone"].id;
  const cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
  if (!cobbleItem || cobbleItem.count < 8) {
    bot.chat("Not enough cobblestone to craft a furnace.");
    return;
  }

  // 3. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    // Place crafting table next to bot
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 4. Craft furnace
  bot.chat("Crafting furnace...");
  await craftItem(bot, "furnace", 1);
  bot.chat("Crafted a furnace.");
}