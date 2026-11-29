async function gatherTenKelp(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");
  const kelpId = mcData.itemsByName["kelp"].id;
  const kelpBlockId = mcData.blocksByName["kelp"].id;

  // Helper to get a random horizontal direction
  function getRandomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  // 1. Check current kelp count
  let kelpCount = bot.inventory.count(kelpId);
  if (kelpCount >= 10) {
    bot.chat("Already have at least 10 kelp.");
    return;
  }

  // 2. Loop until we have 10 kelp or can't find more
  let attempts = 0;
  while (kelpCount < 10 && attempts < 5) {
    // Find kelp blocks nearby
    let kelpPositions = bot.findBlocks({
      matching: kelpBlockId,
      maxDistance: 32,
      count: 20
    });

    // If not enough kelp found, explore and try again
    if (kelpPositions.length === 0) {
      bot.chat("No kelp nearby, exploring...");
      const dir = getRandomDirection();
      await exploreUntil(bot, dir, 60, () => {
        const found = bot.findBlocks({
          matching: kelpBlockId,
          maxDistance: 32,
          count: 5
        });
        return found.length > 0 ? found : null;
      });
      kelpPositions = bot.findBlocks({
        matching: kelpBlockId,
        maxDistance: 32,
        count: 20
      });
      attempts++;
      continue;
    }

    // Go to each kelp block and break it
    for (const pos of kelpPositions) {
      if (kelpCount >= 10) break;
      bot.chat(`Collecting kelp at ${pos.toString()}...`);
      // Move to a block next to the kelp (above or beside)
      await bot.pathfinder.goto(new GoalGetToBlock(pos.x, pos.y, pos.z));
      const kelpBlock = bot.blockAt(pos);
      if (kelpBlock && kelpBlock.name === "kelp") {
        await bot.dig(kelpBlock, true); // true = force look
        await bot.waitForTicks(5);
        kelpCount = bot.inventory.count(kelpId);
      }
    }

    // If still not enough, try again
    if (kelpCount < 10) {
      bot.chat("Not enough kelp yet, searching again...");
      attempts++;
    }
  }
  if (kelpCount >= 10) {
    bot.chat("Successfully gathered at least 10 kelp!");
  } else {
    bot.chat("Could not gather 10 kelp after several attempts.");
  }
}