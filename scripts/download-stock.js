const fs = require('fs');
const path = require('path');
const https = require('https');

const targetDir = path.resolve(__dirname, '..', 'assets', 'stock');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const photos = [
  {
    file: 'hero-chargha.jpg',
    url: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=1600&q=85',
    title: 'Sizzling Whole Roast Chargha Platter',
    photographer: 'Eiliv Aceron',
    credit: 'https://unsplash.com/@eilivaceron'
  },
  {
    file: 'chargha.jpg',
    url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=1200&q=80',
    title: 'Special Spiced Peshawri Chargha',
    photographer: 'Shreyak Singh',
    credit: 'https://unsplash.com/@shreyaksingh'
  },
  {
    file: 'chicken-karahi.jpg',
    url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=1200&q=80',
    title: 'Desi Chicken Karahi in Iron Wok',
    photographer: 'Sujith Waddempudi',
    credit: 'https://unsplash.com/@sujith_w'
  },
  {
    file: 'mutton-karahi.jpg',
    url: 'https://images.unsplash.com/photo-1545247181-516773cae754?w=1200&q=80',
    title: 'Shinwari Mutton Karahi',
    photographer: 'Mae Mu',
    credit: 'https://unsplash.com/@itsmaemu'
  },
  {
    file: 'chapli-kabab.jpg',
    url: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=1200&q=80',
    title: 'Peshawari Chapli Kabab',
    photographer: 'Emiliano Vittoriosi',
    credit: 'https://unsplash.com/@emilianovittoriosi'
  },
  {
    file: 'seekh-kabab.jpg',
    url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=1200&q=80',
    title: 'Flame-Grilled Beef Seekh Kabab',
    photographer: 'Mounir Bouba',
    credit: 'https://unsplash.com/@mounirbouba'
  },
  {
    file: 'chicken-tikka.jpg',
    url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1200&q=80',
    title: 'Smoked Chicken Tikka Boti BBQ',
    photographer: 'Prabal Pratap Singh',
    credit: 'https://unsplash.com/@prabal'
  },
  {
    file: 'pulao.jpg',
    url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=1200&q=80',
    title: 'Peshawari Kabuli Pulao with Raisins',
    photographer: 'Mudasir Farooq',
    credit: 'https://unsplash.com/@mudasir_f'
  },
  {
    file: 'naan.jpg',
    url: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?w=1200&q=80',
    title: 'Tandoori Roghni Naan & Sesame Roti',
    photographer: 'Saveurs Secretes',
    credit: 'https://unsplash.com/@saveurssecretes'
  },
  {
    file: 'chai.jpg',
    url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=1200&q=80',
    title: 'Karak Doodh Patti Chai',
    photographer: 'Kseniya Ovchinnikova',
    credit: 'https://unsplash.com/@kseniao'
  },
  {
    file: 'qahwa.jpg',
    url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=1200&q=80',
    title: 'Traditional Peshawari Green Tea Qahwa',
    photographer: 'Oriento',
    credit: 'https://unsplash.com/@oriento'
  },
  {
    file: 'dessert-kheer.jpg',
    url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=1200&q=80',
    title: 'Zafrani Kheer & Gulab Jamun',
    photographer: 'Pravin R',
    credit: 'https://unsplash.com/@pravinr'
  },
  {
    file: 'family-dining.jpg',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
    title: 'Warm & Premium Family Dining Hall',
    photographer: 'Jason Leung',
    credit: 'https://unsplash.com/@ninjason'
  },
  {
    file: 'bbq-grill-live.jpg',
    url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=80',
    title: 'Live Charcoal Tandoor & Grill',
    photographer: 'Vincent Keiman',
    credit: 'https://unsplash.com/@vincentkeiman'
  },
  {
    file: 'deal-combo.jpg',
    url: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=1200&q=80',
    title: 'Grand Shahi Feast Deal Platter',
    photographer: 'Deepal Lele',
    credit: 'https://unsplash.com/@deepallele'
  },
  {
    file: 'mint-margarita.jpg',
    url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=1200&q=80',
    title: 'Chilled Mint Margarita & Fresh Lime',
    photographer: 'Kobby Mendez',
    credit: 'https://unsplash.com/@kobbymendez'
  }
];

// Save credits metadata
fs.writeFileSync(
  path.join(targetDir, 'credits.json'),
  JSON.stringify(photos, null, 2)
);

function downloadFile(item) {
  return new Promise((resolve, reject) => {
    const dest = path.join(targetDir, item.file);
    const fileStream = fs.createWriteStream(dest);
    https.get(item.url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (redirectRes) => {
          redirectRes.pipe(fileStream);
          fileStream.on('finish', () => {
            fileStream.close();
            console.log(`Downloaded: ${item.file}`);
            resolve();
          });
        }).on('error', reject);
        return;
      }
      response.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`Downloaded: ${item.file}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

(async () => {
  console.log(`Downloading ${photos.length} stock photos...`);
  for (const item of photos) {
    try {
      await downloadFile(item);
    } catch (err) {
      console.error(`Failed ${item.file}:`, err.message);
    }
  }
  console.log('Stock photo curation complete.');
})();
