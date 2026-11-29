async function craftIronPickaxe(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");
  function getRandomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  // Try to place a block at one of several adjacent positions
  async function tryPlaceItem(bot, name) {
    const basePos = bot.entity.position.floored();
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 1, 0), new Vec3(0, -1, 0)];
    for (const offset of offsets) {
      const pos = basePos.plus(offset);
      const block = bot.blockAt(pos);
      if (block && block.name === "air") {
        try {
          await placeItem(bot, name, pos);
          return pos;
        } catch (e) {
          // Try next position
        }
      }
    }
    throw new Error(`Could not place ${name} nearby`);
  }

  // 1. Check if already have an iron pickaxe
  if (bot.inventory.count(mcData.itemsByName["iron_pickaxe"].id) > 0) {
    bot.chat("Already have an iron pickaxe.");
    return;
  }

  // 2. Ensure at least 3 iron ingots (count raw iron and iron ore as well)
  let ironIngotCount = bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
  let rawIronCount = bot.inventory.count(mcData.itemsByName["raw_iron"]?.id || -1);
  let ironOreCount = bot.inventory.count(mcData.itemsByName["iron_ore"]?.id || -1);

  // 3. Mine iron ore if needed
  let tries = 0;
  while (ironIngotCount + rawIronCount + ironOreCount < 3 && tries < 8) {
    bot.chat(`Need more iron. Currently have ${ironIngotCount} ingots, ${rawIronCount} raw iron, ${ironOreCount} iron ore.`);
    // Explore until find iron ore
    let found = await exploreUntil(bot, getRandomDirection(), 60, () => {
      const block = bot.findBlock({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32
      });
      return block;
    });
    if (!found) {
      tries++;
      bot.chat("Could not find iron ore after exploring. Retrying...");
      continue;
    }
    // Try to mine iron ore
    const ironOreBlock = bot.findBlock({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32
    });
    if (!ironOreBlock) {
      tries++;
      bot.chat("Iron ore block not found after exploration. Retrying...");
      continue;
    }
    await mineBlock(bot, "iron_ore", 1);
    // Update counts
    ironIngotCount = bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
    rawIronCount = bot.inventory.count(mcData.itemsByName["raw_iron"]?.id || -1);
    ironOreCount = bot.inventory.count(mcData.itemsByName["iron_ore"]?.id || -1);
  }
  if (ironIngotCount + rawIronCount + ironOreCount < 3) {
    bot.chat("Failed to find enough iron ore. Cannot craft iron pickaxe.");
    return;
  }

  // 4. Smelt iron ore/raw iron if needed
  ironIngotCount = bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
  let toSmelt = 3 - ironIngotCount;
  if (toSmelt > 0) {
    // Place furnace if not nearby
    let furnaceBlock = bot.findBlock({
      matching: mcData.blocksByName["furnace"].id,
      maxDistance: 4
    });
    if (!furnaceBlock) {
      bot.chat("Placing furnace...");
      try {
        const pos = await tryPlaceItem(bot, "furnace");
        furnaceBlock = bot.blockAt(pos);
      } catch (e) {
        bot.chat("Failed to place furnace nearby.");
        return;
      }
    }
    // Use coal, planks, or logs as fuel
    let fuelName = null;
    const fuelCandidates = ["coal", "spruce_planks", "oak_planks", "birch_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "spruce_log", "oak_log", "birch_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
    for (const fuel of fuelCandidates) {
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
    ironIngotCount = bot.inventory.count(mcData.itemsByName["iron_ingot"].id);
    if (ironIngotCount < 3) {
      bot.chat("Failed to obtain 3 iron ingots.");
      return;
    }
  }

  // 5. Ensure at least 2 sticks
  if (bot.inventory.count(mcData.itemsByName["stick"].id) < 2) {
    // Try to craft sticks from planks
    let plankName = null;
    for (const name of ["spruce_planks", "oak_planks", "birch_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"]) {
      if (bot.inventory.count(mcData.itemsByName[name]?.id || -1) >= 2) {
        plankName = name;
        break;
      }
    }
    if (!plankName) {
      bot.chat("Not enough planks to craft sticks.");
      return;
    }
    bot.chat("Crafting sticks...");
    await craftItem(bot, "stick", 1); // 1 recipe = 4 sticks
  }

  // 6. Place crafting table if not nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    bot.chat("Placing crafting table...");
    try {
      const pos = await tryPlaceItem(bot, "crafting_table");
      craftingTableBlock = bot.blockAt(pos);
    } catch (e) {
      bot.chat("Failed to place crafting table nearby.");
      return;
    }
  }

  // 7. Craft iron pickaxe
  bot.chat("Crafting iron pickaxe...");
  await craftItem(bot, "iron_pickaxe", 1);

  // 8. Confirm
  if (bot.inventory.count(mcData.itemsByName["iron_pickaxe"].id) > 0) {
    bot.chat("Successfully crafted an iron pickaxe!");
  } else {
    bot.chat("Failed to craft an iron pickaxe.");
  }
}