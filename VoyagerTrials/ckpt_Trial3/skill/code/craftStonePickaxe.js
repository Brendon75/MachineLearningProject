async function craftStonePickaxe(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a stone pickaxe
  if (bot.inventory.count(mcData.itemsByName["stone_pickaxe"].id) > 0) {
    bot.chat("Already have a stone pickaxe.");
    return;
  }

  // 2. Check for required materials
  const cobblestoneCount = bot.inventory.count(mcData.itemsByName["cobblestone"].id);
  const stickCount = bot.inventory.count(mcData.itemsByName["stick"].id);
  if (cobblestoneCount < 3) {
    bot.chat("Not enough cobblestone to craft a stone pickaxe.");
    return;
  }
  if (stickCount < 2) {
    bot.chat("Not enough sticks to craft a stone pickaxe.");
    return;
  }

  // 3. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName.crafting_table.id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    // Place crafting table at a nearby position
    const placePos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", placePos);
    craftingTableBlock = bot.blockAt(placePos);
  }

  // 4. Craft stone pickaxe
  bot.chat("Crafting stone pickaxe...");
  await craftItem(bot, "stone_pickaxe", 1);
  bot.chat("Crafted stone pickaxe.");
}