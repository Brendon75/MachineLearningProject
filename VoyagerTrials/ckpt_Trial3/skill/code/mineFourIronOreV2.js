async function mineFourIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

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

  // 3. Find up to 4 iron_ore blocks nearby
  let ironOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32,
    count: 4
  });

  // 4. If not enough, explore in a random direction until found
  if (ironOreBlocks.length < 4) {
    bot.chat("Not enough iron ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32,
        count: 4
      });
      return found.length >= 4 ? found : null;
    });
    ironOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32,
      count: 4
    });
    if (ironOreBlocks.length < 4) {
      bot.chat("Could not find enough iron ore after exploring.");
      return;
    }
  }

  // 5. Mine the required number of iron ore
  const needed = 4 - rawIronCount;
  bot.chat(`Mining ${needed} iron ore...`);
  await mineBlock(bot, "iron_ore", needed);

  // 6. Confirm
  rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 4) {
    bot.chat("Successfully mined at least 4 iron ore (raw iron).");
  } else {
    bot.chat("Failed to mine 4 iron ore.");
  }
}