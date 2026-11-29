async function catchOneFish(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Helper: Try to find a fishing spot near a water block
  function findFishingSpot(bot, waterBlock) {
    // Try a larger set of offsets, including above/below water level
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(2, 0, 0), new Vec3(-2, 0, 0), new Vec3(0, 0, 2), new Vec3(0, 0, -2), new Vec3(1, 1, 0), new Vec3(-1, 1, 0), new Vec3(0, 1, 1), new Vec3(0, 1, -1), new Vec3(1, -1, 0), new Vec3(-1, -1, 0), new Vec3(0, -1, 1), new Vec3(0, -1, -1)];
    for (const offset of offsets) {
      const pos = waterBlock.position.plus(offset);
      const block = bot.blockAt(pos);
      const blockBelow = bot.blockAt(pos.offset(0, -1, 0));
      if (block && block.name === "air" && blockBelow && blockBelow.boundingBox === "block" && blockBelow.name !== "air") {
        return pos;
      }
    }
    return null;
  }

  // 1. Check for fishing rod
  const fishingRodId = mcData.itemsByName["fishing_rod"].id;
  if (bot.inventory.count(fishingRodId) === 0) {
    bot.chat("No fishing rod available.");
    return;
  }

  // 2. Try to find a suitable water block and fishing spot
  let waterBlock = bot.findBlock({
    matching: mcData.blocksByName["water"].id,
    maxDistance: 16
  });
  let standPos = null;
  let tries = 0;
  while ((!waterBlock || !standPos) && tries < 4) {
    if (!waterBlock) {
      // Explore in a random direction to find water
      const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      const dir = directions[Math.floor(Math.random() * directions.length)];
      bot.chat("Exploring to find water...");
      await exploreUntil(bot, dir, 60, () => {
        return bot.findBlock({
          matching: mcData.blocksByName["water"].id,
          maxDistance: 16
        });
      });
      waterBlock = bot.findBlock({
        matching: mcData.blocksByName["water"].id,
        maxDistance: 16
      });
      if (!waterBlock) {
        tries++;
        continue;
      }
    }
    standPos = findFishingSpot(bot, waterBlock);
    if (!standPos) {
      // Try to find another water block nearby
      waterBlock = bot.findBlock({
        matching: mcData.blocksByName["water"].id,
        maxDistance: 32
      });
      standPos = waterBlock ? findFishingSpot(bot, waterBlock) : null;
      if (!standPos) {
        tries++;
        waterBlock = null; // force exploration again
      }
    }
  }
  if (!waterBlock || !standPos) {
    bot.chat("Could not find a good spot to fish after exploring.");
    return;
  }

  // 3. Move to the fishing spot
  await bot.pathfinder.goto(new GoalGetToBlock(standPos.x, standPos.y, standPos.z));

  // 4. Equip fishing rod
  const fishingRod = bot.inventory.findInventoryItem(fishingRodId);
  await bot.equip(fishingRod, "hand");

  // 5. Fish until a fish is caught
  const fishNames = ["cod", "salmon", "tropical_fish", "pufferfish"];
  const fishIds = fishNames.map(name => mcData.itemsByName["raw_" + name]?.id || mcData.itemsByName[name]?.id).filter(Boolean);
  let fishCaught = false;
  let attempts = 0;
  bot.chat("Fishing...");
  while (!fishCaught && attempts < 6) {
    await bot.fish();
    // Wait a moment for item to appear in inventory
    await bot.waitForTicks(10);
    for (const id of fishIds) {
      if (bot.inventory.count(id) > 0) {
        fishCaught = true;
        break;
      }
    }
    attempts++;
  }
  if (fishCaught) {
    bot.chat("Caught a fish!");
  } else {
    bot.chat("Failed to catch a fish after several tries.");
  }
}