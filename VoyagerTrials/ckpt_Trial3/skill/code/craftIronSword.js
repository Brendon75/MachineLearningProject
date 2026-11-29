async function craftIronSword(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have an iron sword
  const ironSwordId = mcData.itemsByName["iron_sword"].id;
  if (bot.inventory.count(ironSwordId) > 0) {
    bot.chat("Already have an iron sword.");
    return;
  }

  // 2. Check for required materials
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const stickId = mcData.itemsByName["stick"].id;
  if (bot.inventory.count(ironIngotId) < 2) {
    bot.chat("Not enough iron ingots to craft an iron sword.");
    return;
  }
  if (bot.inventory.count(stickId) < 1) {
    bot.chat("Not enough sticks to craft an iron sword.");
    return;
  }

  // 3. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    bot.chat("Placing crafting table...");
    const placePos = bot.entity.position.offset(1, 0, 0);
    await placeItem(bot, "crafting_table", placePos);
    craftingTableBlock = bot.blockAt(placePos);
  }

  // 4. Craft iron sword
  bot.chat("Crafting iron sword...");
  await craftItem(bot, "iron_sword", 1);

  // 5. Confirm
  if (bot.inventory.count(ironSwordId) > 0) {
    bot.chat("Successfully crafted an iron sword!");
  } else {
    bot.chat("Failed to craft an iron sword.");
  }
}