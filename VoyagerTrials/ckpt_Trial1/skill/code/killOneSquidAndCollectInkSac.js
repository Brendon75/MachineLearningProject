async function killOneSquidAndCollectInkSac(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have ink sac
  const inkSacId = mcData.itemsByName["ink_sac"].id;
  if (bot.inventory.findInventoryItem(inkSacId)) {
    bot.chat("Already have an ink sac. Task complete.");
    return;
  }

  // Helper to find a water block nearby
  function findNearbyWater() {
    return bot.findBlock({
      matching: block => block.name === "water",
      maxDistance: 32
    });
  }

  // Helper to find a squid nearby
  function findNearbySquid() {
    return bot.nearestEntity(entity => entity.name === "squid" && entity.position.distanceTo(bot.entity.position) < 32);
  }

  // Helper to find dropped ink sac item entity nearby
  function findNearbyInkSacItem() {
    return bot.nearestEntity(entity => entity.name === "item" && entity.metadata && entity.metadata.some(meta => meta && meta.itemId === inkSacId) && entity.position.distanceTo(bot.entity.position) < 16);
  }

  // 2. Try up to 5 different attempts to find and kill a squid and collect ink sac
  const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
  let foundInkSac = false;
  for (let attempt = 0; attempt < 5; attempt++) {
    // a) Find water nearby or explore until found
    let waterBlock = findNearbyWater();
    if (!waterBlock) {
      bot.chat("No water nearby, exploring to find water...");
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      let found = await exploreUntil(bot, dir, 60, () => findNearbyWater());
      if (found) {
        waterBlock = found;
      } else {
        bot.chat("Could not find water after exploring.");
        continue; // Try next direction
      }
    }

    // b) Move to the water block
    bot.chat("Moving to water...");
    await bot.pathfinder.goto(new GoalNear(waterBlock.position.x, waterBlock.position.y, waterBlock.position.z, 2));

    // c) Look for a squid nearby, or explore along the water until found
    let squid = findNearbySquid();
    if (!squid) {
      bot.chat("No squid in water, exploring along the water...");
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      let found = await exploreUntil(bot, dir, 60, () => findNearbySquid());
      if (found) {
        squid = found;
      } else {
        bot.chat("Could not find any squid after exploring near water.");
        continue; // Try next direction/water body
      }
    }

    // d) Equip the best available weapon
    const weaponNames = ["iron_pickaxe", "stone_sword", "stone_pickaxe", "wooden_sword", "wooden_pickaxe"];
    let weapon = null;
    for (const name of weaponNames) {
      const item = mcData.itemsByName[name];
      if (item) {
        weapon = bot.inventory.findInventoryItem(item.id);
        if (weapon) break;
      }
    }
    if (weapon) {
      await bot.equip(weapon, "hand");
      bot.chat(`Equipped ${weapon.name} to attack the squid.`);
    } else {
      bot.chat("No weapon found, will attack with bare hands.");
    }

    // e) Kill the squid
    bot.chat("Attacking the squid...");
    await killMob(bot, "squid", 120);

    // f) Try to collect dropped ink sac item entities
    let collected = false;
    for (let collectAttempt = 0; collectAttempt < 10; collectAttempt++) {
      // Wait a bit for drops to appear
      await bot.waitForTicks(10);
      let inkItem = findNearbyInkSacItem();
      if (inkItem) {
        bot.chat("Found dropped ink sac, moving to collect...");
        await bot.pathfinder.goto(new GoalNear(inkItem.position.x, inkItem.position.y, inkItem.position.z, 1));
        // Wait a bit to pick up
        await bot.waitForTicks(10);
        // Check if picked up
        if (bot.inventory.findInventoryItem(inkSacId)) {
          bot.chat("Collected ink sac! Task complete.");
          foundInkSac = true;
          collected = true;
          break;
        }
      }
    }
    // Final check in case item was picked up automatically
    if (bot.inventory.findInventoryItem(inkSacId)) {
      bot.chat("Collected ink sac! Task complete.");
      foundInkSac = true;
      break;
    }
    if (!collected) {
      bot.chat("Killed a squid, but could not collect ink sac. Will try again.");
    }
  }
  if (!foundInkSac) {
    bot.chat("Failed to find and collect an ink sac after multiple attempts.");
  }
}