/* ================================================================
   AKHIL YELDANDI — GALLERY DATA
   ================================================================

   THIS IS THE ONLY FILE YOU NEED TO EDIT WHEN YOU ADD PHOTOS.
   Never touch index.html or style.css for gallery changes.

   ── HOW TO ADD A NEW PHOTO ──────────────────────────────────────
   Find the right category below and add one line to its photos[]:

     { src: 'Images/wedding/newphoto.jpg', alt: 'Wedding Photography' },

   ── HOW TO ADD A NEW CATEGORY ───────────────────────────────────
   Copy this block and paste it at the bottom of galleryConfig:

     {
         key:   'mycategory',          // unique ID, no spaces
         title: 'My Category',         // displayed name
         icon:  '📷',                  // emoji shown on card
         cover: 'Images/myfolder/firstphoto.jpg',   // card thumbnail
         photos: [
             { src: 'Images/myfolder/photo1.jpg', alt: 'My Category' },
             { src: 'Images/myfolder/photo2.jpg', alt: 'My Category' },
         ]
     },

   ── HOW TO ADD SUB-FOLDERS TO A CATEGORY ────────────────────────
   Replace photos[] with subfolders[]. Each sub-folder has its own
   title, icon, cover, and photos[]:

     {
         key:   'wedding',
         title: 'Wedding Photography',
         icon:  '📸',
         cover: 'Images/wedding/bride/bride1.jpg',
         subfolders: [
             {
                 title: 'Bride',
                 icon:  '👰',
                 cover: 'Images/wedding/bride/bride1.jpg',
                 photos: [
                     { src: 'Images/wedding/bride/bride1.jpg', alt: 'Bride' },
                     { src: 'Images/wedding/bride/bride2.jpg', alt: 'Bride' },
                 ]
             },
             {
                 title: 'Groom',
                 icon:  '🤵',
                 cover: 'Images/wedding/groom/groom1.jpg',
                 photos: [
                     { src: 'Images/wedding/groom/groom1.jpg', alt: 'Groom' },
                 ]
             },
         ]
     },

   ── RULES ────────────────────────────────────────────────────────
   • A category can have EITHER photos[] OR subfolders[] — not both.
   • cover: is the thumbnail for the card. If you leave it out,
     the first item in photos[] is used automatically.
   • File paths are relative to index.html (e.g. Images/wedding/file.jpg)
   • File names are case-sensitive on Mac/Linux.
     'Photo.JPG' and 'photo.jpg' are different files.
   ================================================================ */

const galleryConfig = [

    /* ── WEDDING PHOTOGRAPHY ──────────────────────────────────── */
    {
        key:   'wedding',
        title: 'Wedding Photography',
        icon:  '📸',
        cover: 'Images/wedding/0N5A7598.jpg',
        // ↓ To add sub-folders (Bride, Groom, Reception etc.),
        //   delete photos[] below and add subfolders[] instead.
        //   See the HOW TO ADD SUB-FOLDERS section above.
        photos: [
            { src: 'Images/wedding/0N5A7598.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/0N5A8469.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/0N5A8579.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/0N5A8601.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/0N5A8612.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/0N5A9090.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC00384 copy.jpg', alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC00513 copy.jpg', alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC05918.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC06016.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC06058.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC06279.jpg',      alt: 'Wedding Photography' },
            { src: 'Images/wedding/DSC06307.jpg',      alt: 'Wedding Photography' },
            // ← ADD NEW WEDDING PHOTOS HERE
        ]
    },

    /* ── PRE WEDDING SHOOTS ───────────────────────────────────── */
    {
        key:   'prewedding',
        title: 'Pre Wedding Shoots',
        icon:  '❤️',
        cover: 'Images/pre wedding/DSC01180 copy.jpg',
        photos: [
            { src: 'Images/pre wedding/DSC01180 copy.jpg', alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/DSC03278 copy.jpg', alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/DSC03406 copy.jpg', alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/DSC03568 copy.jpg', alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/DSC03596 copy.jpg', alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/RAM04118.JPG',      alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/RAM04186.JPG',      alt: 'Pre Wedding Shoot' },
            { src: 'Images/pre wedding/RAM04323.JPG',      alt: 'Pre Wedding Shoot' },
            // ← ADD NEW PRE WEDDING PHOTOS HERE
        ]
    },

    /* ── PORTRAIT PHOTOGRAPHY ────────────────────────────────── */
    {
        key:   'portrait',
        title: 'Portrait Photography',
        icon:  '👤',
        cover: 'Images/Portrait Photography/DSC06189 COPY.jpg',
        photos: [
            { src: 'Images/Portrait Photography/AKI09537.JPG',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/AKI09541.JPG',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/AKI09629.JPG',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/AKI09697.jpg',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC05917 copy1.jpg',      alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC05995 copy.jpg',       alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06189 COPY.jpg',       alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06230 copy.jpg',       alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06326 copy.jpg',       alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06447.jpg',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06454.jpg',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06542.jpg',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06698.jpg',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/DSC06707.jpg',            alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/IMG_20231009_154559.jpg', alt: 'Portrait Photography' },
            { src: 'Images/Portrait Photography/IMG_20231009_181700.jpg', alt: 'Portrait Photography' },
            // ← ADD NEW PORTRAIT PHOTOS HERE
        ]
    },

    /* ── KIDS PHOTOGRAPHY ────────────────────────────────────── */
    {
        key:   'kids',
        title: 'Kids Photography',
        icon:  '🧒',
        cover: 'Images/Kids Photography/AKI09513.jpg',
        // ↓ To add sub-folders (Birthday, Outdoor, Studio etc.),
        //   delete photos[] and replace with subfolders[].
        photos: [
            { src: 'Images/Kids Photography/02.jpg',       alt: 'Kids Photography' },
            { src: 'Images/Kids Photography/09.jpg',       alt: 'Kids Photography' },
            { src: 'Images/Kids Photography/38.jpg',       alt: 'Kids Photography' },
            { src: 'Images/Kids Photography/AKI00081.JPG', alt: 'Kids Photography' },
            { src: 'Images/Kids Photography/AKI09513.jpg', alt: 'Kids Photography' },
            { src: 'Images/Kids Photography/AKI09533.JPG', alt: 'Kids Photography' },
            // ← ADD NEW KIDS PHOTOS HERE
        ]
    },

    /* ── ADD NEW CATEGORIES BELOW THIS LINE ─────────────────────

    {
        key:   'events',
        title: 'Event Photography',
        icon:  '🎉',
        cover: 'Images/events/event1.jpg',
        photos: [
            { src: 'Images/events/event1.jpg', alt: 'Event Photography' },
            { src: 'Images/events/event2.jpg', alt: 'Event Photography' },
        ]
    },

    {
        key:   'birthdays',
        title: 'Birthday Photography',
        icon:  '🎂',
        cover: 'Images/birthdays/birthday1.jpg',
        photos: [
            { src: 'Images/birthdays/birthday1.jpg', alt: 'Birthday Photography' },
            { src: 'Images/birthdays/birthday2.jpg', alt: 'Birthday Photography' },
        ]
    },

    ───────────────────────────────────────────────────────────── */

];
