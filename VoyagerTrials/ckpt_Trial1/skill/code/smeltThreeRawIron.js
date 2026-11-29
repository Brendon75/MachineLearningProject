async function smeltThreeRawIron(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Step 1: Ensure at least 3 raw_iron in inventory
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let rawIron = bot.inventory.findInventoryItem(rawIronId);
  let rawIronCount = rawIron ? rawIron.count : 0;
  if (rawIronCount < 3) {
    bot.chat(`Only have ${rawIronCount} raw iron, need to mine more...`);
    // Mine enough iron ore to reach 3 raw_iron
    const toMine = 3 - rawIronCount;
    // Equip stone or better pickaxe if available
    const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
    const ironPickaxeId = mcData.itemsByName["iron_pickaxe"]?.id;
    let pickaxe = bot.inventory.findInventoryItem(stonePickaxeId) || (ironPickaxeId ? bot.inventory.findInventoryItem(ironPickaxeId) : null);
    if (!pickaxe) {
      bot.chat("No stone or better pickaxe available to mine iron ore.");
      return;
    }
    await bot.equip(pickaxe, "hand");
    // Find or explore for iron ore
    let found = bot.findBlocks({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32,
      count: toMine
    });
    if (found.length < toMine) {
      bot.chat("Exploring to find more iron ore...");
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      await exploreUntil(bot, dir, 60, () => {
        const blocks = bot.findBlocks({
          matching: mcData.blocksByName["iron_ore"].id,
          maxDistance: 32,
          count: toMine
        });
        return blocks.length >= toMine ? blocks : null;
      });
    }
    await mineBlock(bot, "iron_ore", toMine);
    rawIron = bot.inventory.findInventoryItem(rawIronId);
    rawIronCount = rawIron ? rawIron.count : 0;
    if (rawIronCount < 3) {
      bot.chat("Failed to obtain enough raw iron.");
      return;
    }
  }

  // Step 2: Ensure a furnace is placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });
  if (!furnaceBlock) {
    // Check for furnace in inventory, craft if needed
    const furnaceId = mcData.itemsByName["furnace"].id;
    let furnaceItem = bot.inventory.findInventoryItem(furnaceId);
    if (!furnaceItem) {
      // Craft furnace if enough cobblestone
      const cobblestoneId = mcData.itemsByName["cobblestone"].id;
      const cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
      if (!cobbleItem || cobbleItem.count < 8) {
        bot.chat("Not enough cobblestone to craft a furnace.");
        return;
      }
      // Place crafting table if not already placed nearby
      let craftingTableBlock = bot.findBlock({
        matching: mcData.blocksByName["crafting_table"].id,
        maxDistance: 4
      });
      if (!craftingTableBlock) {
        const pos = bot.entity.position.offset(1, 0, 0);
        bot.chat("Placing crafting table...");
        await placeItem(bot, "crafting_table", pos);
      }
      bot.chat("Crafting furnace...");
      await craftItem(bot, "furnace", 1);
      furnaceItem = bot.inventory.findInventoryItem(furnaceId);
      if (!furnaceItem) {
        bot.chat("Failed to craft furnace.");
        return;
      }
    }
    // Place furnace next to bot
    const furnacePos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", furnacePos);
    furnaceBlock = bot.blockAt(furnacePos);
  }

  // Step 3: Ensure enough fuel for 3 smelts
  // Fuel priority: coal > charcoal > oak_planks > birch_planks > oak_log > birch_log > stick
  const fuelOptions = ["coal", "charcoal", "oak_planks", "birch_planks", "oak_log", "birch_log", "stick"];
  let fuelName = null;
  let fuelCount = 0;
  for (const name of fuelOptions) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
    if (item && item.count > 0) {
      fuelName = name;
      fuelCount = item.count;
      break;
    }
  }
  if (!fuelName) {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }
  // Check if enough units of fuel for 3 smelts
  // Coal/charcoal/planks/logs: 1 per smelt, sticks: 2 per smelt
  let neededFuel = 3;
  if (fuelName === "stick") {
    neededFuel = 6; // 2 sticks per smelt
    if (fuelCount < neededFuel) {
      bot.chat("Not enough sticks to smelt 3 raw iron.");
      return;
    }
  } else {
    if (fuelCount < neededFuel) {
      bot.chat(`Not enough ${fuelName} to smelt 3 raw iron.`);
      return;
    }
  }

  // Step 4: Smelt 3 raw iron
  bot.chat(`Smelting 3 raw iron using ${fuelName} as fuel...`);
  await smeltItem(bot, "raw_iron", fuelName, 3);

  // Step 5: Confirm iron_ingot in inventory
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const ironIngot = bot.inventory.findInventoryItem(ironIngotId);
  if (ironIngot && ironIngot.count >= 3) {
    bot.chat("Successfully smelted 3 raw iron into iron ingots!");
  } else {
    bot.chat("Failed to smelt 3 raw iron.");
  }
}