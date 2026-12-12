// Legal copy shown in the app. It describes what the app really collects; have counsel review it, and set
// EXPO_PUBLIC_LEGAL_ENTITY / EXPO_PUBLIC_PRIVACY_EMAIL for the organisation operating the app.
const ENTITY = process.env.EXPO_PUBLIC_LEGAL_ENTITY || 'the Municipality of Indang, Cavite';
const EMAIL = process.env.EXPO_PUBLIC_PRIVACY_EMAIL;
const CONTACT = EMAIL ? `Email ${EMAIL}.` : 'Contact the Municipal Hall of Indang.';

export const PRIVACY = {
  title: 'Privacy policy',
  intro: `One Indang is operated by ${ENTITY}. This explains what the app collects, why, and your choices, in line with the Data Privacy Act of 2012 (RA 10173).`,
  sections: [
    { heading: 'What we collect', body: [
      'Account: your name, email address, mobile number and password (stored as a secure hash, never in plain text).',
      'Orders: what you ordered, your delivery address and note, payment method, and order status.',
      'Location: only while you use Transport or the map, to work out a route and fare. It is sent to our maps service for that request and is not stored.',
      'Search text you type into place search is sent to our maps service to return suggestions.',
      'Your profile photo stays on your phone.',
    ] },
    { heading: 'Why we use it', body: [
      'To create and secure your account, deliver the orders you place, show your order updates, and calculate fares.',
      'We do not sell your data and do not use it for advertising.',
    ] },
    { heading: 'Who handles it', body: [
      'Supabase hosts accounts and orders. Cloudflare delivers app content and relays map requests. Google Maps provides place search and routes. Each receives only what is needed for its part.',
    ] },
    { heading: 'How long we keep it', body: [
      'Account and order data are kept until you delete your account. Deleting your account removes your profile and your orders.',
    ] },
    { heading: 'Your rights', body: [
      'You may ask to see, correct or delete your data, object to its use, and complain to the National Privacy Commission.',
      'You can edit your name and phone in Profile, and delete your account in Profile > Delete account.',
      CONTACT,
    ] },
  ],
};

export const TERMS = {
  title: 'Terms of use',
  intro: `By using One Indang you agree to these terms. The app is provided by ${ENTITY}.`,
  sections: [
    { heading: 'Using the app', body: [
      'Give accurate information and keep your password private. You are responsible for activity on your account.',
      'Do not misuse the app, attempt to disrupt it, or place orders you do not intend to receive and pay for.',
    ] },
    { heading: 'Food orders', body: [
      'Restaurants are independent businesses. Prices, fees and availability are set in the app and may change.',
      'Payment is cash on delivery for now. You may cancel an order while it is still being prepared.',
    ] },
    { heading: 'Information and fares', body: [
      'Service guides, office details, hotlines and fares are provided for convenience and may change. Confirm with the office concerned for official requirements. In an emergency, call 911.',
      'Fare results are estimates based on distance and official rate tables.',
    ] },
    { heading: 'Changes and contact', body: [
      'We may update these terms; continued use means you accept the update.',
      CONTACT,
    ] },
  ],
};
