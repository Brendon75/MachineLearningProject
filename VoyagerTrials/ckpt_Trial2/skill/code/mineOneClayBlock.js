async function mineOneClayBlock(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have clay balls
  const clayBallId = mcData.itemsByName["clay_ball"].id;
  const clayBallItem = bot.inventory.findInventoryItem(clayBallId);
  if (clayBallItem && clayBallItem.count >= 1) {
    bot.chat("Already have at least 1 clay ball.");
    return;
  }

  // 2. Try to find a clay block nearby
  let clayBlock = bot.findBlock({
    matching: mcData.blocksByName["clay"].id,
    maxDistance: 32
  });

  // 3. If not found, explore in a random direction until found
  if (!clayBlock) {
    bot.chat("No clay block nearby, exploring...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["clay"].id,
        maxDistance: 32
      });
    });
    clayBlock = bot.findBlock({
      matching: mcData.blocksByName["clay"].id,
      maxDistance: 32
    });
    if (!clayBlock) {
      bot.chat("Could not find any clay block after exploring.");
      return;
    }
  }

  // 4. Equip a shovel if available
  const shovelTypes = ["diamond_shovel", "netherite_shovel", "iron_shovel", "golden_shovel", "stone_shovel", "wooden_shovel"];
  let shovelItem = null;
  for (const shovel of shovelTypes) {
    const id = mcData.itemsByName[shovel]?.id;
    if (id) {
      const item = bot.inventory.findInventoryItem(id);
      if (item) {
        shovelItem = item;
        break;
      }
    }
  }
  if (shovelItem) {
    await bot.equip(shovelItem, "hand");
    bot.chat("Equipped a shovel for mining clay.");
  } else {
    bot.chat("No shovel found, will mine clay with current tool.");
  }

  // 5. Move adjacent to the clay block and mine it
  await bot.pathfinder.goto(new GoalGetToBlock(clayBlock.position.x, clayBlock.position.y, clayBlock.position.z));
  bot.chat("Mining 1 clay block...");
  await mineBlock(bot, "clay", 1);

  // 6. Move to the mined block's position and wait to pick up drops
  await bot.pathfinder.goto(new GoalNear(clayBlock.position.x, clayBlock.position.y, clayBlock.position.z, 1));
  await bot.waitForTicks(40); // Wait 2 seconds for items to float up if underwater

  // 7. Confirm
  const clayBallItemAfter = bot.inventory.findInventoryItem(clayBallId);
  if (clayBallItemAfter && clayBallItemAfter.count >= 1) {
    bot.chat("Successfully mined 1 clay block and picked up clay balls!");
  } else {
    bot.chat("Attempted to mine clay, but inventory does not show clay balls.");
  }
}