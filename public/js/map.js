const coordinates = [listing.geometry.coordinates[1],listing.geometry.coordinates[0]];
// const coordinates = [48.1500327, 11.5753989];

console.log("map.js cordinates", coordinates);

// const map = new mapboxgl.Map({
//   accessToken: 'pk.eyJ1IjoicHJhdGVlZWsxMTIiLCJhIjoiY213eHB2dXdzMDNxYTJ5czhxamp5bjdyaSJ9.Xt55MKI4hKPV9ICN-DWoWA',
//   container: 'my-map', // container ID
//   style: 'mapbox://styles/mapbox/streets-v12', // style URL
//   center: [77.2090, 28.6139],// starting position [lng, lat]
//     zoom:  8// starting zoom
// });

const map = L.map('my-map').setView(coordinates, 10);
const link_Token = `https://maps.geoapify.com/v1/tile/klokantech-basic/{z}/{x}/{y}.png?apiKey=${mapToken}`;
    L.tileLayer(link_Token,{
            attribution: 'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> contributors',
            maxZoom: 20,
            id: 'osm-bright'
        }
).addTo(map);

const markerIcon = L.icon({
    iconUrl: `https://api.geoapify.com/v2/icon?type=awesome&icon=house&color=%23ff385c&size=64&contentColor=%23ffffff&apiKey=${mapToken}`,
    iconSize: [31, 46],
    iconAnchor: [15.5, 42],
    popupAnchor: [0, -45]
});

const popup = L.popup()
.setContent(`<p>${listing.location},${listing.country} </p><h6>The Exact Location after booking</h6>`)

L.marker(coordinates, {
    icon: markerIcon
})
.bindPopup(popup)
.addTo(map);



