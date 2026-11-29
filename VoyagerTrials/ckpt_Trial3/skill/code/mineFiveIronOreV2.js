async function mineFiveIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check current raw iron count
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 5) {
    bot.chat("Already have at least 5 raw iron. Task complete!");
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

  // 3. Find up to needed iron_ore blocks nearby
  const needed = 5 - rawIronCount;
  let ironOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32,
    count: needed
  });

  // 4. If not enough, explore in a random underground direction until found
  if (ironOreBlocks.length < needed) {
    bot.chat("Not enough iron ore nearby, exploring...");
    const directions = [new Vec3(1, -1, 0), new Vec3(-1, -1, 0), new Vec3(0, -1, 1), new Vec3(0, -1, -1), new Vec3(1, -1, 1), new Vec3(-1, -1, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32,
        count: needed
      });
      return found.length >= needed ? found : null;
    });
    ironOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32,
      count: needed
    });
    if (ironOreBlocks.length < needed) {
      bot.chat("Could not find enough iron ore after exploring.");
      return;
    }
  }

  // 5. Mine the required number of iron ore
  bot.chat(`Mining ${needed} iron ore...`);
  await mineBlock(bot, "iron_ore", needed);

  // 6. Confirm
  rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 5) {
    bot.chat("Successfully mined at least 5 iron ore (raw iron).");
  } else {
    bot.chat("Failed to mine 5 iron ore.");
  }
}