// Self-hosted Google Fonts (OFL): DM Serif Display, Inter (variable 400–700), STIX Two Text
// (variable 400–700). Files live in public/fonts so renders never depend on the network.
// Every face is loaded through delayRender before any frame is captured.
import { continueRender, delayRender, staticFile } from 'remotion';
import faces from './fonts.json';

let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading self-hosted fonts', { timeoutInMilliseconds: 60000 });
  Promise.all(
    faces.map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, {
        style: f.style,
        weight: f.weight,
        unicodeRange: f.unicodeRange,
        display: 'block',
      });
      return face.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
