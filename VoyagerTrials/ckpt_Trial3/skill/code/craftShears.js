async function craftShears(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have shears
  if (bot.inventory.count(mcData.itemsByName["shears"].id) > 0) {
    bot.chat("Already have shears.");
    return;
  }

  // 2. Check iron sources
  let ironIngotCount = bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
  let rawIronCount = bot.inventory.count(mcData.itemsByName["raw_iron"]?.id || -1);
  let ironOreCount = bot.inventory.count(mcData.itemsByName["iron_ore"]?.id || -1);
  let totalIronSources = ironIngotCount + rawIronCount + ironOreCount;

  // 2a. Mine iron ore if needed
  if (totalIronSources < 2) {
    bot.chat("Not enough iron sources, searching for iron ore...");
    // Explore until find iron ore
    function getRandomDirection() {
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0)];
      return dirs[Math.floor(Math.random() * dirs.length)];
    }
    let found = await exploreUntil(bot, getRandomDirection(), 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32
      });
    });
    if (!found) {
      bot.chat("Could not find iron ore.");
      return;
    }
    await mineBlock(bot, "iron_ore", 1);
    ironOreCount += 1;
    totalIronSources = bot.inventory.count(mcData.itemsByName["iron_ingot"].id) + bot.inventory.count(mcData.itemsByName["raw_iron"]?.id || -1) + bot.inventory.count(mcData.itemsByName["iron_ore"]?.id || -1);
    if (totalIronSources < 2) {
      bot.chat("Still not enough iron sources after mining.");
      return;
    }
  }

  // 3. Place furnace if not nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });
  if (!furnaceBlock) {
    bot.chat("Placing furnace...");
    const basePos = bot.entity.position.floored();
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    let placed = false;
    for (const offset of offsets) {
      const pos = basePos.plus(offset);
      const block = bot.blockAt(pos);
      if (block && block.name === "air") {
        try {
          await placeItem(bot, "furnace", pos);
          placed = true;
          break;
        } catch (e) {}
      }
    }
    if (!placed) {
      bot.chat("Failed to place furnace nearby.");
      return;
    }
    furnaceBlock = bot.findBlock({
      matching: mcData.blocksByName["furnace"].id,
      maxDistance: 4
    });
  }

  // 4. Smelt iron sources into iron ingots
  let toSmelt = 2 - bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
  let fuelName = null;
  if (bot.inventory.count(mcData.itemsByName["coal"].id) > 0) fuelName = "coal";else if (bot.inventory.count(mcData.itemsByName["spruce_planks"].id) > 0) fuelName = "spruce_planks";else {
    bot.chat("No fuel to smelt iron.");
    return;
  }
  // Smelt iron ore first
  let ironOreToSmelt = Math.min(toSmelt, bot.inventory.count(mcData.itemsByName["iron_ore"]?.id || -1));
  if (ironOreToSmelt > 0) {
    bot.chat(`Smelting ${ironOreToSmelt} iron ore...`);
    await smeltItem(bot, "iron_ore", fuelName, ironOreToSmelt);
    toSmelt -= ironOreToSmelt;
  }
  // Smelt raw iron if needed
  let rawIronToSmelt = Math.min(toSmelt, bot.inventory.count(mcData.itemsByName["raw_iron"]?.id || -1));
  if (rawIronToSmelt > 0) {
    bot.chat(`Smelting ${rawIronToSmelt} raw iron...`);
    await smeltItem(bot, "raw_iron", fuelName, rawIronToSmelt);
    toSmelt -= rawIronToSmelt;
  }
  if (bot.inventory.count(mcData.itemsByName["iron_ingot"].id) < 2) {
    bot.chat("Failed to obtain 2 iron ingots.");
    return;
  }

  // 5. Place crafting table if not nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    bot.chat("Placing crafting table...");
    const basePos = bot.entity.position.floored();
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    let placed = false;
    for (const offset of offsets) {
      const pos = basePos.plus(offset);
      const block = bot.blockAt(pos);
      if (block && block.name === "air") {
        try {
          await placeItem(bot, "crafting_table", pos);
          placed = true;
          break;
        } catch (e) {}
      }
    }
    if (!placed) {
      bot.chat("Failed to place crafting table nearby.");
      return;
    }
    craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 4
    });
  }

  // 6. Craft shears
  bot.chat("Crafting shears...");
  await craftItem(bot, "shears", 1);

  // 7. Confirm
  if (bot.inventory.count(mcData.itemsByName["shears"].id) > 0) {
    bot.chat("Successfully crafted shears!");
  } else {
    bot.chat("Failed to craft shears.");
  }
}