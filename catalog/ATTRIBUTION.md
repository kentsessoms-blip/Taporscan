# City catalog attribution

The city discovery catalog is derived from [GeoNames](https://download.geonames.org/export/dump/). Source files: `cities5000.zip`, `admin1CodesASCII.txt` and `countryInfo.txt`. Retrieved 2026-12-30. Catalog version: 2026-12-30-2.

GeoNames data is licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). This application selects US populated places with a source population of at least 40,000 and international populated places with a source population of at least 100,000. It prefers one city per US state and one city per eligible country, fills the remaining slots with larger cities, normalizes location names, generates URL slugs and adds directory copy. The US threshold includes representative places in smaller states, not just the largest national metros. This catalog is not a business inventory or an endorsement by GeoNames.

GeoNames is not a partner or endorser of TapOrScan. Representative coordinates are provided by the source; they are not municipal boundaries or business locations. No postal code is inferred for a new catalog city.

To regenerate after changing source rules:

```sh
pnpm cities:build
pnpm cities:validate
```
