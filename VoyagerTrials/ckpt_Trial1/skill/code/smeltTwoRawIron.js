async function smeltTwoRawIron(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Ensure at least 2 raw_iron in inventory
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let rawIron = bot.inventory.findInventoryItem(rawIronId);
  let rawIronCount = rawIron ? rawIron.count : 0;
  if (rawIronCount < 2) {
    // Try to get from chest at feet
    const pos = bot.entity.position.floored();
    bot.chat("Not enough raw iron in inventory, checking chest at feet...");
    await getItemFromChest(bot, pos, {
      "raw_iron": 2 - rawIronCount
    });
    rawIron = bot.inventory.findInventoryItem(rawIronId);
    rawIronCount = rawIron ? rawIron.count : 0;
    if (rawIronCount < 2) {
      bot.chat("Failed to obtain 2 raw iron.");
      return;
    }
  }

  // 2. Ensure a furnace is placed nearby (within 4 blocks)
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });
  if (!furnaceBlock) {
    // Place a furnace next to the bot at a valid position
    const furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
    if (!furnaceItem) {
      bot.chat("No furnace to place.");
      return;
    }
    // Try to find a valid adjacent position to place the furnace
    const base = bot.entity.position.floored();
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    let placed = false;
    for (const offset of offsets) {
      const pos = base.plus(offset);
      const block = bot.blockAt(pos);
      if (block && block.name === "air") {
        try {
          bot.chat(`Placing furnace at (${pos.x}, ${pos.y}, ${pos.z})...`);
          await placeItem(bot, "furnace", pos);
          furnaceBlock = bot.blockAt(pos);
          placed = true;
          break;
        } catch (err) {
          bot.chat(`Failed to place furnace at (${pos.x}, ${pos.y}, ${pos.z}): ${err.message}`);
        }
      }
    }
    if (!placed) {
      bot.chat("Could not find a valid position to place the furnace.");
      return;
    }
  }

  // 3. Choose a fuel: oak_planks > oak_log > stick
  let fuelName = null;
  if (bot.inventory.findInventoryItem(mcData.itemsByName["oak_planks"].id, null, 2)) {
    fuelName = "oak_planks";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["oak_log"].id, null, 2)) {
    fuelName = "oak_log";
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["stick"].id, null, 4)) {
    fuelName = "stick";
  } else {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }

  // 4. Smelt 2 raw iron using the chosen fuel
  bot.chat(`Smelting 2 raw iron using ${fuelName} as fuel...`);
  await smeltItem(bot, "raw_iron", fuelName, 2);

  // 5. Confirm iron_ingot in inventory
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const ironIngot = bot.inventory.findInventoryItem(ironIngotId);
  if (ironIngot && ironIngot.count >= 2) {
    bot.chat("Successfully smelted 2 raw iron into iron ingots!");
  } else {
    bot.chat("Failed to smelt 2 raw iron.");
  }
}