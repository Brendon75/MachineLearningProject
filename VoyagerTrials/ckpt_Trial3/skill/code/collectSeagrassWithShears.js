async function collectSeagrassWithShears(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have seagrass
  const seagrassId = mcData.itemsByName["seagrass"].id;
  if (bot.inventory.count(seagrassId) > 0) {
    bot.chat("Already have seagrass.");
    return;
  }

  // 2. Check for shears
  const shearsItem = bot.inventory.findInventoryItem(mcData.itemsByName["shears"].id);
  if (!shearsItem) {
    bot.chat("No shears in inventory. Cannot collect seagrass.");
    return;
  }

  // 3. Find seagrass block nearby or explore until found
  let seagrassBlock = bot.findBlock({
    matching: mcData.blocksByName["seagrass"].id,
    maxDistance: 32
  });

  // Helper to get a random horizontal direction
  function getRandomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }
  if (!seagrassBlock) {
    bot.chat("No seagrass nearby, exploring...");
    await exploreUntil(bot, getRandomDirection(), 60, () => {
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
      bot.chat("Could not find seagrass.");
      return;
    }
  }

  // 4. Swim to the seagrass block (not using pathfinder)
  bot.chat("Swimming to seagrass...");
  async function swimTo(targetPos, maxTries = 40) {
    for (let i = 0; i < maxTries; i++) {
      const dist = bot.entity.position.distanceTo(targetPos);
      if (dist < 2) return true;
      const dx = targetPos.x - bot.entity.position.x;
      const dy = targetPos.y - bot.entity.position.y;
      const dz = targetPos.z - bot.entity.position.z;
      const mag = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (mag === 0) break;
      bot.setControlState("forward", true);
      bot.lookAt(targetPos.offset(0, 0.5, 0));
      if (bot.entity.position.y < targetPos.y) {
        bot.setControlState("jump", true);
      } else {
        bot.setControlState("jump", false);
      }
      await bot.waitForTicks(5);
    }
    bot.setControlState("forward", false);
    bot.setControlState("jump", false);
    return false;
  }
  await swimTo(seagrassBlock.position);

  // 5. Equip shears in hand
  bot.chat("Equipping shears...");
  await bot.equip(shearsItem, "hand");

  // 6. Use shears to break and collect the seagrass
  bot.chat("Collecting seagrass...");
  await bot.dig(seagrassBlock, true); // true = force look

  // 7. Confirm collection
  await bot.waitForTicks(10);
  if (bot.inventory.count(seagrassId) > 0) {
    bot.chat("Successfully collected seagrass!");
  } else {
    bot.chat("Failed to collect seagrass.");
  }
}