async function gatherEightSweetBerries(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");
  const sweetBerryId = mcData.itemsByName["sweet_berries"].id;
  const sweetBerryBushId = mcData.blocksByName["sweet_berry_bush"].id;
  const grassBlockId = mcData.blocksByName["grass_block"].id;
  const boneMealId = mcData.itemsByName["bone_meal"]?.id;
  function findBerryBushes() {
    return bot.findBlocks({
      matching: sweetBerryBushId,
      maxDistance: 32,
      count: 16
    });
  }
  function findMatureBerryBushes() {
    const positions = findBerryBushes();
    return positions.filter(pos => {
      const bush = bot.blockAt(pos);
      return bush && bush.name === "sweet_berry_bush" && bush.metadata >= 2;
    });
  }
  function findNearbyGrass() {
    const positions = bot.findBlocks({
      matching: grassBlockId,
      maxDistance: 8,
      count: 8
    });
    for (const pos of positions) {
      const above = bot.blockAt(pos.offset(0, 1, 0));
      if (above && above.name === "air") return pos.offset(0, 1, 0);
    }
    return null;
  }

  // 1. Check if already have 8 sweet berries
  let berryCount = bot.inventory.count(sweetBerryId);
  if (berryCount >= 8) {
    bot.chat("Already have at least 8 sweet berries.");
    return;
  }

  // 2. Try up to 3 explorations if no bushes found
  let attempts = 0;
  let bushPositions = findBerryBushes();
  while (bushPositions.length === 0 && attempts < 3) {
    bot.chat("No sweet berry bushes nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = findBerryBushes();
      return found.length > 0 ? found : null;
    });
    bushPositions = findBerryBushes();
    attempts++;
  }

  // 3. If still none found, try to plant if have berries
  if (bushPositions.length === 0) {
    if (bot.inventory.count(sweetBerryId) > 0) {
      bot.chat("No bushes found, but have sweet berries to plant. Attempting to farm...");
      const plantPos = findNearbyGrass();
      if (plantPos) {
        const berryItem = bot.inventory.findInventoryItem(sweetBerryId);
        await bot.pathfinder.goto(new GoalGetToBlock(plantPos.x, plantPos.y - 1, plantPos.z));
        await bot.equip(berryItem, "hand");
        await bot.placeBlock(bot.blockAt(plantPos.offset(0, -1, 0)), new Vec3(0, 1, 0));
        bot.chat("Planted sweet berry bush.");
        // Use bone meal if available
        if (boneMealId && bot.inventory.count(boneMealId) > 0) {
          const boneMealItem = bot.inventory.findInventoryItem(boneMealId);
          await bot.equip(boneMealItem, "hand");
          for (let i = 0; i < 3; i++) {
            await bot.activateBlock(bot.blockAt(plantPos));
            await bot.waitForTicks(5);
          }
          bot.chat("Used bone meal on bush.");
        } else {
          bot.chat("No bone meal, waiting for bush to grow...");
          await bot.waitForTicks(200); // Wait 10 seconds for bush to grow
        }
        // Try to harvest
        const bushBlock = bot.blockAt(plantPos);
        if (bushBlock && bushBlock.name === "sweet_berry_bush" && bushBlock.metadata >= 2) {
          await bot.activateBlock(bushBlock);
          await bot.waitForTicks(10);
          berryCount = bot.inventory.count(sweetBerryId);
          if (berryCount >= 8) {
            bot.chat("Successfully gathered at least 8 sweet berries!");
            return;
          }
        }
      } else {
        bot.chat("No suitable grass block nearby to plant sweet berries.");
        return;
      }
    } else {
      bot.chat("Could not find any sweet berry bushes or berries to plant after exploring.");
      return;
    }
  }

  // 4. Harvest mature bushes until have 8 berries
  while (berryCount < 8) {
    const matureBushes = findMatureBerryBushes();
    if (matureBushes.length === 0) {
      bot.chat("No mature bushes, waiting for regrowth...");
      await bot.waitForTicks(200); // Wait 10 seconds
      continue;
    }
    for (const pos of matureBushes) {
      if (berryCount >= 8) break;
      const bushBlock = bot.blockAt(pos);
      bot.chat(`Harvesting sweet berries at ${pos.toString()}...`);
      await bot.pathfinder.goto(new GoalGetToBlock(pos.x, pos.y, pos.z));
      await bot.activateBlock(bushBlock);
      await bot.waitForTicks(10);
      berryCount = bot.inventory.count(sweetBerryId);
    }
    if (berryCount < 8) {
      bot.chat("Not enough berries yet, waiting for bushes to regrow...");
      await bot.waitForTicks(200); // Wait 10 seconds
    }
  }
  bot.chat("Successfully gathered at least 8 sweet berries!");
}