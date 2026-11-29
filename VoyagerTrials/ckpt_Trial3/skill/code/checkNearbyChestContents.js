async function checkNearbyChestContents(bot) {
  const Vec3 = require("vec3");
  // Chest position from the environment
  const chestPosition = new Vec3(-368, 65, -145);
  bot.chat("Moving to the nearby chest to check its contents...");
  await checkItemInsideChest(bot, chestPosition);
  bot.chat("Checked the contents of the nearby chest.");
}