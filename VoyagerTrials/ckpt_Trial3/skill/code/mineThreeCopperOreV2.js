async function mineThreeCopperOre(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check how much raw copper is in inventory
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  let rawCopperCount = bot.inventory.count(rawCopperId);
  if (rawCopperCount >= 3) {
    bot.chat("Already have at least 3 raw copper.");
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

  // 3. Mine the required number of copper ore
  const needed = 3 - rawCopperCount;
  bot.chat(`Need to mine ${needed} more copper ore...`);
  for (let i = 0; i < needed; i++) {
    // Find copper_ore block nearby
    let copperOreBlock = bot.findBlock({
      matching: mcData.blocksByName["copper_ore"].id,
      maxDistance: 32
    });

    // If not found, explore until found
    if (!copperOreBlock) {
      bot.chat("No copper ore nearby, exploring...");
      const Vec3 = require("vec3");
      const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
      const dir = directions[Math.floor(Math.random() * directions.length)];
      await exploreUntil(bot, dir, 60, () => {
        const block = bot.findBlock({
          matching: mcData.blocksByName["copper_ore"].id,
          maxDistance: 32
        });
        return block;
      });
      // Try to find again after exploring
      copperOreBlock = bot.findBlock({
        matching: mcData.blocksByName["copper_ore"].id,
        maxDistance: 32
      });
      if (!copperOreBlock) {
        bot.chat("Could not find copper ore after exploring.");
        return;
      }
    }

    // Mine 1 copper_ore block
    bot.chat("Mining 1 copper ore...");
    await mineBlock(bot, "copper_ore", 1);

    // Update count
    rawCopperCount = bot.inventory.count(rawCopperId);
    if (rawCopperCount >= 3) break;
  }

  // Confirm
  if (bot.inventory.count(rawCopperId) >= 3) {
    bot.chat("Successfully mined at least 3 copper ore (raw copper).");
  } else {
    bot.chat("Failed to mine 3 copper ore.");
  }
}