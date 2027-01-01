// The pets peeking over the footer fence.
const P = '#283e70';
export const DOLLS = {
  dog: { name: 'Dog', fur: '#f08a3c', pale: '#fff4e4', ear: '#c9602a', behind: '', ears: '<path d="M118 92C70 78 48 130 58 190c6 34 40 30 48 0 6-24 8-50 26-72zM282 92c48-14 70 38 60 98-6 34-40 30-48 0-6-24-8-50-26-72z" fill="EAR"/>' },
  cat: { name: 'Cat', fur: '#9aa3b8', pale: '#eef1f7', ear: '#f7a3b3', behind: '<path d="M106 128 112 30c1-10 9-12 16-5l58 48zM294 128 288 30c-1-10-9-12-16-5l-58 48z" fill="FUR"/><path d="M122 92l3-40 32 27zM278 92l-3-40-32 27z" fill="EAR"/>', ears: '<path d="M182 66l4 34M200 62v40M218 66l-4 34" stroke="#626b84" stroke-width="11" stroke-linecap="round"/><path d="M92 170l-40-8M92 184l-40 6M308 170l40-8M308 184l40 6" stroke="#626b84" stroke-width="4" stroke-linecap="round"/>' },
};
DOLLS.pup = { ...DOLLS.dog, fur: '#f6cfae', pale: '#fff3e6', ear: '#e9a878' };
const shape = d => `${d.behind}<path d="M150 232C112 290 104 350 108 420q2 26 30 26h124q28 0 30-26c4-70-4-130-42-188z" fill="FUR"/>
<path d="M140 256c-36 14-58 52-62 92-2 24 26 30 36 10l36-60zM260 256c36 14 58 52 62 92 2 24-26 30-36 10l-36-60z" fill="FUR"/>
<ellipse cx="156" cy="456" rx="44" ry="24" fill="PALE"/><ellipse cx="244" cy="456" rx="44" ry="24" fill="PALE"/>
<ellipse cx="200" cy="152" rx="112" ry="94" fill="FUR"/>`;
export function doll(id) {
  const d = DOLLS[id], tint = s => s.replaceAll('FUR', d.fur).replaceAll('PALE', d.pale).replaceAll('EAR', d.ear), s = shape(d);
  return `<g fill="#fff" stroke="#fff" stroke-width="26" stroke-linejoin="round" class="cut">${(s + (id !== 'cat' ? d.ears : '')).replaceAll(/fill="\w+"/g, '')}</g>${tint(s)}
<ellipse cx="200" cy="352" rx="54" ry="72" fill="${d.pale}"/>
<path d="M88 152a112 94 0 0 0 224 0c0 74-50 74-112 74s-112 0-112-74z" fill="${P}" opacity=".07"/>
<ellipse cx="200" cy="188" rx="50" ry="35" fill="${d.pale}"/>${tint(d.ears)}
<g class="blink"><ellipse cx="156" cy="148" rx="12" ry="15" fill="${P}"/><ellipse cx="244" cy="148" rx="12" ry="15" fill="${P}"/><circle cx="160" cy="142" r="4.5" fill="#fff"/><circle cx="248" cy="142" r="4.5" fill="#fff"/></g>
<path d="M186 168q14-8 28 0q-2 14-14 16q-12-2-14-16z" fill="${id !== 'cat' ? P : '#ec6f8c'}"/><path d="M200 184v6m-18 2q8 12 18 0q10 12 18 0" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="122" cy="182" rx="15" ry="9" fill="#f2c09c" opacity=".5"/><ellipse cx="278" cy="182" rx="15" ry="9" fill="#f2c09c" opacity=".5"/>`;
}
