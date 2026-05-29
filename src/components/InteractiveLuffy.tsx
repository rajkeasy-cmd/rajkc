import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Sparkles, Flame, CheckCircle, ChevronRight, Map, HelpCircle, Compass } from 'lucide-react';

interface ChibiQuote {
  text: string;
  sound?: string;
  reaction: 'happy' | 'excited' | 'hungry' | 'gear5' | 'gear2' | 'gear4';
}

const CHIBI_QUOTES: ChibiQuote[] = [
  { text: "I'm Luffy! The man who will become the Pirate King! 👒 Let's find some weather coordinates!", sound: "SHISHISHI! 😆", reaction: 'excited' },
  { text: "Nami says we have to look closely! 🍖 Use the satellite zoom slider above!", sound: "TELE-COPE! 🔭", reaction: 'happy' },
  { text: "Yosha! Favorable currents are ahead! Check out the Log Pose presets! ⛵", sound: "YOSHA! ⚓", reaction: 'happy' },
  { text: "Upload a landmark photo in Step 3 and I will sniff it out like a geoguesser! 🗺️", sound: "SNIFF SNIFF... 👃", reaction: 'excited' },
  { text: "Drums of Liberation! Ggyahahaha! Let's make this map bouncy! ☁️", sound: "DRUMS BEATING! 🥁", reaction: 'gear5' }
];

interface LuffyGraphicProps {
  isWaving: boolean;
  isBlinking: boolean;
  gear: 'base' | 'gear2' | 'gear4' | 'gear5';
  width?: string;
  height?: string;
  speaker?: 'luffy' | 'nami' | 'robin' | 'usopp';
}

