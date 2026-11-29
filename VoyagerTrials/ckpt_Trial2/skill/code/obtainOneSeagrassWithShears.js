async function obtainOneSeagrassWithShears(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have seagrass
  const seagrassId = mcData.itemsByName["seagrass"].id;
  if (bot.inventory.findInventoryItem(seagrassId)) {
    bot.chat("Already have seagrass.");
    return;
  }

  // 2. Check for shears
  const shearsId = mcData.itemsByName["shears"].id;
  const shears = bot.inventory.findInventoryItem(shearsId);
  if (!shears) {
    bot.chat("No shears available.");
    return;
  }
  await bot.equip(shears, "hand");
  bot.chat("Equipped shears.");

  // 3. Find seagrass block nearby
  let seagrassBlock = bot.findBlock({
    matching: mcData.blocksByName["seagrass"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!seagrassBlock) {
    bot.chat("No seagrass nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["seagrass"].id,
        maxDistance: 32
      });
    });
    seagrassBlock = bot.findBlock({
      matching: mcData.blocksByName["seagrass"].id,
      maxDistance: 32
    });
    if (!seagrassBlock) {
      bot.chat("Could not find any seagrass after exploring.");
      return;
    }
  }

  // 5. Move to the seagrass block (get adjacent)
  await bot.pathfinder.goto(new GoalGetToBlock(seagrassBlock.position.x, seagrassBlock.position.y, seagrassBlock.position.z));
  bot.chat("At seagrass block, breaking with shears...");

  // 6. Break the seagrass block
  await bot.dig(seagrassBlock);

  // 7. Wait a short time for the item to be picked up
  await bot.waitForTicks(20);

  // 8. Confirm
  if (bot.inventory.findInventoryItem(seagrassId)) {
    bot.chat("Obtained seagrass!");
  } else {
    bot.chat("Failed to obtain seagrass.");
  }
}