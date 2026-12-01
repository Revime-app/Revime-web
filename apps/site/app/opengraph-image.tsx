import { ImageResponse } from 'next/og';

/** The default share card (Open Graph and X) for every page without its own image. */
export const alt = 'REVIME : la réparation de tous vos objets, par des réparateurs vérifiés près de chez vous';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#25324f', padding: 72, color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: '#ff1f4b', display: 'flex' }} />
          <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1 }}>REVIME</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Si ça se répare, quelqu’un près de chez vous sait le faire.</div>
          <div style={{ fontSize: 30, color: '#c9cfdc' }}>Publiez gratuitement, comparez les offres, payez à la validation.</div>
        </div>
      </div>
    ),
    size,
  );
}
