async function mineOneCopperOre(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if already have raw copper
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  if (bot.inventory.count(rawCopperId) >= 1) {
    bot.chat("Already have at least 1 raw copper.");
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

  // 3. Find copper_ore block nearby
  let copperOreBlock = bot.findBlock({
    matching: mcData.blocksByName["copper_ore"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found (should not happen here, but for completeness)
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

  // 5. Mine 1 copper_ore block
  bot.chat("Mining 1 copper ore...");
  await mineBlock(bot, "copper_ore", 1);

  // 6. Confirm
  if (bot.inventory.count(rawCopperId) >= 1) {
    bot.chat("Successfully mined 1 copper ore (raw copper).");
  } else {
    bot.chat("Failed to mine copper ore.");
  }
}