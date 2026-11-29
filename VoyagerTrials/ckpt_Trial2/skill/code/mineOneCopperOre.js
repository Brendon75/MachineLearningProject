async function mineOneCopperOre(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have raw copper or copper ore
  const rawCopperId = mcData.itemsByName["raw_copper"]?.id;
  const copperOreId = mcData.itemsByName["copper_ore"]?.id;
  const hasRawCopper = bot.inventory.findInventoryItem(rawCopperId);
  const hasCopperOre = bot.inventory.findInventoryItem(copperOreId);
  if (hasRawCopper || hasCopperOre) {
    bot.chat("Already have copper in inventory.");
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

  // 3. If no stone pickaxe or better, craft one
  if (!pickaxeName) {
    bot.chat("No stone pickaxe found, crafting one...");

    // a) Ensure at least 3 cobblestone
    const cobblestoneId = mcData.itemsByName["cobblestone"].id;
    let cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
    if (!cobbleItem || cobbleItem.count < 3) {
      bot.chat("Not enough cobblestone, mining more...");
      await mineBlock(bot, "stone", 3 - (cobbleItem ? cobbleItem.count : 0));
    }

    // b) Ensure at least 2 sticks
    const stickId = mcData.itemsByName["stick"].id;
    let stickItem = bot.inventory.findInventoryItem(stickId);
    if (!stickItem || stickItem.count < 2) {
      // Need at least 2 planks to craft 4 sticks
      const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
      let totalPlanks = 0;
      let plankType = null;
      for (const plankName of plankNames) {
        const plankId = mcData.itemsByName[plankName]?.id;
        const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
        if (item && item.count > 0) {
          totalPlanks += item.count;
          if (!plankType) plankType = plankName;
        }
      }
      // If not enough planks, craft from logs
      if (totalPlanks < 2) {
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
        // Craft enough planks to reach 2
        const planksNeeded = Math.ceil((2 - totalPlanks) / 4);
        for (let i = 0; i < planksNeeded; i++) {
          bot.chat(`Crafting 1 ${logType} into planks...`);
          await craftItem(bot, logType.replace("_log", "_planks"), 1);
        }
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
      // Craft sticks at the crafting table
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

    // Craft stone pickaxe
    bot.chat("Crafting stone pickaxe...");
    await craftItem(bot, "stone_pickaxe", 1);
    pickaxeName = "stone_pickaxe";
  }

  // 4. Find a nearby copper_ore block
  let copperOreBlock = bot.findBlock({
    matching: mcData.blocksByName["copper_ore"].id,
    maxDistance: 32
  });
  if (!copperOreBlock) {
    // Explore in a random direction until found
    const dirs = [new Vec3(1, -1, 1), new Vec3(-1, -1, 1), new Vec3(1, -1, -1), new Vec3(-1, -1, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    bot.chat("No copper ore nearby, exploring...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["copper_ore"].id,
        maxDistance: 32
      });
    });
    copperOreBlock = bot.findBlock({
      matching: mcData.blocksByName["copper_ore"].id,
      maxDistance: 32
    });
    if (!copperOreBlock) {
      bot.chat("Could not find copper ore after exploring.");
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

  // 6. Mine 1 copper ore
  bot.chat("Mining 1 copper ore...");
  await mineBlock(bot, "copper_ore", 1);

  // 7. Confirm
  const hasRawCopperAfter = bot.inventory.findInventoryItem(rawCopperId);
  const hasCopperOreAfter = bot.inventory.findInventoryItem(copperOreId);
  if (hasRawCopperAfter || hasCopperOreAfter) {
    bot.chat("Successfully mined copper!");
  } else {
    bot.chat("Attempted to mine copper, but none found in inventory.");
  }
}