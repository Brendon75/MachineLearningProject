async function mineThreeIronOre(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have at least 3 iron ore or raw iron
  const ironOreId = mcData.itemsByName["iron_ore"].id;
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let ironOreItem = bot.inventory.findInventoryItem(ironOreId);
  let rawIronItem = bot.inventory.findInventoryItem(rawIronId);
  let ironCount = (ironOreItem ? ironOreItem.count : 0) + (rawIronItem ? rawIronItem.count : 0);
  if (ironCount >= 3) {
    bot.chat("Already have at least 3 iron ore or raw iron.");
    return;
  }

  // 2. Check for stone pickaxe or better
  const pickaxeNames = ["stone_pickaxe", "iron_pickaxe", "diamond_pickaxe", "netherite_pickaxe", "golden_pickaxe"];
  let pickaxeName = null;
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      pickaxeName = name;
      break;
    }
  }
  // If not, craft stone pickaxe
  if (!pickaxeName) {
    bot.chat("No stone pickaxe found, crafting one...");
    // Ensure at least 3 cobblestone
    const cobblestoneId = mcData.itemsByName["cobblestone"].id;
    let cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
    if (!cobbleItem || cobbleItem.count < 3) {
      bot.chat("Not enough cobblestone, mining more...");
      await mineBlock(bot, "stone", 3 - (cobbleItem ? cobbleItem.count : 0));
    }
    // Ensure at least 2 sticks
    const stickId = mcData.itemsByName["stick"].id;
    let stickItem = bot.inventory.findInventoryItem(stickId);
    if (!stickItem || stickItem.count < 2) {
      // Craft sticks from planks if needed
      const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
      let plankType = null;
      for (const plankName of plankNames) {
        const plankId = mcData.itemsByName[plankName]?.id;
        const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
        if (item && item.count >= 2) {
          plankType = plankName;
          break;
        }
      }
      // If not enough planks, craft from logs
      if (!plankType) {
        const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
        let logType = null;
        for (const logName of logNames) {
          const logId = mcData.itemsByName[logName]?.id;
          const item = logId ? bot.inventory.findInventoryItem(logId) : null;
          if (item && item.count > 0) {
            logType = logName;
            break;
          }
        }
        if (!logType) {
          bot.chat("No logs available to craft planks for sticks.");
          return;
        }
        bot.chat(`Crafting 1 ${logType} into planks...`);
        await craftItem(bot, logType.replace("_log", "_planks"), 1);
        plankType = logType.replace("_log", "_planks");
      }
      // Place crafting table if not nearby
      let craftingTableBlock = bot.findBlock({
        matching: mcData.blocksByName["crafting_table"].id,
        maxDistance: 4
      });
      if (!craftingTableBlock) {
        const craftingTableId = mcData.itemsByName["crafting_table"].id;
        const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
        if (!craftingTableItem) {
          bot.chat("No crafting table available to place.");
          return;
        }
        const pos = bot.entity.position.offset(1, 0, 0);
        bot.chat("Placing crafting table...");
        await placeItem(bot, "crafting_table", pos);
        craftingTableBlock = bot.blockAt(pos);
      }
      bot.chat("Crafting sticks from planks...");
      await craftItem(bot, "stick", 1);
      stickItem = bot.inventory.findInventoryItem(stickId);
      if (!stickItem || stickItem.count < 2) {
        bot.chat("Failed to craft enough sticks.");
        return;
      }
    }
    // Place crafting table if not nearby (again, in case it was not placed above)
    let craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 4
    });
    if (!craftingTableBlock) {
      const craftingTableId = mcData.itemsByName["crafting_table"].id;
      const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
      if (!craftingTableItem) {
        bot.chat("No crafting table available to place.");
        return;
      }
      const pos = bot.entity.position.offset(1, 0, 0);
      bot.chat("Placing crafting table...");
      await placeItem(bot, "crafting_table", pos);
      craftingTableBlock = bot.blockAt(pos);
    }
    bot.chat("Crafting stone pickaxe...");
    await craftItem(bot, "stone_pickaxe", 1);
    pickaxeName = "stone_pickaxe";
  }

  // 3. Search for iron ore blocks nearby
  let needed = 3 - ironCount;
  let ironOreBlocks = bot.findBlocks({
    matching: block => block.name === "iron_ore",
    maxDistance: 32,
    count: needed
  });

  // 4. If not enough, explore until enough are found
  if (ironOreBlocks.length < needed) {
    bot.chat("Not enough iron ore nearby, exploring...");
    // Pick a random underground direction
    const dirs = [new Vec3(1, -1, 1), new Vec3(-1, -1, 1), new Vec3(1, -1, -1), new Vec3(-1, -1, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: block => block.name === "iron_ore",
        maxDistance: 32,
        count: needed
      });
      return found.length >= needed ? found : null;
    });
    // Try to find again
    ironOreBlocks = bot.findBlocks({
      matching: block => block.name === "iron_ore",
      maxDistance: 32,
      count: needed
    });
    if (ironOreBlocks.length < needed) {
      bot.chat("Could not find enough iron ore after exploring.");
      return;
    }
  }

  // 5. Equip stone pickaxe
  const pickaxeItem = bot.inventory.findInventoryItem(mcData.itemsByName[pickaxeName].id);
  if (pickaxeItem) {
    await bot.equip(pickaxeItem, "hand");
  } else {
    bot.chat("Failed to find stone pickaxe in inventory after crafting.");
    return;
  }

  // 6. Mine the required number of iron ore blocks
  bot.chat(`Mining ${needed} iron ore blocks...`);
  await mineBlock(bot, "iron_ore", needed);

  // 7. Confirm and chat result
  ironOreItem = bot.inventory.findInventoryItem(ironOreId);
  rawIronItem = bot.inventory.findInventoryItem(rawIronId);
  ironCount = (ironOreItem ? ironOreItem.count : 0) + (rawIronItem ? rawIronItem.count : 0);
  if (ironCount >= 3) {
    bot.chat("Successfully mined at least 3 iron ore!");
  } else {
    bot.chat("Attempted to mine iron ore, but inventory does not show 3 iron ore.");
  }
}