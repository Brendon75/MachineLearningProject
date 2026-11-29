async function eatOneApple(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Check if hunger is full
  if (bot.food === 20) {
    bot.chat("Hunger is already full. No need to eat an apple.");
    return;
  }

  // 2. Check for apple in inventory
  const appleId = mcData.itemsByName["apple"].id;
  const apple = bot.inventory.findInventoryItem(appleId, null);
  if (!apple || apple.count < 1) {
    bot.chat("No apple to eat.");
    return;
  }

  // 3. Equip apple in hand
  try {
    await bot.equip(apple, "hand");
    bot.chat("Equipped apple.");
  } catch (e) {
    bot.chat("Failed to equip apple: " + e.message);
    return;
  }

  // 4. Eat the apple
  try {
    await bot.consume();
    bot.chat("Ate 1 apple.");
  } catch (e) {
    bot.chat("Failed to eat apple: " + e.message);
  }
}