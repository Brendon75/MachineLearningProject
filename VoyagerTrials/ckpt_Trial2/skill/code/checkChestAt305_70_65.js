async function checkChestAt305_70_65(bot) {
  const Vec3 = require('vec3');
  bot.chat("Heading to chest at (305, 70, 65) to check its contents...");
  await checkItemInsideChest(bot, new Vec3(305, 70, 65));
  bot.chat("Checked the items inside the chest at (305, 70, 65).");
}