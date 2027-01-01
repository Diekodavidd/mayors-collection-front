/* The longer pieces of writing on the homepage, kept together so they are easy to change. */
const BAG = ['Fill your bag', 'Pick your pieces and sizes, then tap “Order on WhatsApp”.'];

export const WAYS = {
  lagos: {
    tab: 'I’m in Lagos',
    promise: 'Order on WhatsApp and pay when it reaches you.',
    steps: [
      BAG,
      ['Chat with us', 'Your order arrives already written. We confirm it and agree delivery.'],
      ['Pay at your door', 'Nothing to pay until it’s in your hands.'],
    ],
  },
  else: {
    tab: 'Outside Lagos',
    promise: 'We send to all 36 states and Abuja. Everything is arranged on WhatsApp.',
    steps: [
      BAG,
      ['Chat and pay', 'We confirm your order, the delivery fee and how to pay.'],
      ['It gets to you', 'We send it out, and you can reach us in the same chat.'],
    ],
  },
};

export const questions = (dealOn) => [
  ['How do I order?', 'Put what you want in your bag and tap “Order on WhatsApp”. Your list opens as a message to us, already written. Press send, and we’ll sort out delivery and payment with you there.'],
  ['How heavy is 350gsm?', 'It’s the weight of the fabric per square metre. Most everyday tees sit under 200, so 350 feels thick, hangs straight and holds its shape.'],
  ['Which sizes do you carry?', 'XL, 2XL and 3XL. If you’re between two or not sure how one fits, send us your usual size on WhatsApp and we’ll tell you.'],
  ...(dealOn ? [['Does the two-tee price apply by itself?', 'Yes. Put any two ₦12,000 pieces in your bag and the total changes on its own.']] : []),
  ['How much is delivery?', 'It depends on where you are, so we agree the fee with you on WhatsApp before we send anything.'],
];
