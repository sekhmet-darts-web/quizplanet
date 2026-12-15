// Additional presence check only. Authentication, ownership, venue settings,
// membership and reward eligibility must still be checked separately.
import {isIP} from 'node:net';

const remote = new Set(['menu','profile','statistics','rankings','events','venues','rewards']);
const onsite = new Set(['create','join','start','play','liveState','answer','clue','vote','redeem']);
const validId = id => typeof id === 'string' && id.trim().length > 0;
const validPoint = p => Number.isFinite(p?.lat) && Math.abs(p.lat)<=90 &&
  Number.isFinite(p?.lon) && Math.abs(p.lon)<=180;

export function menuLink(origin, venueId) {
  const url = new URL(origin);
  if (url.protocol!=='https:' || url.username || url.password ||
      typeof venueId!=='string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(venueId))
    throw Error('Adresse ou établissement invalide');
  return new URL('/bar/'+venueId,url.origin).href;
}

function inside(zone, fix) {
  if (!validPoint(zone) || !validPoint(fix) ||
      !Number.isFinite(zone.radiusM) || zone.radiusM<=0 ||
      !Number.isFinite(fix.accuracyM) || fix.accuracyM<=0) return false;
  const rad = Math.PI/180;
  const h = Math.sin((fix.lat-zone.lat)*rad/2)**2 +
    Math.cos(zone.lat*rad)*Math.cos(fix.lat*rad)*Math.sin((fix.lon-zone.lon)*rad/2)**2;
  const distance = 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
  return distance+fix.accuracyM <= zone.radiusM;
}

// Create once per authenticated server session and venue. Never deserialize
// this object from the phone. Recreate on logout, venue or policy changes.
// peerIP is the trusted network address observed by the server, not a header
// supplied by the client. A browser fix is a location signal, not attestation.
export function venueSession({venueId, sessionId, wifiIPs=[], zone, ttlMs, clock=Date.now}) {
  if (!validId(venueId) || !validId(sessionId) || !Number.isSafeInteger(ttlMs) || ttlMs<=0 ||
      !Array.isArray(wifiIPs) || !wifiIPs.every(ip=>typeof ip==='string' && isIP(ip)))
    throw Error('Configuration de présence invalide');
  const network = new Set(wifiIPs);
  let checkedAt=null;
  return {
    check({peerIP,fix}={}) {
      const now=clock();
      const ok=Number.isSafeInteger(now) && (network.has(peerIP) || inside(zone,fix));
      checkedAt=ok?now:null;
      return ok;
    },
    allows(action, targetVenue, currentSession) {
      if (remote.has(action)) return true;
      if (!onsite.has(action) || venueId!==targetVenue || sessionId!==currentSession ||
          checkedAt===null) return false;
      const now=clock();
      return Number.isSafeInteger(now) && now>=checkedAt && now-checkedAt<ttlMs;
    }
  };
}
