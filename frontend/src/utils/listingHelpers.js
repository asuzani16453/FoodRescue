const DEFAULT_IMAGE = '/images/food-rescue.svg';
const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;

export function getFormValues(listing) {
  const attributes = listing?.attributes;

  return {
    title: listing?.title ?? '',
    description: listing?.description ?? '',
    categoryId: listing?.categoryId ?? '',
    price: listing ? (listing.price / 100).toFixed(2) : '',
    originalPrice: listing ? (attributes.originalPrice / 100).toFixed(2) : '',
    quantity: listing ? String(listing.quantity) : '1',
    status: listing?.status ?? 'active',
    pickupLocation: attributes?.pickupLocation ?? '',
    dietaryTags: attributes?.dietaryTags.join(', ') ?? '',
    allergens: attributes?.allergens.join(', ') ?? ''
  };
}

function toList(text) {
  const items = text
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(Boolean);

  return [...new Set(items)];
}

export function validateListing(values) {
  const errors = {};
  const title = values.title.trim();

  if (title.length < 3 || title.length > 120) {
    errors.title = 'Title must be 3–120 characters.';
  }
  if (!values.description.trim()) {
    errors.description = 'Description is required.';
  }
  if (!values.categoryId) {
    errors.categoryId = 'Choose a category.';
  }
  if (!MONEY_PATTERN.test(values.price)) {
    errors.price = 'Enter a price such as 4.50.';
  }
  if (!MONEY_PATTERN.test(values.originalPrice)) {
    errors.originalPrice = 'Enter a price such as 9.00.';
  } else if (Number(values.originalPrice) <= Number(values.price)) {
    errors.originalPrice = 'Original price must be higher than the discounted price.';
  }
  if (!Number.isInteger(Number(values.quantity)) || Number(values.quantity) < 1) {
    errors.quantity = 'Quantity must be a whole number of at least 1.';
  }
  if (!values.pickupLocation.trim()) {
    errors.pickupLocation = 'Pickup location is required.';
  }

  return errors;
}

export function toRequestBody(values, listing) {
  const body = {
    title: values.title.trim(),
    description: values.description.trim(),
    categoryId: values.categoryId,
    price: Math.round(Number(values.price) * 100),
    quantity: Number(values.quantity),
    attributes: {
      originalPrice: Math.round(Number(values.originalPrice) * 100),
      pickupLocation: values.pickupLocation.trim(),
      dietaryTags: toList(values.dietaryTags),
      allergens: toList(values.allergens)
    }
  };

  // Status and image are only set for new listings. Editing keeps them.
  if (!listing) {
    body.status = values.status;
    body.images = [DEFAULT_IMAGE];
  }

  return body;
}

export function getListingErrorMessage(error) {
  if (error.code === 'ACTIVE_TRANSACTIONS_EXIST') {
    return 'This listing has reservations, so this change is not allowed.';
  }
  if (error.code === 'AVAILABILITY_EXPIRED') {
    return 'The pickup window has expired. Create a new listing for a new batch.';
  }
  if (error.code === 'LISTING_INACTIVE') {
    return 'Archived listings cannot be changed.';
  }
  if (error.code === 'FORBIDDEN') {
    return 'You can only change your own listings.';
  }
  return error.message;
}
