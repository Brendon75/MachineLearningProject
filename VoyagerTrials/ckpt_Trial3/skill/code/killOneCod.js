async function killOneCod(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Helper: Move toward a position in water (simple swim)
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
      // If below cod, swim up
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

  // 1. Find the nearest cod entity
  let cod = bot.nearestEntity(entity => entity.name === "cod");
  if (!cod) {
    // 2. Explore in a random direction until a cod is found
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    bot.chat("No cod nearby, exploring to find one...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "cod");
    });
    cod = bot.nearestEntity(entity => entity.name === "cod");
    if (!cod) {
      bot.chat("Could not find a cod after exploring.");
      return;
    }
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

  // 3. Swim toward the cod and attack
  bot.chat("Swimming to cod...");
  let tries = 0;
  let killed = false;
  while (cod && cod.isValid && tries < 40) {
    const dist = bot.entity.position.distanceTo(cod.position);
    if (dist > 2) {
      await swimTo(bot, cod.position, 4);
    } else {
      bot.lookAt(cod.position.offset(0, 0.5, 0));
      await bot.attack(cod);
      await bot.waitForTicks(10);
    }
    // Check if cod is dead
    cod = bot.nearestEntity(entity => entity.name === "cod");
    if (!cod) {
      killed = true;
      break;
    }
    tries++;
  }
  bot.setControlState("forward", false);
  bot.setControlState("jump", false);
  if (killed) {
    bot.chat("Cod killed!");
  } else {
    bot.chat("Failed to kill cod.");
  }
}