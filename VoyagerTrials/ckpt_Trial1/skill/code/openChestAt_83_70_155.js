async function openChestAt_83_70_155(bot) {
  const Vec3 = require("vec3");
  const chestPosition = new Vec3(83, 70, 155);
  bot.chat("Moving to the chest at (83, 70, 155)...");
  await checkItemInsideChest(bot, chestPosition);
  bot.chat("Chest at (83, 70, 155) opened and closed.");
}