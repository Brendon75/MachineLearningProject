async function mineFiveGravel(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check current gravel count
  const gravelId = mcData.itemsByName["gravel"].id;
  let gravelCount = bot.inventory.count(gravelId);
  if (gravelCount >= 5) {
    bot.chat("Already have at least 5 gravel.");
    return;
  }

  // 2. Find up to 5 gravel blocks nearby
  let gravelBlocks = bot.findBlocks({
    matching: mcData.blocksByName["gravel"].id,
    maxDistance: 32,
    count: 5
  });

  // 3. If not enough gravel, explore until found
  if (gravelBlocks.length < 5) {
    bot.chat("Not enough gravel nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["gravel"].id,
        maxDistance: 32,
        count: 5
      });
      return found.length >= 5 ? found : null;
    });
    gravelBlocks = bot.findBlocks({
      matching: mcData.blocksByName["gravel"].id,
      maxDistance: 32,
      count: 5
    });
    if (gravelBlocks.length < 5) {
      bot.chat("Could not find enough gravel after exploring.");
      return;
    }
  }

  // 4. Equip stone shovel if available
  const stoneShovelId = mcData.itemsByName["stone_shovel"].id;
  const stoneShovel = bot.inventory.findInventoryItem(stoneShovelId);
  if (stoneShovel) {
    await bot.equip(stoneShovel, "hand");
  }

  // 5. Mine the required number of gravel blocks
  const needed = 5 - gravelCount;
  bot.chat(`Mining ${needed} gravel...`);
  await mineBlock(bot, "gravel", needed);

  // 6. Confirm
  gravelCount = bot.inventory.count(gravelId);
  if (gravelCount >= 5) {
    bot.chat("Successfully mined at least 5 gravel.");
  } else {
    bot.chat("Failed to mine 5 gravel.");
  }
}