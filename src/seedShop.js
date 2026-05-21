const ShopItem = require('./models/ShopItem');

module.exports = async () => {
  const count = await ShopItem.countDocuments();
  if (count > 0) return;

  await ShopItem.insertMany([
    { name: 'Bonus EZZ 10€',        description: 'Crédit de jeu de 10€ sur ton compte EZZ.Casino',        category: 'bonus',      cost: 500,  stock: -1,  image: '💰', featured: true  },
    { name: 'Bonus EZZ 25€',        description: 'Crédit de jeu de 25€ sur ton compte EZZ.Casino',        category: 'bonus',      cost: 1200, stock: -1,  image: '💎', featured: true  },
    { name: 'Free Spins x50',       description: '50 tours gratuits sur slot au choix (EZZ)',              category: 'bonus',      cost: 800,  stock: -1,  image: '🎰', featured: false },
    { name: 'Cash Out 20€',         description: 'Virement direct de 20€ sur ton compte (sous 48h)',       category: 'cash',       cost: 2000, stock: 10,  image: '💸', featured: true  },
    { name: 'Cash Out 50€',         description: 'Virement direct de 50€ sur ton compte (sous 48h)',       category: 'cash',       cost: 5000, stock: 5,   image: '🏦', featured: false },
    { name: 'Shoutout Discord',     description: 'Mise en avant dans le Discord PRTheory pendant 7 jours', category: 'experience', cost: 300,  stock: -1,  image: '📣', featured: false },
    { name: 'Apparaître en live',   description: 'On mentionne ton pseudo en live sur Rumble',             category: 'experience', cost: 600,  stock: -1,  image: '📺', featured: false },
    { name: 'Rôle VIP Discord',     description: 'Rôle VIP permanent sur le serveur Discord',              category: 'experience', cost: 1500, stock: -1,  image: '👑', featured: true  },
    { name: 'Goodies PRTheory',     description: 'Pack goodies (casquette + stickers) expédié chez toi',  category: 'merch',      cost: 3000, stock: 20,  image: '🎁', featured: false },
    { name: 'Session coaching',     description: 'Session 1h avec PRTheory : stratégie casino / gestion bankroll', category: 'experience', cost: 5000, stock: 3, image: '🎓', featured: true },
  ]);

  console.log('🛍️  Shop items seeded');
};
