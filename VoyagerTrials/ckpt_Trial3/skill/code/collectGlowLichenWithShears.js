async function collectGlowLichenWithShears(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have glow lichen
  if (bot.inventory.count(mcData.itemsByName["glow_lichen"].id) > 0) {
    bot.chat("Already have glow lichen.");
    return;
  }

  // 2. Check for shears, craft if missing
  let shearsItem = bot.inventory.findInventoryItem(mcData.itemsByName["shears"].id);
  if (!shearsItem) {
    bot.chat("No shears in inventory. Crafting shears...");
    // Try to craft shears (reuse the above pattern)
    // Check for iron ingots or raw iron
    let ironIngotCount = bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
    let rawIronCount = bot.inventory.count(mcData.itemsByName["raw_iron"]?.id || -1);
    let ironOreCount = bot.inventory.count(mcData.itemsByName["iron_ore"]?.id || -1);
    let totalIronSources = ironIngotCount + rawIronCount + ironOreCount;
    if (totalIronSources < 2) {
      bot.chat("Not enough iron to craft shears.");
      return;
    }
    // Smelt if needed
    let toSmelt = 2 - ironIngotCount;
    if (toSmelt > 0) {
      // Place furnace if not nearby
      let furnaceBlock = bot.findBlock({
        matching: mcData.blocksByName["furnace"].id,
        maxDistance: 4
      });
      if (!furnaceBlock) {
        const basePos = bot.entity.position.floored();
        const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
        for (const offset of offsets) {
          const pos = basePos.plus(offset);
          const block = bot.blockAt(pos);
          if (block && block.name === "air") {
            try {
              await placeItem(bot, "furnace", pos);
              break;
            } catch (e) {}
          }
        }
      }
      // Use coal or planks as fuel
      let fuelName = null;
      for (const fuel of ["coal", "spruce_planks", "oak_planks"]) {
        if (bot.inventory.count(mcData.itemsByName[fuel]?.id || -1) > 0) {
          fuelName = fuel;
          break;
        }
      }
      if (!fuelName) {
        bot.chat("No fuel to smelt iron.");
        return;
      }
      // Smelt iron ore first
      let ironOreToSmelt = Math.min(toSmelt, ironOreCount);
      if (ironOreToSmelt > 0) {
        await smeltItem(bot, "iron_ore", fuelName, ironOreToSmelt);
        toSmelt -= ironOreToSmelt;
      }
      // Smelt raw iron if needed
      let rawIronToSmelt = Math.min(toSmelt, rawIronCount);
      if (rawIronToSmelt > 0) {
        await smeltItem(bot, "raw_iron", fuelName, rawIronToSmelt);
        toSmelt -= rawIronToSmelt;
      }
    }
    // Place crafting table if not nearby
    let craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 4
    });
    if (!craftingTableBlock) {
      const basePos = bot.entity.position.floored();
      const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
      for (const offset of offsets) {
        const pos = basePos.plus(offset);
        const block = bot.blockAt(pos);
        if (block && block.name === "air") {
          try {
            await placeItem(bot, "crafting_table", pos);
            break;
          } catch (e) {}
        }
      }
    }
    // Craft shears
    await craftItem(bot, "shears", 1);
    shearsItem = bot.inventory.findInventoryItem(mcData.itemsByName["shears"].id);
    if (!shearsItem) {
      bot.chat("Failed to craft shears.");
      return;
    }
  }

  // 3. Find glow lichen block nearby, or explore until found
  let glowLichenBlock = bot.findBlock({
    matching: mcData.blocksByName["glow_lichen"].id,
    maxDistance: 32
  });
  if (!glowLichenBlock) {
    function getRandomDirection() {
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0)];
      return dirs[Math.floor(Math.random() * dirs.length)];
    }
    bot.chat("Exploring to find glow lichen...");
    await exploreUntil(bot, getRandomDirection(), 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["glow_lichen"].id,
        maxDistance: 32
      });
    });
    glowLichenBlock = bot.findBlock({
      matching: mcData.blocksByName["glow_lichen"].id,
      maxDistance: 32
    });
    if (!glowLichenBlock) {
      bot.chat("Could not find glow lichen nearby.");
      return;
    }
  }

  // 4. Move adjacent to the glow lichen block
  bot.chat("Moving to glow lichen...");
  const {
    GoalGetToBlock
  } = require('mineflayer-pathfinder').goals;
  await bot.pathfinder.goto(new GoalGetToBlock(glowLichenBlock.position.x, glowLichenBlock.position.y, glowLichenBlock.position.z));

  // 5. Equip shears in hand
  bot.chat("Equipping shears...");
  await bot.equip(shearsItem, "hand");

  // 6. Use collectBlock.collect to break and collect the glow lichen
  bot.chat("Collecting glow lichen...");
  await bot.collectBlock.collect([glowLichenBlock], {
    tool: shearsItem
  });

  // 7. Confirm collection
  if (bot.inventory.count(mcData.itemsByName["glow_lichen"].id) > 0) {
    bot.chat("Successfully collected glow lichen!");
  } else {
    bot.chat("Failed to collect glow lichen.");
  }
}