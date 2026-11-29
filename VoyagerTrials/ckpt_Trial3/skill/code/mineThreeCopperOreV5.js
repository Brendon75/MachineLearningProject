async function mineThreeCopperOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check current raw copper count
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  const currentRawCopper = bot.inventory.count(rawCopperId);
  if (currentRawCopper >= 3) {
    bot.chat("Already have at least 3 raw copper. Task complete!");
    return;
  }

  // 2. Calculate how many more are needed
  const needed = 3 - currentRawCopper;

  // 3. Check for a suitable pickaxe (stone or better)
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

  // 4. Search for copper_ore blocks nearby
  let copperOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["copper_ore"].id,
    maxDistance: 32,
    count: needed
  });

  // 5. If not enough, explore in a random direction until found
  if (copperOreBlocks.length < needed) {
    bot.chat("Not enough copper ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["copper_ore"].id,
        maxDistance: 32,
        count: needed
      });
      return found.length >= needed ? found : null;
    });
    copperOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["copper_ore"].id,
      maxDistance: 32,
      count: needed
    });
    if (copperOreBlocks.length < needed) {
      bot.chat("Could not find enough copper ore after exploring.");
      return;
    }
  }

  // 6. Mine the required number of copper ore
  bot.chat(`Mining ${needed} copper ore...`);
  await mineBlock(bot, "copper_ore", needed);

  // 7. Confirm
  const afterRawCopper = bot.inventory.count(rawCopperId);
  if (afterRawCopper >= 3) {
    bot.chat("Successfully mined at least 3 copper ore (raw copper).");
  } else {
    bot.chat("Failed to mine 3 copper ore.");
  }
}