async function eatOneApple(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if hunger is full
  if (bot.food === 20) {
    bot.chat("Hunger is already full. No need to eat an apple.");
    return;
  }

  // 2. Check for apple in inventory
  const appleId = mcData.itemsByName["apple"].id;
  let apple = bot.inventory.findInventoryItem(appleId, null);

  // 3. If not, get apple from chest at (305, 70, 65)
  if (!apple || apple.count < 1) {
    bot.chat("No apple in inventory, retrieving from chest...");
    const chestPos = new Vec3(305, 70, 65);
    await getItemFromChest(bot, chestPos, {
      "apple": 1
    });
    apple = bot.inventory.findInventoryItem(appleId, null);
    if (!apple || apple.count < 1) {
      bot.chat("Failed to retrieve apple from chest.");
      return;
    }
  }

  // 4. Equip apple in hand
  try {
    await bot.equip(apple, "hand");
    bot.chat("Equipped apple.");
  } catch (e) {
    bot.chat("Failed to equip apple: " + e.message);
    return;
  }

  // 5. Eat the apple
  try {
    await bot.consume();
    bot.chat("Ate 1 apple.");
  } catch (e) {
    bot.chat("Failed to eat apple: " + e.message);
  }
}