// Masterfully Designed, Highly Detailed Anime-Accurate SVG of Luffy, Nami, Robin, or Usopp!
// Custom rendered to match each character's core attributes and colors.
export function LuffyAnimeSVG({ isWaving, isBlinking, gear, width = "100%", height = "100%", speaker = 'luffy' }: LuffyGraphicProps) {
  const isGear5 = gear === 'gear5' && speaker === 'luffy';
  const isGear4 = gear === 'gear4' && speaker === 'luffy';
  const isGear2 = gear === 'gear2' && speaker === 'luffy';

  const skinColor = isGear2 ? '#FFD4E2' : isGear4 ? '#881337' : '#FED7AA';
  const skinStroke = '#1E1C1A';
  const vestColor = isGear4 ? '#4C0519' : isGear5 ? '#FFFFFF' : '#DC2626';
  const sashColor = isGear4 ? '#BE123C' : isGear5 ? '#E2E8F0' : '#EAB308';
  const pantsColor = isGear4 ? '#1E1B4B' : isGear5 ? '#FFFFFF' : '#2563EB';
  const hairColor = isGear5 ? '#FFFFFF' : '#171717';

  // Chest Scar coloring (Luffy only)
  const scarColor = isGear4 ? '#E11D48' : '#FDA4AF';
  const scarStroke = isGear4 ? '#4C0519' : '#E11D48';

  const getSleeveColor = () => {
    if (speaker === 'luffy') return vestColor;
    if (speaker === 'nami') return '#15803D'; // Green strap/top sleeves
    if (speaker === 'robin') return '#4338CA'; // Purple jacket sleeves
    return '#854D0E'; // Usopp brown/rust sleeve
  };
  const sleeveColor = getSleeveColor();

  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 160 220" 
      className="overflow-visible"
      style={{
        filter: "drop-shadow(3px 0 0 white) drop-shadow(-3px 0 0 white) drop-shadow(0 3px 0 white) drop-shadow(0 -3px 0 white) drop-shadow(0px 5px 8px rgba(0,0,0,0.22))"
      }}
    >
      {/* Background shadow */}
      <ellipse cx="80" cy="210" rx="28" ry="4" fill="#000" opacity="0.12" />

      {/* 1 & 2. STRAW HAT / HEAD BANDANA (Luffy and Usopp specific) */}
      {speaker === 'luffy' && (
        <>
          <g id="straw-hat-brim">
            <ellipse cx="80" cy="115" rx="72" ry="50" fill="#EAB308" className="stroke-[#1E1C1A]" strokeWidth="3" />
            <ellipse cx="80" cy="115" rx="63" ry="42" fill="#F59E0B" className="stroke-[#1E1C1A]/20" strokeWidth="1.5" />
            {/* Hat custom woven vector tickmarks */}
            <g stroke="#9A3412" strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
              <line x1="20" y1="120" x2="28" y2="124" />
              <line x1="32" y1="100" x2="40" y2="103" />
              <line x1="38" y1="135" x2="46" y2="132" />
              <line x1="120" y1="130" x2="128" y2="124" />
              <line x1="126" y1="104" x2="134" y2="100" />
              <line x1="112" y1="142" x2="120" y2="138" />
              <line x1="50" y1="152" x2="58" y2="149" />
              <line x1="102" y1="152" x2="94" y2="149" />
              <line x1="24" y1="112" x2="24" y2="120" />
              <line x1="134" y1="112" x2="134" y2="120" />
              <line x1="74" y1="158" x2="86" y2="158" />
            </g>
          </g>
          <g id="straw-hat-crown">
            <path d="M 44,82 C 44,40 116,40 116,82 Z" fill="#EAB308" stroke="#1E1C1A" strokeWidth="3" />
            {/* Red ribbon band */}
            <path d="M 43,76 C 60,65 100,65 117,76 Q 116,82 116,82 C 100,72 60,72 44,82 Z" fill="#DC2626" stroke="#1E1C1A" strokeWidth="2.2" />
          </g>
        </>
      )}

      {speaker === 'usopp' && (
        <g id="usopp-bandana">
          {/* Olive-green headwrap / bandana covering forehead */}
          <path d="M 43,84 C 43,58 117,58 117,84 Z" fill="#A16207" stroke="#1E1C1A" strokeWidth="2.5" />
          {/* Bandana tie on side */}
          <path d="M 38,82 Q 28,84 34,92 Q 40,94 44,86 Z" fill="#854D0E" stroke="#1E1C1A" strokeWidth="2" />
        </g>
      )}

      {/* 3. GEAR 5 JOYBOY FLOATING STEAM/CLOUD WHEEL */}
      {isGear5 && (
        <g className="animate-pulse" opacity="0.95">
          <path 
            d="M 12,120 Q -8,90 8,62 Q 22,25 60,28 Q 80,10 110,24 Q 146,30 148,70 Q 168,100 148,128 Z" 
            fill="none" 
            stroke="#F1F5F9" 
            strokeWidth="8" 
            strokeLinecap="round" 
            opacity="0.3" 
          />
          <path 
            d="M 16,118 Q -4,92 10,65 Q 24,28 58,31 Q 78,14 108,27 Q 143,33 145,72 Q 164,102 145,126 Z" 
            fill="none" 
            stroke="#FFFFFF" 
            strokeWidth="3" 
            strokeLinecap="round" 
          />
          {/* Sparkly cross-stars */}
          <path d="M 18,36 L 24,36 M 21,33 L 21,39" stroke="#E6C845" strokeWidth="1.5" />
          <path d="M 136,36 L 142,36 M 139,33 M 139,33 L 139,39" stroke="#E6C845" strokeWidth="1.5" />
        </g>
      )}

      {/* 4. REAR JAGGED HAIR LOCKS (Adapts to spoke character) */}
      <g fill={speaker === 'nami' ? '#F97316' : speaker === 'robin' ? '#3B0764' : hairColor} stroke="#1E1C1A" strokeWidth="2">
        {speaker === 'luffy' && (
          <>
            <path d="M 45,95 Q 30,100 36,118 L 48,108 Z" />
            <path d="M 115,95 Q 130,100 124,118 L 112,108 Z" />
            <path d="M 38,82 Q 24,88 34,102 Z" />
            <path d="M 122,82 Q 136,88 126,102 Z" />
          </>
        )}
        {speaker === 'nami' && (
          <>
            {/* Flawless sweeping medium orange wavy locks */}
            <path d="M 43,95 Q 22,105 28,128 Q 38,122 44,110 Z" />
            <path d="M 117,95 Q 138,105 132,128 Q 122,122 116,110 Z" />
            <path d="M 38,82 Q 16,95 20,115 Z" />
            <path d="M 122,82 Q 144,95 140,115 Z" />
          </>
        )}
        {speaker === 'robin' && (
          <>
            {/* Elegant deep purple long dark locks draping far down */}
            <path d="M 43,95 Q 24,115 28,155 Q 38,155 44,115 Z" />
            <path d="M 117,95 Q 136,115 132,155 Q 122,155 116,115 Z" />
            <path d="M 36,82 C 18,105 22,145 30,165 Q 38,155 42,118 Z" />
            <path d="M 124,82 C 142,105 138,145 130,165 Q 122,155 118,118 Z" />
          </>
        )}
        {speaker === 'usopp' && (
          <>
            {/* Classic dark curly afro spiky coils */}
            <circle cx="36" cy="98" r="9" />
            <circle cx="30" cy="88" r="7.5" />
            <circle cx="124" cy="98" r="9" />
            <circle cx="130" cy="88" r="7.5" />
          </>
        )}
      </g>

      {/* 5. ARMS RAISED HIGHER VICTORY CELEBRATING POSTURE */}
      {/* Sleeves pointing up left/right with cute arms emerging and clenched fists */}
      <g id="celebrating-arms">
        {/* LEFT ARM */}
        <g id="left-arm">
          {/* Raised Sleeve */}
          <path d="M 52,125 L 30,85 L 43,78 L 60,115 Z" fill={sleeveColor} stroke="#1E1C1A" strokeWidth="2.5" />
          {/* Arm skin emerging */}
          <path d="M 36,82 L 20,44 Q 18,40 22,38 Q 26,36 28,42 L 40,78 Z" fill={skinColor} stroke={skinStroke} strokeWidth="2.5" strokeLinejoin="round" />
          <g transform="translate(18, 38)">
            <circle cx="0" cy="0" r="10.5" fill={skinColor} stroke={skinStroke} strokeWidth="2.5" />
            <path d="M -8,-6 C -6,-10 4,-10 7,-4" stroke={skinStroke} strokeWidth="2" fill="none" />
            <path d="M -5,-5 Q -2,-2 1,-5" stroke={skinStroke} strokeWidth="1.8" />
            <path d="M -3,-2 Q 0,1 3,-2" stroke={skinStroke} strokeWidth="1.8" />
            <path d="M 1,1 Q 4,4 7,1" stroke={skinStroke} strokeWidth="1.8" />
          </g>
        </g>

        {/* RIGHT ARM */}
        <g id="right-arm">
          {/* Raised Sleeve */}
          <path d="M 108,125 L 130,85 L 117,78 L 100,115 Z" fill={sleeveColor} stroke="#1E1C1A" strokeWidth="2.5" />
          {/* Arm skin emerging */}
          <path d="M 124,82 L 140,44 Q 142,40 138,38 Q 134,36 132,42 L 120,78 Z" fill={skinColor} stroke={skinStroke} strokeWidth="2.5" strokeLinejoin="round" />
          <g transform="translate(142, 38)">
            <circle cx="0" cy="0" r="10.5" fill={skinColor} stroke={skinStroke} strokeWidth="2.5" />
            <path d="M 8,-6 C 6,-10 -4,-10 -7,-4" stroke={skinStroke} strokeWidth="2" fill="none" />
            <path d="M 5,-5 Q 2,-2 -1,-5" stroke={skinStroke} strokeWidth="1.8" />
            <path d="M 3,-2 Q 0,1 -3,-2" stroke={skinStroke} strokeWidth="1.8" />
            <path d="M -1,1 Q -4,4 -7,1" stroke={skinStroke} strokeWidth="1.8" />
          </g>
        </g>
      </g>

      {/* 6. MAIN BODY TORSO & OUTSTANDING DETAILS */}
      <g id="torso">
        {speaker === 'luffy' && (
          <>
            {/* Open Vest Red Cardigan background */}
            <path d="M 52,125 L 108,125 L 112,175 L 48,175 Z" fill={vestColor} stroke="#1E1C1A" strokeWidth="2.5" />
            {/* Exposed Chest Skin Area */}
            <path d="M 64,125 L 96,125 L 86,168 L 74,168 Z" fill={skinColor} stroke="none" />
            <line x1="64" y1="125" x2="74" y2="168" stroke="#1E1C1A" strokeWidth="2.5" />
            <line x1="96" y1="125" x2="86" y2="168" stroke="#1E1C1A" strokeWidth="2.5" />

            {/* Chest Anatomy Muscle Marks */}
            <path d="M 72,134 L 78,135 M 88,134 L 82,135" stroke="#1E1C1A" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
            <line x1="80" y1="135" x2="80" y2="148" stroke="#1E1C1A" strokeWidth="1.5" opacity="0.65" />

            {/* ADORABLE GIANT ANIME POST-TIMESKIP CHEST SCAR */}
            <path 
              d="M 62,143 L 73,155 L 60,172 L 72,174 L 80,161 L 88,174 L 100,172 L 87,155 L 98,143 L 86,141 L 80,150 L 74,141 Z" 
              fill={scarColor} 
              stroke={scarStroke} 
              strokeWidth="1.8" 
              strokeLinejoin="round" 
            />
            <line x1="62" y1="143" x2="98" y2="173" stroke={scarStroke} strokeWidth="2" strokeLinecap="round" />
            <line x1="98" y1="143" x2="62" y2="173" stroke={scarStroke} strokeWidth="2" strokeLinecap="round" />

            {/* Left overlap collar folds */}
            <path d="M 50,123 Q 66,134 58,168" fill="none" stroke="#1E1C1A" strokeWidth="2" />
            <path d="M 110,123 Q 94,134 102,168" fill="none" stroke="#1E1C1A" strokeWidth="2" />

            {/* Row of 5 Golden-Yellow Buttons */}
            <circle cx="56" cy="133" r="3" fill="#FBBF24" stroke="#1E1C1A" strokeWidth="1.2" />
            <circle cx="56" cy="141" r="3" fill="#FBBF24" stroke="#1E1C1A" strokeWidth="1.2" />
            <circle cx="55" cy="149" r="3" fill="#FBBF24" stroke="#1E1C1A" strokeWidth="1.2" />
            <circle cx="54" cy="157" r="3" fill="#FBBF24" stroke="#1E1C1A" strokeWidth="1.2" />
            <circle cx="52" cy="165" r="3" fill="#FBBF24" stroke="#1E1C1A" strokeWidth="1.2" />
          </>
        )}

        {speaker === 'nami' && (
          <>
            {/* Green bikini top and skin */}
            <path d="M 52,125 L 108,125 L 112,175 L 48,175 Z" fill={skinColor} stroke="#1E1C1A" strokeWidth="2.5" />
            
            {/* Bikini cups */}
            <circle cx="68" cy="144" r="10" fill="#15803D" stroke="#1E1C1A" strokeWidth="2" />
            <circle cx="92" cy="144" r="10" fill="#15803D" stroke="#1E1C1A" strokeWidth="2" />
            {/* White fashion stripes on bikini */}
            <path d="M 64,136 L 72,152 M 88,136 L 96,152" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <path d="M 58,144 Q 80,146 102,144" stroke="#1E1C1A" strokeWidth="2.2" fill="none" />
          </>
        )}

        {speaker === 'robin' && (
          <>
            {/* Elegant high-neck dark indigo vest overlay */}
            <path d="M 52,125 L 108,125 L 112,175 L 48,175 Z" fill="#4338CA" stroke="#1E1C1A" strokeWidth="2.5" />
            {/* Deep V-Collar line and zipper details */}
            <path d="M 62,125 L 80,143 L 98,125" stroke="#1E1C1A" strokeWidth="2.2" fill="none" />
            <line x1="80" y1="143" x2="80" y2="174" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
            <circle cx="80" cy="143" r="2.5" fill="#EAB308" />
          </>
        )}

        {speaker === 'usopp' && (
          <>
            {/* Overalls utilities with high suspender straps */}
            <path d="M 52,125 L 108,125 L 112,175 L 48,175 Z" fill={skinColor} stroke="#1E1C1A" strokeWidth="2" />
            {/* Utility sash belt */}
            <path d="M 48,162 L 112,162 L 110,175 L 50,175 Z" fill="#78350F" stroke="#1E1C1A" strokeWidth="2" />
            {/* Double dark straps */}
            <path d="M 56,125 L 61,162 M 104,125 L 99,162" stroke="#451A03" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* 7. REVOLVING ANIME HEAD & CHIBI DETAIL */}
      <g id="luffy-head">
        {/* Ears */}
        <path d="M 44,95 C 38,95 38,107 44,107 Z" fill={skinColor} stroke="#1E1C1A" strokeWidth="2.5" />
        <path d="M 116,95 C 122,95 122,107 116,107 Z" fill={skinColor} stroke="#1E1C1A" strokeWidth="2.5" />

        {/* Face base */}
        <path 
          d="M 44,90 Q 38,110 48,123 Q 62,134 80,134 Q 98,134 112,123 Q 122,110 116,90 C 116,84 100,80 80,80 C 60,80 44,84 44,90 Z" 
          fill={skinColor} 
          stroke="#1E1C1A" 
          strokeWidth="3" 
          strokeLinejoin="round" 
        />

        {/* Rosy blush anime stickmarks */}
        <ellipse cx="52" cy="115" rx="5" ry="2.2" fill="#F43F5E" opacity="0.55" />
        <ellipse cx="108" cy="115" rx="5" ry="2.2" fill="#F43F5E" opacity="0.55" />

        {/* ANIME CHARACTER EYE SETS */}
        <g id="anime-eyes">
          {isBlinking ? (
            // Curved blinking lines
            <>
              <path d="M 52,102 Q 60,106 68,102" stroke="#1E1C1A" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M 92,102 Q 100,106 108,102" stroke="#1E1C1A" strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          ) : speaker === 'nami' ? (
            // Nami warm hazel eyes - Left eye open, Right eye winking cute!
            <>
              <circle cx="60" cy="100" r="9" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2" />
              <circle cx="60" cy="100" r="5.2" fill="#F59E0B" />
              <circle cx="60" cy="100" r="2.2" fill="#171717" />
              <circle cx="58" cy="98.2" r="1.5" fill="#FFFFFF" />

              <path d="M 92,102 Q 100,107 108,102" stroke="#1E1C1A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M 93,98 Q 100,92 107,98" stroke="#1E1C1A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </>
          ) : speaker === 'robin' ? (
            // Robin ocean-blue pretty eyes
            <>
              <circle cx="60" cy="100" r="9" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.2" />
              <circle cx="60" cy="100" r="5.5" fill="#2563EB" />
              <circle cx="60" cy="100" r="2" fill="#171717" />
              <circle cx="58" cy="98" r="1.5" fill="#FFFFFF" />

              <circle cx="100" cy="100" r="9" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.2" />
              <circle cx="100" cy="100" r="5.5" fill="#2563EB" />
              <circle cx="100" cy="100" r="2" fill="#171717" />
              <circle cx="98" cy="98" r="1.5" fill="#FFFFFF" />
            </>
          ) : isGear5 ? (
            // Gear 5 golden spiral eyes
            <>
              <circle cx="60" cy="100" r="10" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.5" />
              <circle cx="60" cy="100" r="6" fill="#F59E0B" />
              <circle cx="60" cy="100" r="2.8" fill="#171717" />
              <circle cx="58" cy="98" r="1.5" fill="#FFFFFF" />

              <circle cx="100" cy="100" r="10" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.5" />
              <circle cx="100" cy="100" r="6" fill="#F59E0B" />
              <circle cx="100" cy="100" r="2.8" fill="#171717" />
              <circle cx="98" cy="98" r="1.5" fill="#FFFFFF" />
            </>
          ) : (
            // Standard sprightly round cartoon eyes
            <>
              <circle cx="60" cy="100" r="9" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.5" />
              <circle cx="60" cy="100" r="4.2" fill="#171717" />
              <circle cx="58.2" cy="98.2" r="1.5" fill="#FFFFFF" />

              <circle cx="100" cy="100" r="9" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.5" />
              <circle cx="100" cy="100" r="4.2" fill="#171717" />
              <circle cx="98.2" cy="98.2" r="1.5" fill="#FFFFFF" />
            </>
          )}

          {/* Eye creases */}
          <path d="M 52,90 Q 60,86 68,90" stroke="#1E1C1A" strokeWidth="1.5" fill="none" />
          <path d="M 92,90 Q 100,86 108,90" stroke="#1E1C1A" strokeWidth="1.5" fill="none" />
          
          {/* Eyebrows */}
          <path d="M 50,86 L 68,87" stroke="#1E1C1A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 92,87 L 110,86" stroke="#1E1C1A" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* EYE SCAR (Luffy only) */}
        {speaker === 'luffy' && (
          <g transform="translate(94, 108)">
            <path d="M 0,0 C 2,1 8,0 12,0" stroke="#1E1C1A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <line x1="3.5" y1="-2" x2="3.5" y2="2" stroke="#1E1C1A" strokeWidth="1.2" />
            <line x1="8.5" y1="-2" x2="8.5" y2="2" stroke="#1E1C1A" strokeWidth="1.2" />
          </g>
        )}

        {/* NOSE AND LONG NOSE PROJECTION (Usopp's legendary long nose!) */}
        {speaker === 'usopp' ? (
          /* Real physical 3D-looking long round cylinder nose! */
          <rect x="73" y="100" width="28" height="11" rx="5.5" fill={skinColor} stroke="#1E1C1A" strokeWidth="2.5" />
        ) : (
          <line x1="80" y1="102" x2="80" y2="108" stroke="#1E1C1A" strokeWidth="2.2" strokeLinecap="round" />
        )}

        {/* EXPRESSIVE MOUTH AND CHIBI GRINS */}
        <g id="laughing-mouth">
          {isGear4 ? (
            <path d="M 64,118 Q 80,114 96,118 M 65,121 C 70,123 90,123 95,121" stroke="#1E1C1A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          ) : speaker === 'robin' ? (
            // Nico Robin's elegant, quiet smile
            <path d="M 70,118 Q 80,123 90,118" stroke="#1E1C1A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          ) : speaker === 'nami' ? (
            // Nami charming cheerful smile
            <path d="M 68,115 Q 80,124 92,115" stroke="#1E1C1A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          ) : (
            // Luffy and Usopp's huge classic teeth D-grin
            <g>
              <path d="M 52,112 C 52,112 80,114 108,112 C 108,112 110,132 80,132 C 50,132 52,112 52,112 Z" fill="#FFFFFF" stroke="#1E1C1A" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M 55,122 C 60,131 100,131 105,122 C 100,118 60,118 55,122 Z" fill="#EF4444" stroke="#1E1C1A" strokeWidth="1" />
              <line x1="80" y1="112.5" x2="80" y2="120" stroke="#1E1C1A" strokeWidth="1.2" opacity="0.30" />
            </g>
          )}
        </g>

        {/* MESSY SPIKY FRONT HAIR AND BANGS (Interprets speaker) */}
        <g fill={speaker === 'nami' ? '#F97316' : speaker === 'robin' ? '#3B0764' : hairColor} stroke="#1E1C1A" strokeWidth="2.2">
          {speaker === 'luffy' && isGear5 ? (
            <path d="M 43,84 Q 30,76 34,64 Q 40,40 64,48 Q 80,28 96,44 Q 116,36 122,56 Q 124,72 112,84 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          ) : speaker === 'luffy' ? (
            <>
              <path d="M 44,90 L 51,96 L 55,87 L 61,98 L 68,85 L 75,99 L 81,84 L 88,98 L 94,84 L 102,96 L 107,88 L 116,90" fill="none" stroke="#1E1C1A" strokeWidth="3" strokeLinecap="round" />
              <path d="M 66,80 L 75,99 L 81,84 Z" />
              <path d="M 52,80 L 61,98 L 68,85 Z" />
              <path d="M 80,80 L 88,98 L 94,84 Z" />
              <path d="M 38,80 L 46,94 L 52,86 Z" />
              <path d="M 102,80 L 105,94 L 110,86 Z" />
            </>
          ) : speaker === 'nami' ? (
            <>
              {/* Soft sweeping beautiful orange female hair strands */}
              <path d="M 44,82 L 53,92 L 64,84 L 74,96 L 82,82 L 94,96 L 100,83 L 110,91 L 116,82" fill="none" stroke="#1E1C1A" strokeWidth="3" strokeLinecap="round" />
              <path d="M 50,80 L 62,94 L 70,82 Z" />
              <path d="M 86,80 L 96,96 L 102,84 Z" />
            </>
          ) : speaker === 'robin' ? (
            <>
              {/* Straight combed dark purple locks framing face */}
              <path d="M 44,84 L 56,92 L 60,84 L 100,84 L 104,92 L 116,84" fill="none" stroke="#1E1C1A" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 44,84 L 46,122 L 50,118 L 47,84 Z" />
              <path d="M 116,84 L 114,122 L 110,118 L 113,84 Z" />
            </>
          ) : (
            // Usopp bandana forehead line
            <path d="M 44,84 C 60,82 100,82 116,84" fill="none" stroke="#1E1C1A" strokeWidth="2.5" />
          )}
        </g>
      </g>

      {/* 8. BRIGHT SASHES / OVERALLS TIED AT THE CENTER */}
      {speaker === 'luffy' && (
        <g id="yellow-sash">
          <path d="M 46,170 C 65,165 95,165 114,170 L 112,179 C 95,174 65,174 48,179 Z" fill={sashColor} stroke="#1E1C1A" strokeWidth="2.2" />
          <path d="M 50,173 Q 80,169 110,173" stroke="#9A3412" strokeWidth="1.5" fill="none" opacity="0.3" />
          <g id="sash-tails" transform="translate(98, 172)">
            <path d="M 3,2 C 10,15 15,35 24,52 C 20,54 10,48 5,32 C -2,20 -1,8 3,2 Z" fill={sashColor} stroke="#1E1C1A" strokeWidth="2.2" />
            <path d="M -5,1 C 2,12 8,26 13,42 C 8,44 1,38 -2,26 C -4,15 -3,6 -5,1 Z" fill={sashColor} stroke="#1E1C1A" strokeWidth="1.8" />
          </g>
        </g>
      )}

      {/* 9. SHORTS OR BOTTOM PANTS LAYER */}
      <g id="shorts">
        {speaker === 'luffy' && (
          <>
            <path d="M 48,178 L 112,178 L 110,200 L 90,200 L 80,186 L 70,200 L 49,200 Z" fill={pantsColor} stroke="#1E1C1A" strokeWidth="2.2" />
            <path d="M 80,178 L 80,188" stroke="#1E1C1A" strokeWidth="2" />
            <path d="M 56,183 L 64,196 M 104,183 L 96,196" stroke="#1E1B4B" strokeWidth="1.5" opacity="0.4" />
            <path d="M 46,196 Q 52,192 58,196 Q 64,192 70,196 L 70,201 Q 58,206 46,201 Z" fill="#F8FAFC" stroke="#1E1C1A" strokeWidth="2" />
            <path d="M 90,196 Q 96,192 102,196 Q 108,192 114,196 L 114,201 Q 102,206 90,201 Z" fill="#F8FAFC" stroke="#1E1C1A" strokeWidth="2" />
          </>
        )}
        {speaker === 'nami' && (
          <path d="M 48,178 L 112,178 L 110,198 L 90,198 L 80,186 L 70,198 L 49,198 Z" fill="#1D4ED8" stroke="#1E1C1A" strokeWidth="2.2" />
        )}
        {speaker === 'robin' && (
          <path d="M 48,178 L 112,178 L 115,210 L 45,210 Z" fill="#1E1B4B" stroke="#1E1C1A" strokeWidth="2.2" />
        )}
        {speaker === 'usopp' && (
          <path d="M 48,178 L 112,178 L 110,200 L 90,200 L 80,186 L 70,200 L 49,200 Z" fill="#CA8A04" stroke="#1E1C1A" strokeWidth="2.2" />
        )}
      </g>

      {/* 10. LEGS & SANDALS */}
      <g id="legs-and-sandals">
        {speaker !== 'robin' ? (
          <>
            <path d="M 52,200 L 52,210 L 59,210 L 59,200 Z" fill={skinColor} stroke="#1E1C1A" strokeWidth="2.2" />
            <path d="M 101,200 L 101,210 L 108,210 L 108,200 Z" fill={skinColor} stroke="#1E1C1A" strokeWidth="2.2" strokeLinejoin="round" />

            <rect x="44" y="210" width="22" height="4" rx="1.5" fill="#C29150" stroke="#1E1C1A" strokeWidth="2" />
            <path d="M 44,210 L 55,208 L 66,210" fill="none" stroke="#1E1C1A" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="55" cy="208" r="1.5" fill="#171717" />

            <rect x="94" y="210" width="22" height="4" rx="1.5" fill="#C29150" stroke="#1E1C1A" strokeWidth="2" />
            <path d="M 94,210 L 105,208 L 116,210" fill="none" stroke="#1E1C1A" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="105" cy="208" r="1.5" fill="#171717" />
            
            <line x1="47" y1="211" x2="47" y2="213" stroke="#1E1C1A" strokeWidth="1.2" />
            <line x1="50" y1="211" x2="50" y2="213" stroke="#1E1C1A" strokeWidth="1.2" />
            <line x1="97" y1="211" x2="97" y2="213" stroke="#1E1C1A" strokeWidth="1.2" />
            <line x1="100" y1="211" x2="100" y2="213" stroke="#1E1C1A" strokeWidth="1.2" />
          </>
        ) : (
          <>
            {/* Elegant high-heeled boots poking from Robin's dark long skirt */}
            <rect x="48" y="210" width="16" height="5" rx="2" fill="#D1D5DB" stroke="#1E1C1A" strokeWidth="2" />
            <rect x="96" y="210" width="16" height="5" rx="2" fill="#D1D5DB" stroke="#1E1C1A" strokeWidth="2" />
          </>
        )}
      </g>

      {/* 11. CHARACTER SPECIFIC EXTRA IMMERSIVE LAYERS */}
      {speaker === 'usopp' && (
        <g id="usopp-goggles-overhead">
          {/* Sniper goggles on his bandana */}
          <rect x="52" y="66" width="56" height="12" rx="6" fill="#15803D" stroke="#1E1C1A" strokeWidth="2" />
          <circle cx="64" cy="72" r="7" fill="#86EFAC" stroke="#1E1C1A" strokeWidth="2" />
          <line x1="61" y1="72" x2="67" y2="72" stroke="#15803D" strokeWidth="1.5" />
          <circle cx="96" cy="72" r="7" fill="#86EFAC" stroke="#1E1C1A" strokeWidth="2" />
          <line x1="93" y1="72" x2="99" y2="72" stroke="#15803D" strokeWidth="1.5" />
          <line x1="71" y1="72" x2="89" y2="72" stroke="#1E1C1A" strokeWidth="2" />
        </g>
      )}

      {speaker === 'robin' && (
        <g id="robin-cherry-petals">
          {/* Adorable pink 🌸 cherry blossom petals swerving near Robin */}
          <path d="M 24,115 C 22,112 28,108 30,113 C 32,118 26,118 24,115 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="0.8" />
          <path d="M 136,115 C 134,112 140,108 142,113 C 144,118 138,118 136,115 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="0.8" />
          <path d="M 32,74 C 30,71 36,67 38,72 Q 40,77 32,74 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="0.8" />
          <path d="M 124,74 C 122,71 128,67 130,72 Q 132,77 124,74 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="0.8" />
        </g>
      )}

      {speaker === 'nami' && (
        <g id="nami-weather-sparks">
          <circle cx="26" cy="90" r="1.5" fill="#FDE047" />
          <circle cx="134" cy="90" r="1.5" fill="#FDE047" />
        </g>
      )}
    </svg>
  );
}

