import { images } from "./catalog";

export type DayActivity = {
  id: string;
  title: string;
  hours: number;
  location: string;
  lat: number;
  lng: number;
  image: string;
};

// Editorial choices for the B2C preview. They carry no price or availability claim.
export const dayActivities: DayActivity[] = [
  { id: "old-city", title: "Icherisheher walking tour", hours: 3, location: "Baku", lat: 40.3665, lng: 49.8372, image: images.oldCity },
  { id: "targovy", title: "Targovy street walk", hours: 1, location: "Baku", lat: 40.3725, lng: 49.8405, image: images.coast },
  { id: "highland", title: "Highland Park viewpoint", hours: 1, location: "Baku", lat: 40.3597, lng: 49.8267, image: images.coast },
  { id: "carpet", title: "Carpet Museum visit", hours: 1, location: "Baku", lat: 40.3594, lng: 49.8368, image: images.carpet },
  { id: "heydar", title: "Heydar Aliyev Center visit", hours: 1.5, location: "Baku", lat: 40.3953, lng: 49.8671, image: images.centre },
  { id: "boulevard", title: "Baku Boulevard walk", hours: 1, location: "Baku", lat: 40.365, lng: 49.842, image: images.coast },
  { id: "absheron", title: "Absheron heritage tour", hours: 4, location: "Absheron", lat: 40.565, lng: 50.005, image: images.temple },
  { id: "gobustan", title: "Gobustan rock art visit", hours: 5, location: "Gobustan", lat: 40.114, lng: 49.375, image: images.gobustan },
  { id: "shamakhi", title: "Shamakhi heritage visit", hours: 3, location: "Shamakhi", lat: 40.522, lng: 48.927, image: images.diri },
  { id: "lahij", title: "Lahij village walk", hours: 2, location: "Lahij", lat: 40.848, lng: 48.385, image: images.village },
  { id: "sheki-old", title: "Sheki old town walk", hours: 2, location: "Sheki", lat: 41.197, lng: 47.17, image: images.village },
  { id: "sheki-palace", title: "Palace of the Sheki Khans", hours: 1, location: "Sheki", lat: 41.201, lng: 47.192, image: images.palace },
  { id: "gabala", title: "Gabala landscape walk", hours: 2, location: "Gabala", lat: 40.981, lng: 47.845, image: images.mountains },
  { id: "guba", title: "Guba mountain village visit", hours: 4, location: "Guba", lat: 41.361, lng: 48.512, image: images.mountains },
  { id: "ganja", title: "Ganja heritage walk", hours: 2, location: "Ganja", lat: 40.682, lng: 46.36, image: images.ganja },
  { id: "goygol", title: "Goygol lakeside visit", hours: 3, location: "Goygol", lat: 40.585, lng: 46.317, image: images.goygol },
];

export const sampleDayLocations = [
  "Baku",
  "Baku",
  "Baku · Gobustan · Absheron",
  "Shamakhi · Lahij",
  "Sheki",
  "Sheki · Gabala",
  "Guba",
  "Ganja · Goygol",
];

export const hotelPoint = { lat: 40.372, lng: 49.853, title: "Arrival in Baku" };
