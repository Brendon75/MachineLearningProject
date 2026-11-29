async function cookThreeKelp(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have 3 dried kelp
  const driedKelpId = mcData.itemsByName["dried_kelp"].id;
  if (bot.inventory.count(driedKelpId) >= 3) {
    bot.chat("Already have at least 3 dried kelp.");
    return;
  }

  // 2. Check for at least 3 kelp
  const kelpId = mcData.itemsByName["kelp"].id;
  let kelpCount = bot.inventory.count(kelpId);
  if (kelpCount < 3) {
    bot.chat("Not enough kelp. Need to gather more.");
    // Try to gather more kelp
    // Pick a random direction for exploration
    function getRandomDirection() {
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
      return dirs[Math.floor(Math.random() * dirs.length)];
    }
    const kelpBlockId = mcData.blocksByName["kelp"].id;
    let attempts = 0;
    while (kelpCount < 3 && attempts < 3) {
      let kelpPositions = bot.findBlocks({
        matching: kelpBlockId,
        maxDistance: 32,
        count: 5
      });
      if (kelpPositions.length === 0) {
        const dir = getRandomDirection();
        await exploreUntil(bot, dir, 60, () => {
          const found = bot.findBlocks({
            matching: kelpBlockId,
            maxDistance: 32,
            count: 3
          });
          return found.length > 0 ? found : null;
        });
        kelpPositions = bot.findBlocks({
          matching: kelpBlockId,
          maxDistance: 32,
          count: 5
        });
      }
      for (const pos of kelpPositions) {
        if (kelpCount >= 3) break;
        await bot.pathfinder.goto(new GoalGetToBlock(pos.x, pos.y, pos.z));
        const kelpBlock = bot.blockAt(pos);
        if (kelpBlock && kelpBlock.name === "kelp") {
          await bot.dig(kelpBlock, true);
          await bot.waitForTicks(5);
          kelpCount = bot.inventory.count(kelpId);
        }
      }
      attempts++;
    }
    if (kelpCount < 3) {
      bot.chat("Could not gather enough kelp.");
      return;
    }
  }

  // 3. Check for fuel (coal or spruce_planks)
  let fuelName = null;
  if (bot.inventory.count(mcData.itemsByName["coal"].id) > 0) {
    fuelName = "coal";
  } else if (bot.inventory.count(mcData.itemsByName["spruce_planks"].id) > 0) {
    fuelName = "spruce_planks";
  } else {
    bot.chat("No fuel for smelting kelp.");
    return;
  }

  // 4. Place furnace if not already placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 32
  });
  if (!furnaceBlock) {
    bot.chat("Placing furnace...");
    const placePos = bot.entity.position.offset(1, 0, 0);
    await placeItem(bot, "furnace", placePos);
    furnaceBlock = bot.blockAt(placePos);
  }

  // 5. Smelt 3 kelp
  bot.chat("Smelting 3 kelp...");
  await smeltItem(bot, "kelp", fuelName, 3);

  // 6. Confirm
  if (bot.inventory.count(driedKelpId) >= 3) {
    bot.chat("Successfully cooked 3 kelp into dried kelp!");
  } else {
    bot.chat("Failed to cook 3 kelp.");
  }
}