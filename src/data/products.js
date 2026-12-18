export const NAV_LINKS = [
  { label: 'New Collection', href: '/collection/new-collection' },
  { label: 'Shirts', href: '/collection/shirts' },
  { label: 'Polos', href: '/collection/polos' },
  { label: 'Knitwear', href: '/collection/knitwear' },
  { label: 'About', href: '/about' },
];

export const PRODUCTS = [
  {
    id: 'classic-burgundy-polo',
    name: 'Classic Burgundy Polo',
    category: 'Polos',
    color: 'Burgundy',
    colorHex: '#54171D',
    mrp: 1999,
    price: 1299,
    currency: '₹',
    backgroundGradient: {
      top: '#54171D',
      mid: '#762C3D',
      bottom: '#B66C89',
    },
    typographyText: 'POLO SHIRT',
    image: '/assets/products/burgundy-polo-front.png',
    rotationFrames: [
      '/assets/products/burgundy-polo-front.png',
      '/assets/products/burgundy-polo-side-right.png',
      '/assets/products/burgundy-polo-back.png',
      '/assets/products/burgundy-polo-side-left.png',
    ],
    modelPath: '/assets/products/models/burgundy-polo.glb',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    rating: 4.8,
    reviews: 84,
    isNew: true,
    description:
      'Fine-gauge 100% combed cotton piqué with a structured ribbed collar and tonal two-button placket.',
  },
  {
    id: 'forest-rugby-polo',
    name: 'Forest Stripe Rugby Polo',
    category: 'Knitwear',
    color: 'Forest Green',
    colorHex: '#16281F',
    mrp: 2499,
    price: 1899,
    currency: '₹',
    backgroundGradient: {
      top: '#16281F',
      mid: '#2D4B3B',
      bottom: '#8B9D89',
    },
    typographyText: 'RUGBY POLO',
    image: '/assets/products/rugby-polo-front.png',
    rotationFrames: [
      '/assets/products/rugby-polo-front.png',
      '/assets/products/rugby-polo-side-right.png',
      '/assets/products/rugby-polo-back.png',
      '/assets/products/rugby-polo-side-left.png',
    ],
    modelPath: '/assets/products/models/rugby-polo.glb',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    rating: 4.8,
    reviews: 84,
    isNew: true,
    description:
      'Heavyweight brushed cotton rugby knit in deep forest green and ecru stripes with ribbed cuffs and contrast collar.',
  },
];

export const HERO_PRODUCT_ID = 'classic-burgundy-polo';

export function getHeroProduct() {
  return PRODUCTS.find((product) => product.id === HERO_PRODUCT_ID) || PRODUCTS[0];
}

export function formatPrice(amount, currency = '₹') {
  return `${currency}${Number(amount).toLocaleString('en-IN')}`;
}

export function getDiscountPercent(mrp, price) {
  if (!mrp || !price || Number(mrp) <= Number(price)) return 0;
  return Math.round(((Number(mrp) - Number(price)) / Number(mrp)) * 100);
}
