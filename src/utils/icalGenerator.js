export const generateICalEvent = (date, time, duration, topic, attendeeName, attendeeEmail, joinLink) => {
  const parseTime = (timeStr) => {
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return { hours: 9, minutes: 0 };

    let hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const period = match[3].toUpperCase();

    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    return { hours, minutes };
  };

  const [year, month, day] = date.split('-').map(Number);
  const { hours, minutes } = parseTime(time);

  // Use a simple local formatting for "Floating Time" (no Z, no TZID)
  // This ensures the event shows up at the exact time the user saw on the screen
  const formatICalDate = (y, mo, d, h, mi) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${y}${pad(mo)}${pad(d)}T${pad(h)}${pad(mi)}00`;
  };

  const startStr = formatICalDate(year, month, day, hours, minutes);
  
  // Calculate end time
  const startDate = new Date(year, month - 1, day, hours, minutes);
  const endDate = new Date(startDate.getTime() + duration * 60 * 1000);
  const endStr = formatICalDate(
    endDate.getFullYear(), 
    endDate.getMonth() + 1, 
    endDate.getDate(), 
    endDate.getHours(), 
    endDate.getMinutes()
  );

  const now = new Date();
  const stampStr = formatICalDate(
    now.getFullYear(), 
    now.getMonth() + 1, 
    now.getDate(), 
    now.getHours(), 
    now.getMinutes()
  );

  const uid = `${Math.random().toString(36).substring(2, 15)}@Hephzibah Technologies.com`;

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Hephzibah Technologies//Meeting Scheduler//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:${uid}
DTSTAMP:${stampStr}
DTSTART:${startStr}
DTEND:${endStr}
SUMMARY:Hephzibah Technologies ${topic} Meeting
DESCRIPTION:Meeting scheduled with Hephzibah Technologies Team. \nJoin Link: ${joinLink}
LOCATION:${joinLink || 'Online Meeting'}
ORGANIZER;CN=Hephzibah Technologies:mailto:${process.env.FROM_EMAIL || 'meetings@hephzibahtech.com'}
ATTENDEE;CN=${attendeeName};RSVP=TRUE:mailto:${attendeeEmail}
STATUS:CONFIRMED
TRANSP:OPAQUE
END:VEVENT
END:VCALENDAR`;
};
