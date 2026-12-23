import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding award-winning personal travel journal database...');

  // 1. Admin user
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error('Set ADMIN_PASSWORD (at least 12 characters) in .env before seeding');
  }
  const hashedPassword = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: 'admin@traveljournal.com' },
    update: { name: 'Sonu Sharma' },
    create: {
      email: 'admin@traveljournal.com',
      name: 'Sonu Sharma',
      password: hashedPassword,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    },
  });

  // 2. Clean existing records
  await prisma.timelineEvent.deleteMany({});
  await prisma.diaryEntry.deleteMany({});
  await prisma.photo.deleteMany({});
  await prisma.journey.deleteMany({});
  await prisma.destination.deleteMany({});
  await prisma.country.deleteMany({});

  // 3. Country: Nepal
  const nepal = await prisma.country.create({
    data: {
      name: 'Nepal',
      slug: 'nepal',
      code: 'NP',
    },
  });

  // 4. Destinations
  const pokharaDest = await prisma.destination.create({
    data: {
      name: 'Pokhara',
      slug: 'pokhara',
      countryId: nepal.id,
      latitude: 28.2096,
      longitude: 83.9856,
      coverImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=85',
    },
  });

  const mustangDest = await prisma.destination.create({
    data: {
      name: 'Mustang',
      slug: 'mustang',
      countryId: nepal.id,
      latitude: 29.1834,
      longitude: 83.9782,
      coverImage: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1920&q=85',
    },
  });

  const namcheDest = await prisma.destination.create({
    data: {
      name: 'Namche Bazaar',
      slug: 'namche-bazaar',
      countryId: nepal.id,
      latitude: 27.8069,
      longitude: 86.7140,
      coverImage: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1920&q=85',
    },
  });

  const ktmDest = await prisma.destination.create({
    data: {
      name: 'Kathmandu Valley',
      slug: 'kathmandu',
      countryId: nepal.id,
      latitude: 27.7172,
      longitude: 85.3240,
      coverImage: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1920&q=85',
    },
  });

  // 5. Journeys with Diary Entries, Photos, Videos & Timelines

  // --- JOURNEY 1: POKHARA ---
  const pokhara = await prisma.journey.create({
    data: {
      title: 'Somewhere Between the Mountains',
      slug: 'pokhara',
      countryName: 'Nepal',
      cityName: 'Pokhara Valley',
      latitude: 28.2096,
      longitude: 83.9856,
      travelDate: new Date('2026-03-12'),
      daysCount: 4,
      coverImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2400&q=88',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      excerpt: 'Four days beside Phewa Lake, surrounded by the jagged white crown of the Annapurnas, quiet dawn rows, and cold mountain mists.',
      story: `Three days beside the lake, surrounded by mountains, quiet mornings and long walks.

Pokhara does not demand hurry. It greets you at 5:30 AM with the chill of glacial runoff settling over Phewa Lake, while the dual peaks of Machapuchare catch the very first amber tint of sun before the world below is even awake.

We rented a cedar canoe with faded cerulean paint. Out in the center of the lake, with the water like black glass, the reflection of the Himalayas is so crisp that tilting your head upside down makes you feel suspended between two skies.

Later, climbing toward the World Peace Pagoda through rhododendron groves, the scent of wet pine and wild cardamom clings to your coat. You pass village elders sitting by stone chautaras, their hands resting on smooth wooden canes, nodding with a quiet generosity that requires no translation.

In the evenings, woodsmoke mixes with roasted cumin from lakeside tea stalls. You sit on a damp bench, tea glass warming both palms, watching the silhouette of the ridge dissolve into violet night.`,
      tagList: 'Glacial Lakes, Alpine Views, Solo Walk, Morning Light',
      published: true,
      isFeatured: true,
      floatingFeatured: true,
      floatingRotation: -3.5,
      countryId: nepal.id,
      destId: pokharaDest.id,
    },
  });

  await prisma.diaryEntry.createMany({
    data: [
      {
        journeyId: pokhara.id,
        title: 'Dawn on the Wooden Skiff',
        content: 'Woke at 5:15 AM before the lakeside vendors had opened their timber shutters. The air smelled of wet stone and river silt. We pushed the cedar skiff into the mist—no motor, just the quiet rhythm of oars dipping into black water.',
        entryDate: new Date('2026-03-12'),
        location: 'Phewa Lake Center',
        displayOrder: 1,
        imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
      },
      {
        journeyId: pokhara.id,
        title: 'Rhododendrons to the Pagoda',
        content: 'The climb through the southern forest was steep and wet with overnight condensation. Halfway up, a break in the canopy revealed Machapuchare towering like a crystalline blade against pure ultramarine sky.',
        entryDate: new Date('2026-03-13'),
        location: 'Anadu Ridge Trail',
        displayOrder: 2,
        imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85',
      },
      {
        journeyId: pokhara.id,
        title: 'Chai at Dusk',
        content: 'Sat on an overturned wooden crate listening to the bells of water buffalo being herded back into the village. Sweet ginger chai served in a chipped ceramic mug that warmed my frozen fingers.',
        entryDate: new Date('2026-03-14'),
        location: 'Lakeside Ghats',
        displayOrder: 3,
        imageUrl: 'https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  });

  await prisma.timelineEvent.createMany({
    data: [
      {
        journeyId: pokhara.id,
        title: 'Arrived at Lakeside Pier',
        description: 'First glimpse of the Annapurna reflection on Phewa Lake at sunset.',
        eventDate: new Date('2026-03-12'),
        location: 'Lakeside Pokhara',
        latitude: 28.2096,
        longitude: 83.9856,
        displayOrder: 1,
      },
      {
        journeyId: pokhara.id,
        title: 'Peace Pagoda Summit',
        description: '3-hour hike through dense subtropical forest up to the gleaming stupa.',
        eventDate: new Date('2026-03-13'),
        location: 'Anadu Hill Stupa',
        latitude: 28.2005,
        longitude: 83.9450,
        displayOrder: 2,
      },
      {
        journeyId: pokhara.id,
        title: 'Sarangkot Sunrise Walk',
        description: '360-degree panorama of Dhaulagiri, Annapurna I, and Manaslu.',
        eventDate: new Date('2026-03-14'),
        location: 'Sarangkot Viewpoint',
        latitude: 28.2435,
        longitude: 83.9485,
        displayOrder: 3,
      },
    ],
  });

  await prisma.photo.createMany({
    data: [
      {
        journeyId: pokhara.id,
        imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1800&q=85',
        caption: 'First light catching the summit of Machapuchare above misty Phewa Lake',
        category: 'Landscape',
        aspectRatio: '16/9',
        displayOrder: 1,
        isFeatured: true,
      },
      {
        journeyId: pokhara.id,
        imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
        caption: 'Cedar canoe cutting through mirror-like glacial waters',
        category: 'Moments',
        aspectRatio: '4/3',
        displayOrder: 2,
      },
      {
        journeyId: pokhara.id,
        imageUrl: 'https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=1000&q=85',
        caption: 'Hot ginger masala chai served on the quiet wooden pier',
        category: 'Moments',
        aspectRatio: '3/4',
        displayOrder: 3,
      },
      {
        journeyId: pokhara.id,
        imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        mediaType: 'video',
        caption: 'Cinematic reel: Dawn mist rolling over Annapurna foothills',
        category: 'Video',
        aspectRatio: '16/9',
        displayOrder: 4,
        isFeatured: true,
      },
    ],
  });

  // --- JOURNEY 2: MUSTANG ---
  const mustang = await prisma.journey.create({
    data: {
      title: 'Kingdom Behind the Wind',
      slug: 'mustang',
      countryName: 'Nepal',
      cityName: 'Lo Manthang',
      latitude: 29.1834,
      longitude: 83.9782,
      travelDate: new Date('2026-05-20'),
      daysCount: 7,
      coverImage: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1800&q=85',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      excerpt: 'Seven days traversing the ancient trans-Himalayan trade routes, red clay cliffs, sky caves, and the walled Tibetan capital of Lo Manthang.',
      story: `Crossing into Upper Mustang feels like walking off the edge of the known continent into a landscape sculpted by million-year-old storms.

Here, in the rain shadow of the Dhaulagiri and Annapurna massifs, the terrain turns into a moonscape of ochre, copper red, and slate grey canyon walls.

The sky caves of Chhoser—thousands of artificial caverns hand-carved directly into vertical cliffs over two thousand years ago—stand silent above the dusty trails. We walked through whitewashed stone gateways, past prayer wheels spun by mountain streams, into monasteries where butter lamps have been kept lit uninterrupted since the 14th century.`,
      tagList: 'High Desert, Sky Caves, Tibetan Heritage, Off Road',
      published: true,
      isFeatured: true,
      floatingFeatured: true,
      floatingRotation: 4.2,
      countryId: nepal.id,
      destId: mustangDest.id,
    },
  });

  await prisma.diaryEntry.createMany({
    data: [
      {
        journeyId: mustang.id,
        title: 'Entering the Forbidden Valley',
        content: 'Past Kagbeni, the trail narrows into the wind canyon of the Kali Gandaki. By midday the wind howls at 40 knots, carrying fine quartz sand that stings through your wool buff.',
        entryDate: new Date('2026-05-20'),
        location: 'Kagbeni Gate',
        displayOrder: 1,
        imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85',
      },
      {
        journeyId: mustang.id,
        title: 'The Sky Caves of Chhoser',
        content: 'Climbed the notched timber pole into a fifth-story cavern. Inside, soot from ancient cooking fires still blackens the stone ceiling, alongside hand-carved grain storage niches.',
        entryDate: new Date('2026-05-23'),
        location: 'Chhoser Caves',
        displayOrder: 2,
        imageUrl: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  });

  await prisma.timelineEvent.createMany({
    data: [
      {
        journeyId: mustang.id,
        title: 'Kagbeni Checkpoint',
        description: 'Entry point into the restricted Upper Mustang kingdom.',
        eventDate: new Date('2026-05-20'),
        location: 'Kagbeni',
        latitude: 28.8358,
        longitude: 83.7825,
        displayOrder: 1,
      },
      {
        journeyId: mustang.id,
        title: 'Walled Capital of Lo Manthang',
        description: 'Reached the 15th-century fortified capital at 3,840m elevation.',
        eventDate: new Date('2026-05-24'),
        location: 'Lo Manthang',
        latitude: 29.1834,
        longitude: 83.9782,
        displayOrder: 2,
      },
    ],
  });

  await prisma.photo.createMany({
    data: [
      {
        journeyId: mustang.id,
        imageUrl: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1800&q=85',
        caption: 'Pack horses grazing beneath towering crimson cliffs of Dhakmar',
        category: 'Landscape',
        aspectRatio: '16/9',
        displayOrder: 1,
        isFeatured: true,
      },
      {
        journeyId: mustang.id,
        imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85',
        caption: 'Centuries-old stone chorten weathered by high desert winds',
        category: 'Landscape',
        aspectRatio: '4/3',
        displayOrder: 2,
      },
      {
        journeyId: mustang.id,
        imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=85',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        mediaType: 'video',
        caption: 'Aerial clips: The great dry gorges of Kali Gandaki',
        category: 'Video',
        aspectRatio: '16/9',
        displayOrder: 3,
        isFeatured: true,
      },
    ],
  });

  // --- JOURNEY 3: NAMCHE BAZAAR ---
  const namche = await prisma.journey.create({
    data: {
      title: 'Where the Clouds Sleep',
      slug: 'namche-bazaar',
      countryName: 'Nepal',
      cityName: 'Khumbu Highlands',
      latitude: 27.8069,
      longitude: 86.7140,
      travelDate: new Date('2026-10-04'),
      daysCount: 6,
      coverImage: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=2400&q=88',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      excerpt: 'Climbing up the Hillary suspension bridges into the terraced stone amphitheater of Namche Bazaar, gateway to Mt. Everest and sacred Sherpa country.',
      story: `The mountain air thins with every switchback above the Dudh Koshi river.

Crossing the high suspension bridge draped in prayer flags, you feel the glacial updraft rushing from thousands of feet below. When Namche Bazaar finally appears—tucked into a natural crescent amphitheater carved into the granite hillside—the scent of juniper incense and yak dung fires greets you.

From the ridge above town, the sudden reveal of Everest, Lhotse, and the sublime pyramid of Ama Dablam takes whatever breath you have left.`,
      tagList: 'Everest Gateway, Sherpa Culture, High Altitude, Mountain Trails',
      published: true,
      isFeatured: true,
      floatingFeatured: true,
      floatingRotation: -2.8,
      countryId: nepal.id,
      destId: namcheDest.id,
    },
  });

  await prisma.diaryEntry.createMany({
    data: [
      {
        journeyId: namche.id,
        title: 'The Hanging Bridge of Larja',
        content: 'Suspended 140 meters above the roaring confluence of the Dudh Koshi. Heavy pack mules jangled their brass bells as they squeezed past, their breath misting in the cold air.',
        entryDate: new Date('2026-10-04'),
        location: 'Larja Dobhan Bridge',
        displayOrder: 1,
        imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=85',
      },
      {
        journeyId: namche.id,
        title: 'First View of Ama Dablam',
        content: 'Hiked up to the Everest View Hotel terrace at 3,880m. Ama Dablam stood uncloaked by clouds, sharp and impossibly steep like an ivory spire pointing to heaven.',
        entryDate: new Date('2026-10-06'),
        location: 'Syangboche Ridge',
        displayOrder: 2,
        imageUrl: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  });

  await prisma.timelineEvent.createMany({
    data: [
      {
        journeyId: namche.id,
        title: 'Flight into Lukla',
        description: 'Landed at Tenzing-Hillary Airport, the gateway to the Khumbu.',
        eventDate: new Date('2026-10-04'),
        location: 'Lukla Airstrip',
        latitude: 27.6869,
        longitude: 86.7297,
        displayOrder: 1,
      },
      {
        journeyId: namche.id,
        title: 'Namche Bazaar Crescent',
        description: 'Arrived at 3,440m altitude after the steep pine forest ascent.',
        eventDate: new Date('2026-10-05'),
        location: 'Namche Main Bazaar',
        latitude: 27.8069,
        longitude: 86.7140,
        displayOrder: 2,
      },
    ],
  });

  await prisma.photo.createMany({
    data: [
      {
        journeyId: namche.id,
        imageUrl: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1800&q=85',
        caption: 'The terraced stone amphitheater of Namche Bazaar framed by mountain peaks',
        category: 'Landscape',
        aspectRatio: '16/9',
        displayOrder: 1,
        isFeatured: true,
      },
      {
        journeyId: namche.id,
        imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=85',
        caption: 'Prayer flags carrying blessings across the mountain pass',
        category: 'Moments',
        aspectRatio: '4/3',
        displayOrder: 2,
      },
      {
        journeyId: namche.id,
        imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        mediaType: 'video',
        caption: 'Short clip: Yaks ascending the stone stairways of Khumjung',
        category: 'Video',
        aspectRatio: '16/9',
        displayOrder: 3,
        isFeatured: true,
      },
    ],
  });

  // --- JOURNEY 4: KATHMANDU VALLEY ---
  const kathmandu = await prisma.journey.create({
    data: {
      title: 'Courtyards of Living Gods',
      slug: 'kathmandu',
      countryName: 'Nepal',
      cityName: 'Kathmandu & Patan',
      latitude: 27.7172,
      longitude: 85.3240,
      travelDate: new Date('2026-02-18'),
      daysCount: 3,
      coverImage: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1800&q=85',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
      excerpt: 'Three days wandering through ancient Newar brick courtyards, pagoda rafters, butter lamp shrines, and morning marigold markets.',
      story: `Behind the noisy thoroughfares of modern Kathmandu lies an unbroken medieval world.

In Patan's courtyards, bronze-casters still hammer hot bell-metal using charcoal fires, sitting beneath carved wooden windows where peacocks and serpent deities have watched over the alleys since the 16th century.

At dusk, circumambulating the great white dome of Boudhanath Stupa alongside Tibetan monks, the sound of long horns reverberates off the whitewashed stone as thousands of butter lamps are illuminated against the purple sky.`,
      tagList: 'Living Heritage, Ancient Temples, Monasteries, Urban Alleys',
      published: true,
      isFeatured: true,
      floatingFeatured: true,
      floatingRotation: 3.0,
      countryId: nepal.id,
      destId: ktmDest.id,
    },
  });

  await prisma.diaryEntry.createMany({
    data: [
      {
        journeyId: kathmandu.id,
        title: 'Dawn Marigolds of Ason',
        content: 'At 6:00 AM, the intersection of six ancient streets explodes in orange and vermilion. Farmers from Bhaktapur stack mounds of fresh marigolds still wet with dew.',
        entryDate: new Date('2026-02-18'),
        location: 'Ason Chowk',
        displayOrder: 1,
        imageUrl: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1200&q=85',
      },
      {
        journeyId: kathmandu.id,
        title: 'Boudhanath Kora at Dusk',
        content: 'The low hum of mantras, spinning brass prayer wheels, and the scent of burning juniper resin. Watching the enormous Buddha eyes watch over the valley.',
        entryDate: new Date('2026-02-19'),
        location: 'Boudhanath Stupa',
        displayOrder: 2,
        imageUrl: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  });

  await prisma.timelineEvent.createMany({
    data: [
      {
        journeyId: kathmandu.id,
        title: 'Patan Durbar Square',
        description: 'Explored the intricately carved wood and stone temples of the Newar kings.',
        eventDate: new Date('2026-02-18'),
        location: 'Patan Durbar',
        latitude: 27.6744,
        longitude: 85.3255,
        displayOrder: 1,
      },
      {
        journeyId: kathmandu.id,
        title: 'Boudhanath Stupa Sunset',
        description: 'Evening kora walk alongside Tibetan elders and monks.',
        eventDate: new Date('2026-02-19'),
        location: 'Boudha',
        latitude: 27.7215,
        longitude: 85.3620,
        displayOrder: 2,
      },
    ],
  });

  await prisma.photo.createMany({
    data: [
      {
        journeyId: kathmandu.id,
        imageUrl: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1800&q=85',
        caption: 'Carved wooden pagoda rafters of Patan Durbar Square in late afternoon light',
        category: 'Architecture',
        aspectRatio: '16/9',
        displayOrder: 1,
        isFeatured: true,
      },
      {
        journeyId: kathmandu.id,
        imageUrl: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1000&q=85',
        caption: 'A single butter lamp flickering in the dark recess of an ancient shrine',
        category: 'Moments',
        aspectRatio: '1/1',
        displayOrder: 2,
      },
      {
        journeyId: kathmandu.id,
        imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
        thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
        mediaType: 'video',
        caption: 'Evening prayer rituals and ringing bells in Patan',
        category: 'Video',
        aspectRatio: '16/9',
        displayOrder: 3,
        isFeatured: true,
      },
    ],
  });

  console.log('Database seeded successfully with rich editorial travel content!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
