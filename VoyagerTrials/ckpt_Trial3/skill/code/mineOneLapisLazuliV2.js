async function mineOneLapisLazuli(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if already have lapis lazuli
  const lapisId = mcData.itemsByName["lapis_lazuli"].id;
  if (bot.inventory.count(lapisId) >= 1) {
    bot.chat("Already have at least 1 lapis lazuli.");
    return;
  }

  // 2. Check for a suitable pickaxe (stone or better)
  const pickaxeNames = ["stone_pickaxe", "iron_pickaxe", "diamond_pickaxe", "netherite_pickaxe", "golden_pickaxe"];
  let hasPickaxe = false;
  for (const name of pickaxeNames) {
    if (bot.inventory.count(mcData.itemsByName[name]?.id || -1) > 0) {
      hasPickaxe = true;
      break;
    }
  }
  if (!hasPickaxe) {
    bot.chat("No suitable pickaxe to mine lapis lazuli ore.");
    return;
  }

  // 3. Find lapis_ore block nearby
  let lapisOreBlock = bot.findBlock({
    matching: mcData.blocksByName["lapis_ore"].id,
    maxDistance: 32
  });
  if (!lapisOreBlock) {
    bot.chat("No lapis ore nearby.");
    return;
  }

  // 4. Mine 1 lapis_ore block
  bot.chat("Mining 1 lapis lazuli ore...");
  await mineBlock(bot, "lapis_ore", 1);

  // 5. Confirm
  if (bot.inventory.count(lapisId) >= 1) {
    bot.chat("Successfully mined lapis lazuli.");
  } else {
    bot.chat("Failed to mine lapis lazuli.");
  }
}