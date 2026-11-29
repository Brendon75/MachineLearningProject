async function mineThreeCopperOre(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if already have at least 3 raw copper
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  const rawCopperCount = bot.inventory.count(rawCopperId);
  if (rawCopperCount >= 3) {
    bot.chat("Already have at least 3 raw copper. Task complete!");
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
    bot.chat("No suitable pickaxe to mine copper ore.");
    return;
  }

  // 3. Find up to 3 copper_ore blocks nearby
  let copperOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["copper_ore"].id,
    maxDistance: 32,
    count: 3
  });

  // 4. If not enough, explore in a random direction until found
  if (copperOreBlocks.length < 3) {
    bot.chat("Not enough copper ore nearby, exploring...");
    const Vec3 = require("vec3");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["copper_ore"].id,
        maxDistance: 32,
        count: 3
      });
      return found.length >= 3 ? found : null;
    });
    copperOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["copper_ore"].id,
      maxDistance: 32,
      count: 3
    });
    if (copperOreBlocks.length < 3) {
      bot.chat("Could not find enough copper ore after exploring.");
      return;
    }
  }

  // 5. Mine the required number of copper ore
  const needed = 3 - rawCopperCount;
  bot.chat(`Mining ${needed} copper ore...`);
  await mineBlock(bot, "copper_ore", needed);

  // 6. Confirm
  if (bot.inventory.count(rawCopperId) >= 3) {
    bot.chat("Successfully mined at least 3 copper ore (raw copper).");
  } else {
    bot.chat("Failed to mine 3 copper ore.");
  }
}