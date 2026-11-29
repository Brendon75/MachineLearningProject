async function mineThreeIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if already have at least 3 raw iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 3) {
    bot.chat("Already have at least 3 raw iron. Task complete!");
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

  // 3. Find up to 3 iron_ore blocks nearby
  let ironOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32,
    count: 3
  });

  // 4. If not enough, explore in a random direction until found
  if (ironOreBlocks.length < 3) {
    bot.chat("Not enough iron ore nearby, exploring...");
    const Vec3 = require("vec3");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32,
        count: 3
      });
      return found.length >= 3 ? found : null;
    });
    ironOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32,
      count: 3
    });
    if (ironOreBlocks.length < 3) {
      bot.chat("Could not find enough iron ore after exploring.");
      return;
    }
  }

  // 5. Mine the required number of iron ore
  const needed = 3 - rawIronCount;
  bot.chat(`Mining ${needed} iron ore...`);
  await mineBlock(bot, "iron_ore", needed);

  // 6. Confirm
  if (bot.inventory.count(rawIronId) >= 3) {
    bot.chat("Successfully mined at least 3 iron ore (raw iron).");
  } else {
    bot.chat("Failed to mine 3 iron ore.");
  }
}