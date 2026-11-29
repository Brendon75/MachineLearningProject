async function craftIronHelmet(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have an iron helmet
  const ironHelmetId = mcData.itemsByName["iron_helmet"].id;
  if (bot.inventory.count(ironHelmetId) > 0) {
    bot.chat("Already have an iron helmet.");
    return;
  }

  // 2. Check for iron ingots
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  if (bot.inventory.count(ironIngotId) < 5) {
    bot.chat("Not enough iron ingots to craft an iron helmet.");
    return;
  }

  // 3. Check for crafting table nearby, otherwise place one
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

  // 4. Craft iron helmet
  bot.chat("Crafting iron helmet...");
  await craftItem(bot, "iron_helmet", 1);

  // 5. Confirm
  if (bot.inventory.count(ironHelmetId) > 0) {
    bot.chat("Successfully crafted an iron helmet!");
  } else {
    bot.chat("Failed to craft an iron helmet.");
  }
}