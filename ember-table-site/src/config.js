// Everything a restaurant owner might want changed lives here.
export const site = {
  name: 'Ember Table',
  tagline: 'Three kitchens, one table. Order from all of them at once.',
  hours: '12 PM TO 12 AM, EVERY DAY',
  address: '[SAMPLE ADDRESS], NEAR GHATKOPAR STATION',
  phone: '+91 [YOUR NUMBER]',
  credit: 'DEMO DESIGN BY IAMBEY0ND. PRICES AND DISHES ARE SAMPLES.',
  tasting: { price: 1499 },
};

export const fires = {
  in: { desc: 'Clay-oven paneer and veg kebabs, slow dals and gravies, and breads out of the tandoor every few minutes.', tint: [1.0, 0.36, 0.12, 1.0, 0.7, 0.28] },
  ch: { desc: 'Flames over the rim, tossed in seconds: hakka noodles, dry chilli and burnt-garlic rice.', tint: [1.0, 0.55, 0.1, 1.0, 0.86, 0.34] },
  it: { desc: 'Thin-crust pizzas from a hot stone oven, with fresh pasta and risotto finished at the table.', tint: [0.94, 0.22, 0.2, 1.0, 0.62, 0.3] },
};

export const heat = {
  names: ['No heat', 'Mild', 'Medium', 'Hot'],
  lines: [
    'Only dishes with no chilli at all.',
    'A little warmth, nothing that bites back.',
    'Proper spice, but you can still talk.',
    'Everything on the menu, including the dry chilli and arrabbiata.',
  ],
};

// cu = cuisine tab, jain = can be made without onion, garlic or roots
export const dishes = [
  { c: 'INDIAN', cu: 'Indian', name: 'Paneer butter masala', price: 340, jain: false, heat: 1, desc: 'Charred paneer in tomato and butter gravy' },
  { c: 'INDIAN', cu: 'Indian', name: 'Paneer tikka angara', price: 360, jain: true, heat: 2, desc: 'Smoked paneer, peppers, mint chutney' },
  { c: 'INDIAN', cu: 'Indian', name: 'Dal makhani', price: 290, jain: true, heat: 1, desc: 'Black lentils simmered overnight' },
  { c: 'INDIAN', cu: 'Indian', name: 'Hyderabadi veg biryani', price: 320, jain: false, heat: 2, desc: 'Basmati, saffron, raita on the side' },
  { c: 'CHINESE', cu: 'Chinese', name: 'Chilli paneer, dry', price: 310, jain: false, heat: 3, desc: 'Wok-tossed, peppers and spring onion' },
  { c: 'CHINESE', cu: 'Chinese', name: 'Veg manchurian, dry', price: 280, jain: false, heat: 2, desc: 'Crisp cabbage and carrot dumplings, garlic soy' },
  { c: 'CHINESE', cu: 'Chinese', name: 'Burnt garlic fried rice', price: 260, jain: false, heat: 1, desc: 'Smoky wok rice, spring onion' },
  { c: 'CHINESE', cu: 'Chinese', name: 'Veg hakka noodles', price: 240, jain: false, heat: 1, desc: 'Thin noodles, cabbage, carrot, soy' },
  { c: 'ITALIAN', cu: 'Italian', name: 'Margherita pizza', price: 380, jain: true, heat: 0, desc: 'Thin crust, tomato, fresh mozzarella, basil' },
  { c: 'ITALIAN', cu: 'Italian', name: 'Penne arrabbiata', price: 340, jain: false, heat: 3, desc: 'Spicy tomato, garlic, chilli flakes' },
  { c: 'ITALIAN', cu: 'Italian', name: 'Broccoli alfredo', price: 360, jain: false, heat: 0, desc: 'Fettuccine, cream, parmesan, charred broccoli' },
  { c: 'ITALIAN', cu: 'Italian', name: 'Truffle mushroom risotto', price: 460, jain: false, heat: 0, desc: 'Arborio, wild mushrooms, parmesan' },
];

export const tastingRows = [
  ['Smoked beetroot, burrata', 'OVEN'],
  ['Wok chilli paneer', 'WOK'],
  ['Tandoori paneer and pineapple', 'TANDOOR'],
  ['Dal makhani, naan', 'TANDOOR'],
  ['Baked rasmalai tart', 'OVEN'],
];

export const slots = ['12:30', '1:30', '2:30', '7:00', '8:00', '9:00', '10:00'];
