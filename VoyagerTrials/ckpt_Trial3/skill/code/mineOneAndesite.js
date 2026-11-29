async function mineOneAndesite(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check current andesite count
  const andesiteId = mcData.itemsByName["andesite"].id;
  const beforeCount = bot.inventory.count(andesiteId);
  bot.chat(`Currently have ${beforeCount} andesite.`);

  // 2. Find a nearby andesite block
  let andesiteBlock = bot.findBlock({
    matching: mcData.blocksByName["andesite"].id,
    maxDistance: 32
  });

  // 3. If not found, explore until found
  if (!andesiteBlock) {
    bot.chat("No andesite nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0), new Vec3(0, 1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["andesite"].id,
        maxDistance: 32
      });
    });
    andesiteBlock = bot.findBlock({
      matching: mcData.blocksByName["andesite"].id,
      maxDistance: 32
    });
    if (!andesiteBlock) {
      bot.chat("Could not find andesite after exploring.");
      return;
    }
  }

  // 4. Mine 1 andesite block
  bot.chat("Mining 1 andesite...");
  await mineBlock(bot, "andesite", 1);

  // 5. Confirm
  const afterCount = bot.inventory.count(andesiteId);
  if (afterCount > beforeCount) {
    bot.chat("Successfully mined 1 andesite.");
  } else {
    bot.chat("Failed to mine andesite.");
  }
}