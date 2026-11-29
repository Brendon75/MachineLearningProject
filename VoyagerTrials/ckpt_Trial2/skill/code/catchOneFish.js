async function catchOneFish(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check for fishing rod
  const fishingRodId = mcData.itemsByName["fishing_rod"].id;
  const fishingRod = bot.inventory.findInventoryItem(fishingRodId);
  if (!fishingRod) {
    bot.chat("No fishing rod available.");
    return;
  }

  // 2. Equip fishing rod
  await bot.equip(fishingRod, "hand");
  bot.chat("Equipped fishing rod.");

  // 3. Find water block nearby (within 4 blocks)
  let waterBlock = bot.findBlock({
    matching: mcData.blocksByName["water"].id,
    maxDistance: 4
  });

  // If not found, explore in a random direction until water is found
  if (!waterBlock) {
    bot.chat("No water nearby, exploring to find water...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["water"].id,
        maxDistance: 4
      });
    });
    waterBlock = bot.findBlock({
      matching: mcData.blocksByName["water"].id,
      maxDistance: 4
    });
    if (!waterBlock) {
      bot.chat("Could not find water to fish.");
      return;
    }
  }

  // 4. Move to the edge of the water
  // Find a block adjacent to water and stand on it
  let foundEdge = false;
  const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
  for (const offset of offsets) {
    const candidate = waterBlock.position.plus(offset);
    const block = bot.blockAt(candidate);
    if (block && block.name !== "air" && block.boundingBox === "block") {
      // Stand on this block
      await bot.pathfinder.goto(new GoalGetToBlock(candidate.x, candidate.y + 1, candidate.z));
      foundEdge = true;
      break;
    }
  }
  if (!foundEdge) {
    // If can't find a solid block, just get near the water
    await bot.pathfinder.goto(new GoalNear(waterBlock.position.x, waterBlock.position.y, waterBlock.position.z, 2));
  }

  // 5. Look at the water block
  await bot.lookAt(waterBlock.position);

  // 6. Fish!
  bot.chat("Fishing...");
  try {
    await bot.fish();
  } catch (e) {
    bot.chat("Fishing failed: " + e.message);
    return;
  }

  // 7. Check for fish in inventory
  const fishNames = ["cod", "salmon", "pufferfish", "tropical_fish"];
  let caught = false;
  for (const name of fishNames) {
    const id = mcData.itemsByName[name].id;
    if (bot.inventory.findInventoryItem(id)) {
      caught = true;
      bot.chat("Caught a " + name + "!");
      break;
    }
  }
  if (!caught) {
    bot.chat("Did not catch a fish. Try again.");
  }
}