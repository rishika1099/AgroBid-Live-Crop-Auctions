// Delivery is charged at a fixed price per kilometre. These are sample figures.
const RUPEES_PER_KM = 1;
const MINIMUM = 40;

// Latitude and longitude of the cities AgroBid delivers between.
const PLACES = {
  Agra: [27.18, 78.01], Ahmedabad: [23.02, 72.57], Amritsar: [31.63, 74.87], Aurangabad: [19.88, 75.34],
  Bengaluru: [12.97, 77.59], Bhopal: [23.26, 77.41], Bhubaneswar: [20.30, 85.82], Chandigarh: [30.73, 76.78],
  Chennai: [13.08, 80.27], Coimbatore: [11.02, 76.96], Dehradun: [30.32, 78.03], Delhi: [28.61, 77.21],
  Guntur: [16.31, 80.44], Guwahati: [26.14, 91.74], Hyderabad: [17.39, 78.49], Indore: [22.72, 75.86],
  Jaipur: [26.91, 75.79], Kanpur: [26.45, 80.33], Kochi: [9.93, 76.27], Kolkata: [22.57, 88.36],
  Lucknow: [26.85, 80.95], Ludhiana: [30.90, 75.86], Madurai: [9.93, 78.12], Mumbai: [19.08, 72.88],
  Mysuru: [12.30, 76.64], Nagpur: [21.15, 79.09], Nashik: [20.00, 73.79], Patna: [25.59, 85.14],
  Pune: [18.52, 73.86], Raipur: [21.25, 81.63], Rajkot: [22.30, 70.80], Ranchi: [23.34, 85.31],
  Surat: [21.17, 72.83], Thiruvananthapuram: [8.52, 76.94], Tiruchirappalli: [10.79, 78.70],
  Tirupati: [13.63, 79.42], Varanasi: [25.32, 82.97], Vellore: [12.92, 79.13],
  Vijayawada: [16.51, 80.65], Visakhapatnam: [17.69, 83.22], Warangal: [17.98, 79.60],
};
export const CITIES = Object.keys(PLACES);

const radians = (degrees) => degrees * Math.PI / 180;

// Straight-line distance plus 30%, because roads are not straight.
function kilometres([lat1, lon1], [lat2, lon2]) {
  const a = Math.sin(radians(lat2 - lat1) / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(radians(lon2 - lon1) / 2) ** 2;
  return Math.max(5, Math.round(6371 * 2 * Math.asin(Math.sqrt(a)) * 1.3));
}

// The price of delivery to every city, or nothing if the farmer's city is not on the list.
export function deliveryPrices(farmerCity) {
  const from = CITIES.find((c) => c.toLowerCase() === farmerCity.trim().toLowerCase());
  if (!from) return [];
  return CITIES.map((city) => {
    const km = kilometres(PLACES[from], PLACES[city]);
    return { city, km, cost: Math.max(MINIMUM, km * RUPEES_PER_KM) };
  });
}
