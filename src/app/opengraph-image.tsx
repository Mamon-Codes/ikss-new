import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';

export async function GET() {
  return new ImageResponse(
    <div
      style={{
        fontSize: 120,
        background: '#1f5f47',
        width: 1200,
        height: 630,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ffffff',
        fontFamily: 'Fraunces, Georgia, serif',
      }}
    >
      IKSS — Islamic Knowledge Seekers of SUST
    </div>,
    {
      width: 1200,
      height: 630,
    }
  );
}

export default GET;
