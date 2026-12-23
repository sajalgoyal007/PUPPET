import { level, type Tracks } from './duet';

// A pair of radial paths woven from the same 96 arm positions as the music.
export function rosette(tracks: Tracks) {
  const dots: string[] = [];
  const paths = tracks.map((track, slot) => {
    if (!track) return '';
    const color = slot ? '#ff836f' : '#ffc964';
    const points = track.map((pose, i) => {
      const angle = (i/track.length - 0.25) * 2 * Math.PI;
      const radius = 46 + slot * 42 + 50 * level(pose);
      const point = (r: number) => [150 + Math.cos(angle)*r,150 + Math.sin(angle)*r].map(v => v.toFixed(2));
      const [x,y] = point(radius);
      const [u,v] = point(radius - 12 - 12 * pose.flare);
      dots.push('<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.3" opacity=".68"/>');
      if (i%3===0) dots.push('<circle cx="'+x+'" cy="'+y+'" r="2" fill="'+color+'"/>');
      return x+','+y;
    });
    return '<polygon points="'+points.join(' ')+'" fill="'+color+'" fill-opacity=".09" stroke="'+color+'" stroke-width="1.7"/>';
  });
  const motif = Array.from({length:16},(_,i)=>'<g transform="rotate('+i*22.5+' 150 150)"><path d="M150 109Q134 130 150 150Q166 130 150 109Z" fill="'+(i%2?'#61c6b0':'#efb257')+'" stroke="#34102a"/><path d="M150 6l3 4-3 4-3-4z" fill="#f8d796"/></g>').join('');
  return '<g fill="none" stroke="#cf935e" stroke-width=".8"><circle cx="150" cy="150" r="148"/><circle cx="150" cy="150" r="134" stroke-dasharray="1 4"/><circle cx="150" cy="150" r="43"/></g>'+paths.join('')+dots.join('')+motif+'<circle cx="150" cy="150" r="10" fill="#310f23" stroke="#ffe0a3"/><circle cx="150" cy="150" r="5" fill="#ffc45f"/>';
}

export function printSVG(tracks: Tracks, title: string) {
  const escaped = title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 360 450"><rect width="360" height="450" fill="#2b0c22"/><rect x="10" y="10" width="340" height="430" rx="12" fill="none" stroke="#bc8455"/><g transform="translate(30 58)">'+rosette(tracks)+'</g><g text-anchor="middle" fill="#ffdc9e"><text x="180" y="39" letter-spacing="3" font-size="11">KALAVERSE  /  RAJASTHAN</text><text x="180" y="394" font-size="'+Math.min(21,445/Math.max(1,Array.from(title).length))+'">'+escaped+'</text><text x="180" y="417" font-size="9" letter-spacing="2">KATHPUTLI   ·   08 SECONDS</text></g></svg>';
}
