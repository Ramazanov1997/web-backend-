const DEFAULT_LAT = 48.8566;
const DEFAULT_LON = 2.3522;
const TIMEOUT_MS = 8000;
const USER_AGENT = 'DST-Project/1.0 (student project; https://github.com/Ramazanov1997/web-backend-)';

const getJson = async (url, headers = {}) => {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).host}`);
    return response.json();
};

const fromOpenMeteo = async (lat, lon) => {
    const url = 'https://api.open-meteo.com/v1/forecast'
        + `?latitude=${lat}&longitude=${lon}`
        + '&current=temperature_2m,relative_humidity_2m,wind_speed_10m';
    const data = await getJson(url);
    const current = data.current;
    if (!current) throw new Error('Open-Meteo: no current weather in response');

    return {
        source: 'Open-Meteo (https://open-meteo.com)',
        time: current.time,
        temperature: current.temperature_2m,
        temperature_unit: data.current_units?.temperature_2m ?? '°C',
        humidity: current.relative_humidity_2m,
        wind_speed: current.wind_speed_10m,
        wind_speed_unit: data.current_units?.wind_speed_10m ?? 'km/h'
    };
};

const fromMetNo = async (lat, lon) => {
    const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`;
    const data = await getJson(url, { 'User-Agent': USER_AGENT });
    const entry = data.properties?.timeseries?.[0];
    const details = entry?.data?.instant?.details;
    if (!details) throw new Error('MET Norway: no current weather in response');

    return {
        source: 'MET Norway (https://api.met.no)',
        time: entry.time,
        temperature: details.air_temperature,
        temperature_unit: '°C',
        humidity: details.relative_humidity,
        wind_speed: details.wind_speed,
        wind_speed_unit: 'm/s'
    };
};

const PROVIDERS = [fromOpenMeteo, fromMetNo];

const getExternal = async (req, res) => {
    const latitude = req.query.latitude === undefined ? DEFAULT_LAT : Number(req.query.latitude);
    const longitude = req.query.longitude === undefined ? DEFAULT_LON : Number(req.query.longitude);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90
        || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        return res.status(400).json({ error: 'Invalid latitude or longitude' });
    }

    const errors = [];
    for (const provider of PROVIDERS) {
        try {
            const current = await provider(latitude, longitude);
            return res.json({ location: { latitude, longitude }, current });
        } catch (err) {
            errors.push(err.message);
        }
    }

    console.error('getExternal: all providers failed:', errors.join(' | '));
    res.status(502).json({ error: 'External API is unavailable' });
};

module.exports = { getExternal };
