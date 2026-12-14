export interface CityEntry {
  city: string;
  state: string;
  country: string;
}

const INDIA_STATE_CITIES: Record<string, string[]> = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Kakinada'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat'],
  Assam: ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat'],
  Bihar: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur'],
  Chandigarh: ['Chandigarh'],
  Chhattisgarh: ['Raipur', 'Bhilai', 'Bilaspur', 'Korba'],
  Delhi: ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
  Goa: ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar'],
  Haryana: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal'],
  'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Mandi', 'Solan'],
  'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Anantnag'],
  Jharkhand: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'],
  Kerala: ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kollam'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad'],
  Manipur: ['Imphal', 'Thoubal'],
  Meghalaya: ['Shillong', 'Tura'],
  Mizoram: ['Aizawl', 'Lunglei'],
  Nagaland: ['Kohima', 'Dimapur'],
  Odisha: ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Puri'],
  Puducherry: ['Puducherry', 'Karaikal'],
  Punjab: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Mohali'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
  Sikkim: ['Gangtok', 'Namchi'],
  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Tiruchirappalli',
    'Salem',
    'Tiruppur',
    'Erode',
    'Vellore',
    'Thoothukudi',
    'Tirunelveli',
    'Thanjavur',
    'Nagercoil',
  ],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
  Tripura: ['Agartala', 'Udaipur'],
  'Uttar Pradesh': ['Lucknow', 'Noida', 'Ghaziabad', 'Kanpur', 'Varanasi', 'Agra'],
  Uttarakhand: ['Dehradun', 'Haridwar', 'Haldwani', 'Rishikesh'],
  'West Bengal': ['Kolkata', 'Siliguri', 'Howrah', 'Durgapur', 'Asansol'],
};

const INTERNATIONAL_ENTRIES: CityEntry[] = [
  { city: 'Dubai', state: 'Dubai', country: 'United Arab Emirates' },
  { city: 'Abu Dhabi', state: 'Abu Dhabi', country: 'United Arab Emirates' },
  { city: 'Sharjah', state: 'Sharjah', country: 'United Arab Emirates' },
  { city: 'Singapore', state: 'Central Region', country: 'Singapore' },
  { city: 'London', state: 'England', country: 'United Kingdom' },
  { city: 'Manchester', state: 'England', country: 'United Kingdom' },
  { city: 'Birmingham', state: 'England', country: 'United Kingdom' },
  { city: 'New York', state: 'New York', country: 'United States' },
  { city: 'San Francisco', state: 'California', country: 'United States' },
  { city: 'Austin', state: 'Texas', country: 'United States' },
  { city: 'Chicago', state: 'Illinois', country: 'United States' },
  { city: 'Toronto', state: 'Ontario', country: 'Canada' },
  { city: 'Vancouver', state: 'British Columbia', country: 'Canada' },
  { city: 'Sydney', state: 'New South Wales', country: 'Australia' },
  { city: 'Melbourne', state: 'Victoria', country: 'Australia' },
];

export const CITY_DIRECTORY: CityEntry[] = [
  ...Object.entries(INDIA_STATE_CITIES).flatMap(([state, cities]) =>
    cities.map((city) => ({ city, state, country: 'India' })),
  ),
  ...INTERNATIONAL_ENTRIES,
].sort((a, b) => a.city.localeCompare(b.city));

export const COUNTRIES: string[] = [
  'India',
  'United Arab Emirates',
  'Singapore',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Other',
];

export function findLocationByCity(city: string): CityEntry | undefined {
  return CITY_DIRECTORY.find((entry) => entry.city === city);
}

export function getStatesForCountry(country?: string | null): string[] {
  if (!country) {
    return Array.from(new Set(CITY_DIRECTORY.map((e) => e.state))).sort();
  }
  const states = Array.from(
    new Set(CITY_DIRECTORY.filter((e) => e.country === country).map((e) => e.state)),
  ).sort();
  return states.length > 0 ? [...states, 'Other'] : ['Other'];
}

export function getCitiesForSelection(country?: string | null, state?: string | null): CityEntry[] {
  const filtered = CITY_DIRECTORY.filter((e) => {
    if (state && state !== 'Other' && e.state !== state) return false;
    if (country && country !== 'Other' && e.country !== country) return false;
    return true;
  });
  return filtered;
}
