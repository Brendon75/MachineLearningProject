async function craftIronChestplate(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Helper to get a random direction Vec3 for exploration
  function getRandomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  // 1. Check if already have an iron chestplate
  const ironChestplateId = mcData.itemsByName["iron_chestplate"].id;
  if (bot.inventory.count(ironChestplateId) > 0) {
    bot.chat("Already have an iron chestplate.");
    return;
  }

  // 2. Gather iron ingots if needed
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const ironOreId = mcData.itemsByName["iron_ore"].id;
  let ironIngots = bot.inventory.count(ironIngotId);
  let rawIron = bot.inventory.count(rawIronId);
  let ironOre = bot.inventory.count(ironOreId);
  let totalIron = ironIngots + rawIron + ironOre;

  // 2a. Mine iron ore if total iron < 8
  while (totalIron < 8) {
    bot.chat(`Need more iron. Currently have ${totalIron}, mining more iron ore...`);
    // Try to find iron ore nearby
    let ironOreBlock = bot.findBlock({
      matching: ironOreId,
      maxDistance: 32
    });
    if (!ironOreBlock) {
      // Explore until find iron ore
      bot.chat("Exploring to find iron ore...");
      await exploreUntil(bot, getRandomDirection(), 60, () => {
        return bot.findBlock({
          matching: ironOreId,
          maxDistance: 32
        });
      });
      ironOreBlock = bot.findBlock({
        matching: ironOreId,
        maxDistance: 32
      });
      if (!ironOreBlock) {
        bot.chat("Could not find iron ore after exploring.");
        return;
      }
    }
    // Mine iron ore block
    await mineBlock(bot, "iron_ore", 1);
    ironOre += 1;
    totalIron = bot.inventory.count(ironIngotId) + bot.inventory.count(rawIronId) + bot.inventory.count(ironOreId);
  }

  // 2b. Smelt iron ore and raw iron into iron ingots if needed
  ironIngots = bot.inventory.count(ironIngotId);
  rawIron = bot.inventory.count(rawIronId);
  ironOre = bot.inventory.count(ironOreId);
  if (ironIngots < 8) {
    // Smelt iron ore first (if any)
    if (ironOre > 0) {
      bot.chat(`Smelting ${ironOre} iron ore...`);
      // Need fuel
      let fuelName = null;
      if (bot.inventory.count(mcData.itemsByName["coal"].id) > 0) fuelName = "coal";else if (bot.inventory.count(mcData.itemsByName["spruce_log"].id) > 0) fuelName = "spruce_log";else if (bot.inventory.count(mcData.itemsByName["spruce_planks"].id) > 0) fuelName = "spruce_planks";else {
        bot.chat("No fuel to smelt iron ore.");
        return;
      }
      // Place furnace if needed
      let furnaceBlock = bot.findBlock({
        matching: mcData.blocksByName["furnace"].id,
        maxDistance: 32
      });
      if (!furnaceBlock) {
        bot.chat("Placing furnace...");
        const placePos = bot.entity.position.offset(1, 0, 0);
        await placeItem(bot, "furnace", placePos);
      }
      await smeltItem(bot, "iron_ore", fuelName, ironOre);
    }
    // Smelt raw iron if needed
    rawIron = bot.inventory.count(rawIronId);
    if (rawIron > 0 && bot.inventory.count(ironIngotId) < 8) {
      bot.chat(`Smelting ${rawIron} raw iron...`);
      let fuelName = null;
      if (bot.inventory.count(mcData.itemsByName["coal"].id) > 0) fuelName = "coal";else if (bot.inventory.count(mcData.itemsByName["spruce_log"].id) > 0) fuelName = "spruce_log";else if (bot.inventory.count(mcData.itemsByName["spruce_planks"].id) > 0) fuelName = "spruce_planks";else {
        bot.chat("No fuel to smelt raw iron.");
        return;
      }
      await smeltItem(bot, "raw_iron", fuelName, rawIron);
    }
  }

  // 3. Ensure at least 8 iron ingots
  ironIngots = bot.inventory.count(ironIngotId);
  if (ironIngots < 8) {
    bot.chat(`Failed to obtain 8 iron ingots. Only have ${ironIngots}.`);
    return;
  }

  // 4. Place crafting table if needed
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    bot.chat("Placing crafting table...");
    const placePos = bot.entity.position.offset(1, 0, 0);
    await placeItem(bot, "crafting_table", placePos);
  }

  // 5. Craft iron chestplate
  bot.chat("Crafting iron chestplate...");
  await craftItem(bot, "iron_chestplate", 1);

  // 6. Confirm
  if (bot.inventory.count(ironChestplateId) > 0) {
    bot.chat("Successfully crafted an iron chestplate!");
  } else {
    bot.chat("Failed to craft an iron chestplate.");
  }
}