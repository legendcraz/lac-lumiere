# Privacy

The wallpaper starts with simulated weather. The demo only simulates
weather. Neither includes project analytics or requests GPS access.
The scene uses the local clock and settings such as the optional birthday
on your device. Wallpaper Engine manages its own settings and sync.

The welcome card and introductions remember which residents you have met in local storage. Clearing wallpaper site data resets this history.

## Approximate location by IP

Only **My area (IP via GeoJS)** contacts [GeoJS](https://www.geojs.io/). GeoJS sees the public IP of the request and estimates an area. The wallpaper sends approximate coordinates to Open-Meteo. It repeats this lookup when refreshing the forecast. This mode keeps location and weather in memory only. A VPN can shift the estimate.

## Custom city and Magog

Custom place names go to Open-Meteo for geocoding. The Magog preset
(Canada) has built-in coordinates. Forecast requests send coordinates.
Like any web service, the provider receives network information including
your IP address. Use a town name, never a private address.
See [Open-Meteo's terms and privacy information](https://open-meteo.com/en/terms).

The wallpaper normally refreshes weather every 15 minutes. It stores the
last successful result, city, place and time in local storage. It stops
using readings after one hour. This does not erase the stored entry.
Switch to Simulated weather to stop future requests. Clearing site data
for the wallpaper removes the local cache.

## Other services

A web host can log page requests. Following an external link such as
Boosty opens a separate service with its own privacy practices.
