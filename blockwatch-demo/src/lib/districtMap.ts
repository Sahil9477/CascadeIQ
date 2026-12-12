const SEATTLE_DISTRICTS: Array<{
  keys: string[];
  neighborhood: string;
  district: string;
  council_member: string;
  council_email: string;
}> = [
  {
    keys: ["west seattle", "alki", "admiral", "delridge", "sodo", "98116", "98126", "98136"],
    neighborhood: "West Seattle",
    district: "District 1",
    council_member: "District 1 — Rob Saka",
    council_email: "rob.saka@seattle.gov",
  },
  {
    keys: ["rainier", "columbia city", "beacon hill", "chinatown", "othello", "98118", "98144"],
    neighborhood: "Southeast Seattle",
    district: "District 2",
    council_member: "District 2 — Eddie Lin",
    council_email: "eddie.lin@seattle.gov",
  },
  {
    keys: ["capitol hill", "central district", "montlake", "pine", "pike", "98122", "98112"],
    neighborhood: "Capitol Hill",
    district: "District 3",
    council_member: "District 3 — Joy Hollingsworth",
    council_email: "joy.hollingsworth@seattle.gov",
  },
  {
    keys: ["u district", "university", "brooklyn", "wallingford", "ravenna", "98105"],
    neighborhood: "University District",
    district: "District 4",
    council_member: "District 4 — Maritza Rivera",
    council_email: "maritza.rivera@seattle.gov",
  },
  {
    keys: ["northgate", "lake city", "greenwood", "maple leaf", "98125", "98133"],
    neighborhood: "North Seattle",
    district: "District 5",
    council_member: "District 5 — Nilu Jenks",
    council_email: "nilu.jenks@seattle.gov",
  },
  {
    keys: ["ballard", "market", "leary", "98107", "98117", "fremont", "98103"],
    neighborhood: "Ballard",
    district: "District 6",
    council_member: "District 6 — Dan Strauss",
    council_email: "dan.strauss@seattle.gov",
  },
  {
    keys: ["downtown", "belltown", "queen anne", "magnolia", "south lake union", "98101", "98109", "98119"],
    neighborhood: "Queen Anne & Downtown",
    district: "District 7",
    council_member: "District 7 — Bob Kettle",
    council_email: "bob.kettle@seattle.gov",
  },
];

export function resolveDistrictMeta(address: string) {
  const lower = address.toLowerCase();
  return (
    SEATTLE_DISTRICTS.find((d) => d.keys.some((k) => lower.includes(k))) ??
    SEATTLE_DISTRICTS[0]
  );
}
