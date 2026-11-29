async function mineOneIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have raw iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  if (bot.inventory.count(rawIronId) >= 1) {
    bot.chat("Already have at least 1 raw iron.");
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

  // 3. Find iron_ore block nearby
  let ironOreBlock = bot.findBlock({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!ironOreBlock) {
    bot.chat("No iron ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const block = bot.findBlock({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32
      });
      return block;
    });
    // Try to find again after exploring
    ironOreBlock = bot.findBlock({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32
    });
    if (!ironOreBlock) {
      bot.chat("Could not find iron ore after exploring.");
      return;
    }
  }

  // 5. Mine 1 iron_ore block
  bot.chat("Mining 1 iron ore...");
  await mineBlock(bot, "iron_ore", 1);

  // 6. Confirm
  if (bot.inventory.count(rawIronId) >= 1) {
    bot.chat("Successfully mined 1 iron ore (raw iron).");
  } else {
    bot.chat("Failed to mine iron ore.");
  }
}