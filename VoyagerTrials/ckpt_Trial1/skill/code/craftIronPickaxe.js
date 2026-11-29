async function craftIronPickaxe(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have an iron pickaxe
  const ironPickaxeId = mcData.itemsByName["iron_pickaxe"].id;
  if (bot.inventory.findInventoryItem(ironPickaxeId)) {
    bot.chat("Already have an iron pickaxe.");
    return;
  }

  // 2. Check for crafting table placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });

  // 3. Place crafting table if not found
  if (!craftingTableBlock) {
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 4. Craft iron pickaxe
  bot.chat("Crafting iron pickaxe...");
  await craftItem(bot, "iron_pickaxe", 1);

  // 5. Confirm
  if (bot.inventory.findInventoryItem(ironPickaxeId)) {
    bot.chat("Successfully crafted an iron pickaxe!");
  } else {
    bot.chat("Failed to craft an iron pickaxe.");
  }
}