interface InteractiveLuffyProps {
  stepTrigger?: { step: number; timestamp: number } | null;
}

export function InteractiveLuffy({ stepTrigger }: InteractiveLuffyProps) {
  const [isIntroActive, setIsIntroActive] = useState(true); // Always pop up in center initially to greet wonderfully!nter initially to greet wonderfully!
  const [isOpen, setIsOpen] = useState(false); 
  const [currentQuote, setCurrentQuote] = useState<ChibiQuote>(CHIBI_QUOTES[0]);
  const [gear, setGear] = useState<'base' | 'gear2' | 'gear4' | 'gear5'>('base');
  const [isWaving, setIsWaving] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [meatMeter, setMeatMeter] = useState(3);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showLogGuide, setShowLogGuide] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [speaker, setSpeaker] = useState<'luffy' | 'nami' | 'robin' | 'usopp'>('luffy');

  // Dynamically change visual chibi speaker based on active quote or open guide step
  useEffect(() => {
    if (showLogGuide) {
      if (activeStep === 1) setSpeaker('robin');
      else if (activeStep === 2) setSpeaker('nami');
      else if (activeStep === 3) setSpeaker('usopp');
    } else {
      const lowerTxt = currentQuote.text.toLowerCase();
      if (lowerTxt.includes('[robin]') || lowerTxt.includes('robin:')) {
        setSpeaker('robin');
      } else if (lowerTxt.includes('[nami]') || lowerTxt.includes('nami:')) {
        setSpeaker('nami');
      } else if (lowerTxt.includes('[usopp]') || lowerTxt.includes('usopp:')) {
        setSpeaker('usopp');
      } else {
        setSpeaker('luffy');
      }
    }
  }, [showLogGuide, activeStep, currentQuote]);

  // Trigger whenever an external step click is registered
  useEffect(() => {
    if (stepTrigger) {
      setIsIntroActive(false); // Close introductory main overlay if active
      setShowLogGuide(false); // Focus on luffy's customized chat statement

      const stepInstructions: Record<number, ChibiQuote> = {
        1: {
          text: "📖 [Robin]: Robin here! Sync your nakama's calendar schedule to locate island meetings.",
          sound: "SYNC BY ROBIN! 🌸",
          reaction: 'excited'
        },
        2: {
          text: "🧭 [Nami]: Course locked! Click Wano, Alabasta, or type custom Earth coordinates.",
          sound: "NAMI'S LOG POSE LOCK! ⛈️",
          reaction: 'happy'
        },
        3: {
          text: "🎯 [Usopp]: Drag or upload your snapshot, and my sniping goggles will inspect it!",
          sound: "USOPP TARGET LOCKED! 🎯",
          reaction: 'excited'
        }
      };

      const quote = stepInstructions[stepTrigger.step];
      if (quote) {
        setCurrentQuote(quote);
        setGear('base');
        setIsOpen(true);
        setIsWaving(true);
        const timer = setTimeout(() => setIsWaving(false), 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [stepTrigger]);

  // Auto trigger waving when first loaded
  useEffect(() => {
    setIsWaving(true);
    const waveTimer = setTimeout(() => setIsWaving(false), 3000);
    return () => clearTimeout(waveTimer);
  }, []);

  // Periodic blinking eyes
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Periodic resting quotes switcher
  useEffect(() => {
    if (isIntroActive || isMinimized) return;

    const interval = setInterval(() => {
      // Banish auto-popups on mobile viewports to save screen space
      if (typeof window !== 'undefined' && window.innerWidth < 768) return;

      if (!isOpen && !showLogGuide) {
        const randomQ = CHIBI_QUOTES[Math.floor(Math.random() * CHIBI_QUOTES.length)];
        setCurrentQuote(randomQ);
        setGear(randomQ.reaction === 'gear5' ? 'gear5' : 'base');
        setIsOpen(true);
        setTimeout(() => setIsOpen(false), 5000);
      }
    }, 24000);
    return () => clearInterval(interval);
  }, [isOpen, isIntroActive, showLogGuide, isMinimized]);

  const handleLuffyClick = () => {
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 1500);

    const clickQuotes: ChibiQuote[] = [
      { text: "Shishishi! Tap the 'Guides' button to read my navigations or munch some meat! 🍖", sound: "GUM-GUM GRIN! 😁", reaction: 'happy' },
      { text: "My body stretches like rubber! Check out Going Merry's spy glass coordinate zoom above!", sound: "COORDINATE SPOT! 🔭", reaction: 'excited' },
      { text: "I'm going to Gear 5! The drums of liberation are sounding! Gyahahaha! ☁️", sound: "JOYBOY IS HERE! 🥁", reaction: 'gear5' },
      { text: "Nakama! Ask our smart crew weather companion below if you get lost during the voyage!", sound: "CREW COMPANION! 🗣️", reaction: 'happy' }
    ];

    const randomQ = clickQuotes[Math.floor(Math.random() * clickQuotes.length)];
    setCurrentQuote(randomQ);
    if (randomQ.reaction === 'gear5') {
      setGear('gear5');
    } else {
      setGear('base');
    }
    setIsOpen(true);
    setShowLogGuide(false);
  };

  const feedMeat = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (meatMeter > 0) {
      setMeatMeter(prev => prev - 1);
      setGear('base');
      setCurrentQuote({
        text: "MUNCH MUNCH MUNCH! 🍖 DELICIOUS! Full power unlocked! Let's conquer the weather sea!",
        sound: "HAPPY STOMACH! 👒",
        reaction: 'happy'
      });
      setIsWaving(true);
      setTimeout(() => setIsWaving(false), 1200);
      setTimeout(() => setMeatMeter(prev => Math.min(3, prev + 1)), 8000); // Recharge pantry
    } else {
      setCurrentQuote({
        text: "Oh no! Sanji locked the pirate meat cabinet. Wait for it to cook! 😭",
        sound: "HUNGRY RUMBLE! 🦖",
        reaction: 'hungry'
      });
    }
    setIsOpen(true);
  };

  const cycleGears = (e: React.MouseEvent) => {
    e.stopPropagation();
    const gearList: ('base' | 'gear2' | 'gear4' | 'gear5')[] = ['base', 'gear2', 'gear4', 'gear5'];
    const nextIdx = (gearList.indexOf(gear) + 1) % gearList.length;
    const nextGear = gearList[nextIdx];
    setGear(nextGear);

    if (nextGear === 'gear2') {
      setCurrentQuote({
        text: "GEAR SECOND! ⚡ Steam pressure at maximum capacity! Let's jet-speed our charts!",
        sound: "STEAM EMERGES! 💨",
        reaction: 'gear2'
      });
    } else if (nextGear === 'gear4') {
      setCurrentQuote({
        text: "GEAR FOURTH: BOUNCEMAN! 💣 Armoured haki bounce! Rainstorms can't hurt me!",
        sound: "HAKI IMPACT! 💥",
        reaction: 'gear4'
      });
    } else if (nextGear === 'gear5') {
      setCurrentQuote({
        text: "GYAHAHAHA! This is my peak! GEAR FIFTH! Everything becomes bouncy! ☁️☀️",
        sound: "LIBERATION DRUMS! 🥁",
        reaction: 'gear5'
      });
    } else {
      setCurrentQuote({
        text: "Whew, back to normal form. Carrying hat and ready to sail! 👒",
        sound: "REACH BASE... ⚓",
        reaction: 'happy'
      });
    }
    setIsOpen(true);
  };

  const handleStartVoyage = () => {
    setIsIntroActive(false);
    setCurrentQuote({
      text: "SHISHISHI! Setting sail now! I am sitting right in the corner if you need sailing guides! ⚓",
      sound: "WEIGH ANCHOR! ⛵",
      reaction: 'excited'
    });
    setIsOpen(true);
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 1500);
  };

  return (
    <>
      {/* 1. INITIAL WELCOME OVERLAY (CENTER SCREEN) */}
      <AnimatePresence>
        {isIntroActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1E1C1A]/85 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 35 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: -35 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-[#F6EDE2] border-4 border-[#C2410C] rounded-[24px] sm:rounded-[32px] p-4 sm:p-6 max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl relative"
              style={{
                backgroundImage: 'radial-gradient(#DFD3C3 1px, transparent 1px)',
                backgroundSize: '16px 16px'
              }}
            >
              <div className="absolute inset-1.5 sm:inset-2 border border-dashed border-[#C2410C]/20 rounded-[18px] sm:rounded-[24px] pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center text-center space-y-3 sm:space-y-4">
                
                {/* Pristine Anime-Accurate Luffy Graphic - highly compact on mobile */}
                <div className="w-24 h-28 sm:w-36 sm:h-44 relative shrink-0">
                  <motion.div
                    animate={{ 
                      y: [0, -4, 0],
                      scale: [1, 1.01, 1]
                    }}
                    transition={{
                      duration: 2.0,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-full h-full cursor-pointer"
                    onClick={handleLuffyClick}
                  >
                    <LuffyAnimeSVG isWaving={isWaving} isBlinking={isBlinking} gear={gear} speaker={speaker} />
                  </motion.div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm sm:text-lg font-black text-[#C2410C] tracking-wide uppercase font-mono">
                    ☠️ STRAW HAT METEOROLOGY NAVIGATOR
                  </h3>
                  <p className="text-[10px] sm:text-xs font-bold text-[#1E1C1A] leading-relaxed max-w-sm sm:max-w-md">
                    "I am Captain Luffy! We have gathered our nakama navigators with advanced satellite telescopes so we can investigate any island weather!"
                  </p>
                </div>

                {/* Voyage goals presented by different One Piece crew members */}
                <div className="bg-white/80 border border-[#C2410C]/15 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-left w-full space-y-2.5">
                  <span className="block text-[8.5px] sm:text-[9.5px] font-black uppercase text-[#D97706] tracking-widest font-mono">
                    🗺️ STRAW HAT CREW GUIDE CODES:
                  </span>
                  
                  <div className="space-y-2.5 text-[11px] sm:text-xs text-[#2C302E]">
                    <div className="flex items-start space-x-2 sm:space-x-2.5">
                      <span className="text-base sm:text-xl shrink-0 select-none">📖</span>
                      <div>
                        <strong className="block font-bold text-[11px] sm:text-xs text-[#1E1C1A]">Step 1: Nico Robin's Nakama Schedule Sync</strong>
                        <span className="text-[9.5px] sm:text-[10.5px] text-[#5C6460] block leading-tight">Sync your calendar logs so we can chart destination meetings and travel calendars safely.</span>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2 sm:space-x-2.5">
                      <span className="text-base sm:text-xl shrink-0 select-none">🧭</span>
                      <div>
                        <strong className="block font-bold text-[11px] sm:text-xs text-[#1E1C1A]">Step 2: Navigator Nami's Log Pose Destination</strong>
                        <span className="text-[9.5px] sm:text-[10.5px] text-[#5C6460] block leading-tight">Switch coordinates between Wano, Alabasta, or typing direct direct-pose locations on earth.</span>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2 sm:space-x-2.5">
                      <span className="text-base sm:text-xl shrink-0 select-none">🎯</span>
                      <div>
                        <strong className="block font-bold text-[11px] sm:text-xs text-[#1E1C1A]">Step 3: Sniper Usopp's Landmark Radar</strong>
                        <span className="text-[9.5px] sm:text-[10.5px] text-[#5C6460] block leading-tight">Feed snapshot images of remote islands; our goggles pinpoint landmarks instantly!</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  id="sail-onboard-trigger"
                  onClick={handleStartVoyage}
                  className="bg-[#C2410C] hover:bg-[#A83204] text-white font-extrabold py-2.5 px-6 sm:py-3.5 sm:px-10 rounded-full text-[10px] sm:text-xs tracking-widest uppercase transition-all shadow-md flex items-center gap-1.5 hover:scale-105 active:scale-95 cursor-pointer mt-1"
                >
                  <span>Weigh Anchor & Set Sail! ⛵</span>
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. RESTING COMPACT LUFFY (SITTING IN THE CORNER COZILY WITH LOG GUIDES) */}
      <div className="fixed bottom-2 left-2 z-40 select-none">
        {isMinimized ? (
          <motion.button
            key="minimized-luffy"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => {
              setIsMinimized(false);
              setIsOpen(true);
            }}
            className="pointer-events-auto bg-[#C2410C] hover:bg-[#A83204] text-[#F6EDE2] px-2.5 py-1.5 rounded-xl shadow-lg border border-[#C2410C]/30 flex items-center justify-center gap-1 text-[9.5px] font-black hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Sailing guide: Show Luffy navigator"
            type="button"
          >
            <span>👒 Luffy active</span>
          </motion.button>
        ) : (
          <div className="relative pointer-events-auto flex flex-col items-center">
            
            {/* Flame effects in corner if Gear active */}
            {gear === 'gear5' && (
              <div className="absolute -top-3 -left-3 -right-3 -bottom-3 bg-amber-200/20 rounded-full blur-xl animate-pulse pointer-events-none" />
            )}

            {/* Dynamic Anime Comic Talk Bubble */}
            <AnimatePresence>
              {(isOpen || showLogGuide) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, y: 12 }}
                  className={`mb-1.5 p-2 sm:p-4 rounded-[16px] sm:rounded-[24px] border border-[#C2410C]/25 shadow-2xl w-[170px] sm:w-64 md:w-72 relative flex flex-col gap-1.5 sm:gap-2.5 ${
                    gear === 'gear5' 
                      ? 'bg-amber-50/95 border-amber-300' 
                      : gear === 'gear4'
                      ? 'bg-stone-950 border-red-900 text-stone-100'
                      : 'bg-white/95'
                  }`}
                >
                  {showLogGuide ? (
                    // Step navigation guide triggers
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between pb-1 mt-0.5 border-b border-[#C2410C]/12">
                        <span className="text-[9px] font-black uppercase text-[#C2410C] font-mono flex items-center gap-1">
                          <Map className="h-3 w-3" /> Navigation Logs
                        </span>
                        <button 
                          onClick={() => setShowLogGuide(false)}
                          className="text-[10px] text-gray-400 hover:text-[#C2410C] font-mono font-bold"
                        >
                          ×
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <div className="grid grid-cols-3 gap-1 w-full text-center">
                            {[1, 2, 3].map((stepNum) => (
                              <button
                                key={stepNum}
                                onClick={() => setActiveStep(stepNum)}
                                className={`py-0.5 text-[8px] sm:text-[9px] font-bold rounded-lg cursor-pointer transition-all ${
                                  activeStep === stepNum
                                    ? 'bg-[#C2410C] text-white scale-105 shadow-sm'
                                    : 'bg-[#DFD3C3]/30 text-[#2C302E] hover:bg-[#DFD3C3]/50'
                                }`}
                              >
                                Goal {stepNum}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="bg-[#F6EDE2]/50 p-2 rounded-xl border border-[#C2410C]/10 text-[9.5px] sm:text-[11px] leading-snug sm:leading-relaxed text-[#1E1C1A] font-semibold">
                          {activeStep === 1 && (
                            <p>
                              📍 <strong>Nico Robin:</strong> Link your calendar schedule here in Step 1 to map real island meetings securely.
                            </p>
                          )}
                          {activeStep === 2 && (
                            <p>
                              🧭 <strong>Nami's Log Pose:</strong> Toggle coordinates (presets like Wano or custom coordinates) under Step 2 to lock our course.
                            </p>
                          )}
                          {activeStep === 3 && (
                            <p>
                              📸 <strong>Sniper Usopp:</strong> Feed mysterious tower or island snapshots in Step 3 to pinpoint landmarks immediately!
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Luffy Quote text bubble
                    <div className="space-y-1">
                      <p className={`text-[9.5px] sm:text-[11px] leading-snug sm:leading-relaxed font-sans ${gear === 'gear4' ? 'text-amber-100' : 'text-[#2C302E]'} font-extrabold`}>
                        "{currentQuote.text}"
                      </p>
                      
                      {currentQuote.sound && (
                        <div className="flex items-center justify-between pt-1 text-[8.5px] font-black border-t border-[#C2410C]/10 uppercase text-[#C2410C] font-mono">
                          <span className="flex items-center gap-1">
                            <Volume2 className="h-3.5 w-3.5 shrink-0" />
                            {currentQuote.sound}
                          </span>
                          <span className="opacity-80">🍖 x{meatMeter}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Control utility action keys */}
                  <div className="grid grid-cols-3 gap-1 px-0.5 pt-0.5">
                    <button
                      onClick={feedMeat}
                      className="bg-[#C2410C] hover:bg-[#A83204] text-white font-extrabold text-[8.5px] py-1 px-1 rounded-lg flex items-center justify-center gap-0.5 transition-colors cursor-pointer"
                      title="Feed me meat!"
                    >
                      Munch 🍖
                    </button>
                    
                    <button
                      onClick={cycleGears}
                      className="bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-extrabold text-[8.5px] py-1 px-1 rounded-lg flex items-center justify-center gap-0.5 transition-colors cursor-pointer"
                      title="Trigger Gear Transformations!"
                    >
                      <Flame className="h-2.5 w-2.5 text-amber-600 animate-pulse" />
                      <span>Gear ⚡</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowLogGuide(prev => !prev);
                        setIsOpen(false);
                      }}
                      className={`font-extrabold text-[8.5px] py-1 px-1 rounded-lg flex items-center justify-center gap-0.5 transition-all cursor-pointer ${
                        showLogGuide 
                          ? 'bg-[#C2410C] text-white' 
                          : 'bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800'
                      }`}
                    >
                      <HelpCircle className="h-2.5 w-2.5" />
                      <span>Guides</span>
                    </button>
                  </div>

                  {/* Minimize option under buttons */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMinimized(true);
                      setIsOpen(false);
                      setShowLogGuide(false);
                    }}
                    className="w-full border border-dashed border-[#C2410C]/30 hover:bg-orange-50/50 text-[#C2410C] font-mono text-[8px] py-1 rounded-lg font-black transition-all cursor-pointer text-center mt-1"
                  >
                    💤 Minimize Luffy
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOpen(false);
                      setShowLogGuide(false);
                    }}
                    className="absolute top-1 right-1.5 w-4 h-4 text-gray-400 hover:text-[#C2410C] text-[10px] font-mono font-bold cursor-pointer"
                  >
                    ×
                  </button>

                  <div className={`absolute top-full left-[20px] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] ${
                    gear === 'gear5' ? 'border-t-amber-50/95' : gear === 'gear4' ? 'border-t-stone-950' : 'border-t-white/95'
                  }`}></div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* RESTING HERO CHIBI GRAPHIC (Flexible anime animations + compact viewport footprints) */}
            <motion.div
              id="chibi-luffy-sticker-resting"
              onClick={handleLuffyClick}
              whileHover={{ scale: 1.15, rotate: [-1, 2, -2, 0] }}
              whileTap={{ scale: 0.95 }}
              animate={{
                y: isWaving
                  ? [0, -10, 0, -10, 0]
                  : gear === 'gear5'
                  ? [0, -18, 0]
                  : gear === 'gear4'
                  ? [0, -11, 0]
                  : gear === 'gear2'
                  ? [0, -3, 0]
                  : [0, -5, 0], // normal bobbing
                rotate: isWaving
                  ? [-14, 14, -14, 14, 0]
                  : gear === 'gear5'
                  ? [-7, 7, -7]
                  : gear === 'gear2'
                  ? [-1, 1, -1] // fast vibration jitter
                  : gear === 'gear4'
                  ? [0, 0]
                  : [-1.5, 1.5, -1.5], // normal sea sway
                scaleY: gear === 'gear4'
                  ? [0.88, 1.12, 0.88]
                  : gear === 'gear5'
                  ? [0.80, 1.20, 0.85, 1] // cartoony stretch
                  : [1, 1],
                scaleX: gear === 'gear4'
                  ? [1.12, 0.88, 1.12]
                  : gear === 'gear5'
                  ? [1.20, 0.80, 1.15, 1] // cartoony squash
                  : [1, 1],
              }}
              transition={{
                y: {
                  duration: isWaving ? 1.0 : gear === 'gear5' ? 0.95 : gear === 'gear4' ? 0.65 : gear === 'gear2' ? 0.45 : 2.2,
                  repeat: isWaving ? 0 : Infinity,
                  ease: "easeInOut"
                },
                rotate: {
                  duration: isWaving ? 1.0 : gear === 'gear5' ? 1.1 : gear === 'gear2' ? 0.12 : 3.6,
                  repeat: isWaving ? 0 : Infinity,
                  ease: gear === 'gear2' ? "linear" : "easeInOut"
                },
                scaleY: {
                  duration: gear === 'gear5' ? 0.95 : gear === 'gear4' ? 0.65 : 2.2,
                  repeat: Infinity,
                  ease: "easeInOut"
                },
                scaleX: {
                  duration: gear === 'gear5' ? 0.95 : gear === 'gear4' ? 0.65 : 2.2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }
              }}
              className="w-10 h-13 sm:w-15 sm:h-19 md:w-18 md:h-22 cursor-pointer text-center relative pointer-events-auto"
              title="Luffy is sitting here! Tap me for navigational guides or meat feeds"
            >
              {gear === 'gear5' && (
                <>
                  <span className="absolute -top-1.5 left-1 text-[10px] animate-pulse">✨</span>
                  <span className="absolute bottom-3 -right-1 text-[8px] animate-bounce">☁️</span>
                </>
              )}
              <LuffyAnimeSVG isWaving={isWaving} isBlinking={isBlinking} gear={gear} speaker={speaker} width="100%" height="100%" />
            </motion.div>

          </div>
        )}
      </div>
    </>
  );
}
