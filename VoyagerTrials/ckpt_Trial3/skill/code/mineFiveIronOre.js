async function mineFiveIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have at least 5 raw iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let rawIronCount = bot.inventory.count(rawIronId);
  if (rawIronCount >= 5) {
    bot.chat("Already have at least 5 raw iron.");
    return;
  }

  // 2. Eat if hunger is low and food is available
  if (bot.food < 10) {
    const foodNames = ["sweet_berries"];
    let ate = false;
    for (const name of foodNames) {
      const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
      if (item) {
        bot.chat(`Eating ${name} before mining...`);
        await bot.equip(item, "hand");
        await bot.consume();
        ate = true;
        break;
      }
    }
    if (!ate) {
      bot.chat("Warning: No food to eat, mining with low hunger!");
    }
  }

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
    bot.chat("No suitable pickaxe to mine iron ore.");
    return;
  }

  // 4. Loop until we have 5 raw iron
  while (bot.inventory.count(rawIronId) < 5) {
    // Try to find an iron ore block nearby
    let ironOreBlock = bot.findBlock({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32
    });

    // If not found, explore in a random underground direction until found
    if (!ironOreBlock) {
      bot.chat("No iron ore nearby, exploring underground...");
      const directions = [new Vec3(1, -1, 0), new Vec3(-1, -1, 0), new Vec3(0, -1, 1), new Vec3(0, -1, -1), new Vec3(1, -1, 1), new Vec3(-1, -1, -1)];
      const dir = directions[Math.floor(Math.random() * directions.length)];
      await exploreUntil(bot, dir, 60, () => {
        const found = bot.findBlock({
          matching: mcData.blocksByName["iron_ore"].id,
          maxDistance: 32
        });
        return found ? found : null;
      });
      // Try to find again after exploring
      ironOreBlock = bot.findBlock({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32
      });
      if (!ironOreBlock) {
        bot.chat("Could not find any iron ore after exploring.");
        return;
      }
    }

    // Mine one iron ore block
    bot.chat("Mining 1 iron ore...");
    await mineBlock(bot, "iron_ore", 1);

    // Update count
    rawIronCount = bot.inventory.count(rawIronId);
    bot.chat(`Current raw iron: ${rawIronCount}/5`);
  }

  // 5. Confirm
  if (bot.inventory.count(rawIronId) >= 5) {
    bot.chat("Successfully mined at least 5 iron ore (raw iron).");
  } else {
    bot.chat("Failed to mine 5 iron ore.");
  }
}