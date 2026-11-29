async function killOneSquid(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Helper: Try to find a squid nearby
  function findSquid() {
    return bot.nearestEntity(entity => entity.name === "squid");
  }

  // Helper: Try to explore in a random direction to find a squid
  async function tryExploreForSquid() {
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    bot.chat("Exploring to find a squid...");
    await exploreUntil(bot, dir, 60, () => findSquid());
    return findSquid();
  }

  // Helper: Swim toward a position in water
  async function swimTo(bot, targetPos, maxTries = 40) {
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

  // 1. Try to find a squid nearby
  let squid = findSquid();
  let exploreAttempts = 0;
  const maxExploreAttempts = 4;
  while (!squid && exploreAttempts < maxExploreAttempts) {
    squid = await tryExploreForSquid();
    exploreAttempts++;
  }
  if (!squid) {
    bot.chat("Could not find a squid after exploring several times.");
    return;
  }

  // 2. Equip the best available weapon
  let weapon = null;
  const weaponPriority = ["iron_sword", "stone_sword", "wooden_sword"];
  for (const name of weaponPriority) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
    if (item) {
      weapon = item;
      break;
    }
  }
  if (weapon) {
    await bot.equip(weapon, "hand");
  }

  // 3. Swim toward the squid and attack
  bot.chat("Swimming to squid...");
  let tries = 0;
  let killed = false;
  while (squid && squid.isValid && tries < 40) {
    const dist = bot.entity.position.distanceTo(squid.position);
    if (dist > 2) {
      await swimTo(bot, squid.position, 4);
    } else {
      bot.lookAt(squid.position.offset(0, 0.5, 0));
      await bot.attack(squid);
      await bot.waitForTicks(10);
    }
    // Check if squid is dead
    squid = findSquid();
    if (!squid) {
      killed = true;
      break;
    }
    tries++;
  }
  bot.setControlState("forward", false);
  bot.setControlState("jump", false);

  // 4. Confirm kill by checking for ink sac in inventory
  const inkSacId = mcData.itemsByName["ink_sac"].id;
  if (killed && bot.inventory.count(inkSacId) > 0) {
    bot.chat("Squid killed and ink sac collected!");
  } else if (killed) {
    bot.chat("Squid killed, but no ink sac found.");
  } else {
    bot.chat("Failed to kill squid.");
  }
}