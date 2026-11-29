async function craftStonePickaxe(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a stone pickaxe
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  if (bot.inventory.findInventoryItem(stonePickaxeId)) {
    bot.chat("Already have a stone pickaxe.");
    return;
  }

  // 2. Check for cobblestone and sticks
  const cobblestoneId = mcData.itemsByName["cobblestone"].id;
  const stickId = mcData.itemsByName["stick"].id;
  let cobbleCount = 0;
  let stickCount = 0;
  const cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
  if (cobbleItem) cobbleCount = cobbleItem.count;
  const stickItem = bot.inventory.findInventoryItem(stickId);
  if (stickItem) stickCount = stickItem.count;

  // Mine cobblestone if needed
  if (cobbleCount < 3) {
    bot.chat("Not enough cobblestone, mining more...");
    await mineBlock(bot, "stone", 3 - cobbleCount);
  }

  // Craft sticks if needed
  if (stickCount < 2) {
    // Try to craft sticks from planks
    let plankName = null;
    const plankTypes = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
    for (const name of plankTypes) {
      if (bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id, null)) {
        plankName = name;
        break;
      }
    }
    if (!plankName) {
      // Try to craft planks from logs
      const logTypes = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
      for (const name of logTypes) {
        if (bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id, null)) {
          plankName = name.replace("_log", "_planks");
          await craftItem(bot, plankName, 1);
          break;
        }
      }
    }
    if (plankName) {
      bot.chat("Crafting sticks...");
      await craftItem(bot, "stick", 1);
    } else {
      bot.chat("No planks or logs to craft sticks.");
      return;
    }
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

  // 4. Craft stone pickaxe
  bot.chat("Crafting stone pickaxe...");
  await craftItem(bot, "stone_pickaxe", 1);
  bot.chat("Crafted stone pickaxe.");
}