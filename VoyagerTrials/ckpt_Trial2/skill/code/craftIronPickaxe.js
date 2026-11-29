async function craftIronPickaxe(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have an iron pickaxe
  const ironPickaxeId = mcData.itemsByName["iron_pickaxe"].id;
  if (bot.inventory.findInventoryItem(ironPickaxeId)) {
    bot.chat("Already have an iron pickaxe.");
    return;
  }

  // 2. Check for required materials
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const stickId = mcData.itemsByName["stick"].id;
  const ironIngot = bot.inventory.findInventoryItem(ironIngotId);
  const stick = bot.inventory.findInventoryItem(stickId);
  if (!ironIngot || ironIngot.count < 3) {
    bot.chat("Not enough iron ingots to craft an iron pickaxe.");
    return;
  }
  if (!stick || stick.count < 2) {
    bot.chat("Not enough sticks to craft an iron pickaxe.");
    return;
  }

  // 3. Place crafting table if not nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    const craftingTableId = mcData.itemsByName["crafting_table"].id;
    const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
    if (!craftingTableItem) {
      bot.chat("No crafting table available to place.");
      return;
    }
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 4. Craft iron pickaxe
  bot.chat("Crafting iron pickaxe...");
  await craftItem(bot, "iron_pickaxe", 1);
  bot.chat("Crafted 1 iron pickaxe.");
}