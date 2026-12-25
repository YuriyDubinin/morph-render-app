import type { PhotoOption, Room, Stay } from "~/data/types";
import { alternate } from "~/mocks/alternate";
import { photo, photoSeries } from "~/mocks/photo";
import { city } from "~/mocks/stays/city";
import { mountains } from "~/mocks/stays/mountains";
import { nature } from "~/mocks/stays/nature";
import { sea } from "~/mocks/stays/sea";
import type { RoomRow } from "~/mocks/stays/source";

export const places: PhotoOption[] = [
  { id: "sea", name: "Море", photo: photo("stay-quiet-bay") },
  { id: "mountains", name: "Горы", photo: photo("stay-pine-slope") },
  { id: "city", name: "Город", photo: photo("stay-embankment-house") },
  { id: "nature", name: "Природа", photo: photo("stay-forest-cabins") },
];

/** Photos after these show the hotel itself, not a room. */
const ROOM_PHOTOS = 3;

function toRooms(stayId: string, rows: RoomRow[]): Room[] {
  return rows.map(([name, guests, beds, area, pricePerNight, features], index) => ({
    id: `room-${index + 1}`,
    name,
    guests,
    beds,
    area,
    price: pricePerNight * 100,
    features,
    photo: index < ROOM_PHOTOS ? photo(`stay-${stayId}-${index + 1}`) : undefined,
  }));
}

const byPlace = { sea, mountains, city, nature };

export const stays: Stay[] = alternate(
  Object.entries(byPlace).map(([placeId, list]) =>
    list.map((source) => ({
      ...source,
      placeId,
      rooms: toRooms(source.id, source.rooms),
      photos: photoSeries(`stay-${source.id}`),
    })),
  ),
);
