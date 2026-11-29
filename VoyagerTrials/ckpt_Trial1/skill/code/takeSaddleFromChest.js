async function takeSaddleFromChest(bot) {
  const Vec3 = require("vec3");
  const chestPosition = new Vec3(83, 39, 162);
  bot.chat("Taking saddle from chest...");
  await getItemFromChest(bot, chestPosition, {
    "saddle": 1
  });
  bot.chat("Saddle taken from chest.");
}