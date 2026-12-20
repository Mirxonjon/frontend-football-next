/**
 * Video lessons section: /training, /training/[id], /lessons/[id], its menu item, home blocks and
 * sitemap entry. Switched off for now at the owner's request; `true` brings all of it back as it was.
 */
export const TRAINING_ENABLED: boolean = false;

/**
 * Library catalogue: /books, its menu item, home blocks and sitemap entry. Switched off until real
 * books are uploaded; `true` brings it back. /me/books and /books/[id] stay open for book owners.
 */
export const BOOKS_ENABLED: boolean = false;

/**
 * Masterclasses: /masterclass, /masterclass/[id], the menu item, home slider and sitemap entry.
 * Switched off until the first one is published; `true` brings them back.
 */
export const MASTERCLASS_ENABLED: boolean = false;

/** "Kurslar" menu link to the separate LMS site. Off while that site answers with a server error. */
export const COURSES_ENABLED: boolean = false;
