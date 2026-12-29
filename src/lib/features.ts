/**
 * Video lessons section: /training, /training/[id], /lessons/[id], its menu item, home blocks and
 * sitemap entry. Switched off for now at the owner's request; `true` brings all of it back as it was.
 */
export const TRAINING_ENABLED: boolean = false;

/**
 * Library catalogue: /books, its menu item, home blocks and sitemap entry. `false` hides it; /me/books
 * and /books/[id] stay open for book owners either way.
 */
export const BOOKS_ENABLED: boolean = true;

/**
 * Masterclasses. `false`: the menu item is hidden, /masterclass says "in progress", and the single pages,
 * home slider and sitemap entry are off. Turn on with the first published masterclass.
 */
export const MASTERCLASS_ENABLED: boolean = false;

/**
 * "Kurslar" = the separate LMS site. `false`: the menu item opens /courses, which says "in progress"
 * (the LMS answered with a server error). `true`: straight to the LMS.
 */
export const COURSES_ENABLED: boolean = false;
export const COURSES_URL = "https://lms.coaching-center.uz";

/** "Market" = the separate shop site. `false`: the menu item opens /market, which says "in progress". `true`: straight to the shop. */
export const MARKET_ENABLED: boolean = false;
export const MARKET_URL = "https://market.coaching-center.uz";
