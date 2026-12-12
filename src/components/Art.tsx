import { useId, type JSX } from 'react';

export type AnimalId = 'cat' | 'cow' | 'duck' | 'elephant' | 'frog' | 'bird';
export type ShapeId = 'circle' | 'square' | 'triangle' | 'star' | 'diamond' | 'heart';
export type ActionPoseId = 'bunny' | 'plane' | 'stomp' | 'reach' | 'freeze';

export function BrandMark({ size = 40 }: { size?: number }): JSX.Element {
  const uid = useId();
  const frameId = `cilukba-frame-${uid}`;
  const medallionId = `cilukba-medallion-${uid}`;

  return (
    <svg width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true">
      <defs>
        <clipPath id={frameId}>
          <rect width="128" height="128" rx="30" />
        </clipPath>
        <clipPath id={medallionId}>
          <circle cx="64" cy="64" r="53" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${frameId})`}>
        <rect width="128" height="128" fill="#2B6E4F" />
        <g clipPath={`url(#${medallionId})`}>
          <circle cx="64" cy="64" r="53" fill="#35825E" />
          <path d="M64 42V28" stroke="#96E8B3" strokeWidth="5" strokeLinecap="round" />
          <path d="M64 31C55 31 48 25 48 18C57 18 63 24 64 31Z" fill="#96E8B3" />
          <path d="M64 28C73 28 80 23 80 16C72 16 65 21 64 28Z" fill="#6FD497" />
          <circle cx="36" cy="52" r="10.5" fill="#FFF9F0" />
          <circle cx="36" cy="52" r="5.2" fill="#FFB899" />
          <circle cx="92" cy="52" r="10.5" fill="#FFF9F0" />
          <circle cx="92" cy="52" r="5.2" fill="#FFB899" />
          <circle cx="64" cy="70" r="34" fill="#FFFDF7" />
          <ellipse cx="64" cy="110" rx="34" ry="20" fill="#52A87E" />
          <circle cx="50" cy="65" r="5.8" fill="#182421" />
          <circle cx="48" cy="63" r="2" fill="#FFFFFF" />
          <circle cx="78" cy="65" r="5.8" fill="#182421" />
          <circle cx="76" cy="63" r="2" fill="#FFFFFF" />
          <ellipse cx="42" cy="75" rx="6" ry="3.5" fill="#FF9E83" opacity="0.88" />
          <ellipse cx="86" cy="75" rx="6" ry="3.5" fill="#FF9E83" opacity="0.88" />
          <path d="M56 75.5Q64 84 72 75.5" stroke="#182421" strokeWidth="4.4" strokeLinecap="round" />
          <g transform="rotate(18 34 97)">
            <path
              d="M22 87C22 79.5 27.5 74.5 34 74.5C39.5 74.5 43.5 78 45 83C48 83 50.5 85.5 50.5 88.5C50.5 91.5 48 94 45 94V118H22V87Z"
              fill="#F7B731"
              stroke="#2B6E4F"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
          <g transform="rotate(-18 94 97)">
            <path
              d="M106 87C106 79.5 100.5 74.5 94 74.5C88.5 74.5 84.5 78 83 83C80 83 77.5 85.5 77.5 88.5C77.5 91.5 80 94 83 94V118H106V87Z"
              fill="#F7B731"
              stroke="#2B6E4F"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function AnimalIllustration({
  id,
  size = 88,
  className = ''
}: {
  id: AnimalId;
  size?: number;
  className?: string;
}): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `an3d-${id}-${rawUid}`;
  const combinedClass = `animal-svg animal-svg-${id} pp-clay-fig ${className}`.trim();

  switch (id) {
    case 'cat':
      return (
        <svg className={combinedClass} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-fur`} cx="35%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFD29D" />
              <stop offset="56%" stopColor="#F4924E" />
              <stop offset="100%" stopColor="#C96024" />
            </radialGradient>
            <radialGradient id={`${uid}-ear`} cx="40%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#F9AD6A" />
              <stop offset="100%" stopColor="#C65922" />
            </radialGradient>
            <radialGradient id={`${uid}-blush`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF7A93" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FF7A93" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />
          <path className="animal-ear animal-ear-left" d="M21 42C16 25 20 15 26 15C33 15 41 25 42 32Z" fill={`url(#${uid}-ear)`} />
          <path d="M24 36C22 27 24 22 27 22C31 22 35 27 36 32Z" fill="#FFB5C5" />
          <path className="animal-ear animal-ear-right" d="M75 42C80 25 76 15 70 15C63 15 55 25 54 32Z" fill={`url(#${uid}-ear)`} />
          <path d="M72 36C74 27 72 22 69 22C65 22 61 27 60 32Z" fill="#FFB5C5" />
          <ellipse className="animal-face" cx="48" cy="54" rx="30" ry="27" fill={`url(#${uid}-fur)`} />
          <ellipse cx="38" cy="37" rx="10" ry="4.5" fill="#FFFFFF" opacity="0.42" transform="rotate(-16 38 37)" />
          {/* Forehead stripes */}
          <path d="M48 28V35M41 30L43 36M55 30L53 36" stroke="#C65922" strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
          <ellipse cx="30" cy="60" rx="7" ry="4.5" fill={`url(#${uid}-blush)`} />
          <ellipse cx="66" cy="60" rx="7" ry="4.5" fill={`url(#${uid}-blush)`} />
          <g className="animal-eyes">
            <circle className="animal-eye animal-eye-left" cx="37" cy="51" r="5.6" fill="#172033" />
            <circle cx="35.2" cy="49" r="2.1" fill="#FFFFFF" />
            <circle cx="39" cy="53" r="1" fill="#FFFFFF" opacity="0.8" />
            <circle className="animal-eye animal-eye-right" cx="59" cy="51" r="5.6" fill="#172033" />
            <circle cx="57.2" cy="49" r="2.1" fill="#FFFFFF" />
            <circle cx="61" cy="53" r="1" fill="#FFFFFF" opacity="0.8" />
          </g>
          <ellipse cx="48" cy="58.5" rx="4.4" ry="3.2" fill="#E85A71" />
          <path d="M48 61.5V65M48 65C44.5 68 41 67 39.5 65M48 65C51.5 68 55 67 56.5 65" stroke="#5A2818" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path className="animal-whiskers" d="M16 54L27 56M16 61L27 60M80 54L69 56M80 61L69 60" stroke="#9A451C" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'cow':
      return (
        <svg className={combinedClass} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-white`} cx="36%" cy="24%" r="76%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#F3F6FA" />
              <stop offset="100%" stopColor="#CFD9E5" />
            </radialGradient>
            <radialGradient id={`${uid}-snout`} cx="36%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFE1DC" />
              <stop offset="62%" stopColor="#F9B5AD" />
              <stop offset="100%" stopColor="#DC847B" />
            </radialGradient>
            <radialGradient id={`${uid}-horn`} cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FFF2B2" />
              <stop offset="100%" stopColor="#DF9B1A" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />
          <ellipse className="animal-ear animal-ear-left" cx="19" cy="39" rx="11" ry="6.5" transform="rotate(-14 19 39)" fill="#2B3445" />
          <ellipse cx="20" cy="40" rx="6" ry="3.2" transform="rotate(-14 20 40)" fill="#F9B5AD" />
          <ellipse className="animal-ear animal-ear-right" cx="77" cy="39" rx="11" ry="6.5" transform="rotate(14 77 39)" fill="#2B3445" />
          <ellipse cx="76" cy="40" rx="6" ry="3.2" transform="rotate(14 76 40)" fill="#F9B5AD" />
          <path d="M30 28C26 16 34 13 38 24Z" fill={`url(#${uid}-horn)`} />
          <path d="M66 28C70 16 62 13 58 24Z" fill={`url(#${uid}-horn)`} />
          <rect className="animal-face" x="21" y="24" width="54" height="50" rx="24" fill={`url(#${uid}-white)`} />
          <ellipse cx="34" cy="36" rx="10" ry="9" fill="#2B3445" opacity="0.9" />
          <ellipse cx="63" cy="31" rx="6" ry="5" fill="#2B3445" opacity="0.88" />
          <ellipse cx="46" cy="31" rx="10" ry="4" fill="#FFFFFF" opacity="0.72" />
          <g className="animal-eyes">
            <circle className="animal-eye animal-eye-left" cx="37" cy="47" r="5.2" fill="#172033" />
            <circle cx="35.3" cy="45.2" r="2" fill="#FFFFFF" />
            <circle className="animal-eye animal-eye-right" cx="59" cy="47" r="5.2" fill="#172033" />
            <circle cx="57.3" cy="45.2" r="2" fill="#FFFFFF" />
          </g>
          <rect x="23" y="54" width="50" height="26" rx="13" fill={`url(#${uid}-snout)`} />
          <ellipse cx="38" cy="60" rx="9" ry="3.2" fill="#FFFFFF" opacity="0.45" />
          <ellipse cx="38" cy="66" rx="3.4" ry="4.4" fill="#8C4A46" />
          <ellipse cx="58" cy="66" rx="3.4" ry="4.4" fill="#8C4A46" />
          <path d="M43 72Q48 76 53 72" stroke="#8C4A46" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'duck':
      return (
        <svg className={combinedClass} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-yellow`} cx="35%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFF7B2" />
              <stop offset="56%" stopColor="#FFD23F" />
              <stop offset="100%" stopColor="#E09412" />
            </radialGradient>
            <radialGradient id={`${uid}-beak`} cx="35%" cy="28%" r="74%">
              <stop offset="0%" stopColor="#FFB074" />
              <stop offset="60%" stopColor="#F26E2A" />
              <stop offset="100%" stopColor="#BA4411" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="26" ry="5.5" fill="#0F1E36" opacity="0.14" />
          <ellipse className="animal-body" cx="48" cy="70" rx="28" ry="15" fill={`url(#${uid}-yellow)`} />
          <path className="animal-crest" d="M44 21C44 12 52 11 54 18C57 14 61 17 57 22Z" fill={`url(#${uid}-yellow)`} />
          <circle className="animal-face" cx="48" cy="44" r="25" fill={`url(#${uid}-yellow)`} />
          <ellipse cx="38" cy="30" rx="8.5" ry="4" fill="#FFFFFF" opacity="0.58" transform="rotate(-18 38 30)" />
          <circle cx="30" cy="48" r="5" fill="#FF8C69" opacity="0.45" />
          <circle cx="66" cy="48" r="5" fill="#FF8C69" opacity="0.45" />
          <g className="animal-eyes">
            <circle className="animal-eye animal-eye-left" cx="38" cy="40" r="5.2" fill="#172033" />
            <circle cx="36.2" cy="38.2" r="2" fill="#FFFFFF" />
            <circle className="animal-eye animal-eye-right" cx="58" cy="40" r="5.2" fill="#172033" />
            <circle cx="56.2" cy="38.2" r="2" fill="#FFFFFF" />
          </g>
          <ellipse className="animal-beak" cx="48" cy="52" rx="14" ry="7.5" fill={`url(#${uid}-beak)`} />
          <ellipse cx="43" cy="49" rx="5.5" ry="2.2" fill="#FFFFFF" opacity="0.48" />
        </svg>
      );
    case 'elephant':
      return (
        <svg className={combinedClass} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-body`} cx="35%" cy="25%" r="74%">
              <stop offset="0%" stopColor="#CBE8FA" />
              <stop offset="56%" stopColor="#7DB6DA" />
              <stop offset="100%" stopColor="#467CA4" />
            </radialGradient>
            <radialGradient id={`${uid}-ear`} cx="35%" cy="28%" r="75%">
              <stop offset="0%" stopColor="#A9D3F0" />
              <stop offset="100%" stopColor="#4E83AA" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />
          <circle className="animal-ear animal-ear-left" cx="21" cy="48" r="19" fill={`url(#${uid}-ear)`} />
          <circle cx="23" cy="49" r="11" fill="#F9B8C6" opacity="0.72" />
          <circle className="animal-ear animal-ear-right" cx="75" cy="48" r="19" fill={`url(#${uid}-ear)`} />
          <circle cx="73" cy="49" r="11" fill="#F9B8C6" opacity="0.72" />
          <circle className="animal-face" cx="48" cy="48" r="26" fill={`url(#${uid}-body)`} />
          <ellipse cx="38" cy="33" rx="9" ry="4.2" fill="#FFFFFF" opacity="0.48" transform="rotate(-16 38 33)" />
          <circle cx="31" cy="54" r="5" fill="#FF8FA3" opacity="0.48" />
          <circle cx="65" cy="54" r="5" fill="#FF8FA3" opacity="0.48" />
          <g className="animal-eyes">
            <circle className="animal-eye animal-eye-left" cx="38" cy="44" r="5.2" fill="#172033" />
            <circle cx="36.2" cy="42.2" r="2" fill="#FFFFFF" />
            <circle className="animal-eye animal-eye-right" cx="58" cy="44" r="5.2" fill="#172033" />
            <circle cx="56.2" cy="42.2" r="2" fill="#FFFFFF" />
          </g>
          <path className="animal-trunk" d="M48 52V71C48 77 56 77 57 70" stroke={`url(#${uid}-body)`} strokeWidth="12" strokeLinecap="round" />
          <path d="M45 55V68" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
        </svg>
      );
    case 'frog':
      return (
        <svg className={combinedClass} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-green`} cx="35%" cy="24%" r="74%">
              <stop offset="0%" stopColor="#9AF0BE" />
              <stop offset="56%" stopColor="#39BA79" />
              <stop offset="100%" stopColor="#1B7D50" />
            </radialGradient>
            <radialGradient id={`${uid}-belly`} cx="40%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#F1FFE9" />
              <stop offset="100%" stopColor="#B8EFC4" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="82" rx="26" ry="5.5" fill="#0F1E36" opacity="0.14" />
          <circle cx="32" cy="30" r="13" fill={`url(#${uid}-green)`} />
          <circle cx="64" cy="30" r="13" fill={`url(#${uid}-green)`} />
          <ellipse className="animal-face" cx="48" cy="56" rx="31" ry="23" fill={`url(#${uid}-green)`} />
          <ellipse cx="48" cy="65" rx="21" ry="11" fill={`url(#${uid}-belly)`} opacity="0.88" />
          <circle cx="32" cy="30" r="7.5" fill="#FFFFFF" />
          <circle cx="64" cy="30" r="7.5" fill="#FFFFFF" />
          <g className="animal-eyes">
            <circle className="animal-eye animal-eye-left" cx="32" cy="30" r="4.4" fill="#172033" />
            <circle cx="30.6" cy="28.4" r="1.7" fill="#FFFFFF" />
            <circle className="animal-eye animal-eye-right" cx="64" cy="30" r="4.4" fill="#172033" />
            <circle cx="62.6" cy="28.4" r="1.7" fill="#FFFFFF" />
          </g>
          <ellipse cx="27" cy="56" rx="6" ry="4" fill="#FF8C8C" opacity="0.65" />
          <ellipse cx="69" cy="56" rx="6" ry="4" fill="#FF8C8C" opacity="0.65" />
          <path className="animal-mouth" d="M34 57C40 66 56 66 62 57" stroke="#145236" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'bird':
      return (
        <svg className={combinedClass} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-blue`} cx="35%" cy="24%" r="74%">
              <stop offset="0%" stopColor="#99E1FF" />
              <stop offset="56%" stopColor="#2A9DF4" />
              <stop offset="100%" stopColor="#0D62A8" />
            </radialGradient>
            <radialGradient id={`${uid}-wing`} cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#5EC2FA" />
              <stop offset="100%" stopColor="#0C5594" />
            </radialGradient>
            <radialGradient id={`${uid}-beak`} cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FFE58F" />
              <stop offset="100%" stopColor="#E68A00" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="82" rx="22" ry="5" fill="#0F1E36" opacity="0.14" />
          <path d="M44 21C45 12 52 12 53 20C57 16 61 19 56 24Z" fill={`url(#${uid}-blue)`} />
          <ellipse className="animal-wing animal-wing-left" cx="21" cy="54" rx="10" ry="14" transform="rotate(20 21 54)" fill={`url(#${uid}-wing)`} />
          <ellipse className="animal-wing animal-wing-right" cx="75" cy="54" rx="10" ry="14" transform="rotate(-20 75 54)" fill={`url(#${uid}-wing)`} />
          <circle className="animal-face" cx="48" cy="50" r="27" fill={`url(#${uid}-blue)`} />
          <ellipse cx="38" cy="34" rx="9" ry="4" fill="#FFFFFF" opacity="0.48" transform="rotate(-18 38 34)" />
          <ellipse cx="48" cy="62" rx="17" ry="13" fill="#E6F5FF" />
          <circle cx="31" cy="50" r="4.8" fill="#FF96AE" opacity="0.58" />
          <circle cx="65" cy="50" r="4.8" fill="#FF96AE" opacity="0.58" />
          <g className="animal-eyes">
            <circle className="animal-eye animal-eye-left" cx="38" cy="43" r="5" fill="#172033" />
            <circle cx="36.4" cy="41.4" r="1.9" fill="#FFFFFF" />
            <circle className="animal-eye animal-eye-right" cx="58" cy="43" r="5" fill="#172033" />
            <circle cx="56.4" cy="41.4" r="1.9" fill="#FFFFFF" />
          </g>
          <path className="animal-beak" d="M42 49Q48 46 54 49L48 58Z" fill={`url(#${uid}-beak)`} />
        </svg>
      );
  }
}

export function ShapeGlyph({
  shape,
  fill,
  size = 68,
  cutout = false
}: {
  shape: ShapeId;
  fill: string;
  size?: number;
  cutout?: boolean;
}): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `shp3d-${shape}-${rawUid}`;
  const stroke = cutout ? '#8CA4B8' : 'none';
  const strokeDasharray = cutout ? '6 5' : undefined;
  const actualFill = cutout ? '#DCE8F2' : `url(#${uid}-grad)`;

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      {!cutout && (
        <defs>
          <radialGradient id={`${uid}-grad`} cx="32%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
            <stop offset="28%" stopColor={fill} />
            <stop offset="100%" stopColor={fill} />
          </radialGradient>
        </defs>
      )}
      {!cutout && <ellipse cx="40" cy="72" rx="22" ry="4.5" fill="#0F1E36" opacity="0.16" />}
      {shape === 'circle' && (
        <>
          <circle cx="40" cy="40" r="30" fill={actualFill} stroke={stroke} strokeWidth="3" strokeDasharray={strokeDasharray} />
          {!cutout && <ellipse cx="30" cy="26" rx="9" ry="4.5" fill="#FFFFFF" opacity="0.52" transform="rotate(-24 30 26)" />}
        </>
      )}
      {shape === 'square' && (
        <>
          <rect x="12" y="12" width="56" height="56" rx="14" fill={actualFill} stroke={stroke} strokeWidth="3" strokeDasharray={strokeDasharray} />
          {!cutout && <rect x="18" y="17" width="24" height="6" rx="3" fill="#FFFFFF" opacity="0.42" />}
        </>
      )}
      {shape === 'triangle' && (
        <>
          <path
            d="M40 10L70 66H10L40 10Z"
            strokeLinejoin="round"
            fill={actualFill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={strokeDasharray}
          />
          {!cutout && <ellipse cx="36" cy="33" rx="6" ry="3.2" fill="#FFFFFF" opacity="0.45" transform="rotate(-48 36 33)" />}
        </>
      )}
      {shape === 'star' && (
        <>
          <path
            d="M40 8L49.2 27.2L70.4 30.1L55 44.9L58.8 66L40 55.9L21.2 66L25 44.9L9.6 30.1L30.8 27.2L40 8Z"
            strokeLinejoin="round"
            fill={actualFill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={strokeDasharray}
          />
          {!cutout && <circle cx="38" cy="30" r="5" fill="#FFFFFF" opacity="0.42" />}
        </>
      )}
      {shape === 'diamond' && (
        <>
          <path
            d="M40 8L70 40L40 72L10 40L40 8Z"
            strokeLinejoin="round"
            fill={actualFill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={strokeDasharray}
          />
          {!cutout && <ellipse cx="34" cy="29" rx="6.5" ry="3" fill="#FFFFFF" opacity="0.45" transform="rotate(-42 34 29)" />}
        </>
      )}
      {shape === 'heart' && (
        <>
          <path
            d="M40 68C40 68 12 50 12 29C12 18.5 20.5 12 29 12C34.8 12 38.5 15.2 40 18.5C41.5 15.2 45.2 12 51 12C59.5 12 68 18.5 68 29C68 50 40 68 40 68Z"
            strokeLinejoin="round"
            fill={actualFill}
            stroke={stroke}
            strokeWidth="3"
            strokeDasharray={strokeDasharray}
          />
          {!cutout && <ellipse cx="26" cy="24" rx="6" ry="3.2" fill="#FFFFFF" opacity="0.5" transform="rotate(-24 26 24)" />}
        </>
      )}
    </svg>
  );
}

export function ActionPoseIllustration({
  pose,
  active,
  gender = 'boy',
  nightMode = false
}: {
  pose: ActionPoseId;
  active: boolean;
  gender?: 'boy' | 'girl';
  nightMode?: boolean;
}): JSX.Element {
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const uid = `pose3d-${pose}-${rawUid}`;
  const isGirl = gender === 'girl';
  const lift = active ? -11 : 0;

  const skyTop = nightMode ? (isGirl ? '#181534' : '#0E1C38') : isGirl ? '#DFD8FF' : '#B9E6FE';
  const skyBot = nightMode ? (isGirl ? '#312A63' : '#1E3A6E') : isGirl ? '#F4F1FF' : '#EFF9FF';
  const outfitTop = isGirl ? '#949BFF' : '#58C4F6';
  const outfitBot = isGirl ? '#434EC7' : '#0369A1';

  return (
    <svg width="168" height="168" viewBox="0 0 168 168" fill="none" aria-hidden="true" className="pp-pose-svg">
      <defs>
        <clipPath id={`${uid}-clip`}>
          <rect x="4" y="4" width="160" height="160" rx="34" />
        </clipPath>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <radialGradient id={`${uid}-hill`} cx="50%" cy="15%" r="76%">
          <stop offset="0%" stopColor={nightMode ? '#24755C' : '#73DB9F'} />
          <stop offset="100%" stopColor={nightMode ? '#134239' : '#249B6B'} />
        </radialGradient>
        <radialGradient id={`${uid}-sun`} cx="34%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFF7C7" />
          <stop offset="60%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <radialGradient id={`${uid}-skin`} cx="36%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#FFF4EA" />
          <stop offset="62%" stopColor="#FDD6BA" />
          <stop offset="100%" stopColor="#E1A380" />
        </radialGradient>
        <radialGradient id={`${uid}-outfit`} cx="35%" cy="24%" r="76%">
          <stop offset="0%" stopColor={outfitTop} />
          <stop offset="100%" stopColor={outfitBot} />
        </radialGradient>
        <radialGradient id={`${uid}-bunny`} cx="36%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#FFF5EB" />
          <stop offset="100%" stopColor="#DFD0C3" />
        </radialGradient>
        <radialGradient id={`${uid}-ele`} cx="35%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#CBE8FA" />
          <stop offset="56%" stopColor="#7DB6DA" />
          <stop offset="100%" stopColor="#467CA4" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#${uid}-clip)`}>
        {/* Petit Planet Backdrop */}
        <rect x="4" y="4" width="160" height="160" fill={`url(#${uid}-sky)`} />
        <circle cx="136" cy="30" r="14" fill={`url(#${uid}-sun)`} />
        {nightMode && <circle cx="141" cy="26" r="11" fill={skyTop} />}
        <g opacity={nightMode ? '0.2' : '0.88'}>
          <ellipse cx="38" cy="40" rx="16" ry="7.5" fill="#FFFFFF" />
          <circle cx="31" cy="35" r="8" fill="#FFFFFF" />
          <circle cx="43" cy="34" r="9.5" fill="#FFFFFF" />
        </g>
        <ellipse cx="84" cy="186" rx="116" ry="64" fill={`url(#${uid}-hill)`} />

        {/* Dynamic ground shadow shrinks as character jumps */}
        <ellipse
          cx="84"
          cy="144"
          rx={active ? 22 : 30}
          ry={active ? 4.5 : 6}
          fill="#0F1E36"
          opacity={active ? 0.12 : 0.2}
          style={{ transition: 'all 220ms ease-out' }}
        />

        <g transform={`translate(0, ${lift})`} style={{ transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
          {pose === 'bunny' && (
            <>
              {/* 3D Clay Jumping Bunny Chibi */}
              <ellipse cx="72" cy="34" rx="7" ry="18" transform="rotate(-12 72 34)" fill={`url(#${uid}-bunny)`} />
              <ellipse cx="72" cy="35" rx="3.4" ry="11" transform="rotate(-12 72 35)" fill="#FFB5C5" />
              <ellipse cx="96" cy="34" rx="7" ry="18" transform="rotate(12 96 34)" fill={`url(#${uid}-bunny)`} />
              <ellipse cx="96" cy="35" rx="3.4" ry="11" transform="rotate(12 96 35)" fill="#FFB5C5" />
              <rect x="64" y="84" width="40" height="36" rx="18" fill={`url(#${uid}-outfit)`} />
              <circle cx="55" cy="96" r="9" fill={`url(#${uid}-bunny)`} />
              <circle cx="113" cy="96" r="9" fill={`url(#${uid}-bunny)`} />
              <ellipse cx="73" cy="128" rx="10" ry="8" fill="#F59E0B" />
              <ellipse cx="95" cy="128" rx="10" ry="8" fill="#F59E0B" />
              <circle cx="84" cy="66" r="24" fill={`url(#${uid}-bunny)`} />
              <circle cx="76" cy="64" r="3.6" fill="#172033" />
              <circle cx="74.8" cy="62.8" r="1.4" fill="#FFFFFF" />
              <circle cx="92" cy="64" r="3.6" fill="#172033" />
              <circle cx="90.8" cy="62.8" r="1.4" fill="#FFFFFF" />
              <ellipse cx="84" cy="70" rx="3.8" ry="2.6" fill="#FF7A93" />
            </>
          )}

          {pose === 'plane' && (
            <>
              {/* 3D Clay Balancing Airplane Chibi */}
              <g transform={active ? 'rotate(-7 84 96)' : 'rotate(4 84 96)'}>
                <rect x="30" y="84" width="108" height="16" rx="8" fill={`url(#${uid}-outfit)`} />
                <circle cx="30" cy="92" r="9" fill={`url(#${uid}-skin)`} />
                <circle cx="138" cy="92" r="9" fill={`url(#${uid}-skin)`} />
                <rect x="66" y="76" width="36" height="38" rx="16" fill={`url(#${uid}-outfit)`} />
                <path d="M84 89L86 94L91 95L87 98L88 103L84 100L80 103L81 98L77 95L82 94Z" fill="#FFD166" />
                <ellipse cx="80" cy="128" rx="10" ry="7.5" fill={isGirl ? '#F472B6' : '#F59E0B'} />
                <ellipse cx="105" cy="118" rx="10" ry="7" transform="rotate(-24 105 118)" fill={isGirl ? '#F472B6' : '#F59E0B'} />
                <circle cx="84" cy="56" r="23" fill={`url(#${uid}-skin)`} />
                <path d="M62 52C64 31 104 31 106 52C95 41 73 41 62 52Z" fill="#462C23" />
                <circle cx="76" cy="57" r="3.6" fill="#172033" />
                <circle cx="74.8" cy="55.8" r="1.4" fill="#FFFFFF" />
                <circle cx="92" cy="57" r="3.6" fill="#172033" />
                <circle cx="90.8" cy="55.8" r="1.4" fill="#FFFFFF" />
                <path d="M78 65Q84 70 90 65" stroke="#7D3B3F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              </g>
            </>
          )}

          {pose === 'stomp' && (
            <>
              {/* 3D Clay Stomping Baby Elephant */}
              <circle cx="52" cy="60" r="17" fill={`url(#${uid}-ele)`} />
              <circle cx="54" cy="61" r="10" fill="#F9B8C6" opacity="0.72" />
              <circle cx="116" cy="60" r="17" fill={`url(#${uid}-ele)`} />
              <circle cx="114" cy="61" r="10" fill="#F9B8C6" opacity="0.72" />
              <rect x="62" y="80" width="44" height="40" rx="18" fill={`url(#${uid}-ele)`} />
              <ellipse cx="70" cy={active ? 118 : 130} rx="12" ry="9" fill="#528AB3" />
              <ellipse cx="98" cy={active ? 130 : 122} rx="12" ry="9" fill="#528AB3" />
              <circle cx="84" cy="60" r="23" fill={`url(#${uid}-ele)`} />
              <circle cx="76" cy="56" r="3.6" fill="#172033" />
              <circle cx="74.8" cy="54.8" r="1.4" fill="#FFFFFF" />
              <circle cx="92" cy="56" r="3.6" fill="#172033" />
              <circle cx="90.8" cy="54.8" r="1.4" fill="#FFFFFF" />
              <path d="M84 63V79C84 84 91 84 92 78" stroke={`url(#${uid}-ele)`} strokeWidth="9" strokeLinecap="round" />
            </>
          )}

          {pose === 'reach' && (
            <>
              {/* Glowing 3D Golden Star Overhead */}
              <path
                d="M84 16L88.5 26.5L100 28L91.5 35.5L93.8 47L84 41.2L74.2 47L76.5 35.5L68 28L79.5 26.5Z"
                fill={`url(#${uid}-sun)`}
              />
              {/* Reaching Arms Up */}
              <rect x="52" y="54" width="14" height="40" rx="7" transform="rotate(-18 59 74)" fill={`url(#${uid}-outfit)`} />
              <circle cx="52" cy="54" r="8.5" fill={`url(#${uid}-skin)`} />
              <rect x="102" y="54" width="14" height="40" rx="7" transform="rotate(18 109 74)" fill={`url(#${uid}-outfit)`} />
              <circle cx="116" cy="54" r="8.5" fill={`url(#${uid}-skin)`} />
              <rect x="66" y="84" width="36" height="36" rx="16" fill={`url(#${uid}-outfit)`} />
              <ellipse cx="74" cy="130" rx="9.5" ry="7.5" fill={isGirl ? '#F472B6' : '#F59E0B'} />
              <ellipse cx="94" cy="130" rx="9.5" ry="7.5" fill={isGirl ? '#F472B6' : '#F59E0B'} />
              <circle cx="84" cy="68" r="21" fill={`url(#${uid}-skin)`} />
              <path d="M64 64C66 46 102 46 104 64C94 54 74 54 64 64Z" fill="#462C23" />
              <circle cx="77" cy="68" r="3.4" fill="#172033" />
              <circle cx="75.8" cy="66.8" r="1.3" fill="#FFFFFF" />
              <circle cx="91" cy="68" r="3.4" fill="#172033" />
              <circle cx="89.8" cy="66.8" r="1.3" fill="#FFFFFF" />
              <path d="M78 76Q84 82 90 76" stroke="#7D3B3F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            </>
          )}

          {pose === 'freeze' && (
            <>
              {/* Dancing / Freeze Statue 3D Chibi */}
              <g transform={active ? 'rotate(-8 84 96)' : 'rotate(0 84 96)'}>
                <rect x="44" y="76" width="26" height="14" rx="7" transform={active ? 'rotate(-36 57 83)' : 'rotate(24 57 83)'} fill={`url(#${uid}-outfit)`} />
                <rect x="98" y="76" width="26" height="14" rx="7" transform={active ? 'rotate(36 111 83)' : 'rotate(-24 111 83)'} fill={`url(#${uid}-outfit)`} />
                <rect x="66" y="78" width="36" height="38" rx="16" fill={`url(#${uid}-outfit)`} />
                <ellipse cx="73" cy="128" rx="10" ry="7.5" fill={isGirl ? '#F472B6' : '#F59E0B'} />
                <ellipse cx="95" cy="128" rx="10" ry="7.5" fill={isGirl ? '#F472B6' : '#F59E0B'} />
                <circle cx="84" cy="58" r="22" fill={`url(#${uid}-skin)`} />
                <path d="M63 54C65 34 103 34 105 54C95 43 73 43 63 54Z" fill="#462C23" />
                <circle cx="77" cy="58" r="3.5" fill="#172033" />
                <circle cx="75.8" cy="56.8" r="1.3" fill="#FFFFFF" />
                <circle cx="91" cy="58" r="3.5" fill="#172033" />
                <circle cx="89.8" cy="56.8" r="1.3" fill="#FFFFFF" />
                <path d="M78 66Q84 72 90 66" stroke="#7D3B3F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              </g>
              {/* Floating Music Note */}
              <circle cx="132" cy="58" r="6" fill="#FFD166" />
              <rect x="136" y="38" width="4" height="20" rx="2" fill="#FFD166" />
            </>
          )}
        </g>
      </g>
    </svg>
  );
}

export function IconSpeaker({ size = 24 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9.5V14.5H8L13.5 19V5L8 9.5H4Z" fill="currentColor" />
      <path d="M17 8.5C18.3 9.8 18.3 14.2 17 15.5M19.8 6C22.2 8.8 22.2 15.2 19.8 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function IconStar({ size = 22, filled = true }: { size?: number; filled?: boolean }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5L14.9 8.4L21.4 9.3L16.7 13.9L17.8 20.4L12 17.3L6.2 20.4L7.3 13.9L2.6 9.3L9.1 8.4L12 2.5Z"
        fill={filled ? '#E89F1C' : 'none'}
        stroke={filled ? '#C9830B' : 'currentColor'}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconLock({ size = 20 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10.5" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10.5V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconCamera({ size = 20 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7H7L8.5 5H15.5L17 7H20C21.1 7 22 7.9 22 9V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V9C2 7.9 2.9 7 4 7Z"
        fill="#2978B5"
        stroke="#182421"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="13.5" r="4" fill="#FFFFFF" stroke="#182421" strokeWidth="1.8" />
    </svg>
  );
}

export function IconDownload({ size = 20 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3V15M12 15L7 10M12 15L17 10"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 19H20"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconShare({ size = 20 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="8" width="14" height="13" rx="3" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M12 2V12M12 2L8 6M12 2L16 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCheck({ size = 20 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5L9.5 17L19 7.5"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TapHintFinger({
  size = 48,
  label
}: {
  size?: number;
  label?: string;
}): JSX.Element {
  return (
    <div className="tap-hint-wrapper" aria-hidden="true">
      <div className="tap-beacon-ring ring-1" />
      <div className="tap-beacon-ring ring-2" />
      <div className="tap-finger-icon" style={{ fontSize: `${size}px` }}>
        👆
      </div>
      {label && <span className="tap-hint-label">{label}</span>}
    </div>
  );
}

export function VisualStarMeter({
  count,
  total = 5
}: {
  count: number;
  total?: number;
}): JSX.Element {
  return (
    <div className="visual-star-meter" aria-label={`Bintang: ${count} dari ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const earned = i < count;
        return (
          <span
            key={i}
            className={`star-token ${earned ? 'is-earned' : 'is-empty'}`}
          >
            {earned ? '⭐' : '⚪'}
          </span>
        );
      })}
    </div>
  );
}

