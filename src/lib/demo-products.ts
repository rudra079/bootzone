// Stable, read-only sample catalogue for deployments without persistent storage.
export const demoProducts = [
  ['Urban Glide Sneakers','Men','Sneakers',1499,2499,'shoe-white.png'],
  ['Velocity Knit Running Shoes','Men','Running',1799,2999,'shoe-black.png'],
  ['Court Classic Sneakers','Unisex','Sneakers',1599,2599,'shoe-green.png'],
  ['Cloud Walk Running Shoes','Women','Running',1699,2799,'shoe-pink.png'],
  ['Street Motion Sneakers','Women','Sneakers',1399,2299,'shoe-white.png'],
  ['Everyday Pace Trainers','Men','Running',1899,2999,'shoe-black.png'],
  ['Retro Club Sneakers','Unisex','Sneakers',1499,2499,'shoe-green.png'],
  ['Soft Step Trainers','Women','Running',1599,2699,'shoe-pink.png'],
].map(([name,audience,category,price,comparePrice,image],index)=>({id:`demo-${index+1}`,name,audience,category,price,comparePrice,quantity:12,image:`/images/${image}`}));
