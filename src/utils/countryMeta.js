import countries from "world-countries";

const countryLookup = new Map(
  countries.map((country) => [
    country.cca3,
    {
      name: country.name?.common ?? country.cca3,
      lat: country.latlng?.[0] ?? null,
      lng: country.latlng?.[1] ?? null,
      region: country.region ?? "Unknown",
      subregion: country.subregion ?? "Unknown",
    },
  ]),
);

const manualOverrides = {
  CIV: { name: "Cote d'Ivoire", lat: 7.54, lng: -5.55, region: "Africa", subregion: "Western Africa" },
  COD: { name: "Democratic Republic of the Congo", lat: -2.88, lng: 23.66, region: "Africa", subregion: "Middle Africa" },
  LAO: { name: "Laos", lat: 18.0, lng: 105.0, region: "Asia", subregion: "South-Eastern Asia" },
};

export const getCountryMeta = (iso, fallbackName = "") => {
  const cleanedIso = String(iso || "").trim().toUpperCase();
  const base = manualOverrides[cleanedIso] ?? countryLookup.get(cleanedIso);

  return {
    iso: cleanedIso,
    name: fallbackName || base?.name || cleanedIso || "Unknown",
    lat: base?.lat ?? null,
    lng: base?.lng ?? null,
    region: base?.region ?? "Unknown",
    subregion: base?.subregion ?? "Unknown",
  };
};
