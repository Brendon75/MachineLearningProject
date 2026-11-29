async function mineFourIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check how much raw iron is in inventory
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 4) {
    bot.chat("Already have at least 4 raw iron.");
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
    bot.chat("No suitable pickaxe to mine iron ore.");
    return;
  }

  // 3. Mine the required number of iron ore
  const needed = 4 - rawIronCount;
  bot.chat(`Need to mine ${needed} more iron ore...`);
  await mineBlock(bot, "iron_ore", needed);

  // 4. Confirm
  rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 4) {
    bot.chat("Successfully mined at least 4 iron ore (raw iron).");
  } else {
    bot.chat("Failed to mine 4 iron ore.");
  }
}